import type { Args } from "../../core/src/args.js";

export interface DryRunPreview {
  action: string;
  details?: Record<string, unknown>;
}

export type DryRunResult<T> = { dryRun: true; action: string; details?: Record<string, unknown> } | T;

export function isDryRun(args: Args): boolean {
  return args["dry-run"] === true;
}

export async function runWithDryRun<T>(args: Args, preview: DryRunPreview, action: () => Promise<T>): Promise<DryRunResult<T>> {
  if (isDryRun(args)) return { dryRun: true, action: preview.action, details: preview.details };
  return action();
}
