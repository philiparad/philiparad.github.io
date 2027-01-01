"""PLUS STAT keypad checks. Original-model engine fixtures remain in the Node suite."""

from contextlib import contextmanager
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
@contextmanager
def serve():
    http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
    thread=Thread(target=http.serve_forever,daemon=True);thread.start()
    try:yield 'http://127.0.0.1:'+str(http.server_port)+'/index.html'
    finally:http.shutdown();http.server_close();thread.join(timeout=4)
def state(page):return page.evaluate('FreshCalculator.getState()')

def press(page,*keys):
    for key in keys:
        page.locator(f'#keys button[data-key="{key}"]').click()

def main():
    with serve() as url,sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        try:
            page=browser.new_page(viewport={'width':1100,'height':980})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(url)
            page.wait_for_function('Boolean(window.FreshCalculator)')
            press(page,'MODE','3','1','1','EQUAL','1','EQUAL','2','EQUAL','AC','SHIFT','1')
            s=state(page)
            assert s['model']=='fx-991es-plus' and s['screen']=='menu',s
            assert '7. Reg' in s['menuEntries'] and not any('Distr' in x for x in s['menuEntries']),s
            press(page,'5','2')
            s=state(page)
            assert s['screen']=='flow-result' and s['ans']==4/3,s
            press(page,'MUL','3','EQUAL')
            assert state(page)['raw']==4
            press(page,'AC','SHIFT','1','4','1')
            assert state(page)['raw']==6
            press(page,'AC','SHIFT','1','6','2')
            assert state(page)['raw']==2
            press(page,'AC','MODE','3','2','1','EQUAL','2','EQUAL')
            assert state(page)['statTable']['paired']
            assert not errors,errors
            print('PLUS STAT menu and precision PASS')
        finally:browser.close()
if __name__=='__main__':main()
