/* CARDIA v9 • stage learning using native single A/B time source.
   The UI never creates a second physiology loop and never substitutes fake ECG data. */
(function(root){
  'use strict';
  const $=id=>document.getElementById(id);
  const sim=$('v7Sim'),stage=$('v7Stage'),story=sim?.querySelector('.v7-story');
  const panel=$('v7Wave'),canvas=$('ecgCanvas'),timeline=$('timeSlider');
  const native=root.CardiacGuidedContent,learn=root.CardiacLearning;
  if(!sim||!stage||!story||!panel||!canvas||!timeline||!native?.stages||!root.CardiaV8?.ready)return;

  // Header controls are part of the observation selection, not the anatomy itself.
  const bench=sim.querySelector('.v7-bench-head'),modes=$('v7Switch');
  bench.append(modes);
  bench.querySelector('b').innerHTML='SIMULATION <span style="font-weight:550;color:#718594">/ 동기화 관찰</span>';
  sim.querySelector('.v7-view-toolbar')?.remove();
  story.querySelector('.v7-story-index').textContent='지금 일어나는 변화';
  const nowDetails=$('v7NowDetails');
  nowDetails.querySelector('summary').firstChild.textContent='심화 설명 보기 ';
  nowDetails.open=false;
  // v7 used a viewport-dependent disclosure default. v9 owns the explicit
  // reading preference; viewport changes must not open or close it.
  let detailOpen=false;
  nowDetails.querySelector('summary').addEventListener('click',event=>{
    event.preventDefault();
    detailOpen=!detailOpen;
    nowDetails.open=detailOpen;
  });
  const allStages=Array.from(native.stages);
  const short={
    atrial_systole:'P파로 표시되는 심방 탈분극 이후, 심방 수축이 심실의 충만을 돕습니다.',
    isovolumetric_contraction:'QRS군 이후 심실 압력이 상승합니다. 이 구간에는 방실판막과 반월판막이 모두 닫혀 있습니다.',
    ejection:'좌심실 압력이 대동맥 쪽의 개방 조건을 충족하면 대동맥판이 열리고 박출이 시작됩니다.',
    isovolumetric_relaxation:'박출이 끝나 대동맥판이 닫히고, 양쪽 판막이 닫힌 상태에서 심실 압력이 떨어집니다.',
    filling:'승모판이 열린 뒤 심실로 혈액이 들어옵니다. 여기서는 모형의 RR 주기 후반 충만을 대표 시점으로 관찰합니다.'
  };
  const reader=document.createElement('div');reader.id='v9Reader';reader.innerHTML=`
    <div id="v9ReaderStatus" class="v9-reader-status" data-mode="live" aria-live="polite">실시간 관찰</div>
    <div id="v9StaticReading"><h2 class="v9-static-title" id="v9StageTitle"></h2><p class="v9-static-copy" id="v9StageDescription"></p></div>
    <div class="v9-lesson-timeline" aria-label="심장주기 단계 탐색">
      <div class="v9-lesson-meta"><strong id="v9StepLabel">단계별로 천천히 관찰</strong><span id="v9StepCount">5개 단계</span></div>
      <div class="v9-progress-track" id="v9Progress" aria-hidden="true">${allStages.map(()=>'<i></i>').join('')}</div>
      <div class="v9-stage-actions"><button id="v9Previous" class="v9-stage-btn" type="button">← 이전 단계</button><button id="v9Next" class="v9-stage-btn v9-primary" type="button">첫 단계 보기 →</button></div>
    </div>`;
  story.insertBefore(reader.querySelector('#v9ReaderStatus'),$('v7EventTitle'));
  story.insertBefore(reader,$('v7NowDetails'));
  const deep=document.createElement('div');deep.id='v9Deep';deep.className='v9-deep-group';
  $('v7NowDetails').querySelector('.v7-now-section').prepend(deep);
  let mode='live',selected=-1,rate=1;
  const isReady=()=>!heartState.playing&&heartState.currentStep<0&&heartState.physiologicalTime===0&&heartState.visualizationTime===0;
  const finite=x=>Number.isFinite(x);
  function activeTiming(){return root.getActiveTiming?root.getActiveTiming():getActiveTiming();}
  function observation(index){
    return native.getObservation(allStages[index].id,activeTiming(),root.CardiacMechanical,root.CardiacWiggersProfile);
  }
  function liveIndex(){
    const timing=activeTiming();const phase=getPhysiologicalCyclePhase();
    for(let i=0;i<allStages.length;i++){
      const o=native.getObservation(allStages[i].id,timing,root.CardiacMechanical,root.CardiacWiggersProfile);
      if(phase>=o.startMs&&phase<o.endMs)return i;
    }
    return -1;
  }
  function copyDeep(index){
    const data=learn?.getStageNarrative(allStages[index].id);
    if(!data){deep.textContent=allStages[index].tag;return;}
    deep.innerHTML='';
    for(const [label,key] of [['전기적 사건','electrical'],['판막·혈류의 변화','hemodynamics'],['심실 용적의 변화','volume'],['간호학적 연결','nursing']]){
      const line=document.createElement('div');
      const title=document.createElement('strong');title.textContent=label;
      const content=document.createElement('p');content.textContent=data[key]||'';
      line.append(title,content);deep.append(line);
    }
  }
  function repaintReader(){
    const studying=mode==='study'&&selected>=0;
    story.classList.toggle('v9-study',studying);
    $('v9ReaderStatus').dataset.mode=studying?'study':'live';
    const status=studying?'일시정지 · 단계별 관찰':heartState.playing?'실시간 재생 중':isReady()?'관찰 준비':'실시간 관찰 · 정지';
    if($('v9ReaderStatus').textContent!==status)$('v9ReaderStatus').textContent=status;
    if(studying){
      const st=allStages[selected];
      $('v9StageTitle').textContent=st.label.replace(' · 모델 RR 후반','');
      $('v9StageDescription').textContent=short[st.id];
      $('v9StepLabel').textContent='심장주기 '+(selected+1)+' / '+allStages.length;
      $('v9StepCount').textContent='단계 이동 시 ECG·심장 동기화';
      copyDeep(selected);
    }else{
      if(deep.hasChildNodes())deep.replaceChildren();
      $('v9StepLabel').textContent='단계별로 천천히 관찰';
      $('v9StepCount').textContent='총 '+allStages.length+'개 단계';
    }
    for(const [i,segment] of [...$('v9Progress').children].entries()){
      segment.classList.toggle('v9-done',studying&&i<selected);
      segment.classList.toggle('v9-current',studying&&i===selected);
    }
    $('v9Previous').disabled=studying?selected===0:(isReady()||liveIndex()<=0);
    $('v9Next').disabled=studying&&selected===allStages.length-1;
    $('v9Next').textContent=studying?'다음 단계 →':isReady()?'첫 단계 보기 →':'다음 단계 →';
  }
  function seekStage(index){
    if(index<0||index>=allStages.length)return false;
    const sample=observation(index);
    if(!sample||!finite(sample.midpointMs)||!finite(sample.rrMs))return false;
    const percent=sample.midpointMs/sample.rrMs*100;
    const step=Number(timeline.step)||.1;
    const min=Number(timeline.min)||0,max=Number(timeline.max)||100;
    const target=Math.max(min,Math.min(max,min+Math.round((percent-min)/step)*step));
    // Native range event owns pause, A/B alignment and ECG history reconstruction.
    timeline.value=String(Number(target.toFixed(8)));
    internalSeek=true;
    try{timeline.dispatchEvent(new Event('input',{bubbles:true}));}finally{internalSeek=false;}
    selected=index;mode='study';repaintReader();
    return true;
  }
  let internalSeek=false;
  $('v9Next').addEventListener('click',()=>seekStage(mode==='study'?selected+1:isReady()?0:Math.min(allStages.length-1,liveIndex()+1)));
  $('v9Previous').addEventListener('click',()=>seekStage(mode==='study'?selected-1:Math.max(0,liveIndex()-1)));
  // A manually adjusted timeline is a freely chosen time, not a stage midpoint.
  timeline.addEventListener('input',()=>{if(!internalSeek){mode='live';selected=-1;repaintReader();}});
  $('playBtn').addEventListener('click',()=>{mode='live';selected=-1;repaintReader();});
  $('pauseBtn').addEventListener('click',repaintReader);
  $('resetBtn').addEventListener('click',()=>{mode='live';selected=-1;repaintReader();});
  nowDetails.addEventListener('toggle',()=>{
    if(nowDetails.open!==detailOpen){nowDetails.open=detailOpen;return;}
    if(mode==='study'&&selected>=0)copyDeep(selected);
  });
  // Event-based live status update; no new timer/RAF or independent physiology state.
  const phase=$('v7EventTitle');
  new MutationObserver(()=>{if(mode==='live')repaintReader();}).observe(phase,{childList:true,characterData:true,subtree:true});

  // Optional slower/faster observation: only adjusts native animationSpeed,
  // while the original engine continues to own the A/B clocks.
  const speedWrap=document.createElement('div');speedWrap.className='v9-speed-group';speedWrap.setAttribute('role','group');speedWrap.setAttribute('aria-label','재생 속도');
  speedWrap.innerHTML='<span class="v9-speed-label">속도</span>'+[[.5,'0.5×'],[1,'1×'],[1.5,'1.5×']].map(([n,t])=>`<button type="button" class="v9-speed-btn" data-speed="${n}" aria-pressed="${n===1}">${t}</button>`).join('');
  $('v7Transport').append(speedWrap);
  // Keep native listeners; use equal-size vector icons, not platform emoji glyphs.
  const transportIcons=[
    ['playBtn','재생','<path d="M4 2.5v11l9-5.5z" fill="currentColor"/>'],
    ['pauseBtn','일시정지','<path d="M4.5 3v10M11.5 3v10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>'],
    ['resetBtn','초기화','<path d="M3 6a5.5 5.5 0 1 1-.25 4M3 2v4h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>']
  ];
  for(const [id,label,icon] of transportIcons){
    const button=$(id);
    button.innerHTML='<svg class="v9-transport-icon" aria-hidden="true" focusable="false" viewBox="0 0 16 16">'+icon+'</svg><span class="v9-transport-label">'+label+'</span>';
  }
  function applySpeed(){animationSpeed=heartRateToSpeed(heartRate)*rate;}
  for(const b of speedWrap.querySelectorAll('button'))b.addEventListener('click',()=>{
    rate=Number(b.dataset.speed);
    for(const item of speedWrap.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===b));
    applySpeed();
  });
  $('heartRateSlider').addEventListener('input',()=>{
    applySpeed();
    // A deliberate rate change in paused stage study retains the selected representative point.
    if(mode==='study'&&selected>=0&&!heartState.playing)seekStage(selected);
    else repaintReader();
  });
  // Navigation can pause through the native route API, not just the pause button.
  const screen=$('v113SimulatorScreen');
  if(screen)new MutationObserver(repaintReader).observe(screen,{attributes:true,attributeFilter:['hidden']});
  const signalNote=document.createElement('p');signalNote.className='v9-model-note';
  signalNote.textContent='교육용 모형 · 실제 환자 데이터 또는 임상 진단용 아님';
  sim.querySelector('.v7-signal').append(signalNote);

  // Keep drawing coordinates at the displayed size. In-flight ECG history is
  // reprojected without performing a seek, pausing, or changing A/B timestamps.
  let pending=false;
  function syncCanvas(){
    pending=false;
    const targetW=Math.round(canvas.getBoundingClientRect().width);
    const targetH=Math.round(canvas.getBoundingClientRect().height);
    if(!targetW||!targetH||Math.abs(canvas.width-targetW)<2&&Math.abs(canvas.height-targetH)<2)return;
    const oldW=canvas.width,oldH=canvas.height;
    const xScale=targetW/oldW;
    const baseOld=oldH*.58,baseNew=targetH*.58;
    const dots=ecgPoints.map(pt=>({x:pt.x*xScale,y:baseNew-(baseOld-pt.y)}));
    const cursor=heartState.sweepPosition*xScale;
    canvas.width=targetW;canvas.height=targetH;
    ecgPoints=dots;
    heartState.sweepPosition=cursor;
    drawECGSweep();
  }
  function scheduleCanvas(){if(pending)return;pending=true;requestAnimationFrame(syncCanvas);}
  const resize=new ResizeObserver(scheduleCanvas);resize.observe(panel);
  root.addEventListener('resize',scheduleCanvas,{passive:true});
  scheduleCanvas();
  repaintReader();
  root.CardiaV9=Object.freeze({ready:true,version:'stage-synchronized-ECG',get studyMode(){return mode},get selectedStage(){return selected<0?null:allStages[selected].id},get playbackRate(){return rate},seekStage});
})(window);
