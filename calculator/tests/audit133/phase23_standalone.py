"""Replay a fresh modular audit against a single isolated, offline HTML file."""
from pathlib import Path
from tempfile import TemporaryDirectory
import base64
import hashlib
import json
import shutil
import sys
from playwright.sync_api import sync_playwright

reference, output = map(Path, sys.argv[1:])
baseline = json.loads(reference.read_text(encoding="utf-8"))
source = Path(__file__).resolve().parents[2] / "fx991_fresh_standalone.html"
rows, errors, requests = [], [], []
with TemporaryDirectory() as folder, sync_playwright() as pw:
    isolated = Path(shutil.copy2(source, folder)).resolve().as_uri()
    browser = pw.chromium.launch(channel="msedge")
    page = browser.new_page(offline=True, service_workers="block")
    page.on("pageerror", lambda error: errors.append(str(error)))

    def guard(route):
        if route.request.url == isolated:
            return route.continue_()
        requests.append(route.request.url)
        return route.abort()

    page.route("**/*", guard)
    page.goto(isolated)
    for case, expected in baseline["ui"].items():
        page.evaluate("localStorage.clear(); sessionStorage.clear()")
        page.reload()
        page.evaluate("""keys => keys.forEach(k =>
            document.querySelector('[data-key="'+k+'"]').click())""", expected["keys"].split())
        page.wait_for_function("FreshCalculator.getState().screen !== 'calculating'")
        page.evaluate("document.fonts.ready.then(()=>true)")
        page.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")
        lcd = page.locator("#lcd")
        pixels = base64.b64decode(lcd.evaluate("c=>c.toDataURL().split(',')[1]"))
        actual = dict(actual=lcd.get_attribute("aria-label"),
                      lcd=hashlib.sha256(pixels).hexdigest(),
                      notice=page.locator("#notice").text_content())
        rows.append(dict(id=case, **actual, mismatches=[
            key for key in actual if actual[key] != expected[key]]))
    browser.close()

output.write_text(json.dumps(dict(rows=rows, errors=errors, requests=requests),
                             indent=2, ensure_ascii=False), encoding="utf-8")
bad = [(row["id"], row["mismatches"]) for row in rows if row["mismatches"]]
print(len(rows), "offline cases, mismatches", bad[:10], "errors", errors[:3],
      "unexpected requests", requests[:3])
assert len(rows) == 132 and not bad and not errors and not requests
