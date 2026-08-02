import { randomUUID } from "node:crypto";
import { readJsonFile, updateJsonFile, withFileLock, writeJsonAtomic } from "../../core/src/io.js";
import type { Faq } from "./search.js";

export interface UnansweredEntry {
  id: string;
  question: string;
  count: number;
  firstSeenAt: string;
  lastSeenAt: string;
}

export async function recordUnanswered(path: string, question: string): Promise<UnansweredEntry> {
  const normalized = question.trim();
  const now = new Date().toISOString();
  return updateJsonFile<UnansweredEntry[], UnansweredEntry>(path, [], (entries) => {
    const existing = entries.find((entry) => entry.question.toLowerCase() === normalized.toLowerCase());
    if (existing) {
      existing.count += 1;
      existing.lastSeenAt = now;
      return { state: entries, result: existing };
    }
    const entry: UnansweredEntry = { id: randomUUID(), question: normalized, count: 1, firstSeenAt: now, lastSeenAt: now };
    return { state: [...entries, entry], result: entry };
  });
}

export async function listUnanswered(path: string): Promise<UnansweredEntry[]> {
  const entries = await readJsonFile<UnansweredEntry[]>(path, []);
  return [...entries].sort((a, b) => b.count - a.count);
}

export async function promoteUnanswered(unansweredPath: string, faqPath: string, id: string, faq: Faq): Promise<Faq[]> {
  if (!faq?.question || !faq.answer) throw new Error("faq deve conter question e answer");
  const normalized: Faq = {
    question: String(faq.question),
    answer: String(faq.answer),
    keywords: Array.isArray(faq.keywords) ? faq.keywords.map(String) : [],
    ...(faq.category === undefined ? {} : { category: String(faq.category) })
  };
  return withFileLock(unansweredPath, async () => {
    const entries = await readJsonFile<UnansweredEntry[]>(unansweredPath, []);
    const remaining = entries.filter((entry) => entry.id !== id);
    if (remaining.length === entries.length) throw new Error("Pergunta não encontrada na fila de triagem");
    const faqs = await updateJsonFile<Faq[], Faq[]>(faqPath, [], (current) => {
      const next = [...current, normalized];
      return { state: next, result: next };
    });
    await writeJsonAtomic(unansweredPath, remaining);
    return faqs;
  });
}
