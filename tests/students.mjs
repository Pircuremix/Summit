import assert from 'node:assert/strict';
import {initialize,model as m,due} from '../ui/model.mjs';
import {day} from '../packages/learning-engine/engine.mjs';
import {recommendNext,repair} from '../packages/learning-engine/tutor.mjs';

// Synthetic behavior probes. No scores or estimates are derived from real students.
export function simulate(payload){
  const profiles={
    beginner:()=>.32, professional:()=>.9, technical:q=>q.domain===1 ? .35 : .85,
    manager:q=>q.domain===1 ? .9 : .48, fast:(_,i)=>Math.min(.95,.3+i/60),
    slow:(_,i)=>Math.min(.8,.3+i/250), guesser:()=>.25, overconfident:()=>.4,
    forgetful:(_,i)=>i%4===0 ? .25 : .7, memorizer:q=>m.history[q.id]?.length ? .97 : .3,
    irregular:()=>.55, returning:()=>.68, completion:()=>.5, fatigued:(_,i)=>.9-(i%20)/30,
  };
  const length=process.env.SUMMIT_LONG_TEST ? 715 : 100;
  for(const [name,rate] of Object.entries(profiles)){
    initialize({...payload,events:[]});
    let seed=1927, now=Date.UTC(2026,0,1), pending=[];
    const random=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
    for(let i=0;i<length;i++){
      now+=name==='returning' && i===40 ? 30*day : name==='irregular' ? Math.floor(random()*3)*day :
        (i%10===0 ? day : 5000);
      const step=pending.shift()??recommendNext(m,due(now),now);
      const q=m.bank[step.key];
      assert.ok(q && q.id===step.key);
      const options=Object.keys(q.choices).filter(x=>x!==q.answer);
      const value=random()<rate(q,i) ? q.answer : options[Math.floor(random()*3)];
      if(value!==q.answer) pending=repair(m,q,value,pending);
      assert.ok(pending.length<=12);
      const e={id:name+i,key:q.id,value,at:now,kind:'answer'};
      if(name==='overconfident') m.ratings[e.id]={confidence:'high'};
      m.answers.push(e);
      (m.history[q.id]??=[]).push(e);
    }
    assert.equal(m.answers.length,length);
  }
  console.log('Tutor stress profiles passed',Object.keys(profiles).length*length,'responses');
}
