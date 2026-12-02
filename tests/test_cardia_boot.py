"""Boot gate verification: actual root, offline builds, first parser paint and failure."""
from pathlib import Path
from tempfile import NamedTemporaryFile
import os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
COUNT=0
def ck(ok,label):
    global COUNT
    assert ok,label
    COUNT+=1

probe='<script>window.__cardiaBootProbe={hidden:getComputedStyle(document.querySelector("body > .app")).visibility==="hidden",inert:document.querySelector("body > .app").hasAttribute("inert"),boot:!!document.getElementById("cardiaBoot"),pending:document.documentElement.classList.contains("cardia-boot-pending")};</script>\n'

def temp_html(original,marker,substitution):
    assert original.count(marker)==1,marker
    target=ROOT if original.startswith('<!DOCTYPE html>\n\n<html lang="ko" class="cardia-boot-pending" data-cardia-target="v9"') and ('<script src="script.js">' in original) else ROOT/"prototypes"/"cardia-v8"
    # Caller only uses the real root entrypoint for the fault scenario.
    f=NamedTemporaryFile("w",encoding="utf-8",prefix="_cardia_boot_test_",suffix=".html",dir=target,delete=False)
    with f: f.write(original.replace(marker,substitution,1))
    return Path(f.name)

with sync_playwright() as p:
    browser=p.chromium.launch()
    for pathname,target,marker in [
        ("index.html","v9",'<script src="script.js"></script>'),
        ("prototypes/cardia-v8/index.html","v8",'<script data-original="script.js">'),
        ("prototypes/cardia-v9/index.html","v9",'<script data-original="script.js">')
    ]:
        path=ROOT/pathname
        doc=path.read_text(encoding="utf-8")
        ck(f'data-cardia-target="{target}"' in doc,"correct target "+pathname)
        tmp=temp_html(doc,marker,probe+marker)
        try:
            page=browser.new_page(reduced_motion="reduce")
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto(tmp.as_uri())
            page.wait_for_function("document.documentElement.classList.contains('cardia-boot-ready')")
            early=page.evaluate("window.__cardiaBootProbe")
            ck(all(early.values()),"first-parser state guarded "+pathname)
            ck(page.locator("body > .app").is_visible(),"final app visible "+pathname)
            ck(not page.locator("body > .app").evaluate("e=>e.hasAttribute('inert')"),"app interactive "+pathname)
            ck(page.locator("#cardiaBoot").count()==0,"boot removed "+pathname)
            ck(page.locator("#v7App").count()==1,"native CARDIA frame "+pathname)
            ck(page.evaluate("CardiaV7.ready && CardiaV8.ready && (!document.documentElement.dataset.cardiaTarget.includes('v9')||CardiaV9.ready)"),"required adapters ready "+pathname)
            ck(not errors,"no boot JS errors "+pathname+": "+str(errors))
            page.close()
        finally: tmp.unlink(missing_ok=True)
    # Fail only the v9 adapter: the underlying old screen must still never flash.
    root=(ROOT/"index.html").read_text(encoding="utf-8")
    missing='<script src="prototypes/cardia-v9/cardia-v9.js"></script>'
    tmp=temp_html(root,missing,'<script>/* deliberate boot failure: v9 missing */</script>')
    try:
        page=browser.new_page()
        page.goto(tmp.as_uri())
        page.wait_for_function("document.documentElement.classList.contains('cardia-boot-error')")
        ck(page.locator("#cardiaBoot").is_visible(),"fault keeps branded safe screen")
        ck(page.locator("#cardiaBootRetry").is_visible(),"fault offers recovery")
        ck(page.locator("#cardiaBootMessage").inner_text().startswith("화면을 준비하지 못했습니다"),"helpful error message")
        ck(not page.locator("body > .app").is_visible(),"fault never exposes old app")
        ck(page.locator("body > .app").evaluate("e=>e.hasAttribute('inert')"),"fault keeps unfinished app inert")
        ck(page.locator("#cardiaBootRetry").evaluate("e=>typeof e.onclick==='function'"),"reload callback present")
        page.close()
    finally: tmp.unlink(missing_ok=True)
    nojs=browser.new_context(java_script_enabled=False)
    page=nojs.new_page()
    page.goto((ROOT/"index.html").as_uri())
    ck(page.locator("#cardiaBoot").is_visible(),"JS disabled shows boot screen")
    ck(page.locator("#cardiaBoot noscript").is_visible(),"JS-disabled instructions visible")
    ck(not page.locator("body > .app").is_visible(),"JS disabled never flashes legacy app")
    nojs.close()
    # Gameplay interaction and route switching after boot release.
    page=browser.new_page()
    page.goto((ROOT/"index.html").as_uri())
    page.wait_for_function("document.documentElement.classList.contains('cardia-boot-ready')")
    before=page.evaluate("({a:heartState.physiologicalTime,b:heartState.visualizationTime,hr:heartRate,playing:heartState.playing})")
    page.locator("#v113TabLearning").click()
    page.wait_for_function("CardiacMainTabs.active==='learning'")
    ck(page.locator("#v8Learning").is_visible(),"learning route after boot")
    page.locator("#v113TabSimulator").click()
    page.wait_for_function("CardiacMainTabs.active==='simulator'")
    ck(page.evaluate("heartState.physiologicalTime")==before["a"],"route preserves physiological clock")
    ck(page.evaluate("heartState.visualizationTime")==before["b"],"route preserves display clock")
    ck(page.evaluate("heartRate")==before["hr"],"route preserves HR")
    page.locator("#playBtn").click()
    ck(page.evaluate("heartState.playing"),"play after boot")
    page.locator("#pauseBtn").click()
    ck(not page.evaluate("heartState.playing"),"pause after boot")
    page.close()
    browser.close()
print("CARDIA first-paint boot checks PASS:",COUNT)
