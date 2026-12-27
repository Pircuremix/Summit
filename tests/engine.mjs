import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {graph,interval,recommend,day} from '../packages/learning-engine/engine.mjs';
import {initialize,model as m} from '../ui/model.mjs';
const payload=JSON.parse(execFileSync('python3',['-c',`import summit as s,json
print(json.dumps(dict(days=s.DAYS,bank=s.BANK,profile=s.PROFILE,domains=s.DOMAINS,events=[])))`],{maxBuffer:4000000}));
initialize(payload);
const nodes=graph(m);
assert.equal(nodes.length,500);
assert.equal(new Set(nodes.flatMap(n=>n.keys)).size,1200);
for (const n of nodes) {
  assert.equal(n.prerequisites.length,2);
  assert.ok(n.keys.includes(recommend([n])[0]));
}
for(let streak=1;streak<100;streak++){
  assert.ok(interval(streak,'high')>=interval(streak-1,'high'));
  assert.ok(interval(streak,'low')<=interval(streak,'high'));
}
const now=Date.now();
const [a,b]=nodes[0].keys;
const win=(key,id,at)=>({id,at,key,kind:'answer',value:m.bank[key].answer});
const events=[win(a,'a',now-day),win(b,'b',now)];
initialize({...payload,events});
const status=(t)=>graph(m,t).find(n=>n.keys.includes(a));
assert.equal(status(now).rank,'Mastered');
assert.equal(status(now+day*31).rank,'Refresh');
initialize({...payload,events:[...events,{...win(a,'c',now),value:'miss'},{kind:'rating',value:{answer:'c',confidence:'high'}}]});
assert.equal(status(now).confused,1);
assert.equal(status(now).rank,'Revisit');
assert.ok(status(now).prerequisites.includes(recommend(graph(m))[0]));
console.log('Graph, delayed retrieval and scheduling invariants passed');
