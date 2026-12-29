"""A disposable learner completes the full course via the rendered controls."""
from pathlib import Path
import json
import sys
import tempfile
import threading

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from playwright.sync_api import sync_playwright
import summit as s


def run(page, url):
    page.goto(url)
    page.locator(".hero").wait_for()
    page.get_by_role("navigation").get_by_role("button",name="Practice",exact=True).click()
    page.locator(".paths").wait_for()
    page.screenshot(path="screens/practice-paths.png")
    page.keyboard.press("Control+k")
    page.get_by_label("Find action").fill("workshop decision")
    page.keyboard.press("Enter")
    page.wait_for_selector(".option:enabled")
    assert page.locator(".option").count()==4
    page.get_by_role("button",name="End session").click()
    page.get_by_text("Practice complete",exact=True).wait_for()
    for start in range(1,101,10):
        page.reload()
        page.locator(".hero").wait_for()
        # Look up an answer by the visible stem, never inject a completion or a save.
        result=page.evaluate("""async start=>{
          const {model:m}=await import('./ui/model.mjs');
          const el=s=>document.querySelector(s);
          const byStem=new Map(m.items.map(q=>[q.stem,q]));
          const find=text=>[...document.querySelectorAll('main button,nav button')].find(b=>b.textContent.trim()===text);
          async function until(fn,step){
            const end=performance.now()+9000;
            while(!fn()){
              const error=el('#error').textContent;
              if(error || performance.now()>end) throw Error(step+' · '+error+' · '+el('main').innerText.slice(0,160));
              await new Promise(r=>setTimeout(r,5));
            }
          }
          if(m.done.size!==start-1) throw Error('Lost progress on reload');
          for(let day=start;day<start+10;day++){
            find('Course').click();
            await until(()=>el('[data-day="'+day+'"]'),'course');
            el('[data-day="'+day+'"]').click();
            await until(()=>el('#note'),'open '+day);
            el('#note').value='Synthetic reasoning for day '+day;
            el('#note').dispatchEvent(new Event('input',{bubbles:true}));
            find('Save & study concepts').click();
            await until(()=>find('Begin checkpoint'),'lesson '+day);
            find('Begin checkpoint').click();
            const miss=day%10===0;
            const seen=new Set();
            for(let i=0;i<7+Number(miss);i++){
              await until(()=>el('.option:enabled'),'day '+day+' question '+i);
              const q=byStem.get(el('article h2').innerText);
              if(!q || q.day!==day) throw Error('Question not in lesson '+day);
              seen.add(q.id);
              const labels=[...document.querySelectorAll('.option span')].map(n=>n.textContent);
              const answer=labels.indexOf(q.labels?.[q.answer]??q.answer);
              if(answer<0 || new Set(labels).size!==4) throw Error('Option rendering '+q.id);
              const wrong=miss && i===0;
              document.querySelectorAll('.option')[(answer+Number(wrong))%4].click();
              await until(()=>el('.next'),'feedback '+q.id);
              if(!!el('.option.wrong')!==wrong) throw Error('Wrong grading '+q.id);
              el('.next').click();
            }
            await until(()=>el('main h1')?.textContent==='Day '+day+' complete','completion '+day);
            if(seen.size!==7 || !m.done.has(day)) throw Error('Checkpoint coverage '+day);
          }
          return [m.done.size,m.answers.length];
        }""", start)
        print("Completed checkpoints and attempts",result,flush=True)
        assert result==[start+9,71*((start+9)//10)]
    page.reload()
    page.locator(".hero").wait_for()
    page.keyboard.press("Control+k")
    page.get_by_label("Find action").fill("reserved")
    page.keyboard.press("Enter")
    for index in range(1,101):
        page.get_by_text(f"Case {index} of 100",exact=True).wait_for()
        assert not page.locator(".correct,.wrong").count()
        page.select_option("#certainty","medium")
        page.locator("main").focus()
        page.keyboard.press(str(1+index%4))
        if index==50:
            page.get_by_text("Case 51 of 100",exact=True).wait_for()
            page.reload()
            page.get_by_role("button",name="Review",exact=True).first.click()
            page.get_by_role("button",name="Resume reserved cases").click()
    page.get_by_text("First attempt review",exact=True).wait_for()
    assert page.get_by_role("button",name="Revisit concepts").count()==100
    page.reload()
    page.locator(".hero").wait_for()
    counts=page.evaluate("""async ()=>{
      const {model:m}=await import('./ui/model.mjs');
      const {firstAttempts}=await import('./ui/academy.mjs');
      return [m.done.size,m.answers.length,Object.keys(m.notes).length,firstAttempts(m.days,m.events).size];
    }""")
    assert counts==[100,710,100,100],counts
    Path("screens/student.json").write_text(json.dumps(dict(days=counts[0],attempts=counts[1],
        notes=counts[2],reserved=counts[3])))
    print("Full student rehearsal passed",counts)


with tempfile.TemporaryDirectory() as tmp, s.server() as srv, sync_playwright() as pw:
    s.DATA,s.SYNC=Path(tmp),None
    Path("screens").mkdir(exist_ok=True)
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={"width":1366,"height":820})
    page.set_default_timeout(12000)
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    try:
        run(page,srv.url)
        assert not errors,errors
    finally:
        page.screenshot(path="screens/student.png")
        print(errors, page.locator('main').inner_text()[:200])
        browser.close()
        srv.shutdown()
