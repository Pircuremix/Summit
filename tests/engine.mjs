import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { graph, interval, recommend, day } from '../packages/learning-engine/engine.mjs';
import { initialize, model as m } from '../ui/model.mjs';
const payload = JSON.parse(
  execFileSync(
    'python3',
    [
      '-c',
      `import summit as s,json
print(json.dumps(dict(days=s.DAYS,bank=s.BANK,profile=s.PROFILE,domains=s.DOMAINS,events=[])))`,
    ],
    { maxBuffer: 4000000 },
  ),
);
initialize(payload);
const nodes = graph(m);
assert.equal(nodes.length, 500);
assert.equal(new Set(nodes.flatMap((n) => n.keys)).size, 1200);
for (const n of nodes) {
  assert.equal(n.prerequisites.length, 2);
  assert.ok(n.keys.includes(recommend([n])[0]));
}
for (let streak = 1; streak < 100; streak++) {
  assert.ok(interval(streak, 'high') >= interval(streak - 1, 'high'));
  assert.ok(interval(streak, 'low') <= interval(streak, 'high'));
}
const now = Date.now();
const [a, b] = nodes[0].keys;
const win = (key, id, at) => ({ id, at, key, kind: 'answer', value: m.bank[key].answer });
const events = [win(a, 'a', now - day), win(b, 'b', now)];
initialize({ ...payload, events });
const status = (t) => graph(m, t).find((n) => n.keys.includes(a));
assert.equal(status(now).rank, 'Mastered');
assert.equal(status(now + day * 31).rank, 'Refresh');
initialize({
  ...payload,
  events: [
    ...events,
    { ...win(a, 'c', now), value: 'miss' },
    { kind: 'rating', value: { answer: 'c', confidence: 'high' } },
  ],
});
assert.equal(status(now).confused, 1);
assert.equal(status(now).rank, 'Revisit');
assert.ok(status(now).prerequisites.includes(recommend(graph(m))[0]));
console.log('Graph, delayed retrieval and scheduling invariants passed');
import {confusions,remediate,reviewDelay} from '../packages/learning-engine/engine.mjs';
const wrong=Object.keys(m.bank[a].choices).find(v=>v!==m.bank[a].answer);
initialize({...payload,events:[1,2].map(at=>({...win(a,'miss'+at,at),value:wrong}))});
const pair=confusions(m)[0];
assert.equal(pair.count,2);
assert.equal(new Set(remediate(m,pair)).size,4);
let seed=42;
for(let test=0;test<500;test++){
  seed=(seed*1664525+1013904223)>>>0;
  const count=1+seed%40;
  const list=Array.from({length:count},(_,i)=>win(a,'k'+i,i*(seed%3)*day));
  const delay=reviewDelay(list,{},m.bank[a].answer);
  assert.ok(delay>0 && delay<=90);
  assert.ok(reviewDelay(list,{[list.at(-1).id]:{confidence:'low'}},m.bank[a].answer)<=delay);
  list.at(-1).value=wrong;
  assert.equal(reviewDelay(list,{},m.bank[a].answer),0);
}

// A displayed term's position is unrelated to the immutable bank ID.
for (const node of nodes) {
  const terms=m.days[node.day-1].terms;
  const expected=terms.find(t=>t[0]===node.term);
  assert.equal(m.bank[node.id].answer,node.term);
  for(const chosen of terms.filter(t=>t!==expected)){
    const ids=remediate(m,{day:node.day,expected,chosen});
    assert.deepEqual(ids.slice(0,2).map(k=>m.bank[k].answer),[expected[0],chosen[0]]);
  }
}
import {oppositeForms,mixedCases} from '../packages/learning-engine/engine.mjs';
initialize({...payload,events:[win('1.0','one',now-day),win('2.6','two',now-day),
  win('3.0','three',now-5), {...win('4.2','four',now-day),value: 'wrong'}]});
assert.deepEqual(oppositeForms(m,now),['1.5','2.1']);
initialize({...payload,events:[...m.days.map(d=>({kind:'complete',key:String(d.day)})),
  {...win('2.11','miss',now),value:'wrong'}]});
const mix=mixedCases(m);
assert.equal(mix.length,10);
assert.equal(mix[0],'2.11');
assert.equal(new Set(mix.slice(0,8).map(k=>m.bank[k].domain)).size,8);
console.log('500 stable concept IDs, 2,000 directed repairs, delayed reversals and case mix passed');

const {bookScore} = await import('../ui/books.mjs');
const plan = m.days[0].knowledge.books;
assert.equal(bookScore(plan,'[Books 1] 0/12'),0);
assert.equal(bookScore(plan,'notes\n[Books 1] 1/12\n[Books 1] 12/12'),12);
for (const entry of ['[Books 1] 13/12','[Books 2] 9/12','[Books 1] 9/10','[Books 1] -1/12','9/12']) {
  assert.equal(bookScore(plan,entry),null);
}

import {cards,firstAttempts,compare} from '../ui/academy.mjs';
import {exercises} from '../ui/drills.mjs';
assert.deepEqual([1,2,3,4,5,6,7,8].map(n=>interval(n)),[1,3,7,14,30,60,90,90]);
const streak=Array.from({length:7},(_,i)=>win(a,'streak'+i,day*i));
assert.equal(reviewDelay(streak,{},m.bank[a].answer),90);
assert.equal(reviewDelay(streak.map(e=>({...e,at:day})),{},m.bank[a].answer),1);
assert.equal(cards({...m.days[0],coach:undefined}).length,0);
const all=m.days.flatMap(exercises);
assert.equal(all.length,4000);
assert.equal(new Set(all.map(x=>x.id)).size,4000);
assert.equal(new Set(all.map(x=>x.cue)).size,4000);
for(const x of all) assert.ok(x.options.has(x.answer) && x.options.size>=5);
assert.equal(m.days.flatMap(cards).length,3000);
const trials=[];
for(const d of m.days) {
  assert.equal((compare(d).match(/Check the distinction/g)||[]).length,10);
  assert.equal(cards(d).length,30);
  const i=Object.keys(d.final.choices).indexOf(d.final.answer);
  trials.push({kind:'journal',key:String(d.day),value:'[Final '+d.finalCode+'] '+i+' high 4200'});
}
assert.equal(firstAttempts(m.days, trials).size,100);
assert.ok([...firstAttempts(m.days,[...trials,...trials.map(e=>({...e,value:e.value.replace(/\] \d /,'] 0 ')}))]).values()].every(a=>a.hit));
assert.equal(firstAttempts(m.days,[{...trials[0],key:'2'}]).size,0);
console.log('Academy range, session spacing, held-out answers and 4,000 generated exercise checks passed');
