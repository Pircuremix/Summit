"""Exercise real browser navigation, writes and recovery with disposable learner data."""

import json
import tempfile
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright
import summit as s


def exercise(page, url):
    def click(text):
        page.get_by_role("button", name=text).first.click()

    def visible(text):
        page.get_by_text(text, exact=True).first.wait_for()

    def snapshot(name):
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), name
        page.screenshot(path=f"screens/{name}.png", scale="css", full_page=False)

    page.goto(url)
    visible("Study overview")
    snapshot("desktop")
    page.set_viewport_size({"width": 1440, "height": 980})
    snapshot("laptop")
    # Stable geometry and deterministic pixels across reload, excluding date.
    box = page.locator(".hero").bounding_box()
    assert 600 < box["width"] < 950 and box["height"] > 260, box
    baseline = page.locator(".hero").screenshot(animations="disabled")
    page.reload()
    visible("Study overview")
    assert baseline == page.locator(".hero").screenshot(animations="disabled")
    axe = Path("node_modules/axe-core/axe.min.js")
    if axe.is_file():
        page.evaluate(axe.read_text() + "\n;void 0")
        violations = page.evaluate("""async () => (await axe.run(document)).violations
          .filter(v=>v.impact==='critical'||v.impact==='serious').map(v=>[v.id,v.nodes.map(n=>n.target)])""")
        assert not violations, violations
    page.set_viewport_size({"width": 390, "height": 844})
    snapshot("narrow")
    page.set_viewport_size({"width": 1440, "height": 980})
    click("Start lesson")
    page.fill("#note", "<test> integrity")
    visible("Saved locally")
    page.reload()
    click("Resume lesson")
    assert page.input_value("#note") == "<test> integrity"
    page.locator(".recall-lab summary").click()
    page.fill("#recall-0", s.DAYS[0]["terms"][0][0].upper())
    click("Check terms")
    assert "1 of 5" in page.inner_text("#recall-summary")
    assert page.locator("#recall-train").is_visible()
    for i, (term, _) in enumerate(s.DAYS[0]["terms"]):
        page.fill(f"#recall-{i}", term)
    click("Check terms")
    assert "5 of 5" in page.inner_text("#recall-summary")
    assert not page.locator("#recall-train").is_visible()
    click("Save & study")
    page.locator(".decision summary").first.click()
    visible(s.DAYS[0]["coach"]["action"])
    page.locator(".decision").scroll_into_view_if_needed()
    snapshot("decision")
    click("Write in Notebook")
    visible(s.DAYS[0]["coach"]["prompt"])
    click("Today")
    click("Resume lesson")
    click("Save & study")
    click("Begin checkpoint")
    for i in range(8):
        page.wait_for_selector(".option:enabled")
        stem = page.locator("article h2").inner_text()
        q = next(item for item in s.BANK.values() if item["stem"] == stem)
        options = page.locator(".option span").all_text_contents()
        idx = options.index(q["answer"])
        if not i:
            page.select_option("#confidence","high")
        page.keyboard.press(str(idx + 1 if i else (idx + 1) % 4 + 1))
        if not i:
            page.locator(".wrong").wait_for()
            page.reload()
            click("Resume session")
            page.locator(".wrong").wait_for()
            assert page.locator("article h2").inner_text() == stem
            page.get_by_text("When your choice would fit", exact=True).wait_for()
            snapshot("feedback")
        click("Next question" if i < 7 else "Finish")
    visible("Day 1 complete")
    page.reload()
    page.locator(".stats").get_by_text("1 / 100", exact=True).wait_for()
    page.keyboard.press("/")
    page.fill("#find", "Kerberos")
    assert page.locator(".days button:visible").count() == 1
    page.fill("#find", "")
    page.select_option("#condition", label="Completed")
    assert page.locator(".days button:visible").count() == 1
    click("Practice")
    page.select_option("#length", "5")
    click("Start practice")
    click("Save question")
    visible("Saved")
    page.locator(".option").first.click()
    click("Next question")
    click("End session")
    click("Labs")
    page.fill("#lab11", "1000")
    click("Check answer")
    visible("Day 11 · Complete")
    click("Library")
    click("Continue book labs · Day 1")
    page.locator(".book-lab > summary").click()
    page.fill("#book-hits", "13")
    click("Log book score")
    assert not page.input_value("#journal")
    page.fill("#journal", "Keep my explanation")
    page.fill("#book-hits", "9")
    click("Log book score")
    page.locator("#book-feedback").filter(has_text="9/12").wait_for()
    assert page.input_value("#journal") == "Keep my explanation\n[Books 1] 9/12"
    snapshot("book-lab")
    click("Library")
    visible("1 of 100 labs logged · 9 correct across 12 recorded questions")
    click("Explore concepts")
    page.fill("#kb-search", "recovery point objective")
    page.locator(".kb-card h2").filter(has_text="RPO").wait_for()
    page.locator(".kb-card summary").first.click()
    visible(s.DAYS[86]["knowledge"]["response"])
    snapshot("knowledge")
    page.fill("#kb-search", "Day 1")
    assert page.locator("#kb-list button").count() == 5
    page.select_option("#kb-domain", "2")
    assert page.locator("#kb-list button").count() == 0
    page.select_option("#kb-domain", "1")
    click("Open day 1")
    visible(s.DAYS[0]["case"])
    click("Library")
    page.fill("#date", "2027-04-15")
    click("Apply date")
    page.get_by_text("Using the April 15, 2027", exact=False).wait_for()
    click("Course")
    assert page.locator(".days button").count() == 100
    click("Review")
    assert "<test> integrity" in page.locator("main").text_content()
    click("Statistics")
    click("30 days")
    visible("Domain results")
    snapshot("statistics")
    click("Goals")
    visible("Domain challenges")
    click("Start challenge")
    page.locator(".option").first.wait_for()
    click("End session")
    click("Practice")
    click("Start timed rehearsal")
    page.locator(".option").first.click()
    visible("Question 2 / 125")
    order = page.locator(".option span").all_text_contents()
    page.reload()
    visible("Question 2 / 125")
    assert page.locator(".option span").all_text_contents() == order
    click("End and score")
    visible("Practice report")
    click("Settings")
    page.select_option("#theme", "light")
    page.select_option("#scale", "110")
    click("Save settings")
    page.locator("html[data-theme=light]").wait_for()
    with page.expect_download() as dl:
        page.get_by_text("Export backup ↓").click()
    backup = dl.value.path()
    assert json.loads(backup.read_text())["state"]["stars"]
    page.set_input_files("#backup", backup)
    page.once("dialog", lambda dialog: dialog.accept())
    click("Merge backup")
    page.get_by_text("Backup merged.", exact=False).wait_for()
    page.reload()
    visible("Study overview")
    assert page.locator("html").get_attribute("data-theme") == "light"
    snapshot("daylight")
    page.keyboard.press("Control+k")
    page.get_by_label("Find action").fill("Expedition")
    page.keyboard.press("Enter")
    visible("Summit collection")
    snapshot("expedition")
    visible("Common mix-ups")
    click("Dashboard statistics")
    page.get_by_role("button",name="Dashboard statistics · Off").wait_for()
    page.keyboard.press("t")
    visible("Study overview")
    assert not page.locator(".stats").is_visible()
    click("Notebook")
    page.locator("#text p").first.evaluate("""p => {
        const r=document.createRange(); r.selectNodeContents(p);
        const s=window.getSelection(); s.removeAllRanges(); s.addRange(r);
    }""")
    click("Highlight selected text")
    page.locator("mark").filter(has_text=s.DAYS[1]["case"]).wait_for()
    page.fill("#journal", "**check** <script>")
    click("Save notes")
    assert page.locator("#preview strong, #preview b").inner_text() == "check"
    visible("Saved")
    click("Recovery")
    click("Take snapshot")
    page.get_by_role("button", name="Merge", exact=True).first.wait_for()
    click("Timer")
    click("Start timer")
    page.get_by_text("seconds left", exact=False).wait_for()
    click("Reset")
    click("Notebook")
    assert page.input_value("#journal") == "**check** <script>"
    if (s.ROOT / "dist/platform.js").exists():
        click("Insights")
        visible("Study calendar")
        snapshot("insights")
        page.get_by_role("tab", name="Retention").click()
        visible("Recall by gap since last try")
        click("Studio")
        visible("Content studio")
        page.fill("#query", "Integrity")
        snapshot("studio")

    click("Practice")
    click("Try ten variations")
    page.locator(".reserve-options button").first.click()
    click("Continue variations")
    click("Review")
    click("Open flashcards")
    page.locator("article details summary").first.click()
    click("Next card")
    click("Notebook")
    page.select_option("#chapter", "12")
    page.fill("#journal", "Delegate the exposure decision within the limit.")
    click("Pilot one site")
    visible("Recorded · Pilot")
    page.select_option("#chapter", "13")
    page.locator(".ward aside").filter(has_text="One site piloted").wait_for()
    page.locator(".ward").scroll_into_view_if_needed()
    snapshot("ward")
    click("Review")
    click("Start reserved cases")
    page.select_option("#certainty","high")
    page.locator(".reserve-options button").first.click()
    visible("Case 2 of 100")
    click("Pause assessment")
    page.reload()
    click("Review")
    click("Resume reserved cases")
    visible("Case 2 of 100")
    snapshot("reserved")
    click("Pause assessment")
    click("Library")
    click("Browse incidents")
    visible("100 of 100 cases")
    page.fill("#case-search", "Philips")
    visible("1 of 100 cases")
    page.select_option("#case-domain", "2")
    visible("No cases found. Try another domain or search term.")
    page.select_option("#case-domain", "1")
    page.locator(".incident:visible summary").click()
    snapshot("incident")
    click("Write decision for day 1")
    page.locator(".ward summary").first.click()
    page.get_by_text("Clinical safety lead", exact=False).first.wait_for()
    click("Today")
    page.on("dialog", lambda dialog: dialog.accept())
    click("Start adaptive tutor")
    page.wait_for_selector(".tutor .option:enabled")
    snapshot("tutor")

    def tutor_answer(wrong=False):
        stem = page.locator(".tutor h1").inner_text()
        q = next(item for item in s.BANK.values() if item["stem"] == stem)
        choices = page.locator(".tutor .option span").all_text_contents()
        assert len(choices) == 4
        index = (choices.index(q["answer"]) + int(wrong)) % 4
        page.keyboard.press(str(index + 1))
        return stem

    original = tutor_answer(True)
    page.locator(".tutor .wrong").wait_for()
    snapshot("tutor-miss")
    page.reload()
    click("Resume tutor")
    page.locator(".tutor .wrong").wait_for()
    click("Continue")
    page.wait_for_selector('[data-phase="contrast"]')
    first = tutor_answer()
    page.wait_for_selector('[data-phase="concept"]')
    click("Pause")
    click("Resume tutor")
    second = tutor_answer()
    assert len({first, second, original}) == 3
    page.wait_for_selector('[data-phase="retry"]')
    assert tutor_answer() == original
    page.wait_for_selector('[data-phase="mix"],[data-phase="review"]')
    assert page.locator(".tutor h1").inner_text() != original
    assert "3 / 4 correct" in page.inner_text("main")
    assert not page.locator("#error").text_content()


with tempfile.TemporaryDirectory() as tmp, s.server() as srv, sync_playwright() as pw:
    s.DATA, s.SYNC = Path(tmp), None
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 2259, "height": 1271}, device_scale_factor=1.7)
    page.set_default_timeout(9000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    try:
        exercise(page, srv.url)
        assert not errors, errors
        print("Browser journey passed")
    finally:
        if errors:
            print(errors)
        page.screenshot(path="screens/final.png", scale="css")
        print(page.locator("body").inner_text()[:330])
        browser.close()
        srv.shutdown()
