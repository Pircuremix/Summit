'use strict';
const $=s=>document.querySelector(s), main=$('main'), ms=86400000;
let data, days, bank, events, done, notes, labs, answers, historyById, exam, weights, domains, upcoming;
let current='Today', actions=[], busy=false, filter=0, mode='Mixed', quiz, selection, recent=[];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const tag=t=>'<div class="tag">'+t+'</div>';
const row=(a,b)=>'<div class="row"><div>'+a+'</div><div>'+b+'</div></div>';
const progress=(x,n)=>'<progress aria-label="Progress" value="'+x+'" max="'+n+'"></progress>';
const percent=(x,n)=>n?Math.round(100*x/n)+'%':'—';
const link=([title,url])=>'<a target="_blank" rel="noreferrer" href="'+esc(url)+'">'+esc(title)+'</a>';
const nextDay=()=>days.find(d=>!done.has(d.day))||days[99];
const button=(label,action,style='')=>'<button class="'+style+'" data-act="'+(actions.push(action)-1)+'">'+label+'</button>';
const primary=(label,fn)=>button(label,fn,'primary');
const pages={'Today':home,'Course':course,'Practice':practice,'Review':review,'Labs':labPage,'Library':library};
function dateString(date=new Date()){
  return new Date(date-date.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
function derive(){
  done=new Set(); notes={}; labs=new Set(); answers=[];historyById={};exam='';
  for(const e of events){
    if(e.kind==='complete')done.add(+e.key);
    if(e.kind==='note')notes[e.key]=e.value;
    if(e.kind==='lab')labs.add(+e.key);
    if(e.kind==='exam')exam=e.value;
    if(e.kind==='answer'){
      answers.push(e);
      (historyById[e.key]??=[]).push(e);
    }
  }
  upcoming=(exam||dateString())>='2027-04-15';
  weights=upcoming?[13.6,12,12.8,12.8,13.6,11.2,12.8,11.2]:[16,10,13,13,13,12,13,10];
  domains=[...data.domains];
  if(upcoming)domains[0]='Security Governance and Risk Management';
}
const right=e=>bank[e.key].answer===e.value;
const score=list=>percent(list.filter(right).length,list.length);
function due(){
  return Object.entries(historyById).map(([id,h])=>{
    let streak=0;
    for(let i=h.length-1;i>=0&&right(h[i]);i--)streak++;
    const last=h.at(-1), step=[0,1,3,7,14,30][Math.min(streak,5)];
    const since=events.filter(e=>e.kind==="complete"&&e.at>last.at&&+e.key!==bank[id].day).length;
    return {id,delay:Math.max(since,(Date.now()-last.at)/ms)-step};
  }).filter(x=>x.delay>=0).sort((a,b)=>b.delay-a.delay).map(x=>x.id);
}
async function log(kind,key,value){
  const e={v:1,id:crypto.randomUUID().replaceAll('-',''),at:Date.now(),kind,key:String(key),value};
  const res=await fetch('event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(e)});
  if(!res.ok)throw Error('Save failed. Check disk space and sync folder access, then reload.');
  events.push(e);derive();
}
function start(page){
  current=page;actions=[];
  $('nav').innerHTML=Object.entries(pages).map(([name,fn])=>button(name,fn,name===page?'active':'')).join('');
  $('#xp').textContent='✦  '+(done.size*100+labs.size*50+Object.values(historyById).filter(h=>h.some(right)).length*5)+' XP';
  $('footer').innerHTML='Summit '+data.version+'  ·  Independent CISSP study preview  ·  '+(data.shared?'Folder sync enabled':'Local progress')+'  ·  '+(upcoming?'2027':'2024')+' outline  ·  '+button('Exam settings',library,'link');
}
function show(html,focus=false){
  main.innerHTML=focus?'<div class="focus">'+html+'</div>':html;
  window.scrollTo(0,0);
}
document.addEventListener('click',async event=>{
  const el=event.target.closest('[data-act]');
  if(!el||busy)return;
  busy=true;
  try{await actions[el.dataset.act]()}catch(err){$('#error').textContent=err.message}
  finally{busy=false}
});
function home(){
  start('Today');
  const d=nextDay(), queue=due(), count=Object.keys(historyById).length;
  const awards=[['First ascent',done.size,1],['Ten days deep',done.size,10],['Field tested',labs.size,4],
    ['Across the map',new Set(days.filter(x=>done.has(x.day)).map(x=>x.domain)).size,8],['Summit',done.size,100]];
  show('<div class="hero"><div>'+tag('CISSP  /  Day '+String(d.day).padStart(2,'0')+' of 100')+
    '<h1>'+(done.size===100?'Course complete':d.title)+'</h1><p>'+domains[d.domain-1]+' · '+d.obj+'</p>'+
    primary(done.size===100?'Revisit day 100 →':notes[d.day]?'Resume lesson →':'Start lesson →',()=>lesson(d))+'</div></div>'+
    '<div class="stats">'+[['Days complete',done.size+' / 100'],['Due for review',queue.length],['Last 50 answers',score(answers.slice(-50))]].map(([label,val])=>'<article><small>'+label+'</small><b>'+val+'</b></article>').join('')+'</div>'+
    '<div class="grid"><article>'+tag('Daily plan')+row('<h2>Your next steps</h2>',button('All days',course,'link'))+progress(done.size,100)+
    [['Recall past lessons',queue.length?queue.length+' prompts ready':'Nothing due yet',queue.length?button('Review',review):'✓'],
     ['Study day '+d.day,'Five concepts and a decision',button('Open',()=>lesson(d))],
     ['Practice freely',count+' of 1,100 prompts seen',button('Practice',practice)]].map(([t,v,b])=>'<div class="line">'+row('<b>'+t+'</b><br><small>'+v+'</small>',b)+'</div>').join('')+
    '</article><article>'+tag('Milestones')+'<h2>Achievements</h2>'+awards.map(([t,v,n])=>'<div class="line">'+row((v>=n?'<span class="good">◆</span> ':'◇ ')+t,'<small>'+Math.min(v,n)+' / '+n+'</small>')+'</div>').join('')+'</article></div>');
}
function course(){
  start('Course');
  show(tag('CISSP · '+(upcoming?'2027':'2024')+' weights')+'<h1>100-day course</h1><p>Choose any day. Take extra time or finish several in one sitting. Percentages show exam weights.</p>'+
    domains.map((name,i)=>'<section>'+row('<h2>'+(i+1)+' · '+name+'</h2>',weights[i]+'%')+
    '<div class="days">'+days.filter(d=>d.domain===i+1).map(d=>button('<small>'+(done.has(d.day)?'✓ Complete · ':'')+'Day '+d.day+'</small>'+d.title,()=>lesson(d),done.has(d.day)?'good':'')).join('')+'</div></section>').join(''));
}
function lesson(d,reveal=false){
  start('Course');
  const prev=days[d.day-2], n=d.day;
  show(tag('Day '+n+'  /  Objective '+d.obj)+'<h1>'+d.title+'</h1>'+
    (prev?'<details><summary>Warm-up · Recall '+prev.title+'</summary>Explain '+prev.terms[0][0]+' from memory.<details><summary>Compare with yesterday</summary>'+prev.terms[0][1]+'. '+prev.why+'</details></details>':'')+
    '<article>'+tag('01 · Predict')+'<h2>'+d.case+'</h2><p>Decide what matters most. Explain your choice and what would change it.</p>'+
    '<label for="note">Your reasoning</label><textarea maxlength="3000" id="note" placeholder="I would choose … because …">'+esc(notes[n]||'')+'</textarea>'+
    (reveal?'':primary('Save & study concepts',async()=>{await log('note',n,$('#note').value);lesson(d,true)}))+'</article>'+
    (reveal?'<article>'+tag('02 · Distinguish')+'<p>Cover each definition. Say it aloud, then check. Which alternative would be right in a different situation?</p>'+
      d.terms.map(([t,v])=>'<div class="line"><b>'+t+'</b><br>'+v+'</div>').join('')+
      '<aside>Close your notes for the next step. Resolve the case, then retrieve all five concepts. Misses return at the end.</aside>'+
      primary('Begin checkpoint →',async()=>{if($('#note').value!==notes[n])await log('note',n,$('#note').value);
        begin([n+'.10',...shuffle([0,1,2,3,4]).map(i=>n+'.'+(i+(Math.random()<.5?5:0)))],n)})+'</article>':'')+
    '<details><summary>Domain reading</summary>'+data.sources.filter((s,i)=>s[2].includes(d.domain)&&(i>=5||i===+upcoming)).map(s=>'<p>'+link(s)+'</p>').join('')+'</details>',true);
}
function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function practice(){
  start('Practice');
  show(tag('Unlimited · Adaptive')+'<h1>Practice range</h1><p>100 original cases and 1,000 recall prompts from 500 concept pairs. This is practice, not a CAT score predictor.</p>'+
    '<article><label for="domain">Domain</label><select id="domain">'+['All domains',...domains].map((name,i)=>'<option value="'+i+'" '+(filter===i?'selected':'')+'>'+name+'</option>').join('')+'</select><p></p>'+
    '<label for="mode">Question type</label><select id="mode">'+['Mixed','Case','Recall'].map(m=>'<option '+(m===mode?'selected':'')+'>'+m+'</option>').join('')+'</select>'+
    '<aside>Misses and due prompts get more practice. Unseen questions receive extra weight. Mixed mode balances cases and recall.</aside>'+
    primary('Start practice →',()=>{filter=+$('#domain').value;mode=$('#mode').value;begin(null,0)})+'</article>'+
    '<article><h2>Accuracy by domain</h2>'+domains.map((name,i)=>{const list=answers.filter(e=>bank[e.key].domain===i+1);return '<div class="line">'+row(name,'<small>'+list.length+' answers · '+score(list)+'</small>')+'</div>'}).join('')+'</article>');
}
function review(){
  start('Review');
  const ids=due();
  show(tag('Spaced retrieval')+'<h1>'+ids.length+' due for review</h1><p>Misses are due immediately. Correct responses move to 1, 3, 7, 14 and 30 days. Completing new study days also advances the schedule.</p>'+
    (ids.length?primary('Review '+Math.min(20,ids.length)+' prompts',()=>begin(ids.slice(0,20),0)):button('Open practice',practice))+
    '<p></p><h2>Study journal</h2>'+days.filter(d=>notes[d.day]||done.has(d.day)).reverse().map(d=>'<details><summary>Day '+d.day+' · '+d.title+'</summary><p>'+esc(notes[d.day]||'')+'</p><aside>'+d.why+'</aside>'+button('Revisit',()=>lesson(d))+'</details>').join(''));
}
function pick(){
  const ready=new Set(due());
  let best, max=-1;
  const kind=mode==='Mixed'?(Math.random()<.5?'Case':'Recall'):mode;
  for(const q of Object.values(bank)){
    if((filter&&q.domain!==filter)||q.kind!==kind||recent.includes(q.id))continue;
    const h=historyById[q.id]||[];
    const priority=(!h.length?4:ready.has(q.id)?right(h.at(-1))?5:10:1)/(1+h.length*.1);
    const weight=priority*weights[q.domain-1]/days.filter(d=>d.domain===q.domain).length;
    const value=Math.random()**(1/weight);
    if(value>max){best=q.id;max=value}
  }
  return best;
}
function begin(queue,day){
  quiz={queue,day,attempts:0,hits:0};recent=[];next();
}
function next(){
  if(quiz.queue&&!quiz.queue.length)return finish();
  const id=quiz.queue?quiz.queue.shift():pick();
  recent=[...recent.slice(-4),id];selection=null;quiz.q=bank[id];
  quiz.options=shuffle(Object.keys(quiz.q.choices));question();
}
function question(){
  const {day,queue,q,attempts,hits,options}=quiz;
  start(day?'Course':queue?'Review':'Practice');
  const correct=selection===q.answer;
  show(row(tag((day?'Day '+day:queue?'Review':'Practice')+' · '+q.kind+' · '+days[q.day-1].obj),button('End session',day?home:queue?review:practice,'link'))+
    '<article><small>'+hits+' correct / '+attempts+' attempts'+(queue?' · '+(queue.length+(selection?0:1))+' left':'')+'</small><h2>'+q.stem+'</h2>'+
    options.map((opt,i)=>button('<b>'+'ABCD'[i]+'</b>'+opt,async()=>{
      if(selection)return;
      await log('answer',q.id,opt);selection=opt;quiz.attempts++;
      if(opt===q.answer)quiz.hits++;else if(queue)queue.push(q.id);
      question();
    },'option'+(selection?(opt===q.answer?' correct':opt===selection?' wrong':''):' '))).join('')+
    (selection?'<aside><b class="'+(correct?'good':'bad')+'">'+(correct?'Correct':'Review this')+' · '+q.answer+'</b><p>'+q.why+'</p>'+
      (!correct?'<p>Your choice · '+selection+' — '+q.choices[selection]+'</p>':'')+
      '<details><summary>Compare all options</summary>'+options.map(o=>'<p>'+o+' — '+q.choices[o]+'</p>').join('')+'</details></aside>'+
      primary(queue&&!queue.length?'Finish →':'Next question →',next):'')+
    '</article><small>Item '+q.id+' · '+days[q.day-1].title+'</small>',true);
}
async function finish(){
  const n=quiz.day,d=days[n-1];
  if(n&&!done.has(n))await log('complete',n,true);
  start(n?'Course':'Review');
  show('<article>'+tag('Checkpoint complete')+'<h1>'+(n?'Day '+n+' complete':'Review complete')+'</h1><p>'+quiz.hits+' correct in '+quiz.attempts+' attempts. '+done.size+' of 100 days completed.</p>'+
    (d?'<aside>'+d.why+'</aside><p>Teach it back. Give a different example where '+d.terms[1][0]+' matters and explain how you would verify it.</p>':'')+
    (data.labs.some(l=>l[0]===n)?button('Try related lab',labPage)+' ':'')+
    (n&&done.size<100?primary('Continue to day '+nextDay().day,()=>lesson(nextDay())):'')+' '+button('Dashboard',home)+'</article>',true);
}
function labPage(){
  start('Labs');
  show(tag('Applied practice')+'<h1>Decision labs</h1><p>Use a scratchpad. Enter whole numbers without units. Each solved lab earns 50 XP once.</p>'+
  data.labs.map(([n,title,prompt,value,why])=>'<article>'+tag('Day '+n+(labs.has(n)?' · Complete':''))+'<h2>'+title+'</h2><p>'+prompt+'</p>'+
    '<input aria-label="'+title+'" type="number" id="lab'+n+'"> '+
    button('Check answer',async()=>{const input=$('#lab'+n);if(!input.value)return;
      if(+input.value===value){if(!labs.has(n))await log('lab',n,value);labPage();$('#lab'+n).scrollIntoView({block:'center'})}
      else $('#feedback'+n).textContent='Try again. Check the time units and the denominator.'})+
    '<div role="status" id="feedback'+n+'"></div>'+(labs.has(n)?'<aside>'+why+'</aside>':'<details><summary>Show solution</summary>'+why+'</details>')+'</article>').join(''));
}
function library(){
  start('Library');
  show(tag('CISSP · Independent study')+'<h1>Exam & resources</h1><article><label for="date">Target exam date</label>'+
    '<input type="date" id="date" value="'+(exam||dateString())+'"> '+primary('Apply date',async()=>{if($('#date').value){await log('exam','date',$('#date').value);library()}})+
    '<aside>Using the '+(upcoming?'April 15, 2027':'April 15, 2024')+' outline weights. The new weights begin April 15, 2027. Both tracks share the same lessons. Until you set a date, the app uses today.</aside>'+
    '<p>Computerized adaptive testing · 3 hours · 100–150 items · multiple choice and advanced formats · 700 of 1,000 scaled points. Practice percentages do not convert to that score.</p>'+
    '<p>Outline checked December 27, 2026. Preview coverage is partial. Objective 3.7 is reserved for external reading. Use the official outline as your checklist and confirm exam and eligibility requirements with ISC2.</p></article>'+
    '<article><h2>Source shelf</h2><p>Open online for official material and further reading. Domain links are reading guides, not verification of every individual answer.</p>'+
    data.sources.map(s=>'<div class="line">'+link(s)+'</div>').join('')+'</article>'+
    '<article><h2>Progress & sync</h2><p>'+(data.shared?'Folder sync is enabled. Reload to merge events.':'Stored locally under ~/.local/share/summit by default. Set SUMMIT_SYNC to a private synced folder before launch to merge across devices.')+'</p>'+
    button('Reload progress',()=>location.reload())+'</article>');
}
fetch('data').then(async r=>{
  data=await r.json();if(!r.ok)throw Error(data);
  ({days,bank,events}=data);derive();home();
}).catch(err=>main.textContent='Could not load study data. '+err.message);
