"""Navigate each primary route with the keyboard and audit the active screen."""
import json
import sys
import tempfile
import threading
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from playwright.sync_api import sync_playwright
import summit

with tempfile.TemporaryDirectory() as tmp, summit.server() as server, sync_playwright() as pw:
    summit.DATA, summit.SYNC = Path(tmp),None
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={"width":1440,"height":980})
    page.set_default_timeout(10000)
    page.goto(server.url)
    page.locator(".hero").wait_for()
    page.evaluate(Path("node_modules/axe-core/axe.min.js").read_text()+"\n;void 0")
    report={}
    for name in page.locator("nav button").all_text_contents():
        nav=page.get_by_role("navigation").get_by_role("button",name=name,exact=True)
        nav.press("Enter")
        page.locator('nav button[aria-current="page"]').filter(has_text=name).wait_for()
        if name=="Studio":
            page.get_by_text("Content studio",exact=True).wait_for()
        if name=="Insights":
            page.get_by_text("Study calendar",exact=True).wait_for()
        if name=="Recovery":
            page.get_by_text("Recovery center",exact=True).wait_for()
        report[name]=page.evaluate("""async ()=>(await axe.run(document)).violations.map(v=>({
             rule:v.id,impact:v.impact,targets:v.nodes.slice(0,5).map(n=>n.target)}))""")
        print(name,[v["rule"] for v in report[name] if v["impact"] in ("critical","serious")])
    page.get_by_role("button",name="Today",exact=True).click()
    page.get_by_role("button",name="Start adaptive tutor").click()
    page.locator(".tutor h1").wait_for()
    report["Tutor"]=page.evaluate("""async ()=>(await axe.run(document)).violations.map(v=>({
        rule:v.id,impact:v.impact,targets:v.nodes.slice(0,5).map(n=>n.target)}))""")
    Path("screens").mkdir(exist_ok=True)
    Path("screens/accessibility.json").write_text(json.dumps(report,indent=2))
    browser.close()
    server.shutdown()
    assert not any(v["impact"] in ("critical","serious","moderate") for rows in report.values() for v in rows),report
