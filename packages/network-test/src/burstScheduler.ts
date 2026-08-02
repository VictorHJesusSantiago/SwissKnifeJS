import { CronExpressionParser } from "cron-parser";

export interface BurstSchedulerOptions {
  cronExpression: string;
  task: () => Promise<void> | void;
  maxRuns?: number;
  currentDate?: Date;
  onError?: (error: unknown) => void;
}

export function computeNextRun(cronExpression: string, currentDate: Date = new Date()): Date {
  const interval = CronExpressionParser.parse(cronExpression, { currentDate });
  return interval.next().toDate();
}

export function computeNextRuns(cronExpression: string, count: number, currentDate: Date = new Date()): Date[] {
  const interval = CronExpressionParser.parse(cronExpression, { currentDate });
  const dates: Date[] = [];
  for (let index = 0; index < count; index += 1) dates.push(interval.next().toDate());
  return dates;
}

export interface BurstSchedulerHandle {
  stop: () => void;
  runsCompleted: () => number;
}

export function startBurstScheduler(options: BurstSchedulerOptions): BurstSchedulerHandle {
  const { cronExpression, task, maxRuns, onError } = options;
  let runs = 0;
  let stopped = false;
  let timer: NodeJS.Timeout | undefined;

  const scheduleNext = () => {
    if (stopped) return;
    if (maxRuns !== undefined && runs >= maxRuns) return;
    const next = computeNextRun(cronExpression, options.currentDate ?? new Date());
    const delayMs = Math.max(0, next.getTime() - Date.now());
    timer = setTimeout(async () => {
      if (stopped) return;
      try {
        await task();
      } catch (error) {
        onError?.(error);
      }
      runs += 1;
      scheduleNext();
    }, delayMs);
  };

  scheduleNext();

  return {
    stop: () => { stopped = true; if (timer) clearTimeout(timer); },
    runsCompleted: () => runs
  };
}
