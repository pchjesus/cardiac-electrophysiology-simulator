"""Representative standalone v9 UI/regression checks, not a scientific certification."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

html = (Path(__file__).resolve().parents[1] / "prototypes" / "cardia-v9" / "index.html").read_text(encoding="utf-8")
checks = 0
def verify(condition, label):
    global checks
    assert condition, label
    checks += 1

with sync_playwright() as p:
    binary = os.environ.get("CARDIA_CHROMIUM_PATH")
    browser = p.chromium.launch(executable_path=binary) if binary else p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.set_content(html, wait_until="load")
    page.wait_for_function("window.CardiaV9?.ready === true")
    verify(page.locator("#heartSVG").count() == 1, "original heart SVG retained")
    verify(page.locator("#ecgCanvas").count() == 1, "original ECG canvas retained")
    verify(page.locator("#v113TabClinical").is_disabled(), "clinical gate retained")
    verify(page.locator("#dashboardWiggersBtn").is_hidden(), "Wiggers remains opt-in")
    verify(page.locator("#v7Sim>.v7-hero").is_hidden(), "decorative hero removed")
    verify(page.locator("#v7Sim>.v7-footer").is_hidden(), "unnecessary footer removed")
    verify(page.evaluate("Math.abs(ecgCanvas.width - ecgCanvas.getBoundingClientRect().width)<2"), "ECG canvas physical width")
    verify(page.evaluate("ecgCanvas.getBoundingClientRect().height>=220"), "ECG expanded height")
    verify(page.locator("#v9Previous").is_disabled(), "previous disabled in Ready")
    for hr in [30, 60, 80, 120, 180]:
        page.locator("#heartRateSlider").evaluate("(el,v) => {el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}", hr)
        for idx, id_ in enumerate(["atrial_systole", "isovolumetric_contraction", "ejection", "isovolumetric_relaxation", "filling"]):
            verify(page.evaluate("idx => CardiaV9.seekStage(idx)", idx), "native stage seek")
            clock = page.evaluate("""() => {const obs=CardiacGuidedContent.getObservation(CardiaV9.selectedStage,getActiveTiming(),CardiacMechanical,CardiacWiggersProfile);return {selected:CardiaV9.selectedStage,phase:getPhysiologicalCyclePhase(),target:obs.midpointMs,rr:obs.rrMs,playing:heartState.playing,A:heartState.physiologicalTime,B:heartState.visualizationTime}}""")
            verify(clock["selected"] == id_ and not clock["playing"], "selected stage and pause")
            verify(abs(clock["phase"]-clock["target"]) < clock["rr"] * .001, "physiology at intended representative time")
            verify(clock["A"] >= 0 and clock["B"] >= 0, "native A and B nonnegative")
    page.locator("[data-speed='0.5']").click()
    page.locator("#heartRateSlider").evaluate("el => {el.value=80;el.dispatchEvent(new Event('input',{bubbles:true}))}")
    verify(abs(page.evaluate("animationSpeed/heartRateToSpeed(heartRate)") - .5)<1e-8, "half-speed survives HR change")
    page.locator("#v9Next").is_disabled()  # at last stage
    page.locator("#v9Previous").click()
    verify(page.evaluate("CardiaV9.selectedStage") == "isovolumetric_relaxation", "previous stage works")
    page.locator("#v7NowDetails summary").click()
    verify(page.locator("#v9Deep").is_visible(), "deeper stage explanation accessible")
    page.locator("#playBtn").click()
    page.wait_for_timeout(150)
    before = page.evaluate("({a:heartState.physiologicalTime,b:heartState.visualizationTime,g:heartState.playbackGeneration})")
    page.set_viewport_size({"width": 1220, "height": 900})
    page.wait_for_timeout(180)
    after = page.evaluate("({a:heartState.physiologicalTime,b:heartState.visualizationTime,g:heartState.playbackGeneration,playing:heartState.playing})")
    verify(after["playing"] and after["g"]==before["g"], "no replay reset on resize")
    verify(after["a"]>=before["a"] and after["b"]>=before["b"], "native clocks monotonic on resize")
    page.locator("#pauseBtn").click()
    page.locator("#v9Next").click()
    verify(page.evaluate("CardiaV9.studyMode") == "study", "learning mode after stage click")
    page.locator("#timeSlider").evaluate("el => {el.value=40;el.dispatchEvent(new Event('input',{bubbles:true}))}")
    verify(page.evaluate("CardiaV9.studyMode") == "live", "manual timeline returns free exploration")
    page.locator("#mechanicalModeBtn").click()
    verify(page.evaluate("CardiacDashboard.view") == "mechanical", "native mechanical view")
    page.locator("#electricalModeBtn").click()
    verify(page.evaluate("CardiacDashboard.view") == "electrical", "native electrical view")
    page.locator("#v7HeaderSettings").click()
    page.locator("#ps6WiggersToggle").check()
    page.locator("#ps6SettingsDone").click()
    verify(page.locator("#dashboardWiggersBtn").is_visible(), "opt-in unlocks Wiggers")
    page.locator("#dashboardWiggersBtn").click()
    page.locator("#v7HeaderSettings").click()
    page.locator("#ps6WiggersToggle").uncheck()
    page.locator("#ps6SettingsDone").click()
    verify(page.evaluate("CardiacDashboard.view") == "electrical", "opt-out restores available view")
    page.locator("#v113TabLearning").click()
    page.wait_for_function("CardiacMainTabs.active === 'learning'")
    verify(page.locator("#v8Learning").is_visible(), "v8 learning intact")
    for width in [320, 390, 768, 1440, 1920]:
        page.set_viewport_size({"width":width,"height":900})
        verify(page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), f"no overflow at {width}px")
    page.emulate_media(reduced_motion="reduce")
    verify(page.evaluate("matchMedia('(prefers-reduced-motion:reduce)').matches"), "reduced-motion environment")
    verify(not errors, "zero uncaught JavaScript errors: "+str(errors))
    browser.close()
print("CARDIA v9 standalone checks PASS:", checks)
