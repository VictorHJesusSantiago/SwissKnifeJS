import { basename, dirname, extname, join } from "node:path";

export interface Viewport {
  name: string;
  width: number;
  height: number;
}

export function pathForViewport(basePath: string, viewport: Viewport): string {
  const ext = extname(basePath);
  const stem = basename(basePath, ext);
  const dir = dirname(basePath);
  return join(dir, viewport.name, `${stem}${ext}`);
}

export function parseViewports(spec: string): Viewport[] {
  const parts = spec.split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) throw new Error("Especificação de viewports vazia");
  return parts.map((part) => {
    const [name, dims] = part.split(":");
    if (!name || !dims) throw new Error(`Viewport inválido: "${part}" (esperado nome:LARGURAxALTURA)`);
    const [widthRaw, heightRaw] = dims.split("x");
    const width = Number(widthRaw);
    const height = Number(heightRaw);
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0)
      throw new Error(`Dimensões inválidas para viewport "${name}": "${dims}"`);
    return { name, width, height };
  });
}
