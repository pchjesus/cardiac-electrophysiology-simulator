"""Six-unit studio: real browser, shared routing, learning state and responsive geometry."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
checks=0
def ck(ok,msg):
    global checks
    assert ok,msg
    checks+=1
units=[
("unit-cardiac-cycle","mechanical",[0,1,2,3,4],[1,1,2]),
("unit-conduction","electrical",[None],[0,1,2]),
("unit-ecg-timing","electrical",[None],[0,2,3]),
("unit-mechanics","mechanical",[1,2,3],[1,2,3]),
("unit-wiggers","wiggers",[1,2,3],[1,2,3]),
("unit-nursing","electrical",[None],[0,2,1]),
]
stages=["atrial_systole","isovolumetric_contraction","ejection","isovolumetric_relaxation","filling"]
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    prod=os.environ.get("CARDIA_TEST_PRODUCTION")=="1"
    page.goto((ROOT/("index.html" if prod else "prototypes/cardia-v9/index.html")).as_uri())
    page.wait_for_function("CardiaV9?.ready && CardiaV8?.ready")
    def clock():
        return page.evaluate("({a:heartState.physiologicalTime,b:heartState.visualizationTime,g:heartState.playbackGeneration,hr:heartRate,playing:heartState.playing})")
    def route(name):
        page.locator("#v113Tab"+name.capitalize()).evaluate("e=>e.click()")
        page.wait_for_function("n=>CardiacMainTabs.active===n",arg=name)
    def choose(uid):
        page.locator('#v8LessonList [data-unit="'+uid+'"]').click()
        page.wait_for_function("u=>CardiaV8.activeUnit===u && CardiacCourseV113.activeUnitId===u",arg=uid)
    def visible_art(view):
        selector={"electrical":"#v7ElecDiagram","mechanical":"#v7MechDiagram","wiggers":"#wiggersChart"}[view]
        node=page.locator(selector)
        ck(node.is_visible(),"actual drawing visible "+view)
        ck(node.evaluate("""e=>{const r=e.getBoundingClientRect();return r.width>100&&r.height>50&&getComputedStyle(e).opacity!=='0'}"""),"nonempty drawing "+view)
        if view!="wiggers":
            ck(page.evaluate("CardiacMechanical.mode")==view,"native mechanics mode "+view)
            other="#v7ElecDiagram" if view=="mechanical" else "#v7MechDiagram"
            ck(page.locator(other).is_hidden(),"inactive drawing hidden "+view)
            ck(page.locator("#mechanicalView").evaluate("e=>e.hidden")== (view=="electrical"),"native hidden flag "+view)
        else:
            ck(page.locator("#v7ElecDiagram").is_hidden() and page.locator("#v7MechDiagram").is_hidden(),"Wiggers replaces organ intentionally")
    def enable(on):
        page.locator("#v7HeaderSettings").click()
        page.locator("#ps6WiggersToggle").set_checked(on)
        page.locator("#ps6SettingsDone").click()
    ck(page.locator("#v113TabClinical").is_disabled(),"clinical gate")
    enable(True)
    route("learning")
    ck(page.locator(".v8-path-item").count()==6,"six available units")
    for uid,view,targets,answers in units:
        before=clock()
        choose(uid)
        page.locator("#v8StepDiscover").click()
        ck(clock()==before,"read no seek "+uid)
        ck(page.locator(".studio-goals").is_visible(),"goals "+uid)
        ck(page.locator(".cycle-model-note").is_visible(),"limits "+uid)
        page.locator("#v8StepObserve").click()
        ck(page.locator("[data-cycle-stage]").count()==len(targets),"specific tasks "+uid)
        page.locator("[data-predict='0']").click()
        page.locator("[data-cycle-check='0']").check()
        for i,target in enumerate(targets):
            before=clock()
            page.locator("#cycleStage"+str(i)).click()
            page.wait_for_function("CardiacMainTabs.active==='simulator'")
            after=clock()
            ck(page.evaluate("CardiacDashboard.view")==view,"native view "+uid)
            visible_art(view)
            if view=="mechanical" and target is not None:
                ck(page.evaluate("""()=>[...document.querySelectorAll('#v7MechDiagram [data-native-valve]')].every(e=>e.dataset.state===(CardiacMechanical.currentState.valves[e.dataset.nativeValve]?'open':'closed'))"""),"rendered valve state matches native stage")
            ck(after["hr"]==before["hr"] and not after["playing"],"HR preserved, paused "+uid)
            if target is None:
                ck(after==before,"free task no seek "+uid)
            else:
                ck(after["g"]==before["g"]+1,"one native seek "+uid)
                ck(page.evaluate("CardiaV9.selectedStage")==stages[target],"selected stage "+uid)
            ck(page.locator("#cycleLabReturn").is_visible(),"return visible "+uid)
            if uid=="unit-ecg-timing":
                ck(page.locator("#v7RatePanel").evaluate("e=>e.open"),"HR control open")
                ck(page.locator("#v7References").evaluate("e=>e.open"),"metrics open")
                ck(page.locator("#cycleJumpMetrics").is_visible(),"metrics shortcut visible")
                ck(page.locator("#cycleReturnFromMetrics").is_visible(),"return near measurement values")
                page.locator("#cycleJumpMetrics").click()
                ck(page.locator("#v7Metrics").evaluate("e=>document.activeElement===e"),"metrics jump restores focus")
                for hr in [60,80,120]:
                    page.locator("#heartRateSlider").evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}",hr)
                    ck(page.evaluate("Math.abs(getActiveTiming().rr-60000/heartRate)<.01"),"native RR "+str(hr))
                after=clock()
            if uid=="unit-nursing":
                ck(page.locator("#v7RatePanel").evaluate("e=>e.open"),"nursing HR control open")
            if i%2:
                route("learning")
            else:
                page.locator("#cycleReturnFromMetrics" if uid=="unit-ecg-timing" else "#cycleReturn").click()
                page.wait_for_function("CardiacMainTabs.active==='learning'")
            ck(clock()==after,"return preserves clock "+uid)
            ck(page.evaluate("CardiaV8.activeUnit")==uid and page.evaluate("CardiaV8.phase")=="observe","return preserves unit/phase "+uid)
            page.wait_for_function("id=>document.activeElement?.id===id",arg="cycleStage"+str(i))
            ck(page.locator("[data-cycle-check='0']").is_checked(),"checks kept "+uid)
            ck(page.locator("[data-predict='0']").get_attribute("aria-pressed")=="true","prediction kept "+uid)
        before=clock()
        page.locator("#v8LaunchLab").click()
        page.wait_for_function("CardiacMainTabs.active==='simulator'")
        ck(clock()==before,"free observation no seek "+uid)
        visible_art(view)
        route("learning")
        page.wait_for_function("document.activeElement?.id==='v8LaunchLab'")
        page.locator("#v8StepCheck").click()
        ck(page.locator("[data-cycle-question]").count()==3,"three questions "+uid)
        for i,correct in enumerate(answers):
            page.locator("[data-cycle-question='"+str(i)+"']").click()
            ck(page.locator("[data-answer]").count()==4,"four choices "+uid)
            ck(page.locator(".v8-feedback").count()==0,"no answer leak "+uid)
            page.locator("[data-answer='"+str((correct+1)%4)+"']").click()
            ck("다시 연결" in page.locator(".v8-feedback").inner_text(),"wrong feedback "+uid)
            page.locator("#cycleRetry").click()
            ck(page.locator(".v8-feedback").count()==0,"retry "+uid)
            page.locator("[data-answer='"+str(correct)+"']").click()
            ck("정확해요" in page.locator(".v8-feedback").inner_text(),"correct feedback "+uid)
        ck(clock()==before,"answers never seek "+uid)
        ck(not page.evaluate("CardiacCourseV113.completedUnitIds.length"),"no automatic completion")
        page.locator("#cycleComplete").click()
        ck(page.evaluate("CardiacCourseV113.completedUnitIds")==[uid],"native completion "+uid)
        page.locator("#cycleComplete").click()
        ck(not page.evaluate("CardiacCourseV113.completedUnitIds.length"),"cancel completion "+uid)
    for uid,view,targets,answers in units:
        choose(uid)
        page.locator("#v8StepCheck").click()
        ck(page.evaluate("CardiaV8.practiceAnswer")==answers[-1],"independent quiz memory "+uid)
        page.locator("#v8StepObserve").click()
        ck(page.locator("[data-cycle-check='0']").is_checked(),"independent task memory "+uid)
    # Test actual visible geometry, not just document width.
    for width in [320,390,768,1024,1440,1920]:
        page.set_viewport_size({"width":width,"height":900})
        for uid,_,_,_ in units:
            choose(uid)
            for phase in ["Discover","Observe","Check"]:
                page.locator("#v8Step"+phase).click()
                ck(page.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),f"page overflow {uid} {phase} {width}")
                ck(page.locator("#v8Activity").evaluate("e=>e.scrollWidth<=e.clientWidth+2"),f"activity overflow {uid} {phase} {width}")
                ck(page.locator("#v8Activity").evaluate("""e=>[...e.querySelectorAll('button:not([hidden]), .cycle-stage-row, .studio-concept')].filter(x=>x.getClientRects().length).every(x=>x.scrollWidth<=x.clientWidth+2)"""),f"internal overflow {uid} {phase} {width}")
    page.set_viewport_size({"width":1440,"height":900})
    choose("unit-wiggers")
    page.locator("#v8StepObserve").click()
    page.locator("#cycleStage0").click()
    enable(False)
    ck(page.locator("#cycleLabReturn").is_hidden(),"opt-out clears stale context")
    ck(page.evaluate("CardiacDashboard.view")== "electrical","opt-out native electrical fallback")
    route("learning")
    ck(page.locator('#v8LessonList [data-unit="unit-wiggers"]').count()==0,"optional studio lesson removed")
    ck(page.evaluate("CardiaV8.activeUnit===CardiacCourseV113.activeUnitId && CardiaV8.activeUnit!=='unit-wiggers'"),"native fallback synchronized")
    ck(not page.evaluate("CardiaV8.wiggersEnabled"),"optional studio flag false")
    ck(page.locator('#v8Learning [data-unit="unit-wiggers"]:visible').count()==0,"no visible optional lesson")
    choose("unit-ecg-timing")
    page.locator("#v8Source > summary").click()
    ck(page.locator("#v8NativeHost .v113-unit-picker").is_hidden(),"duplicate course picker hidden")
    before=clock()
    page.locator("#v8NativeHost .v113-course-actions .v113-primary").click()
    page.wait_for_function("CardiacMainTabs.active==='simulator'")
    ck(clock()==before,"source observation no seek")
    ck(page.evaluate("CardiacDashboard.view")== "electrical","source observation uses related view")
    ck(page.locator("#cycleLabReturn").is_visible(),"source observation has return")
    page.locator("#cycleReturn").click()
    page.wait_for_function("document.activeElement?.id==='studioNativeObserve'")
    ck(clock()==before,"source return preserves clock")
    ck(page.locator("#v8Source").evaluate("e=>e.open"),"source remains open on return")
    page.locator("#v8Source > summary").click()
    # A real animated navigation uses the same context; ordinary route return
    # restores focus after the transition changes visibility.
    page.emulate_media(reduced_motion="no-preference")
    page.locator("#v8StepObserve").click()
    page.locator("#cycleStage0").click()
    page.locator("#v113TabLearning").click()
    page.wait_for_function("CardiacMainTabs.active==='learning' && document.activeElement?.id==='cycleStage0'")
    ck(page.evaluate("CardiaV8.phase")== "observe","animated return preserves task")
    page.emulate_media(reduced_motion="reduce")
    route("simulator")
    ck(page.locator("#cycleLabReturn").is_hidden(),"no stale task on unrelated visit")
    # Ready and paused programmatic paths as well as real view-button clicks.
    page.locator("#resetBtn").click()
    for width in [320,768,1440,1920]:
        page.set_viewport_size({"width":width,"height":900})
        for v in ["mechanical","electrical","mechanical","electrical"]:
            before=clock()
            page.evaluate("v=>CardiacDashboard.setView(v)",v)
            page.wait_for_function("v=>CardiacMechanical.mode===v",arg=v)
            visible_art(v)
            ck(clock()==before,"programmatic view never seeks "+v)
        for v,button in [("mechanical","mechanicalModeBtn"),("electrical","electricalModeBtn")]:
            page.locator("#"+button).click()
            visible_art(v)
    route("learning")
    choose("unit-ecg-timing")
    page.locator("#v8StepDiscover").click()
    for width in [1024,1440,1920]:
        page.set_viewport_size({"width":width,"height":900})
        ck(page.locator(".v8-course-layout").evaluate("""e=>{const p=e.querySelector('.v8-path').getBoundingClientRect(),m=e.querySelector('.v8-main').getBoundingClientRect();return p.width>=215&&p.width<=265&&m.width>p.width*1.6}"""),"right lesson prioritized "+str(width))
        ck(page.locator(".cycle-lead").evaluate("e=>getComputedStyle(e).maxWidth==='none' && e.getBoundingClientRect().width>=e.parentElement.clientWidth-60"),"full-width lead "+str(width))
        ck(page.locator(".cycle-lead").evaluate("e=>getComputedStyle(e).wordBreak==='keep-all'"),"Korean word wrapping")
    ck(page.locator(".studio-goal-item").count()==3,"three independently wrapped learning goals")
    ck(page.locator(".v8-main").evaluate("e=>e.scrollWidth<=e.clientWidth+2"),"no clipped reading panel")
    ck(page.locator("#heartSVG").count()==1 and page.locator("#ecgCanvas").count()==1,"single native nodes")
    ck(not errors,"JS errors "+str(errors))
    browser.close()
print("CARDIA six-unit checks PASS:",checks)
