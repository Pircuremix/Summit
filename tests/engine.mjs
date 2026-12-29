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
assert.equal(new Set(nodes.flatMap((n) => n.keys)).size, 1500);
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

import {fit, repair, recommendNext, advanceTutor} from '../packages/learning-engine/tutor.mjs';
initialize({...payload,events:[]});
for(const q of m.items){
  for(const chosen of Object.keys(q.choices).filter(x=>x!==q.answer)){
    const plan=repair(m,q,chosen,[]);
    assert.deepEqual(plan.map(x=>x.phase),['contrast','concept','retry']);
    assert.equal(plan[2].key,q.id);
    assert.equal(new Set(plan.map(x=>x.key)).size,3);
    for(const [step,value] of [[plan[0],chosen],[plan[1],q.answer]]){
      const pair=m.days[q.day-1].terms.find(t=>t.includes(value));
      assert.ok(pair.includes(m.bank[step.key].answer));
    }
  }
}
let outstanding=[{key:'1.10',phase:'mix'}];
for(let i=0;i<200;i++){
  const q=m.bank[outstanding.shift().key];
  const choice=Object.keys(q.choices).filter(o=>o!==q.answer)[i%3];
  outstanding=repair(m,q,choice,outstanding);
  assert.ok(outstanding.length<=15);
  assert.equal(new Set(outstanding.map(step=>step.key)).size,outstanding.length);
  assert.equal(outstanding.at(-1).key,q.id);
}
assert.equal(advanceTutor(m,{pending:outstanding},[]).key,outstanding[0].key);
const studyItem=m.bank['1.0'];
const recentWin=win(studyItem.id,'win',now);
const recentMiss={...recentWin,value:'miss'};
assert.ok(fit(m,[recentWin],now)(m.bank['1.5'])>.5);
assert.ok(fit(m,[recentMiss],now)(m.bank['1.5'])<.5);
assert.ok(fit(m,[recentWin],now+90*day)(studyItem)<fit(m,[recentWin],now)(studyItem));
assert.equal(recommendNext(m,['1.10'],now).key,'1.10');
for(const future of [false,true]){
  m.future=future;
  m.answers=[];
  const domains=new Set();
  for(let i=0;i<100;i++){
    const {key}=recommendNext(m,[],now);
    assert.ok(!m.answers.slice(-16).some(e=>e.key===key));
    assert.ok(m.bank[key] && !key.includes('final'));
    domains.add(m.bank[key].domain);
    m.answers.push(win(key,'answer'+i,now));
  }
  assert.equal(domains.size,8);
}
console.log('Tutor checked all 4,500 wrong choices, nested misses, learning direction and both editions');

import {trace,estimate,adaptiveOrder} from '../packages/learning-engine/evidence.mjs';
initialize({...payload,events:[]});
const steps=[win('1.10','one',now),win('1.0','two',now+day),win('1.5','three',now+2*day)];
assert.equal(trace(m,steps,now+2*day).level,6);
assert.equal(trace(m,steps,now+365*day).level,3);
assert.equal(trace(m,steps.map(e=>({...e,at:now})),now).delays,0);
assert.equal(trace(m,[...steps,{...steps[2],value:'wrong'}],now+2*day).level,1);
assert.ok(estimate(m,steps).ability>0);
assert.ok(estimate(m,steps.map(e=>({...e,value:'wrong'}))).ability<0);

for (const {weights} of m.profile.editions){
  for (const perfect of [false,true]){
    const answers=[];
    let ids=m.domainItems.flatMap((pool,i)=>pool.slice(0,Math.ceil(weights[i]*1.5)).map(q=>q.id));
    while(answers.length<150){
      ids=adaptiveOrder(m,ids,answers,weights);
      if(ids.length===answers.length) break;
      const key=ids[answers.length];
      assert.ok(!answers.some(e=>e.key===key));
      answers.push({key,value:perfect||answers.length%2 ? m.bank[key].answer : 'miss'});
    }
    assert.ok(answers.length>=100 && answers.length<=150);
    assert.equal(perfect,answers.length===150);
    for(const [i,w] of weights.entries()){
      const n=answers.filter(e=>m.bank[e.key].domain===i+1).length;
      assert.ok(Math.abs(n-answers.length*w/100)<=2);
    }
  }
}
await import('./students.mjs').then(s=>s.simulate(payload));

import {leadership,decisionKeys} from '../packages/learning-engine/engine.mjs';
initialize({...payload,events:[]});
const round=leadership(m);
assert.equal(round.length,8);
assert.equal(new Set(round.map(id=>m.bank[id].day)).size,8);
const decision=m.bank['98.13'];
const wrongChoice=Object.keys(decision.choices).find(v=>v!==decision.answer);
initialize({...payload,events:[{...win(decision.id,'lead',now),value:wrongChoice}]});
assert.equal(leadership(m)[0],decision.id);
for(const d of m.days) {
  for(const qid of decisionKeys(m,d.day,[])) {
    const q=m.bank[qid];
    assert.equal(decisionKeys(m,d.day,[q.answer])[0],qid);
    assert.equal(q.kind,'Case');
    assert.notEqual(qid,d.final.id);
  }
}

const oldFinals=m.days.map((d,i)=>({...trials[i],value:trials[i].value.replace(d.finalCode,d.legacyCode)}));
assert.equal(firstAttempts(m.days,oldFinals).size,100);
const damaged='[Final '+m.days[0].legacyCode+'] incomplete\n';
assert.equal(firstAttempts(m.days,[{...trials[0],value:damaged+trials[0].value}]).size,1);
for (const d of m.days) {
  const ids = decisionKeys(m, d.day, []);
  assert.equal(ids.length, 5);
  assert.ok(!ids.includes(d.final.id));
  assert.deepEqual(new Set(ids.map(id => m.bank[id].answer)), new Set(d.terms.map(([term]) => term)));
}
