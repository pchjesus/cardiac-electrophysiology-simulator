/* CARDIA v7 • new interaction architecture around the existing clinical-safe engine.
   No new physiology clock, no independent animation RAF, no copied engine nodes. */
(function(root){
'use strict';
const $=id=>document.getElementById(id);
const app=document.querySelector('.app.ps-mode.ps6-app');
const native=root.CardiacMainTabs, course=root.CardiacCourseV113, dashboard=root.CardiacDashboard;
if(!app||!native||!course||!dashboard||!$('v113SimulatorScreen')||!$('ps6Menu'))return;
const escaped=(v)=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeGet=(key)=>{try{return root.localStorage.getItem(key)}catch(_){return null}};
const safeSet=(key,value)=>{try{root.localStorage.setItem(key,value)}catch(_){}};
const reduced=()=>root.matchMedia('(prefers-reduced-motion:reduce)').matches||app.dataset.ps6LessMotion==='true';
const navigate=next=>{
 if(next===native.active)return false;
 if(next==='clinical' && $('v113TabClinical')?.disabled)return false;
 if(root.PulseSpaceV6?.navigate)return root.PulseSpaceV6.navigate(next);
 return native.switchTo(next);
};
const frame=document.createElement('div');frame.id='v7App';
frame.innerHTML=`
 <aside id="v7Rail" aria-label="주요 메뉴">
  <div class="v7-brand"><span class="v7-brandmark" aria-hidden="true">♡</span><span class="v7-brandtext"><b>CARDIA</b><small>THE HEART, EXPLAINED</small></span></div>
  <span class="v7-rail-eyebrow">WORKSPACE</span><nav class="v7-nav" id="v7Nav" aria-label="화면 선택"></nav>
  <div class="v7-rail-rule"></div><div class="v7-rail-note"><b>하나의 시간, 두 가지 관찰.</b><span>전기 신호와 심장 움직임을 함께 읽는 학습 도구예요.</span></div>
  <div class="v7-rail-bottom"><button id="v7RailTour" title="사용 방법" type="button"><span class="v7-action-icon">ⓘ</span><span class="v7-label">처음 사용하기</span></button><button id="v7RailSettings" title="학습 설정" type="button"><span class="v7-action-icon">⚙</span><span class="v7-label">학습 환경 설정</span></button></div>
  <button class="v7-collapse" id="v7RailCollapse" title="사이드바 접기" type="button"><span class="v7-action-icon">⇤</span><span class="v7-label">메뉴 접기</span></button>
 </aside>
 <button id="v7Shade" hidden type="button" aria-label="메뉴 닫기"></button>
 <main id="v7Content">
  <header id="v7Mast"><button type="button" id="v7MobileMenu" class="v7-mobile-menu" aria-label="전체 메뉴 열기" aria-expanded="false">☰</button>
   <div class="v7-crumb"><span>CARDIA</span><span class="v7-crumb-arrow">/</span><strong id="v7CurrentPlace">심장 관찰실</strong></div>
   <div class="v7-toolbar"><span class="v7-educational">● 시뮬레이션 · 실제 환자 데이터 아님</span><button class="v7-top-btn" type="button" id="v7HeaderGuide">사용 방법</button><button class="v7-top-btn" type="button" id="v7HeaderSettings">설정 ⚙</button></div>
  </header>
  <div id="v7Routes"></div>
 </main>
 <div id="v7TourOverlay" hidden role="dialog" aria-modal="true" aria-labelledby="v7TourTitle"><div class="v7-tour-card"><small id="v7TourStep">WELCOME / 01—04</small><h2 id="v7TourTitle"></h2><p id="v7TourBody"></p><div class="v7-tour-actions"><button type="button" id="v7TourSkip">닫기</button><button type="button" id="v7TourNext">다음 →</button></div></div></div>`;
app.prepend(frame);
const sim=$('v113SimulatorScreen'), learn=$('v113LearningScreen'), clinical=$('v113ClinicalScreen');
$('v7Routes').append(sim,learn,clinical);
$('v7Nav').append($('ps6Menu'));
const sourceButtons={simulator:$('v113TabSimulator'),learning:$('v113TabLearning'),clinical:$('v113TabClinical')};
for(const [route,btn] of Object.entries(sourceButtons)){
 if(!btn)continue;
 btn.title={simulator:'심장 관찰실',learning:'개념 아틀라스',clinical:'임상 적용(검토 전)'}[route];
 const label=btn.querySelector('.ps6-nav-label');
 if(label){const locked=label.querySelector('.ps6-locked');label.firstChild.textContent={simulator:'심장 관찰실',learning:'개념 아틀라스',clinical:'임상 적용'}[route];if(locked)locked.textContent='검토 중';}
 btn.setAttribute('aria-label',btn.title);
}
const simRoot=document.createElement('section');simRoot.id='v7Sim';simRoot.className='v7-page';
simRoot.innerHTML=`
 <header class="v7-hero"><div><p class="v7-overline">01 — OBSERVATION LAB</p><h1>심장의 순간을<br><em>천천히 펼쳐보다.</em></h1><p class="v7-subtitle">전기 신호에서 수축까지. 한 박동을 멈추고, 움직이고, 다시 살펴보세요.</p></div><aside class="v7-hero-hint">먼저 <b>재생</b>을 눌러보세요.<br>그림과 ECG가 같은 심장주기에 따라 움직입니다.</aside></header>
 <div class="v7-workbench">
  <div class="v7-bench-head"><b>LIVE HEART STUDY <span style="font-weight:500;color:#b1bbc0">/ 동기화된 한 박동</span></b><span class="v7-live"><i></i>교육용 생리 모형</span></div>
  <div class="v7-observe">
   <section class="v7-anatomy" aria-label="심장 도식"><div class="v7-view-toolbar"><div class="v7-area-title">무엇을 관찰할까요?</div><div class="v7-mode-host" id="v7Switch"></div></div><div class="v7-stage" id="v7Stage"></div><div class="v7-path" id="v7Path" aria-label="전기 전도 경로"><span class="v7-path-step" data-stage="SA"><i>1</i>SA</span><span class="v7-path-step" data-stage="AV"><i>2</i>AV</span><span class="v7-path-step" data-stage="His"><i>3</i>His</span><span class="v7-path-step" data-stage="Branches"><i>4</i>좌·우각</span><span class="v7-path-step" data-stage="Purkinje"><i>5</i>Purkinje</span></div></section>
   <aside class="v7-story" aria-label="현재 심장 사건"><span class="v7-story-index">AT THIS MOMENT / 지금 일어나는 일</span><div class="v7-event-title" id="v7EventTitle"></div><div class="v7-event-copy" id="v7EventCopy"></div><details class="v7-now-details" id="v7NowDetails" open><summary>전기·기계적 단계 자세히 보기 <span>＋</span></summary><div class="v7-now-section"><div class="v7-now-row"><small>전기적 사건</small><div id="v7Electric"></div></div><div class="v7-now-row"><small>기계적 단계</small><div id="v7Mechanical"></div></div><div class="v7-now-row"><small>생리학적 해설</small><div id="v7Physiology"></div></div></div></details><div class="v7-help-hint"><strong>관찰 팁</strong> · 시간축을 조금씩 이동하면 각 사건이 바뀌는 순간을 찾을 수 있어요.<br><button class="v7-help-mini" id="v7GoTheory" type="button">관련 개념 학습하기 ↗</button></div></aside>
  </div>
  <div class="v7-controls"><div class="v7-control-actions"><div class="v7-controls-heading" style="margin-bottom:9px">PLAYBACK / 재생</div><div id="v7Transport"></div></div><div class="v7-control-timeline" id="v7Time"></div><details class="v7-control-hr" id="v7RatePanel"><summary>심박수 <strong id="v7RateValue">80 bpm</strong><span>⌄</span></summary><div id="v7Rate"></div></details></div>
  <section class="v7-signal" aria-label="ECG 신호"><div class="v7-signal-head"><div><h2>ECG</h2><small>심전도 · 위 심장과 같은 시간의 파형</small></div><span class="v7-signal-tag">REAL-TIME SIGNAL</span></div><div class="v7-signal-box" id="v7Wave"></div><div class="v7-signal-footer"><div id="v7ECGRate"></div><div id="v7ECGStatus"></div></div></section>
 </div>
 <section class="v7-after"><div><h3>관찰에서 이해로.</h3><p>전도 경로, 판막 상태, ECG 간격을 더 알아보세요.</p></div><div class="v7-after-actions"><button type="button" class="v7-secondary" id="v7ShowDetails">측정값 · 세부 자료</button><button type="button" class="v7-primary" id="v7Study">개념 아틀라스로 →</button></div></section>
 <details class="v7-references" id="v7References"><summary>자료와 자세한 설명 보기 <small style="font-size:10px;font-weight:500;color:#92a1a7">기존 근거와 측정 자료 보존</small></summary><div class="v7-ref-grid"><section class="v7-ref-block"><h3>ECG 파형과 의미</h3><div id="v7WaveChips"></div><div id="v7WaveText"></div></section><section class="v7-ref-block"><h3>심전도 시간 간격</h3><div id="v7Metrics"></div></section><section class="v7-ref-block"><h3>간호학적 의미</h3><div id="v7Nursing"></div></section><section class="v7-ref-block"><h3>개념 설명 · 근거</h3><div id="v7Concepts"></div><div id="v7SourcesBtn"></div><div id="v7Sources"></div></section></div></details>
 <p class="v7-footer">CARDIA · INTERACTIVE PHYSIOLOGY / 실제 해부학적 비율·환자 진단을 위한 모델이 아닙니다.</p>`;
sim.prepend(simRoot);
function move(selector,target,required=true){const node=document.querySelector(selector),host=$(target);if(!node||!host){if(required)throw Error('v7 missing '+selector+' > '+target);return null}host.append(node);return node;}
move('.heart-mode-switch','v7Switch');
move('.dashboard-stage','v7Stage');
move('.controller-buttons','v7Transport');
move('.timeline','v7Time');
move('.heart-rate-control','v7Rate');
move('.ecg-wrapper','v7Wave');
move('#heartRateDisplay','v7ECGRate');
move('#rhythmStatus','v7ECGStatus');
move('#phaseTitle','v7EventTitle');
move('#phaseDescription','v7EventCopy');
move('#dashboardElectrical','v7Electric');
move('#dashboardMechanical','v7Mechanical');
move('#dashboardPhysiology','v7Physiology');
move('.ecg-interpretation','v7WaveChips');
move('#dashboardEcgDetails','v7WaveText',false);
move('.dashboard-ecg-details','v7WaveText');
move('.measurements-panel','v7Metrics');
move('#dashboardNursing','v7Nursing');
move('.dashboard-caution','v7Nursing');
move('#psConceptHelp','v7Concepts');
move('#psSourcesButton','v7SourcesBtn');
move('#psSources','v7Sources');
// Wiggers enlargement remains the original dashboard action, not a second graph.
const focus=$('dashboardFocusBtn');if(focus)$('v7Stage').append(focus);
const modeNames={electrical:'전기 전도',mechanical:'수축 · 판막',wiggers:'위거스'};
for(const [key,id] of [['electrical','electricalModeBtn'],['mechanical','mechanicalModeBtn'],['wiggers','dashboardWiggersBtn']]){const el=$(id);if(el){el.textContent=modeNames[key];el.title=modeNames[key]+' 관찰하기';}}
let previousView='';
function syncView(){
 const view=dashboard.view||'electrical';
 // Dashboard.setView is also used programmatically by learning and settings.
 // Unlike a manual mode-button click, it does not update CardiacMechanical.
 // Keep the original mode/hidden flags and actual organ rendering consistent.
 const mechanics=root.CardiacMechanical;
 if(view!=='wiggers'&&mechanics?.mode!==view)mechanics?.selectMode(view);
 if(view===previousView)return;
 previousView=view;simRoot.dataset.view=view;
 $('v7Path').hidden=view!=='electrical';
 $('v7Stage').classList.toggle('v7-wiggers',view==='wiggers');
}
const stage=$('v7Stage').querySelector('.dashboard-stage');
if(stage)new MutationObserver(syncView).observe(stage,{attributes:true,attributeFilter:['data-view']});
for(const id of ['electricalModeBtn','mechanicalModeBtn','dashboardWiggersBtn'])$(id)?.addEventListener('click',syncView);
syncView();
function syncConduction(){
 let stage='';
 if($('SA')?.classList.contains('active-node'))stage='SA';
 else if($('AV')?.classList.contains('active-node'))stage='AV';
 else if($('His')?.classList.contains('active-node'))stage='His';
 else if($('Purkinje')?.classList.contains('active-node'))stage='Purkinje';
 else if($('RBB')?.classList.contains('active-path')||$('LBB')?.classList.contains('active-path'))stage='Branches';
 for(const node of $('v7Path').querySelectorAll('[data-stage]'))node.classList.toggle('v7-active',node.dataset.stage===stage);
}
new MutationObserver(syncConduction).observe($('heartSVG'),{subtree:true,attributes:true,attributeFilter:['class']});syncConduction();
// Read-only bpm mirror. The original HR slider remains the only editor of the value.
function syncRate(){const value=$('heartRateSlider')?.value;$('v7RateValue').textContent=(value||'80')+' bpm';}
$('heartRateSlider')?.addEventListener('input',syncRate);syncRate();
$('v7ShowDetails').addEventListener('click',()=>{$('v7References').open=true;$('v7References').scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});});
for(const id of ['v7Study','v7GoTheory'])$(id).addEventListener('click',()=>navigate('learning'));
// Learning is a completely new route composition, while native units, text,
// Guided and completion state remain the source of truth.
const learnRoot=document.createElement('section');learnRoot.id='v7Learn';learnRoot.className='v7-page';
learnRoot.innerHTML=`
 <header class="v7-hero"><div><p class="v7-overline">02 — THE LEARNING ATLAS</p><h1>질문을 따라가는<br><em>심장학의 여정.</em></h1><p class="v7-subtitle">배우고 싶은 개념을 선택하세요. 한 단원을 읽은 후 시뮬레이터에서 직접 확인할 수 있어요.</p></div><aside class="v7-hero-hint">읽었다고 자동 완료되지 않아요.<br>학습 완료 여부는 기존 단원 기록을 사용합니다.</aside></header>
 <div class="v7-learn-shell"><nav class="v7-chapter-map" aria-label="학습 경로"><div class="v7-map-heading"><small>YOUR LEARNING PATH</small><h2>개념 지도</h2><p>질문을 누르면 오른쪽 본문이 바뀝니다.</p></div><div id="v7Lessons" class="v7-lessons"></div><div class="v7-map-footer"><span id="v7Progress">완료 0 / 5개 주제</span><div class="v7-map-track"><i id="v7ProgressBar"></i></div></div></nav>
 <article class="v7-reading"><div class="v7-reading-head"><div><span class="v7-reading-overline">CHAPTER READING</span><h2>선택한 단원 읽기</h2></div><span style="font-size:22px;color:#b4bfc3">↗</span></div><div id="v7NativeCourse"></div><div class="v7-read-cta"><span>시뮬레이터를 열어 같은 과정을 관찰하세요.</span><button id="v7ObserveNow" type="button" class="v7-primary">심장 관찰실로 이동 →</button></div></article></div><p class="v7-footer">6단원 중 위거스는 선택 학습입니다. 임상 적용은 검토 완료 전까지 제공하지 않습니다.</p>`;
learn.prepend(learnRoot);
move('#v113LearningScreen .v113-course-shell','v7NativeCourse');
const units=[
 ['unit-cardiac-cycle','한 박동은 어떻게 이어질까?','심장주기의 전체 흐름'],
 ['unit-conduction','전기 신호는 어디서 시작할까?','SA · AV · His–Purkinje'],
 ['unit-ecg-timing','ECG 파형은 무엇을 의미할까?','P · PR · QRS · ST · T'],
 ['unit-mechanics','판막은 언제 열리고 닫힐까?','수축 · 판막 · 혈류'],
 ['unit-wiggers','여러 변화를 한 번에 읽으려면?','위거스 · 선택 학습'],
 ['unit-nursing','간호사는 무엇을 관찰해야 할까?','환자 상태 · 간호 사정']
];
for(const [i,[id,title,sub]] of units.entries()){
 const button=document.createElement('button');button.type='button';button.className='v7-lesson';button.dataset.unit=id;
 if(id==='unit-wiggers')button.classList.add('v7-optional');
 button.innerHTML=`<span class="v7-lesson-number">${String(i+1).padStart(2,'0')}</span><span><strong>${escaped(title)}</strong><small>${escaped(sub)}</small></span><span class="v7-lesson-arrow">↗</span>`;
 button.addEventListener('click',()=>{
  if(id==='unit-wiggers' && app.dataset.ps6Wiggers!=='on')return;
  course.selectUnit(id);
  refreshLearning();
  if(root.matchMedia('(max-width:720px)').matches)$('v7NativeCourse').scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
 });
 $('v7Lessons').append(button);
}
function refreshLearning(){
 const enabled=app.dataset.ps6Wiggers==='on';
 for(const el of $('v7Lessons').querySelectorAll('.v7-optional'))el.hidden=!enabled;
 const current=course.activeUnitId;
 for(const btn of $('v7Lessons').querySelectorAll('button')){
  const selected=btn.dataset.unit===current;btn.setAttribute('aria-current',selected?'step':'false');btn.querySelector('.v7-lesson-arrow').textContent=selected?'●':'↗';
 }
 const completed=course.completedUnitIds||[];
 const denom=enabled?6:5;
 const count=completed.filter(k=>enabled||k!=='unit-wiggers').length;
 $('v7Progress').textContent=`완료 ${count} / ${denom}개 주제`;
 $('v7ProgressBar').style.width=Math.min(100,count/denom*100)+'%';
}
const courseRoot=$('v7NativeCourse');
if(courseRoot)new MutationObserver(refreshLearning).observe(courseRoot,{subtree:true,childList:true,characterData:true});
$('v7ObserveNow').addEventListener('click',()=>{
 const current=course.activeUnitId;
 navigate('simulator');
 if(current==='unit-mechanics')dashboard.setView('mechanical');
 else if(current==='unit-wiggers'&&app.dataset.ps6Wiggers==='on')dashboard.setView('wiggers');
 else dashboard.setView('electrical');
 syncView();
});
refreshLearning();
// Top-level navigation, keeping the existing disabled Clinical QA gate.
const labelMap={simulator:'심장 관찰실',learning:'개념 아틀라스',clinical:'임상 적용'};
function syncRoute(){const active=native.active;$('v7CurrentPlace').textContent=labelMap[active]||'심장 관찰실';refreshLearning();closeDrawer();}
for(const screen of [sim,learn,clinical])if(screen)new MutationObserver(syncRoute).observe(screen,{attributes:true,attributeFilter:['hidden']});syncRoute();
const mobileNote=root.matchMedia('(max-width:720px)');
function syncNotes(mobile){const note=$('v7NowDetails');if(note)note.open=!mobile;}
syncNotes(mobileNote.matches);mobileNote.addEventListener?.('change',e=>syncNotes(e.matches));
// The v6 settings dialog continues to own Wiggers opt-in and reduced motion.
for(const id of ['v7RailSettings','v7HeaderSettings'])$(id).addEventListener('click',()=>{closeDrawer();root.PulseSpaceV6?.openSettings();});
const collapse=$('v7RailCollapse');
function setCollapse(flag){frame.classList.toggle('v7-collapsed',flag);collapse.title=flag?'사이드바 펼치기':'사이드바 접기';collapse.setAttribute('aria-label',collapse.title);collapse.querySelector('.v7-action-icon').textContent=flag?'⇥':'⇤';safeSet('cardia-v7-rail',flag?'closed':'open');}
setCollapse(safeGet('cardia-v7-rail')==='closed');collapse.addEventListener('click',()=>setCollapse(!frame.classList.contains('v7-collapsed')));
function closeDrawer(){frame.classList.remove('v7-drawer');$('v7Shade').hidden=true;$('v7MobileMenu').setAttribute('aria-expanded','false');}
$('v7MobileMenu').addEventListener('click',()=>{const next=!frame.classList.contains('v7-drawer');frame.classList.toggle('v7-drawer',next);$('v7Shade').hidden=!next;$('v7MobileMenu').setAttribute('aria-expanded',String(next));});
$('v7Shade').addEventListener('click',closeDrawer);
root.addEventListener('resize',()=>{if(root.innerWidth>950)closeDrawer()},{passive:true});
// Contextual, user-controlled first-use tutorial. No forced auto-tour.
const steps=[
 ['여기에서 시작해요.','재생을 누르면 심장 그림과 ECG가 같은 시뮬레이션 시간에 따라 움직여요. 시간을 멈추거나 직접 움직여 볼 수도 있어요.'],
 ['두 가지 관찰을 오가세요.','전기 전도는 전기 신호의 이동을, 수축·판막은 심장 방과 판막 상태를 보여줘요. 보기를 바꿔도 심장주기 시점은 유지돼요.'],
 ['어떤 일이 일어나는지 읽어보세요.','오른쪽 설명은 지금의 전기적 사건, 기계적 단계, 생리학적 의미를 알려줘요. 아래 ECG도 함께 보세요.'],
 ['개념 아틀라스로 이어가세요.','왼쪽의 개념 아틀라스에서 질문을 고르고 기존 학습 단원을 읽을 수 있어요. 위거스는 설정에서 선택했을 때만 나타나요.']
];
let tourIndex=0,tourReturn=null;
function tourRender(){const [title,body]=steps[tourIndex];$('v7TourStep').textContent=`QUICK START / ${String(tourIndex+1).padStart(2,'0')}—04`;$('v7TourTitle').textContent=title;$('v7TourBody').textContent=body;$('v7TourNext').textContent=tourIndex===steps.length-1?'시작하기 ✓':'다음 →';}
function tourOpen(){tourReturn=document.activeElement;tourIndex=0;$('v7TourOverlay').hidden=false;tourRender();$('v7TourNext').focus({preventScroll:true});}
function tourClose(){$('v7TourOverlay').hidden=true;tourReturn?.focus?.({preventScroll:true});}
for(const id of ['v7RailTour','v7HeaderGuide'])$(id).addEventListener('click',()=>{closeDrawer();tourOpen();});
$('v7TourSkip').addEventListener('click',tourClose);$('v7TourNext').addEventListener('click',()=>{if(tourIndex===steps.length-1)return tourClose();tourIndex++;tourRender();});
$('v7TourOverlay').addEventListener('click',e=>{if(e.target===$('v7TourOverlay'))tourClose()});
root.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('v7TourOverlay').hidden)tourClose();closeDrawer();}});
// Native-state-driven anatomical ATLAS illustrations. The originals stay in the
// DOM and keep receiving engine updates. These overlays NEVER compute physiology.
const electricArt=`<svg xmlns="http://www.w3.org/2000/svg" id="v7ElecDiagram" class="v7-new-organ v7-electric-organ" viewBox="0 0 650 480" role="img" aria-label="심장 네 공간과 SA, AV, His, 좌·우각, 푸르키녜 전도 경로를 나타내는 교육용 도식">
 <defs><linearGradient id="v7Tissue" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbe8e6"/><stop offset="1" stop-color="#eebbc0"/></linearGradient><linearGradient id="v7Atrium" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fdf9f7"/><stop offset="1" stop-color="#f1d5d7"/></linearGradient><linearGradient id="v7VesselBlue" x1="0" x2="1"><stop stop-color="#84b3c3"/><stop offset="1" stop-color="#b6d2da"/></linearGradient><filter id="v7OrganShadow" x="-20%" y="-20%" width="145%" height="150%"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#b4b9b9" flood-opacity=".21"/></filter></defs>
 <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M215 112C178 73 174 49 168 25" stroke="url(#v7VesselBlue)" stroke-width="25"/><path d="M246 124C268 79 286 70 329 72" stroke="#86b5c4" stroke-width="25"/><path d="M418 112C423 46 462 37 482 54Q500 69 490 100" stroke="#d7a4a9" stroke-width="26"/><path d="M445 130C459 91 492 84 519 91" stroke="#d7a4a9" stroke-width="23"/></g>
 <path d="M318 127C282 85 201 88 174 154C149 212 174 285 207 328C234 370 285 412 326 439C404 408 458 360 479 295C498 228 491 170 454 134C424 103 366 99 318 127Z" fill="url(#v7Tissue)" stroke="#a86470" stroke-width="3" filter="url(#v7OrganShadow)"/>
 <path class="v7-flow-tissue" d="M315 143C285 106 209 116 201 171C194 217 237 249 285 232C302 227 311 213 316 198C334 229 351 235 381 231C432 227 455 193 442 153C428 113 366 110 315 143Z"/>
 <path d="M310 239C267 229 221 243 224 297C230 362 282 402 327 428C333 386 329 304 310 239Z" fill="#f4cbd0" fill-opacity=".48" stroke="#c78b93" stroke-width="2.3"/>
 <path d="M330 237C366 232 423 242 435 283C449 348 381 400 327 428C347 349 345 281 330 237Z" fill="#ecc2c7" fill-opacity=".56" stroke="#b97986" stroke-width="2.5"/>
 <path d="M315 208Q320 287 327 428" stroke="#ffffff" stroke-width="8" fill="none" opacity=".76"/>
 <g class="v7-chamber-label"><text x="236" y="178">심방</text><text x="365" y="178">심방</text><text x="263" y="332">심실</text><text x="376" y="332">심실</text></g>
 <path class="v7-conduction-line" d="M230 157Q268 183 308 226Q316 255 327 273L292 325Q276 347 267 372M327 273L365 319Q380 353 403 369"/>
 <path class="v7-conduction-line" d="M327 273Q322 338 327 395" stroke-width="3" opacity=".65"/>
 <g data-stage="SA"><circle class="v7-electrode-halo" cx="229" cy="157" r="22"/><circle class="v7-electrode" cx="229" cy="157" r="9"/></g>
 <g data-stage="AV"><circle class="v7-electrode-halo" cx="308" cy="226" r="21"/><circle class="v7-electrode" cx="308" cy="226" r="9"/></g>
 <g data-stage="His"><circle class="v7-electrode-halo" cx="327" cy="274" r="21"/><circle class="v7-electrode" cx="327" cy="274" r="9"/></g>
 <g data-stage="Branches"><circle class="v7-electrode-halo" cx="292" cy="327" r="15"/><circle class="v7-electrode" cx="292" cy="327" r="7"/><circle class="v7-electrode-halo" cx="366" cy="321" r="15"/><circle class="v7-electrode" cx="366" cy="321" r="7"/></g>
 <g data-stage="Purkinje"><circle class="v7-electrode-halo" cx="266" cy="372" r="17"/><circle class="v7-electrode" cx="266" cy="372" r="7"/><circle class="v7-electrode-halo" cx="404" cy="369" r="17"/><circle class="v7-electrode" cx="404" cy="369" r="7"/></g>
 <g class="v7-leader"><path d="M226 157L163 134H79"/><path d="M309 228L247 257H82"/><path d="M328 275L416 258H524"/><path d="M291 326L225 362H89"/><path d="M402 370L454 397H548"/></g>
 <g class="v7-point-label"><text x="79" y="126">SA 동방결절</text><text x="82" y="249">AV 방실결절</text><text x="524" y="250" text-anchor="end">His 히스다발</text><text x="89" y="354">좌·우각</text><text x="548" y="390" text-anchor="end">푸르키녜</text></g>
 <text class="v7-organ-title" x="35" y="29">ELECTRICAL PATHWAY</text><text class="v7-visual-note" x="325" y="466" text-anchor="middle">전도 순서를 설명하기 위한 모형 · 실제 해부학적 위치와 비례는 단순화됨</text>
 </svg>`;
const mechanicalArt=`<svg xmlns="http://www.w3.org/2000/svg" id="v7MechDiagram" class="v7-new-organ v7-mechanical-organ" viewBox="0 0 650 455" role="img" aria-label="우심방 우심실 좌심방 좌심실, 네 판막과 혈류 흐름을 나타내는 교육용 심장 도식">
 <defs><linearGradient id="v7Shell" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f9e7e7"/><stop offset="1" stop-color="#eed7d7"/></linearGradient><linearGradient id="v7BlueFill" x1="0" x2="1"><stop stop-color="#dff0f3"/><stop offset="1" stop-color="#afcfd8"/></linearGradient><linearGradient id="v7RedFill" x1="0" x2="1"><stop stop-color="#fde9e9"/><stop offset="1" stop-color="#eebcbd"/></linearGradient></defs>
 <g fill="none" stroke-linecap="round"><path d="M205 139V42" stroke="#84b5c4" stroke-width="26"/><path d="M248 240C247 171 274 100 327 86" stroke="#92bcc8" stroke-width="27"/><path d="M445 248C445 173 466 143 477 91C486 47 506 51 535 58" stroke="#c9868c" stroke-width="27"/><path d="M474 163H548" stroke="#d49b9e" stroke-width="18"/></g>
 <path d="M322 114C283 76 200 95 171 150C126 238 180 360 321 422C444 369 501 255 474 166C457 108 388 93 322 114Z" fill="url(#v7Shell)" stroke="#bb858b" stroke-width="3"/>
 <path d="M307 134C274 101 199 112 189 161C183 205 211 231 279 229C302 222 310 197 310 177Z" fill="url(#v7BlueFill)" stroke="#6f9cab" stroke-width="2.5"/>
 <path d="M333 134C368 110 437 106 449 166C459 204 428 231 367 227C345 221 332 200 333 177Z" fill="url(#v7RedFill)" stroke="#ba7d85" stroke-width="2.5"/>
 <path d="M308 245C257 228 195 248 213 314C226 367 273 399 316 419C325 349 321 281 308 245Z" fill="#c6e2e9" stroke="#6797a8" stroke-width="2.7"/>
 <path d="M335 245C372 226 435 236 447 301C453 347 407 391 325 419C339 349 349 282 335 245Z" fill="#f3ced0" stroke="#b9707b" stroke-width="2.7"/>
 <path d="M321 222L321 415" fill="none" stroke="#fff" stroke-width="8" opacity=".76"/>
 <g class="v7-m-flow" data-flow="right" stroke="#267795"><path d="M264 184Q270 215 275 270L282 326"/></g><g class="v7-m-flow" data-flow="left" stroke="#b25664"><path d="M386 187Q383 222 384 271L381 325"/></g>
 <path class="v7-m-valve" data-native-valve="tricuspid" d="M266 234Q285 240 305 234"/><path class="v7-m-valve" data-native-valve="mitral" d="M343 234Q366 243 390 234"/><path class="v7-m-valve" data-native-valve="pulmonary" d="M235 162L254 174"/><path class="v7-m-valve" data-native-valve="aortic" d="M425 160L446 175"/>
 <g class="v7-visual-label"><text x="251" y="174" text-anchor="middle">우심방</text><text x="399" y="174" text-anchor="middle">좌심방</text><text x="267" y="317" text-anchor="middle">우심실</text><text x="388" y="317" text-anchor="middle">좌심실</text></g>
 <g class="v7-visual-sub"><text x="251" y="192" text-anchor="middle">RA</text><text x="399" y="192" text-anchor="middle">LA</text><text x="267" y="336" text-anchor="middle">RV</text><text x="388" y="336" text-anchor="middle">LV</text></g>
 <g class="v7-leader" fill="none" stroke="#a3b3b8" stroke-width="1.3" stroke-dasharray="3 5"><path d="M263 237L147 227H68"/><path d="M368 236L463 244H579"/><path d="M235 161L152 120H70"/><path d="M442 164L515 121H587"/></g>
 <g class="v7-point-label" fill="#365968" font-size="13" font-weight="750"><text x="68" y="218">삼첨판</text><text x="579" y="236" text-anchor="end">승모판</text><text x="70" y="112">폐동맥판</text><text x="587" y="113" text-anchor="end">대동맥판</text></g>
 <text class="v7-organ-title" x="35" y="27">MECHANICAL CYCLE</text><text class="v7-visual-note" x="325" y="448" text-anchor="middle">판막 상태는 기존 교육용 압력 관계 모형에서 읽음 · 실제 판엽 운동 재현 아님</text>
 </svg>`;
const heartPanel=$('v7Stage').querySelector('.heart-panel');
if(heartPanel){heartPanel.insertAdjacentHTML('afterbegin',electricArt);}
const mech=$('mechanicalView');
if(mech){mech.insertAdjacentHTML('afterbegin',mechanicalArt);}
function mirrorOrgan(){
 const target=$('v7ElecDiagram');if(target){
  for(const key of ['SA','AV','His','Branches','Purkinje']){
   let on=key==='Branches'?($('RBB')?.classList.contains('active-path')||$('LBB')?.classList.contains('active-path')):key==='Purkinje'?$('Purkinje')?.classList.contains('active-node'):$(key)?.classList.contains('active-node');
   target.querySelector('[data-stage="'+key+'"]')?.classList.toggle('v7-live-step',!!on);
  }
 }
 const state={};
 for(const [k,id] of [['tricuspid','tricuspidValve'],['mitral','mitralValve'],['pulmonary','pulmonaryValve'],['aortic','aorticValve']]){
  const el=$(id);state[k]=el?.classList.contains('valve-open')?'open':el?.classList.contains('valve-closed')?'closed':'unknown';
  $('v7MechDiagram')?.querySelector('[data-native-valve="'+k+'"]')?.setAttribute('data-state',state[k]);
 }
 $('v7MechDiagram')?.querySelector('[data-flow="right"]')?.setAttribute('data-state',state.tricuspid);
 $('v7MechDiagram')?.querySelector('[data-flow="left"]')?.setAttribute('data-state',state.mitral);
}
for(const id of ['SA','AV','His','RBB','LBB','Purkinje','tricuspidValve','mitralValve','pulmonaryValve','aorticValve']){
 const source=$(id);if(source)new MutationObserver(mirrorOrgan).observe(source,{attributes:true,attributeFilter:['class']});
}
mirrorOrgan();

// Minimal public testing surface; no state is written by getters.
root.CardiaV7=Object.freeze({ready:true,version:'new-canvas-design-review',refreshLearning,openTour:tourOpen,get currentRoute(){return native.active},get currentView(){return dashboard.view},get wiggersEnabled(){return app.dataset.ps6Wiggers==='on'}});
})(window);
