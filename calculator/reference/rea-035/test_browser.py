"""REA-035 optional Playwright integration check for both calculator builds."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]

def state(page):
    return page.evaluate("window.FreshCalculator.getState()")
def press(page,*keys):
    for key in keys:
        page.evaluate("(key) => window.FreshCalculator.press(key)",key)
def evaluate(page,expression):
    page.evaluate("(s) => window.FreshCalculator.loadExpression(s)",expression)
    press(page,"EQUAL")
    return state(page)

def verify(page):
    page.wait_for_function("Boolean(window.FreshCalculator)")
    # These functions belong to the retired PLUS C profile.
    for expr in ("GCD(28,35)", "LCM(9,15)", "Int(-3.5)", "Intg(-3.5)",
                 "GCD(1.5,2)", "LCM(-1,2)", "LCM(10000000000,1)"):
        before=state(page)["ans"]
        s=evaluate(page,expr)
        assert s["screen"]=="error" and s["error"]=="Syntax ERROR" and s["ans"]==before,expr
        press(page,"AC")
    for key in ("MUL","DIV","ADD","SUB"):
        press(page,"AC","ALPHA",key)
        assert state(page)["input"]=="",key
    for expr,value in [("28/4",7),("9*5",45),("5 nCr 2",10)]:
        assert evaluate(page,expr)["raw"]==value,expr

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    try:
        for file in ("index.html","fx991_fresh_standalone.html"):
            page=browser.new_page()
            page.goto((ROOT/file).as_uri())
            verify(page)
            print(file,"REA-035 PASS")
            page.close()
    finally:
        browser.close()
