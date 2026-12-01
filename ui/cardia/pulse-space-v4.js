/* Pulse Space v4 · blank-canvas presentation, original physiology and state. */
(function(root){
  'use strict';
  const $=id=>document.getElementById(id);
  const app=document.querySelector('.app');
  const simulator=$('v113SimulatorScreen');
  const dashboard=$('dashboardV111');
  if(!app||!simulator||!dashboard||!root.CardiacMainTabs||!root.CardiacDashboard)return;
  app.classList.add('ps-mode');
  const top=document.querySelector('.ps-topbar');
  const nav=document.querySelector('.v113-main-nav');
  if(top&&nav)$('psMainNav').append(nav);
  // Keep existing public/clinical gating by reusing its actual tab buttons.
  const names={v113TabSimulator:'시뮬레이션',v113TabLearning:'학습',v113TabClinical:'임상 적용'};
  for(const [id,name] of Object.entries(names)){
    const btn=$(id);if(!btn)continue;
    const suffix=btn.querySelector('small');
    if(btn.firstChild?.nodeType===3)btn.firstChild.textContent=name;
    if(suffix)suffix.textContent=' · 검토 전';
  }
  const move=(element,host)=>{
    const item=document.querySelector(element);
    if(!item||!$(host))throw Error('Pulse Space source missing '+element+' / '+host);
    $(host).append(item);
    return item;
  };
  // Each source node is moved, never cloned. All original listeners survive.
  move('.heart-mode-switch','psViewSwitch');
  move('.dashboard-stage','psHeartMount');
  move('#dashboardFocusBtn','psHeartMount');
  // Wiggers opens chart-first. The source-backed explanations, original
  // scenario summary and clinical assumptions are intact in a nested disclosure.
  const wBody=document.querySelector('#wiggersDetails .wiggers-body');
  if(wBody){
    const nodes=Array.from(wBody.children);
    const priority=['.wiggers-legend','.wiggers-chart-scroll','.wiggers-event-key','.wiggers-status'];
    const prioritized=priority.map(s=>wBody.querySelector(s)).filter(Boolean);
    const rest=nodes.filter(node=>!prioritized.includes(node));
    const more=document.createElement('details');more.className='ps-wiggers-more';
    const title=document.createElement('summary');title.textContent='위거스 도표 읽는 법 · 심화 해설';
    more.append(title,...rest);
    wBody.replaceChildren(...prioritized,more);
  }
  move('.ecg-wrapper','psWaveMount');
  move('#heartRateDisplay','psWaveCaption');
  move('#rhythmStatus','psWaveCaption');
  move('#dashboardMechanical','psPhaseMount');
  move('#dashboardPhysiology','psPhysioMount');
  move('#dashboardElectrical','psElectricalMount');
  move('#dashboardEvent','psEventMount');
  move('#dashboardNursing','psNursingMount');
  move('.dashboard-caution','psNursingMount');
  move('.controller-buttons','psTransport');
  move('.timeline','psTimelineMount');
  move('#heartRateValue','psHrValueMount');
  move('.heart-rate-control','psHrInputMount');
  move('.learning-preset-row','psPresetMount');
  move('.ecg-interpretation','psEcgComponents');
  move('.dashboard-ecg-details','psEcgDetail');
  move('.measurements-panel','psMetrics');
  move('#dashboardDensityBtn','psSourcesButton');
  move('#dashboardResources','psSources');
  // Educational concept triggers are kept functional in the optional library.
  const conceptNames={ecg:'심전도',electrical:'전기 전도',mechanical:'수축과 판막',wiggers:'위거스 도표',timeline:'시간축',measurements:'측정값',nursing:'간호 사정'};
  const conceptSeen=new Set();
  for(const trigger of Array.from(document.querySelectorAll('[data-term-help]'))){
    if(conceptSeen.has(trigger.dataset.termHelp)){
      trigger.remove(); // duplicate educational shortcut, not a content/source node
      continue;
    }
    conceptSeen.add(trigger.dataset.termHelp);
    trigger.textContent=conceptNames[trigger.dataset.termHelp]||'개념 설명';
    $('psConceptHelp').append(trigger);
  }
  // Original guide and patch notes remain available, not part of the main view.
  const headerTools=document.querySelector('.app > .header .header-tools');
  if(headerTools){
    headerTools.classList.add('ps-guide-tools');
    $('psSources').append(headerTools);
  }
  // Legacy dashboard remains attached, hosting the original Guided route adapter.
  dashboard.hidden=true;
  document.querySelector('.app > .header')?.classList.add('ps-original-header');

  // An explicit first action on the observation surface calls the ORIGINAL Play,
  // never implements another simulation mechanism or parallel action state.
  const quick=$('psQuickStart');
  const updateQuick=()=>{
    if(!quick)return;
    quick.hidden=!(heartState.currentStep===-1 && heartState.physiologicalTime===0 && !heartState.playing);
  };
  quick?.addEventListener('click',()=>{
    $('playBtn').click();
    // The shortcut leaves the focus in a visible learning workspace.
    $('mechanicalModeBtn').focus({preventScroll:true});
  });
  for(const id of ['playBtn','pauseBtn','resetBtn']){
    $(id)?.addEventListener('click',updateQuick);
  }
  $('timeSlider')?.addEventListener('input',updateQuick);
  updateQuick();
  // Appearance-only status messages; no second time keeper or simulation state.
  const messages={play:'ECG와 심장 그림이 함께 움직입니다.',pause:'일시정지됐어요. 시간축으로 특정 순간을 살펴보세요.',reset:'시작 상태로 돌아왔어요. 재생을 누르면 다시 시작합니다.',seek:'선택한 순간으로 이동했어요. 위의 심장 변화를 확인하세요.',hr:'심박수가 변경됐어요. 다시 재생해 비교하세요.',view:'심장 그림이 바뀌었어요. ECG의 시간은 그대로 유지됩니다.'};
  const cue=$('psControlPrompt');
  function describe(key){ cue.textContent=messages[key]; }
  for(const [id,key,event] of [['playBtn','play','click'],['pauseBtn','pause','click'],['resetBtn','reset','click'],['timeSlider','seek','input'],['heartRateSlider','hr','input']]){
    $(id)?.addEventListener(event,()=>describe(key));
  }
  for(const id of ['electricalModeBtn','mechanicalModeBtn','dashboardWiggersBtn']){
    $(id)?.addEventListener('click',()=>describe('view'));
  }
  // Help and learning use the already validated route and native disclosure.
  function openLibrary(){
    const lib=$('psLibrary');lib.open=true;
    lib.scrollIntoView({behavior:root.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  }
  $('psHelpButton').addEventListener('click',openLibrary);
  $('psOpenLibrary').addEventListener('click',openLibrary);
  $('psGoLearning').addEventListener('click',()=>root.CardiacMainTabs.switchTo('learning'));
  $('psLibrary').addEventListener('toggle',()=>$('psHelpButton').setAttribute('aria-expanded',String($('psLibrary').open)));
  root.PulseSpaceV4=Object.freeze({version:'blank-slate-concept',ready:true});
})(window);
