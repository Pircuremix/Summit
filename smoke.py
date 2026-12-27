"""Run against disposable learner state."""
import shutil
import tempfile
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright
import summit as s

with tempfile.TemporaryDirectory() as tmp, s.server() as srv, sync_playwright() as pw:
    s.DATA, s.SYNC = Path(tmp), None
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width":2259,"height":1271},device_scale_factor=1.7)
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(srv.url)
    def click(text):
        page.get_by_role('button', name=text).first.click()
    click('Start lesson')
    page.fill('#note','<test> integrity')
    click('Save & study')
    click('Begin checkpoint')
    for i in range(8):
        page.wait_for_selector('.option')
        idx = page.evaluate('quiz.options.indexOf(quiz.q.answer)')
        page.locator('.option').nth(idx if i else (idx+1)%4).click()
        click('Next question' if i<7 else 'Finish')
    page.get_by_text('Day 1 complete',exact=True).wait_for()
    page.reload()
    page.locator('.stats').get_by_text('1 / 100',exact=True).wait_for()
    click('Practice')
    click('Start practice')
    page.locator('.option').first.click()
    click('Next question')
    click('Labs')
    page.fill('#lab11','1000')
    click('Check answer')
    page.get_by_text('Day 11 · Complete').wait_for()
    click('Library')
    page.fill('#date','2027-04-15')
    click('Apply date')
    page.get_by_text('Using the April 15, 2027',exact=False).wait_for()
    click('Course')
    assert page.locator('.days button').count()==100
    click('Review')
    assert '<test> integrity' in page.locator('main').text_content()
    click("Practice")
    click("Goals")
    page.get_by_text("Domain challenges",exact=True).wait_for()
    click("Start challenge")
    page.locator(".option").first.wait_for()
    click("End session")
    click("Practice")
    click("Start timed rehearsal")
    page.locator(".option").first.click()
    page.get_by_text("Question 2 / 125",exact=True).wait_for()
    click("End and score")
    page.get_by_text("Practice report",exact=True).wait_for()
    assert not errors,errors
    browser.close()
    srv.shutdown()
    print('Browser journey passed')
