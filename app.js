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
const pages={'Today':home,'Course':course,'Practice':practice,'Review':review,'Goals':results,'Labs':labPage,'Library':library};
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
  upcoming=(exam||dateString())>=data.profile.editions[1].date;
  ({weights,domains}=edition());
}
function edition(){return data.profile.editions[+upcoming]}
function editionName(){return edition().date.slice(0,4)}
const right=e=>bank[e.key].answer===e.value;
const score=list=>percent(list.filter(right).length,list.length);
function due(){
  const completed=[...new Map(events.filter(e=>e.kind==="complete").reverse().map(e=>[e.key,e])).values()];
  return Object.entries(historyById).map(([id,h])=>{
    let streak=0;
    for(let i=h.length-1;i>=0&&right(h[i]);i--)streak++;
    const last=h.at(-1), step=[0,1,3,7,14,30][Math.min(streak,5)];
    const since=completed.filter(e=>e.at>last.at&&+e.key!==bank[id].day).length;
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
  $('footer').innerHTML='Summit '+data.version+'  ·  Independent '+data.profile.name+' study  ·  '+(data.shared?'Folder sync enabled':'Local progress')+'  ·  '+(editionName())+' outline  ·  '+button('Exam settings',library,'link');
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
  const awards=[['First ascent',done.size,1],['Ten days deep',done.size,10],['Field tested',labs.size,data.labs.length],
    ['Across the map',new Set(days.filter(x=>done.has(x.day)).map(x=>x.domain)).size,domains.length],['Summit',done.size,100]];
  show('<div class="hero"><div>'+tag(data.profile.name+'  /  Day '+String(d.day).padStart(2,'0')+' of 100')+
    '<h1>'+(done.size===100?'Course complete':d.title)+'</h1><p>'+domains[d.domain-1]+' · '+d.obj+'</p>'+
    primary(done.size===100?'Revisit day 100 →':notes[d.day]?'Resume lesson →':'Start lesson →',()=>lesson(d))+'</div></div>'+
    '<div class="stats">'+[['Days complete',done.size+' / 100'],['Due for review',queue.length],['Last 50 answers',score(answers.slice(-50))]].map(([label,val])=>'<article><small>'+label+'</small><b>'+val+'</b></article>').join('')+'</div>'+
    '<div class="grid"><article>'+tag('Daily plan')+row('<h2>Your next steps</h2>',button('All days',course,'link'))+progress(done.size,100)+
    [['Recall past lessons',queue.length?queue.length+' prompts ready':'Nothing due yet',queue.length?button('Review',review):'✓'],
     ['Study day '+d.day,'Five concepts and a decision',button('Open',()=>lesson(d))],
     ['Practice freely',count+' of 1,200 prompts seen',button('Practice',practice)]].map(([t,v,b])=>'<div class="line">'+row('<b>'+t+'</b><br><small>'+v+'</small>',b)+'</div>').join('')+
    '</article><article>'+tag('Milestones')+'<h2>Achievements</h2>'+awards.map(([t,v,n])=>'<div class="line">'+row((v>=n?'<span class="good">◆</span> ':'◇ ')+t,'<small>'+Math.min(v,n)+' / '+n+'</small>')+'</div>').join('')+'</article></div>');
}
function course(){
  start('Course');
  show(tag(data.profile.name+' · '+(editionName())+' weights')+'<h1>100-day course</h1><p>Choose any day. Take extra time or finish several in one sitting. Percentages show exam weights.</p>'+
    domains.map((name,i)=>'<section>'+row('<h2>'+(i+1)+' · '+name+'</h2>',weights[i]+'%')+
    '<div class="days">'+days.filter(d=>d.domain===i+1).map(d=>button('<small>'+(done.has(d.day)?'✓ Complete · ':'')+'Day '+d.day+(d.workshop?' · Exercise':'')+'</small>'+d.title,()=>lesson(d),done.has(d.day)?'good':'')).join('')+'</div></section>').join(''));
}
function lesson(d,reveal=false){
  start('Course');
  const prev=days[d.day-2], n=d.day;
  show(tag('Day '+n+'  /  Objective '+d.obj)+'<h1>'+d.title+'</h1>'+
    (prev?'<details><summary>Warm-up · Recall '+prev.title+'</summary>Explain '+prev.terms[0][0]+' from memory.<details><summary>Compare with yesterday</summary>'+prev.terms[0][1]+'. '+prev.why+'</details></details>':'')+
    '<article>'+tag('01 · Predict')+'<h2>'+d.case+'</h2><p>Decide what matters most. Explain your choice and what would change it.</p>'+
    '<label for="note">Your reasoning</label><textarea maxlength="3000" id="note" placeholder="I would choose … because …">'+esc(notes[n]||'')+'</textarea>'+
    (reveal?'':primary('Save & study concepts',async()=>{await log('note',n,$('#note').value);lesson(d,true)}))+'</article>'+
    (reveal?reflect(d)+'<article>'+tag('02 · Distinguish')+'<p>Cover each definition. Say it aloud, then check. Which alternative would be right in a different situation?</p>'+
      d.terms.map(([t,v])=>'<div class="line"><b>'+t+'</b><br>'+v+'</div>').join('')+
      '<aside>Close your notes for the next step. Resolve the case, retrieve five concepts, then decide a new case with different constraints. Misses return at the end.</aside>'+
      primary('Begin checkpoint →',async()=>{if($('#note').value!==notes[n])await log('note',n,$('#note').value);
        begin([n+'.10',...shuffle([0,1,2,3,4]).map(i=>n+'.'+(i+(Math.random()<.5?5:0))),n+'.11'],n)})+'</article>':'')+
    historyLesson(n)+(d.workshop?'<article>'+tag((editionName())+' · Field exercise')+'<h2>'+d.workshop[+upcoming][0]+'</h2><p>Write three actions in order. Identify the evidence you would need before closing the issue.</p><details><summary>Compare your plan</summary>'+d.workshop[+upcoming][1]+'</details></article>':'')+
    '<details><summary>Domain reading</summary>'+data.sources.filter((s,i)=>s[2].includes(d.domain)&&(i>=5||i===+upcoming)).map(s=>'<p>'+link(s)+'</p>').join('')+'</details>',true);
}
function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function practice(){
  start('Practice');
  show(tag('Unlimited · Adaptive')+'<h1>Practice range</h1><p>200 original cases and 1,000 recall prompts from 500 concept pairs. This is practice, not a CAT score predictor.</p>'+
    '<article><label for="domain">Domain</label><select id="domain">'+['All domains',...domains].map((name,i)=>'<option value="'+i+'" '+(filter===i?'selected':'')+'>'+name+'</option>').join('')+'</select><p></p>'+
    '<label for="mode">Question type</label><select id="mode">'+['Mixed','Case','Recall'].map(m=>'<option '+(m===mode?'selected':'')+'>'+m+'</option>').join('')+'</select>'+
    '<aside>Misses and due prompts get more practice. Unseen questions receive extra weight. Mixed mode balances cases and recall.</aside>'+
    primary('Start practice →',()=>{filter=+$('#domain').value;mode=$('#mode').value;begin(null,0)})+'</article>'+
    '<article><h2>Timed rehearsal</h2><p>All domains · '+(edition().size)+' questions · '+edition().minutes+' minutes. Uses the selected exam weights. Each answer is final. Review mistakes at the end. Refreshing closes the session.</p>'+button('Start timed rehearsal',beginExam)+'</article>'+
    '<article><h2>Accuracy by domain</h2>'+domains.map((name,i)=>{const list=answers.filter(e=>bank[e.key].domain===i+1);return '<div class="line">'+row(name,'<small>'+list.length+' answers · '+score(list)+'</small>')+'</div>'}).join('')+'</article>');
}
function review(){
  start('Review');
  const ids=due();
  show(tag('Spaced retrieval')+'<h1>'+ids.length+' due for review</h1><p>Misses are due immediately. Correct responses move to 1, 3, 7, 14 and 30 days. Completing new study days also advances the schedule.</p>'+
    (ids.length?primary('Review '+Math.min(20,ids.length)+' prompts',()=>begin(ids.slice(0,20),0)):button('Open practice',practice))+
    '<p></p><h2>Study journal</h2>'+days.filter(d=>notes[d.day]||done.has(d.day)).reverse().map(d=>'<details><summary>Day '+d.day+' · '+d.title+'</summary><p>'+esc(notes[d.day]||'')+'</p><aside>'+d.why+'<br><b>'+d.contrast+'</b></aside>'+button('Revisit',()=>lesson(d))+'</details>').join(''));
}
function pick(){
  const ready=new Set(due());
  const domainSizes=domains.map((_,i)=>days.filter(d=>d.domain===i+1).length);
  let best, max=-1;
  const kind=mode==='Mixed'?(Math.random()<.5?'Case':'Recall'):mode;
  for(const q of Object.values(bank)){
    if((filter&&q.domain!==filter)||q.kind!==kind||recent.includes(q.id))continue;
    const h=historyById[q.id]||[];
    const priority=(!h.length?4:ready.has(q.id)?right(h.at(-1))?5:10:1)/(1+h.length*.1);
    const weight=priority*weights[q.domain-1]/domainSizes[q.domain-1];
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
      '<details><summary>Compare all options</summary>'+options.map(o=>'<p>'+o+' — '+q.choices[o]+'</p>').join('')+'</details>'+reading(days[q.day-1])+'</aside>'+
      primary(queue&&!queue.length?'Finish →':'Next question →',next):'')+
    '</article><small>Item '+q.id+' · '+days[q.day-1].title+'</small>',true);
}
async function finish(){
  const n=quiz.day,d=days[n-1];
  if(n&&!done.has(n))await log('complete',n,true);
  start(n?'Course':'Review');
  show('<article>'+tag('Checkpoint complete')+'<h1>'+(n?'Day '+n+' complete':'Review complete')+'</h1><p>'+quiz.hits+' correct in '+quiz.attempts+' attempts. '+done.size+' of 100 days completed.</p>'+
    (d?'<aside>'+d.why+'</aside><h3>When the answer changes</h3><p>'+d.contrast+'</p><p>'+bank[n+'.11'].why+'</p><p>Teach it back. Give a different example where '+d.terms[1][0]+' matters and explain how you would verify it.</p>':'')+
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
  show(tag(data.profile.name+' · Independent study')+'<h1>Exam & resources</h1><article><label for="date">Target exam date</label>'+
    '<input type="date" id="date" value="'+(exam||dateString())+'"> '+primary('Apply date',async()=>{if($('#date').value){await log('exam','date',$('#date').value);library()}})+
    '<aside>Using the '+new Date(edition().date+'T00:00:00').toLocaleDateString('en-US',{month:'long',year:'numeric',day:'numeric'})+' outline weights. Until you set a date, the app uses today.</aside>'+
    '<p>'+data.profile.format+' Practice percentages do not convert to a scaled score.</p>'+
    '<p>'+data.profile.notice+'</p></article>'+
    '<article><h2>Source shelf</h2><p>Open online for official material and further reading. Domain links are reading guides, not verification of every individual answer.</p>'+
    data.sources.map(s=>'<div class="line">'+link(s)+'</div>').join('')+'</article>'+
    '<article><h2>Progress & sync</h2><p>'+(data.shared?'Folder sync is enabled. Reload to merge events.':'Stored locally under ~/.local/share/summit by default. Set SUMMIT_SYNC to a private synced folder before launch to merge across devices.')+'</p>'+
    button('Reload progress',()=>location.reload())+'</article>');
}
fetch('data').then(async r=>{
  data=await r.json();if(!r.ok)throw Error(data);
  ({days,bank,events}=data);derive();if(typeof document!=='undefined')document.title='Summit · '+data.profile.name;home();
}).catch(err=>main.textContent='Could not load study data. '+err.message);

// Fixed-length rehearsal. No adaptive stopping or conversion to a scaled score.
let run=null, clock;
function examPool(){
  const size=edition().size;
  return shuffle(domains.flatMap((name,i)=>{
    const pool=Object.values(bank).filter(q=>q.domain===i+1);
    const n=Math.round(weights[i]*size/100);
    const cases=shuffle(pool.filter(q=>q.kind==='Case')).slice(0,n);
    const recalled=shuffle(pool.filter(q=>+q.id.split('.')[1]<5 && !q.id.endsWith('.0')));
    return [...cases,...recalled.slice(0,n-cases.length)].map(q=>q.id);
  }));
}
function beginExam(){
  run={ids:examPool(),results:[],end:Date.now()+edition().minutes*60000};
  examQuestion();
}
function examQuestion(){
  clearInterval(clock);
  if(run.results.length===run.ids.length || Date.now()>=run.end)return report();
  start('Practice');
  const q=bank[run.ids[run.results.length]];
  $('nav').innerHTML='Timed rehearsal';
  $('footer').innerHTML='Each choice is final. Feedback appears at the end. Leaving the page ends this session.';
  show(row(tag('Question '+(run.results.length+1)+' / '+run.ids.length),'<b id="clock"></b>')+
    progress(run.results.length,run.ids.length)+'<article><h2>'+q.stem+'</h2>'+
    shuffle(Object.keys(q.choices)).map((v,i)=>button('<b>'+'ABCD'[i]+'</b>'+v,async()=>{
      if(Date.now()>=run.end)return report();
      await log('answer',q.id,v);
      run.results.push({key:q.id,value:v});
      examQuestion();
    },'option')).join('')+'</article>'+button('End and score',report),true);
  function tick(){
    const t=Math.max(0,Math.ceil((run.end-Date.now())/1000));
    $('#clock').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
    if(!t&&!busy)report();
  }
  clock=setInterval(tick,1000);tick();
}
function report(){
  clearInterval(clock);
  start('Practice');
  const list=run.results, misses=list.filter(e=>!right(e));
  show(tag('Practice report')+'<h1>'+list.filter(right).length+' correct out of '+run.ids.length+'</h1><p>'+
    misses.length+' incorrect · '+(run.ids.length-list.length)+' unanswered. This fixed set has no scaled passing score.</p>'+
    '<article>'+domains.map((name,i)=>{
      const subset=list.filter(e=>bank[e.key].domain===i+1);
      return '<div class="line">'+row(name,subset.filter(right).length+' / '+run.ids.filter(k=>bank[k].domain===i+1).length)+'</div>';
    }).join('')+'</article>'+button('Back to practice',practice)+' '+
    (misses.length?primary('Retry missed questions',()=>begin(misses.map(e=>e.key),0)):'')+
    '<p></p>'+misses.map(e=>{const q=bank[e.key];return '<details><summary>'+q.stem+'</summary><p>Your choice · '+e.value+' — '+q.choices[e.value]+'</p><aside>'+q.answer+' · '+q.why+'</aside>'+button('Study day '+q.day,()=>lesson(days[q.day-1]))+'</details>'}).join(''),true);
}

function reading(d){
  const p=data.profile;
  return '<small>'+link(['Objective '+d.obj,data.sources[+upcoming][1]])+' · '+
    link([p.reading+' '+d.reading,data.sources[p.readingIndex][1]])+'</small>';
}
function historyLesson(n){
  return data.profile.history.filter(([ids])=>ids.includes(n)).map(([,name,summary,prompt,solution,url])=>
    '<article>'+tag('Incident study')+'<h2>'+link([name,url])+'</h2><p>'+summary+'</p><b>'+prompt+'</b>'+
    '<details><summary>Compare with a possible response</summary>'+solution+'</details></article>').join('');
}
function reflect(d){
  const text=(notes[d.day]||'').toLowerCase();
  const mentioned=d.terms.filter(([term])=>text.includes(term.toLowerCase())).map(([term])=>term);
  return '<aside>'+tag('Check your reasoning')+
    (mentioned.length?'Terms you named · '+mentioned.join(', '):'Try naming the one principle that best explains your decision.')+
    '<p>Which fact in the prompt makes your strongest alternative less appropriate? What evidence would change your mind?</p>'+
    '<details><summary>Worked decision</summary><b>'+bank[d.day+'.10'].answer+'</b><p>'+d.why+'</p>'+
    '<p>Use this as a comparison. Term matching cannot grade your reasoning.</p>'+reading(d)+'</details></aside>';
}
function results(){
  start('Goals');
  const first=Object.values(historyById).map(h=>h[0]);
  const unique=first.filter(right).length;
  const now=Date.now();
  const period=daysBack=>new Set(answers.filter(e=>now-e.at<daysBack*ms).map(e=>e.key)).size;
  const recovered=Object.values(historyById).filter(h=>!right(h[0])&&right(h.at(-1))).length;
  const sustained=h=>h?.length>1&&right(h.at(-1))&&h.slice(0,-1).some(e=>right(e)&&h.at(-1).at-e.at>=ms);
  const achievements=[
    ['Daily recall',period(1),10],['Weekly variety',period(7),50],['Correct on first sight',unique,100],
    ['Learn from mistakes',recovered,10],['Lab collection',labs.size,data.labs.length],
    ['Full course',done.size,100],['Every prompt',first.length,Object.keys(bank).length]
  ];
  const byDomain=domains.map((name,i)=>{
    const items=first.filter(e=>bank[e.key].domain===i+1);
    const all=days.filter(d=>d.domain===i+1);
    const clear=all.filter(d=>done.has(d.day)).length;
    const shaky=items.filter(e=>!right(historyById[e.key].at(-1)));
    const retained=items.filter(e=>sustained(historyById[e.key])).length;
    const challenge=shuffle(Object.keys(bank).filter(id=>bank[id].domain===i+1&&bank[id].kind==='Case')).slice(0,10);
    const ids=[...shaky.map(e=>e.key),...challenge.filter(id=>!historyById[id])];
    return {name,i,challenge,ids,clear,total:all.length,items,retained,errors:shaky.length};
  });
  const weak=[...byDomain].sort((a,b)=>b.errors-a.errors||a.items.length-b.items.length)[0];
  show(tag('Goals · '+data.profile.name)+'<h1>Your progress</h1>'+
    '<article>'+tag('Recommended practice')+'<h2>'+weak.name+'</h2><p>'+
    (weak.errors?weak.errors+' prompts still need a correct answer.':'Build a larger sample in this domain.')+'</p>'+
    primary('Practice recommendation',()=>begin((weak.ids.length?weak.ids:weak.challenge).slice(0,10),0))+'</article>'+
    '<h2>Collection</h2><p>Daily and weekly goals count distinct prompts in the last 24 hours and seven days. Course progress never expires.</p>'+
    '<div class="days">'+achievements.map(([t,v,n])=>'<article>'+tag(v>=n?'◆ Earned':'◇ In progress')+'<b>'+t+'</b>'+progress(Math.min(v,n),n)+v+' / '+n+'</article>').join('')+'</div>'+
    '<h2>Domain challenges</h2><p>Accuracy uses the first answer to each prompt. A retained prompt has correct responses at least a day apart and a correct latest response. Small samples are uncertain.</p>'+
    byDomain.map(d=>'<article>'+tag((d.clear===d.total?'◆ Complete · ':'')+d.clear+' of '+d.total+' days')+
    '<h2>'+d.name+'</h2>'+progress(d.clear,d.total)+
    '<p>'+score(d.items)+' first try · '+d.items.length+' seen · '+d.retained+' retained · '+d.errors+' unresolved</p>'+
    button('Start challenge',()=>begin(d.challenge,0))+'</article>').join(''));
}
