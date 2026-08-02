import type { Server } from "node:http";

export interface ServeOptions {
  name: string;
  port: number;
  host?: string;
  shutdownTimeoutMs?: number;
  onShutdown?: () => Promise<void> | void;
}

const DEFAULT_SHUTDOWN_TIMEOUT_MS = 10_000;

export function serve(server: Server, options: ServeOptions): Server {
  const host = options.host ?? process.env.HOST ?? "127.0.0.1";
  const shutdownTimeoutMs = options.shutdownTimeoutMs ?? DEFAULT_SHUTDOWN_TIMEOUT_MS;

  server.headersTimeout = 20_000;
  server.requestTimeout = 60_000;
  server.keepAliveTimeout = 15_000;

  server.on("error", (error) => {
    console.error(`[${options.name}] erro no servidor:`, error);
    process.exitCode = 1;
  });

  let closing = false;
  const shutdown = (signal: string): void => {
    if (closing) return;
    closing = true;
    console.error(`[${options.name}] ${signal} recebido, encerrando…`);
    const forceExit = setTimeout(() => {
      console.error(`[${options.name}] timeout de encerramento, saindo à força`);
      process.exit(1);
    }, shutdownTimeoutMs);
    forceExit.unref();
    server.close(() => {
      void Promise.resolve(options.onShutdown?.())
        .catch((error) => console.error(`[${options.name}] falha na limpeza:`, error))
        .finally(() => {
          clearTimeout(forceExit);
          process.exit(0);
        });
    });
    server.closeIdleConnections?.();
  };

  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
  installProcessGuards(options.name);

  return server.listen(port(options.port), host, () =>
    console.log(`${options.name} em http://${host}:${options.port}`)
  );
}

function port(value: number): number {
  if (!Number.isInteger(value) || value < 0 || value > 65_535) {
    throw new Error(`Porta inválida: ${value}`);
  }
  return value;
}

export function installProcessGuards(name: string): void {
  if (guardsInstalled) return;
  guardsInstalled = true;
  process.on("unhandledRejection", (reason) => {
    console.error(`[${name}] promessa rejeitada sem tratamento:`, reason);
    process.exitCode = 1;
  });
  process.on("uncaughtException", (error) => {
    console.error(`[${name}] exceção não capturada:`, error);
    process.exit(1);
  });
}

let guardsInstalled = false;
