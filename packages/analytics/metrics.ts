import type { Model, Answer } from '../contracts/model';
export function summary(m: Model, events: Answer[]) {
  let correct = 0,
    confidentErrors = 0,
    timed = 0,
    elapsed = 0;
  const confidence: Record<string, number[]> = { low: [0, 0], medium: [0, 0], high: [0, 0] };
  const sessions = new Map<string, Answer[]>();
  const gaps = new Map<string, number>();
  const intervals = [0, 1, 3, 7, 14, 30].map((days) => ({ days, hits: 0, total: 0 }));
  for (const event of events) {
    const hit = Number(m.bank[event.key].answer === event.value);
    correct += hit;
    const prior = gaps.get(event.key);
    if (prior !== undefined) {
      const bucket = intervals.filter((b) => b.days <= (event.at - prior) / 86400000).at(-1);
      if (bucket) {
        bucket.total++;
        bucket.hits += hit;
      }
    }
    gaps.set(event.key, event.at);
    const rating = m.ratings[event.id];
    if (!rating) continue;
    const { ms, confidence: level, session } = rating;
    if (level === 'high' && !hit) confidentErrors++;
    if (confidence[level]) {
      confidence[level][0] += hit;
      confidence[level][1]++;
    }
    elapsed += ms;
    timed++;
    if (!sessions.has(session)) sessions.set(session, []);
    sessions.get(session)!.push(event);
  }
  return {
    correct,
    confidentErrors,
    confidence,
    sessions,
    intervals,
    seconds: timed ? Math.round(elapsed / timed / 1000) : null,
  };
}
export const rate = (n: number, total: number) =>
  total ? Math.round((100 * n) / total) + '%' : '—';
