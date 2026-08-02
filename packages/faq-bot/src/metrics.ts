import { readJsonFile, updateJsonFile } from "../../core/src/io.js";

export interface MetricsData { questions: Record<string, number>; resolved: number; escalated: number }

export interface MetricsReport {
  totalQuestions: number;
  resolved: number;
  escalated: number;
  resolutionRate: number;
  topQuestions: Array<{ question: string; count: number }>;
}

const emptyMetrics = (): MetricsData => ({ questions: {}, resolved: 0, escalated: 0 });

const MAX_TRACKED_QUESTIONS = 5_000;

function safeQuestionMap(source: Record<string, number>): Record<string, number> {
  const safe: Record<string, number> = Object.create(null);
  for (const [key, count] of Object.entries(source)) {
    if (typeof count === "number" && Number.isFinite(count)) safe[key] = count;
  }
  return safe;
}

function prune(questions: Record<string, number>, keep: number): Record<string, number> {
  const keys = Object.keys(questions);
  if (keys.length <= keep) return questions;
  const top = keys.sort((a, b) => (questions[b] ?? 0) - (questions[a] ?? 0)).slice(0, keep);
  const pruned: Record<string, number> = Object.create(null);
  for (const key of top) pruned[key] = questions[key]!;
  return pruned;
}

export async function recordOutcome(path: string, question: string, resolved: boolean): Promise<void> {
  const key = question.trim().toLowerCase();
  return updateJsonFile<MetricsData, void>(path, emptyMetrics(), (data) => {
    if (key) {
      const questions = safeQuestionMap(data.questions);
      questions[key] = (questions[key] ?? 0) + 1;
      data.questions = Object.keys(questions).length > MAX_TRACKED_QUESTIONS
        ? prune(questions, MAX_TRACKED_QUESTIONS)
        : questions;
    }
    if (resolved) data.resolved += 1;
    else data.escalated += 1;
    return { state: data, result: undefined };
  });
}

export async function buildReport(path: string, limit = 10): Promise<MetricsReport> {
  const data = await readJsonFile<MetricsData>(path, emptyMetrics());
  const total = data.resolved + data.escalated;
  const topQuestions = Object.entries(data.questions)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([question, count]) => ({ question, count }));
  return {
    totalQuestions: total,
    resolved: data.resolved,
    escalated: data.escalated,
    resolutionRate: total ? Number((data.resolved / total).toFixed(4)) : 0,
    topQuestions
  };
}
