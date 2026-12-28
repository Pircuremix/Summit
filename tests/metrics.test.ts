import { expect, it } from 'vitest';
import { rate, summary } from '../packages/analytics/metrics';
import type { Model } from '../packages/contracts/model';
it('separates elapsed time, delayed answers and confident errors', () => {
  const model = {
    bank: { a: { answer: 'yes' } },
    ratings: { first: { ms: 4000, confidence: 'high', session: 'one' } },
  } as unknown as Model;
  const s = summary(model, [
    { id: 'first', key: 'a', at: 1, value: 'no' },
    { id: 'next', key: 'a', at: 86400001, value: 'yes' },
  ]);
  expect(s.confidentErrors).toBe(1);
  expect(s.intervals[1].hits).toBe(1);
  expect(s.seconds).toBe(4);
  expect(rate(0, 0)).toBe('—');
});
