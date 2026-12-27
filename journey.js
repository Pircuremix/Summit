// Run with node journey.js. Lightweight view harness against a disposable local server.
const fs=require('node:fs'),assert=require('node:assert/strict'),cp=require('node:child_process');
const dir=fs.mkdtempSync('./test-');
const child=cp.spawn('python3',['summit.py','--no-browser'],{env:{...process.env,SUMMIT_HOME:dir,SUMMIT_SYNC:''}});
child.stdout.once('data',async buf=>{
  const base=String(buf).trim(),nodes={};
  const document={querySelector:key=>nodes[key]??={},addEventListener(){}},window={scrollTo(){}};
  const fetch=(p,opt={})=>globalThis.fetch(base+p,{...opt,headers:{...opt.headers,Origin:new URL(base).origin}});
  const crypto=require('node:crypto');
  try{
    await eval('(async()=>{'+fs.readFileSync('app.js','utf8').replace("fetch('data').then","await fetch('data').then")+fs.readFileSync(__filename,'utf8').split('// JOURNEY\n').at(-1).slice(2,-3)+'})()');
  }finally{child.kill();fs.rmSync(dir,{recursive:true,force:true})}
});
// JOURNEY
/*
assert(main.innerHTML.includes('Start lesson'));
const hit=async label=>{
 const id=main.innerHTML.split('>'+label)[0].split('data-act="').at(-1).split('"')[0];
 assert(main.innerHTML.includes('>'+label),label);
 await actions[Number(id)]();
};
await hit('Start lesson');
$('#note').value='memo';
await hit('Save & study');
await hit('Begin checkpoint');
for(let i=0;i<8;i++){
 const idx=quiz.options.indexOf(quiz.q.answer);
 await actions[actions.length-4+(i?idx:(idx+1)%4)]();
 await hit(i===7?'Finish':'Next question');
}
assert(done.has(1));
assert.equal(quiz.hits,7);
assert.equal((await (await fetch('data')).json()).events.length,10);
for(const fn of Object.values(pages))fn();
for(filter=1;filter<=8;filter++){
 mode='Case';begin(null,0);
 for(let i=0;i<12;i++){assert.equal(quiz.q.domain,filter);next()}
}
for(upcoming of [false,true]){
 exam=upcoming?"2027-04-15":"2027-04-14";events.push({kind:"exam",value:exam});derive();
 const ids=examPool(); assert.equal(new Set(ids).size,upcoming?125:100);
 weights.forEach((w,i)=>assert.equal(ids.filter(id=>bank[id].domain===i+1).length,Math.round(w*ids.length/100)));
}
console.log('Study journey passed');
*/
