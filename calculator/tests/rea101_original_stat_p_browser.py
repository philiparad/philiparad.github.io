#!/usr/bin/env python3
"""REA-101: retired STAT P(t) menu isolation in modular and generated standalone.

Requires Playwright + Chromium. Source/web evidence only, not a physical
CASIO observation or precision certificate.
"""
import asyncio
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
from playwright.async_api import async_playwright

ROOT=Path(__file__).resolve().parents[2]
FILES=("index.html","fx991_fresh_standalone.html")
MODELS=("fx-991es","fx-991es-plus","fx-991es-plus-c")


async def keys(page, sequence):
    for key in sequence:
        await page.locator("#keys button[data-key='"+key+"']").click()


async def state(page):
    return await page.evaluate("() => window.FreshCalculator.getState()")


async def enter_one_var(page):
    await keys(page,("MODE","3","1"))
    current=await state(page)
    assert current["mode"]=="STAT",current
    assert current["statTable"]["regressionType"]=="1VAR",current
    return current


async def main():
    handler=partial(SimpleHTTPRequestHandler,directory=str(ROOT))
    server=ThreadingHTTPServer(("127.0.0.1",0),handler)
    thread=threading.Thread(target=server.serve_forever,daemon=True)
    thread.start()
    prefix="http://127.0.0.1:"+str(server.server_address[1])+"/calculator/"
    try:
        async with async_playwright() as playwright:
            browser=await playwright.chromium.launch()
            try:
                for filename in FILES:
                    for model in MODELS:
                        page=await browser.new_page(viewport={"width":1080,"height":1100})
                        errors=[]
                        page.on("pageerror",lambda error: errors.append(str(error)))
                        try:
                            await page.goto(prefix+filename+"?model="+model,wait_until="load")
                            await page.locator("#keys button[data-key='EQUAL']").wait_for()
                            await enter_one_var(page)
                            await keys(page,("SHIFT","1"))
                            present=await state(page)
                            found=any("Distr" in x for x in present["menuEntries"])
                            # Model query parameters must never enable the retired P(t) menu.
                            assert present["model"]=="fx-991es-plus"
                            assert not found and "7. Reg" in present["menuEntries"],present
                            assert not errors,(filename,model,errors)
                            print(filename,model,"PLUS profile isolation PASS")
                        finally:
                            await page.close()
            finally:
                await browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__=="__main__":
    asyncio.run(main())
