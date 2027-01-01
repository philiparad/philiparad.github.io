"""Run a keypad scenario over loopback so the modular worker can load."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]


class LocalServer(ThreadingHTTPServer):
    request_queue_size = 128


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass


def keys(page, sequence):
    page.evaluate("""ks => ks.forEach(k => {
        const button = document.querySelector('[data-key="' + k + '"]');
        if (!button || button.disabled) throw Error('Missing or disabled key ' + k);
        button.click();
    })""", sequence.split())
    page.wait_for_function("FreshCalculator.getState().screen !== 'calculating'", timeout=12000)
    return page.evaluate("FreshCalculator.getState()")


def both_builds(check):
    handler = partial(Handler, directory=str(ROOT))
    with LocalServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            browser = pw.chromium.launch()
            for name in ("index.html", "fx991_fresh_standalone.html"):
                page = browser.new_page()
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.goto(f"http://127.0.0.1:{server.server_port}/calculator/{name}")
                page.wait_for_function("window.FreshCalculator && FreshCalculator.getState().model === 'fx-991es-plus'")
                check(page)
                assert not errors, (name, errors)
                page.close()
                print(name, check.__name__, "PASS")
            browser.close()
        finally:
            server.shutdown()
            thread.join()
