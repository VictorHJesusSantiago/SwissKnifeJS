import { mkdir, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Outcome } from "./report.js";

export type ArtifactDecision = "retain" | "discard";

export function decideArtifactRetention(attempts: Outcome[] | undefined): ArtifactDecision {
  if (!attempts || attempts.length < 2) return "discard";
  const hasFailure = attempts.some((outcome) => outcome === "failed");
  const hasPass = attempts.some((outcome) => outcome === "passed");
  return hasFailure && hasPass ? "retain" : "discard";
}

export interface ArtifactRef {
  path: string;
}

export interface ApplyArtifactPolicyOptions {
  attempts: Outcome[] | undefined;
  artifacts: ArtifactRef[];
  retainDir: string;
  title: string;
}

export interface ApplyArtifactPolicyResult {
  decision: ArtifactDecision;
  retained: string[];
  discarded: string[];
}

function safeSegment(title: string): string {
  return title.replace(/[^a-z0-9-_]+/gi, "_").slice(0, 150);
}

export async function applyArtifactPolicy(options: ApplyArtifactPolicyOptions): Promise<ApplyArtifactPolicyResult> {
  const decision = decideArtifactRetention(options.attempts);
  const retained: string[] = [];
  const discarded: string[] = [];
  for (const artifact of options.artifacts) {
    if (decision === "retain") {
      const target = join(options.retainDir, safeSegment(options.title), artifact.path.split(/[\\/]/).pop() ?? "artifact");
      await mkdir(dirname(target), { recursive: true });
      await rename(artifact.path, target);
      retained.push(target);
    } else {
      await rm(artifact.path, { force: true });
      discarded.push(artifact.path);
    }
  }
  return { decision, retained, discarded };
}
