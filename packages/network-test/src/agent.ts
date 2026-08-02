import { createServer, type Server } from "node:http";
import { json, readBody } from "../../core/src/http.js";
import { serve } from "../../core/src/lifecycle.js";

const HARD_MAX_BYTES = 50_000_000;
const DEFAULT_MAX_BYTES = 8_000_000;
const CHUNK_BYTES = 64 * 1024;
const CHUNK = Buffer.alloc(CHUNK_BYTES, 0x5a);

export interface AgentOptions {
  maxBytes?: number;
}

function resolveMaxBytes(options: AgentOptions): number {
  const configured = options.maxBytes ?? Number(process.env.AGENT_MAX_BYTES ?? DEFAULT_MAX_BYTES);
  if (!Number.isFinite(configured) || configured <= 0) return DEFAULT_MAX_BYTES;
  return Math.min(HARD_MAX_BYTES, Math.floor(configured));
}

export function createAgentServer(options: AgentOptions = {}): Server {
  const maxBytes = resolveMaxBytes(options);
  return createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://agent");
    try {
      if (request.method === "GET" && url.pathname === "/ping") {
        response.writeHead(200, { "content-type": "application/octet-stream" });
        return response.end("pong");
      }
      if (request.method === "GET" && url.pathname === "/download") {
        const requested = Number(url.searchParams.get("bytes") ?? 1_000_000);
        const bytes = Number.isFinite(requested) ? Math.min(maxBytes, Math.max(1, Math.floor(requested))) : 1_000_000;
        response.writeHead(200, { "content-type": "application/octet-stream", "content-length": bytes });
        return void writeInChunks(response, bytes);
      }
      if (request.method === "POST" && url.pathname === "/upload") {
        const body = await readBody(request, maxBytes);
        return json(response, 200, { received: body.length });
      }
      return json(response, 404, { error: "Rota não encontrada" });
    } catch (error) {
      return json(response, 400, { error: error instanceof Error ? error.message : String(error) });
    }
  });
}

async function writeInChunks(response: NodeJS.WritableStream, bytes: number): Promise<void> {
  let remaining = bytes;
  while (remaining > 0) {
    const size = Math.min(CHUNK_BYTES, remaining);
    const chunk = size === CHUNK_BYTES ? CHUNK : CHUNK.subarray(0, size);
    remaining -= size;
    if (!response.write(chunk)) {
      await new Promise<void>((resolve) => response.once("drain", () => resolve()));
    }
  }
  response.end();
}

export function startAgent(port: number, options: AgentOptions = {}): Server {
  return serve(createAgentServer(options), { name: "Agente de rede", port });
}
