import assert from 'node:assert/strict';
import { initialize, model } from '../ui/model.mjs';
const size = 100000;
const bank = {},
  events = [];
for (let i = 0; i < size; i++) {
  const id = String(i) + '.1';
  bank[id] = { id, answer: 'a', domain: 1 + (i % 8), day: (i % 100) + 1, kind: 'Case' };
}
const now = Date.now();
for (let i = 0; i < 1000000; i++)
  events.push({ kind: 'answer', value: 'a', key: String(i % size) + '.1', at: now - i });
const t = performance.now();
initialize({
  bank,
  days: [],
  domains: Array(8).fill(''),
  profile: { editions: [{}, { date: '2027-04-15' }] },
  events,
});
assert.equal(model.answers.length, 1000000);
assert.equal(model.won.size, size);
console.log(
  'Synthetic 1M index',
  Math.round(performance.now() - t),
  'ms. Peak RSS',
  process.resourceUsage().maxRSS,
  'KiB',
);
