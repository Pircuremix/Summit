"""Synthetic browser performance trends, separate from target-machine budgets."""
import json
import sys
import threading
import tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from playwright.sync_api import sync_playwright
import summit

with tempfile.TemporaryDirectory() as tmp, summit.server() as srv, sync_playwright() as pw:
    summit.DATA, summit.SYNC = Path(tmp),None
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    browser=pw.chromium.launch()
    page=browser.new_page()
    page.goto(srv.url)
    page.locator(".hero").wait_for()
    report=page.evaluate("""async () => {
        const model=await import('./ui/model.mjs');
        const {go}=await import('./ui/core.mjs');
        const {begin}=await import('./ui/practice.mjs');
        const timing={};
        async function measure(label, fn) {
            const times=[];
            for(let i=0;i<30;i++){
                const start=performance.now();
                await fn(i);
                document.documentElement.getBoundingClientRect();
                times.push(performance.now()-start);
            }
            times.sort((a,b)=>a-b);
            timing[label]={median:times[15],p95:times[28]};
        }
        await measure('navigation', i=>go(i%2?'Today':'Statistics'));
        go('Course');
        const input=document.querySelector('#find');
        await measure('search', i=>{
            input.value=i%2?'Kerberos':'';
            input.dispatchEvent(new Event('input'));
        });
        await measure('save', i=>model.save({},[model.record('note',1,'synthetic '+i)]));
        await begin(null);
        const {question}=await import('./ui/practice.mjs');
        await measure('renderQuestion',()=>question());
        const {recommendNext}=await import('./packages/learning-engine/tutor.mjs');
        await measure('tutorSelection',()=>recommendNext(model.model,model.due(),Date.now()));
        return timing;
    }""")
    print(json.dumps(report))
    Path("screens").mkdir(exist_ok=True)
    Path("screens/performance.json").write_text(json.dumps(report,indent=2))
    browser.close()
    srv.shutdown()
    assert all(r["p95"]<1000 for r in report.values()),report
