/* PULSE SPACE v6 · White Atlas presentation adapter.
 * Native physiology, A/B clocks, medical copy, course ownership and clinical
 * review gate are unchanged. All state shown here comes from original DOM/APIs.
 */
(function(root){
 'use strict';
 const $=id=>document.getElementById(id);
 const app=document.querySelector('.app.ps-mode');
 const native=root.CardiacMainTabs;
 if(!app||!native||!root.CardiacDashboard||!root.CardiacCourseV113)return;
 app.classList.add('ps6-app');
 const safeRead=(key)=>{try{return root.localStorage.getItem(key);}catch(_){return null;}};
 const safeWrite=(key,value)=>{try{root.localStorage.setItem(key,value);}catch(_){}};
 const reduceMotion=()=>root.matchMedia('(prefers-reduced-motion: reduce)').matches||app.dataset.ps6LessMotion==='true';
 const icons={
  pulse:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h4l3-7 5 14 3-7h5"/></svg>',
  book:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1m0-14c2-2 6-2 9-1v14c-3-1-7-1-9 1V6z"/></svg>',
  shield:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 20 6v6c0 5-3 8-8 10-5-2-8-5-8-10V6z"/><path d="M9 12h6m-3-3v6"/></svg>',
  settings:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="m19 13 2 1-2 4-2-1a8 8 0 0 1-2 1v2H9v-2a8 8 0 0 1-2-1l-2 1-2-4 2-1a8 8 0 0 1 0-2l-2-1 2-4 2 1a8 8 0 0 1 2-1V4h6v2a8 8 0 0 1 2 1l2-1 2 4-2 1a8 8 0 0 1 0 2z"/></svg>',
  help:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.8 2.8 0 0 1 5.4 1c0 1.8-2.8 2-2.8 4m0 3h.01"/></svg>',
  panel:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg>',
  close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>'
 };
 const sidebar=document.createElement('aside');sidebar.className='ps6-sidebar';sidebar.id='ps6Sidebar';sidebar.setAttribute('aria-label','학습 공간 탐색');
 sidebar.innerHTML=`<div class="ps6-sidebar-top"><div class="ps6-brand"><span class="ps6-brand-mark" aria-hidden="true">${icons.pulse}</span><span class="ps6-brand-text"><b>PULSE SPACE</b><small>HEART LEARNING LAB</small></span></div><button type="button" class="ps6-collapse" id="ps6Collapse" aria-label="사이드바 접기" aria-expanded="true" title="사이드바 접기">${icons.panel}</button></div><div class="ps6-nav-title">WORKSPACE</div><div class="ps6-menu" id="ps6Menu"></div><div class="ps6-side-spacer"></div><div class="ps6-side-actions"><button type="button" class="ps6-side-action" id="ps6TourButton">${icons.help}<span class="ps6-nav-label">처음 사용 가이드</span></button><button type="button" class="ps6-side-action" id="ps6SettingsButton">${icons.settings}<span class="ps6-nav-label">학습 환경 설정</span></button></div><div class="ps6-side-bottom"><span class="ps6-version-mark">v6</span><span class="ps6-side-copyright">EDUCATIONAL SIMULATOR<br>진료·진단 목적이 아닙니다</span></div>`;
 document.querySelector('.ps-topbar').before(sidebar);
 const sourceNav=document.querySelector('#psMainNav .v113-main-nav');
 if(sourceNav)$('ps6Menu').append(sourceNav);
 const labels={simulator:'심장 관찰',learning:'개념 학습',clinical:'임상 적용'};
 const routeOrder=['simulator','learning','clinical'];
 const buttons=Object.fromEntries(routeOrder.map(k=>[k,$('v113Tab'+k[0].toUpperCase()+k.slice(1))]));
 for(const [name,btn] of Object.entries(buttons)){
  if(!btn)continue;
  const pending=btn.disabled?'<span class="ps6-locked">검토 중</span>':'';
  btn.innerHTML=(name==='simulator'?icons.pulse:name==='learning'?icons.book:icons.shield)+`<span class="ps6-nav-label">${labels[name]}${pending}</span>`;
  btn.title=btn.disabled?'임상 전문가 검토 전이며 공개되지 않았습니다':labels[name];
  btn.setAttribute('aria-label',labels[name]+(btn.disabled?' · 검토 전':''));
  btn.dataset.tip=labels[name];
 }
 const sidebarButton=$('ps6Collapse');
 const applyCollapsed=collapsed=>{
  app.classList.toggle('ps6-collapsed',collapsed);
  sidebarButton.setAttribute('aria-expanded',String(!collapsed));
  sidebarButton.setAttribute('aria-label',collapsed?'사이드바 펼치기':'사이드바 접기');
  sidebarButton.title=collapsed?'사이드바 펼치기':'사이드바 접기';
  safeWrite('ps6-sidebar-collapsed',collapsed?'true':'false');
 };
 applyCollapsed(safeRead('ps6-sidebar-collapsed')==='true');
 sidebarButton.addEventListener('click',()=>applyCollapsed(!app.classList.contains('ps6-collapsed')));
 const topbar=document.querySelector('.ps-topbar');
 const mobileOpen=document.createElement('button');mobileOpen.type='button';mobileOpen.className='ps6-mobile-open';mobileOpen.id='ps6MobileOpen';mobileOpen.innerHTML=icons.panel;mobileOpen.setAttribute('aria-label','전체 메뉴 열기');mobileOpen.setAttribute('aria-expanded','false');
 topbar.prepend(mobileOpen);
 const topLabel=document.createElement('div');topLabel.className='ps6-top-label';topLabel.innerHTML='<small>MY LEARNING STUDIO</small><strong id="ps6CurrentDestination">심장 관찰</strong>';
 topbar.insertBefore(topLabel,$('psMainNav'));
 const tourTop=document.createElement('button');tourTop.type='button';tourTop.className='ps6-top-tour';tourTop.id='ps6TopTour';tourTop.textContent='시작 가이드';
 topbar.insertBefore(tourTop,$('psHelpButton'));
 const settingsTop=document.createElement('button');settingsTop.type='button';settingsTop.className='ps6-top-settings';settingsTop.id='ps6TopSettings';settingsTop.setAttribute('aria-label','학습 환경 설정');settingsTop.title='학습 환경 설정';settingsTop.innerHTML=icons.settings;topbar.append(settingsTop);
 $('psMainNav').hidden=true;
 const shade=document.createElement('button');shade.type='button';shade.className='ps6-mobile-shade';shade.id='ps6MobileShade';shade.hidden=true;shade.setAttribute('aria-label','메뉴 닫기');app.prepend(shade);
 const isMobile=()=>root.matchMedia('(max-width: 900px)').matches;
 function openDrawer(){if(!isMobile())return;app.classList.add('ps6-drawer-open');shade.hidden=false;mobileOpen.setAttribute('aria-expanded','true');}
 function closeDrawer(){app.classList.remove('ps6-drawer-open');shade.hidden=true;mobileOpen.setAttribute('aria-expanded','false');}
 mobileOpen.addEventListener('click',()=>app.classList.contains('ps6-drawer-open')?closeDrawer():openDrawer());
 shade.addEventListener('click',closeDrawer);
 root.addEventListener('resize',()=>{if(!isMobile())closeDrawer();},{passive:true});
 let transition=null;
 function navigate(next){
  if(!routeOrder.includes(next)||native.active===next)return false;
  if(buttons[next]?.disabled)return false;
  const backwards=routeOrder.indexOf(next)<routeOrder.indexOf(native.active);
  document.documentElement.dataset.psDirection=backwards?'back':'forward';
  if(transition){try{transition.skipTransition()}catch(_){}}
  const doSwitch=()=>{
   const ok=native.switchTo(next);
   if(ok){$('ps6CurrentDestination').textContent=labels[next];root.scrollTo({top:0,behavior:'instant'});closeDrawer();}
   return ok;
  };
  if(reduceMotion()||typeof document.startViewTransition!=='function')return doSwitch();
  try{const t=document.startViewTransition(doSwitch);transition=t;t.finished.catch(()=>{}).finally(()=>{if(transition===t)transition=null;});return true;}
  catch(_){return doSwitch();}
 }
 const navGroup=$('ps6Menu');
 navGroup.addEventListener('click',e=>{
  const btn=e.target.closest('.v113-main-tab');if(!btn||btn.disabled)return;
  const next=routeOrder.find(k=>buttons[k]===btn);
  if(!next)return;
  e.stopPropagation();navigate(next);
 },true);
 $('psGoLearning')?.addEventListener('click',e=>{e.stopImmediatePropagation();navigate('learning');},true);
 const screens=routeOrder.map(k=>$('v113'+k[0].toUpperCase()+k.slice(1)+'Screen'));
 const nativeRouteObserver=new MutationObserver(()=>{$('ps6CurrentDestination').textContent=labels[native.active];});
 for(const scr of screens)if(scr)nativeRouteObserver.observe(scr,{attributes:true,attributeFilter:['hidden']});

 // Settings: Wiggers is NOT presented unless a learner actively opts in.
 const settings=document.createElement('dialog');settings.className='ps6-settings';settings.id='ps6Settings';settings.setAttribute('aria-labelledby','ps6SettingsTitle');
 settings.innerHTML=`<div class="ps6-settings-header"><span class="ps6-dialog-kicker">PREFERENCES</span><button type="button" id="ps6SettingsClose" class="ps6-dialog-close" aria-label="설정 닫기">${icons.close}</button></div><h2 id="ps6SettingsTitle">나에게 맞는 학습 환경</h2><p class="ps6-dialog-lead">모든 내용을 한 번에 배울 필요는 없어요. 관심 있는 요소만 선택하세요.</p><label class="ps6-switch-row"><span><strong>위거스 도표 학습</strong><small>ECG·판막 사건·상대 압력·용적을 연결하는 고급 보기입니다. 처음에는 꺼져 있어요.</small></span><input id="ps6WiggersToggle" type="checkbox" role="switch" aria-label="위거스 도표 학습 표시"/><i aria-hidden="true"></i></label><label class="ps6-switch-row"><span><strong>화면 움직임 줄이기</strong><small>탭과 정보 영역의 이동 효과를 간결하게 표시합니다. OS의 모션 감소 설정도 따릅니다.</small></span><input id="ps6MotionToggle" type="checkbox" role="switch" aria-label="화면 움직임 줄이기"/><i aria-hidden="true"></i></label><p class="ps6-setting-note">판막·ECG·심장주기 시계는 시각 설정과 무관하게 기존 모델을 사용합니다.</p><button type="button" id="ps6SettingsDone" class="ps6-settings-done">설정 마치기</button>`;
 app.append(settings);
 const wToggle=$('ps6WiggersToggle'),motionToggle=$('ps6MotionToggle');
 const stateW=safeRead('ps6-enable-wiggers')==='true';
 const applyWiggers=enabled=>{
  app.dataset.ps6Wiggers=enabled?'on':'off';wToggle.checked=enabled;
  safeWrite('ps6-enable-wiggers',enabled?'true':'false');
  if(!enabled){
   if(root.CardiacDashboard.view==='wiggers')root.CardiacDashboard.setView('electrical');
   if(root.CardiacCourseV113.activeUnitId==='unit-wiggers')root.CardiacCourseV113.selectUnit('unit-conduction');
  }
  syncLearningProgress();
 };
 applyWiggers(stateW);
 wToggle.addEventListener('change',()=>applyWiggers(wToggle.checked));
 const applyMotion=reduced=>{app.dataset.ps6LessMotion=reduced?'true':'false';motionToggle.checked=reduced;safeWrite('ps6-less-motion',reduced?'true':'false');};
 applyMotion(safeRead('ps6-less-motion')==='true');
 motionToggle.addEventListener('change',()=>applyMotion(motionToggle.checked));
 function openSettings(){closeDrawer();if(typeof settings.showModal==='function')settings.showModal();else settings.setAttribute('open','');}
 function closeSettings(){if(typeof settings.close==='function')settings.close();else settings.removeAttribute('open');}
 for(const id of ['ps6SettingsButton','ps6TopSettings'])$(id)?.addEventListener('click',openSettings);
 for(const id of ['ps6SettingsClose','ps6SettingsDone'])$(id)?.addEventListener('click',closeSettings);
 settings.addEventListener('click',e=>{if(e.target===settings)closeSettings();});
 // Prevent native hidden Wiggers Next navigation while advanced content is off.
 $('v113LearningScreen').addEventListener('click',e=>{
  if(app.dataset.ps6Wiggers==='on')return;
  const next=e.target.closest('.v113-course-actions button');
  if(!next||!next.textContent.includes('다음 단원'))return;
  if(root.CardiacCourseV113.activeUnitId!=='unit-mechanics')return;
  e.stopPropagation();e.stopImmediatePropagation();root.CardiacCourseV113.selectUnit('unit-nursing');
 },true);

 // Restyle the learning route as a 'choose a question then explore' experience.
 const learnScreen=$('v113LearningScreen');
 const course=learnScreen?.querySelector('.v113-course-shell');
 if(course){
  const hero=document.createElement('section');hero.className='ps6-learn-intro';
  hero.innerHTML='<p class="ps6-learn-kicker">LEARN BY DISCOVERING</p><h1>궁금한 질문 하나에서<br><em>학습이 시작돼요.</em></h1><p>먼저 질문을 고르고, 핵심 기전을 읽은 뒤, 시뮬레이터에서 직접 확인해 보세요.</p><div class="ps6-learn-progress"><strong id="ps6LearnProgress">0 / 5</strong><span>직접 완료 표시한 주제</span><div class="ps6-learn-track"><i id="ps6LearnBar"></i></div></div>';
  course.prepend(hero);
  const entry=document.createElement('section');entry.className='ps6-lesson-launch';entry.innerHTML=`<div class="ps6-lesson-heading"><p>CHOOSE A QUESTION</p><h2>어디부터 살펴볼까요?</h2><span>카드를 누르면 아래 학습 본문이 바뀝니다.</span></div><div class="ps6-lesson-cards">
  <button class="ps6-lesson-card" data-unit="unit-conduction"><span class="ps6-lesson-number">01 / ELECTRICAL</span><span class="ps6-lesson-glyph ps6-lesson-glyph-a">${icons.pulse}</span><strong>심장은 어디서<br>전기를 만들까?</strong><small>SA → AV → His–Purkinje</small><span class="ps6-lesson-arrow">질문 탐색 ${icons.arrow}</span></button>
  <button class="ps6-lesson-card" data-unit="unit-mechanics"><span class="ps6-lesson-number">02 / MECHANICAL</span><span class="ps6-lesson-glyph ps6-lesson-glyph-b">♡</span><strong>판막은 언제<br>열리고 닫힐까?</strong><small>4개 판막 · 수축과 혈류</small><span class="ps6-lesson-arrow">질문 탐색 ${icons.arrow}</span></button>
  <button class="ps6-lesson-card" data-unit="unit-ecg-timing"><span class="ps6-lesson-number">03 / ECG</span><span class="ps6-lesson-glyph ps6-lesson-glyph-c">∿</span><strong>ECG 파형이<br>의미하는 것은?</strong><small>P · PR · QRS · ST · T</small><span class="ps6-lesson-arrow">질문 탐색 ${icons.arrow}</span></button>
  <button class="ps6-lesson-card ps6-optional" data-unit="unit-wiggers"><span class="ps6-lesson-number">ADVANCED / OPTIONAL</span><span class="ps6-lesson-glyph ps6-lesson-glyph-d">≋</span><strong>위거스로 한 번에<br>연결해 보기</strong><small>설정에서 고급 학습을 켠 경우에만 표시</small><span class="ps6-lesson-arrow">질문 탐색 ${icons.arrow}</span></button>
  </div></section>`;
  const nativeLayout=course.querySelector('.v113-course-layout');
  course.insertBefore(entry,nativeLayout);
  const progress=$('ps6LearnProgress'),bar=$('ps6LearnBar');
  function progressUpdate(){const ids=root.CardiacCourseV113.completedUnitIds;const total=app.dataset.ps6Wiggers==='on'?6:5;const count=ids.filter(x=>total===6||x!=='unit-wiggers').length;progress.textContent=count+' / '+total;bar.style.width=(100*count/total)+'%';
   const current=root.CardiacCourseV113.activeUnitId;
   for(const b of entry.querySelectorAll('[data-unit]')){b.classList.toggle('ps6-picked',b.dataset.unit===current);b.setAttribute('aria-pressed',String(b.dataset.unit===current));}
  }
  root.ps6ProgressUpdate=progressUpdate;
  for(const b of entry.querySelectorAll('[data-unit]'))b.addEventListener('click',()=>{
   if(b.dataset.unit==='unit-wiggers'&&app.dataset.ps6Wiggers!=='on')return;
   root.CardiacCourseV113.selectUnit(b.dataset.unit);
   progressUpdate();
   if(root.matchMedia('(max-width:900px)').matches)course.querySelector('.v113-unit-picker')?.removeAttribute('open');
   course.querySelector('.v113-unit-reading')?.scrollIntoView({block:'start',behavior:reduceMotion()?'instant':'smooth'});
  });
  const nativeProgress=course.querySelector('.v113-progress');
  if(nativeProgress)new MutationObserver(progressUpdate).observe(nativeProgress,{childList:true,subtree:true,characterData:true});
  progressUpdate();
 }
 function syncLearningProgress(){root.ps6ProgressUpdate?.();}

 // Four valve micro-displays derive their state from NATIVE valve classes.
 const valveCards=$('ps6ValveCards');
 if(valveCards){
  const valves=[['tricuspid','삼첨판','우심방 → 우심실','right'],['mitral','승모판','좌심방 → 좌심실','left'],['pulmonary','폐동맥판','우심실 → 폐동맥','right'],['aortic','대동맥판','좌심실 → 대동맥','left']];
  for(const [key,label,route,side] of valves){
   const card=document.createElement('div');card.className='ps6-valve-card';card.dataset.valve=key;card.dataset.side=side;
   const cusps=key==='mitral'?2:3;
   card.innerHTML=`<span class="ps6-valve-name">${label}</span><div class="ps6-valve-anatomy" data-cusps="${cusps}" aria-hidden="true"><b class="ps6-valve-leaf-l"></b><b class="ps6-valve-leaf-r"></b>${cusps===3?'<b class="ps6-valve-leaf-c"></b>':''}</div><strong class="ps6-valve-status">—</strong><small>${cusps}개 판엽 · ${route}</small>`;
   valveCards.append(card);
  }
  let previous='';
  function syncValves(){
   const states=valves.map(([k])=>$(k+'Valve')?.classList.contains('valve-open')?'open':$(k+'Valve')?.classList.contains('valve-closed')?'closed':'unknown');
   const code=states.join('-');if(code===previous)return;previous=code;
   for(let i=0;i<valves.length;i++){const [k]=valves[i],card=valveCards.querySelector('[data-valve="'+k+'"]');card.dataset.status=states[i];card.querySelector('.ps6-valve-status').textContent=states[i]==='open'?'열림':states[i]==='closed'?'닫힘':'관찰 전';}
  }
  for(const [key] of valves){const el=$(key+'Valve');if(el)new MutationObserver(syncValves).observe(el,{attributes:true,attributeFilter:['class']});}
  syncValves();
 }

 // The conduction strip is a read-only reflection of the original step classes.
 const conductionTrack=document.querySelector('.ps6-conduction-track');
 if(conductionTrack){
  const svg=$('heartSVG');let previousStage='';
  function syncConduction(){
   let stage='';
   if($('SA')?.classList.contains('active-node'))stage='SA';
   else if($('AV')?.classList.contains('active-node'))stage='AV';
   else if($('His')?.classList.contains('active-node'))stage='His';
   else if($('Purkinje')?.classList.contains('active-node'))stage='Purkinje';
   else if($('RBB')?.classList.contains('active-path'))stage='Branches';
   if(previousStage===stage)return;previousStage=stage;
   for(const item of conductionTrack.querySelectorAll('[data-stage]'))item.classList.toggle('ps6-current',item.dataset.stage===stage);
  }
  new MutationObserver(syncConduction).observe(svg,{attributes:true,subtree:true,attributeFilter:['class']});
  syncConduction();
 }

 // Contextual first-run guided tour, not a simulated lesson or completion proof.
 const tour=document.createElement('section');tour.className='ps6-tour';tour.id='ps6Tour';tour.hidden=true;tour.setAttribute('role','region');tour.setAttribute('aria-label','첫 사용 가이드');
 tour.innerHTML='<div class="ps6-tour-upper"><span id="ps6TourCount">01 / 05</span><button id="ps6TourClose" type="button" aria-label="가이드 닫기">×</button></div><h3 id="ps6TourHeading"></h3><p id="ps6TourDescription"></p><div class="ps6-tour-footer"><button type="button" id="ps6TourPrev">이전</button><button type="button" id="ps6TourNext">다음 →</button></div>';
 app.append(tour);
 const tourSteps=[
  ['원하는 곳으로 이동하기','사이드바에서 심장 관찰과 개념 학습을 고를 수 있어요. 접으면 아이콘만 남고, 다시 펼칠 수 있어요.',()=>isMobile()?mobileOpen:sidebar],
  ['관찰할 대상을 선택하세요','전기 전도와 판막·수축은 같은 심장주기를 다른 방식으로 보는 화면이에요. 위거스는 설정에서 활성화할 수 있어요.',()=>$('psViewSwitch')],
  ['여기가 심장 관찰 화면이에요','선택한 모드의 심장 그림이 이 영역에서 바뀝니다. 두 모드는 시뮬레이터 시간을 공유해요.',()=>$('psHeartWell')],
  ['한 번 움직여볼까요?','재생·일시정지·초기화와 시간축을 이용해 특정 순간을 살펴보세요. 아래 ECG도 같은 시뮬레이션과 연결돼 있어요.',()=>$('psTransport')],
  ['질문을 통해 학습하기','개념 학습에는 각 질문을 선택하는 화면이 있어요. 내용 확인과 시뮬레이터 관찰을 오가며 배울 수 있어요.',()=>$('psGoLearning')]
 ];
 let step=0,highlight=null,previousFocus=null;
 function renderTour(){
  if(highlight)highlight.classList.remove('ps6-guide-focus');
  const [heading,detail,find]=tourSteps[step];$('ps6TourHeading').textContent=heading;$('ps6TourDescription').textContent=detail;
  $('ps6TourCount').textContent=String(step+1).padStart(2,'0')+' / 05';$('ps6TourPrev').disabled=step===0;$('ps6TourNext').textContent=step===4?'완료':'다음 →';
  highlight=find();
  highlight?.classList.add('ps6-guide-focus');
  if(step>0)highlight?.scrollIntoView({behavior:reduceMotion()?'instant':'smooth',block:'nearest'});
 }
 function closeTour(){tour.hidden=true;if(highlight)highlight.classList.remove('ps6-guide-focus');highlight=null;previousFocus?.focus?.({preventScroll:true});}
 function openTour(){closeDrawer();previousFocus=document.activeElement;step=0;if(native.active!=='simulator')navigate('simulator');tour.hidden=false;renderTour();$('ps6TourNext').focus({preventScroll:true});}
 for(const id of ['ps6TourButton','ps6TopTour'])$(id)?.addEventListener('click',openTour);
 $('ps6TourClose').addEventListener('click',closeTour);
 $('ps6TourPrev').addEventListener('click',()=>{if(step>0){step--;renderTour();}});
 $('ps6TourNext').addEventListener('click',()=>{if(step===tourSteps.length-1){closeTour();return;}step++;renderTour();});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!tour.hidden){closeTour();}});
 const liveObserver=new MutationObserver(()=>{if(!tour.hidden&&native.active!=='simulator')closeTour();});
 for(const scr of screens)if(scr)liveObserver.observe(scr,{attributes:true,attributeFilter:['hidden']});
 root.PulseSpaceV6=Object.freeze({ready:true,version:'white-atlas-concept',navigate,openSettings,openTour,applyWiggers,get wiggersEnabled(){return app.dataset.ps6Wiggers==='on';}});
})(window);
