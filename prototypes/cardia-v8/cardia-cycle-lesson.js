/* CARDIA Learning Studio L1/L2 — unit 01, third-year nursing review candidate.
 * Owns only ephemeral practice, prediction and task UI; original course owns completion.
 * General physiology: OpenStax A&P 2e §§19.2–19.3. Nursing assessment: OpenStax
 * Clinical Nursing Skills §24.3. Existing model boundaries: V1.12_CLINICAL_CURRICULUM.md.
 */
(function(root){
'use strict';
const $=id=>document.getElementById(id);
const unit='unit-cardiac-cycle';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stages=[
 {id:'atrial_systole',name:'심방 수축',ecg:'P파 이후',valves:'승모판 열림 · 대동맥판 닫힘',volume:'증가',mechanism:'심방 압력이 올라가 이완기 말 심실 충만을 보완한다.',observe:'심방 수축 중 승모판이 열리고 상대 용적이 증가하는 방향을 확인한다.'},
 {id:'isovolumetric_contraction',name:'등용적 수축',ecg:'QRS 이후',valves:'두 판막 닫힘',volume:'일정',mechanism:'심실 압력은 증가하지만 대동맥판이 아직 열리지 않아 혈액이 박출되지 않는다.',observe:'두 판막이 닫혀 있는 상태와 상대 용적이 유지되는 이유를 설명한다.'},
 {id:'ejection',name:'심실 박출',ecg:'QRS 이후 수축 지속',valves:'승모판 닫힘 · 대동맥판 열림',volume:'감소',mechanism:'좌심실 압력이 대동맥 압력을 넘으면 박출이 일어나며 용적이 감소한다.',observe:'대동맥판 개방과 박출 방향을 앞 단계와 비교한다.'},
 {id:'isovolumetric_relaxation',name:'등용적 이완',ecg:'T파와 이완은 관련되나 동시 아님',valves:'두 판막 닫힘',volume:'일정',mechanism:'대동맥판이 닫힌 뒤 승모판이 열리기 전까지 압력이 감소한다.',observe:'등용적 수축과 판막 상태는 같지만 압력 변화 방향이 반대임을 설명한다.'},
 {id:'filling',name:'심실 충만',ecg:'다음 P파 전까지 이어짐',valves:'승모판 열림 · 대동맥판 닫힘',volume:'증가(모형 RR 후반)',mechanism:'심실 압력이 심방 압력보다 낮아지면 승모판이 열리고 수동 충만이 재개된다.',observe:'승모판이 열린 상태에서 혈류 방향을 확인한다. 모형 RR 초반 충만은 상대 용적이 평탄하다.'}
];
const questions=[
 {kind:'기전 이해',prompt:'전기적 활성화와 실제 심장 수축의 관계로 가장 적절한 것은?',options:['전기적 활성화와 기계적 수축은 무관하다.','전기적 활성화가 기계적 반응에 앞선다.','판막이 열려야 전기 자극이 시작된다.','QRS군은 심실 박출이 끝났다는 뜻이다.'],correct:1,why:['전기적 흥분은 수축을 유발하는 과정과 연결된다.','탈분극이 먼저 일어나며 실제 수축과 압력 변화가 뒤따른다.','판막 개폐는 압력 차에 따른 기계적 사건이다.','QRS군은 심실 탈분극이며 박출 종료를 직접 표시하지 않는다.']},
 {kind:'관찰 결과 해석',prompt:'좌심실 압력이 상승하지만 승모판과 대동맥판은 모두 닫혀 있다. 해당 단계와 용적 변화는?',options:['심실 박출 — 감소','등용적 수축 — 일정','등용적 이완 — 일정','심실 충만 — 증가'],correct:1,why:['박출 단계에서는 대동맥판이 열려 있어야 한다.','유입과 박출이 없는 동안 압력은 상승하고 용적은 일정하다.','등용적 이완은 용적이 일정하지만 압력이 감소한다.','충만 단계에서는 승모판이 열려 혈액이 유입된다.']},
 {kind:'간호학적 적용',prompt:'가상 학습 상황: 모니터에서 규칙적인 QRS군이 보인다. 실제 순환 상태를 이해하기 위해 가장 타당한 판단은?',options:['규칙적 QRS만으로 말초관류가 충분하다고 판단한다.','QRS군의 크기로 실제 일회박출량을 계산한다.','맥박·혈압·의식·증상·말초관류를 함께 확인한다.','T파 종료 시각으로 실제 대동맥판 폐쇄를 확정한다.'],correct:2,why:['전기적 리듬만으로 기계적 박출 및 관류를 보장할 수 없다.','파형 크기는 실제 박출량의 직접 측정값이 아니다.','ECG는 전기적 정보이므로 환자의 혈역학과 관류를 별도로 사정해야 한다.','재분극과 판막 폐쇄의 정확한 시각은 ECG 한 점으로 확정할 수 없다.']}
];
const tasks=['심박수를 동일하게 유지하고 5개 대표 단계를 순서대로 관찰했다.','등용적 수축과 박출에서 대동맥판 상태 및 용적 변화의 차이를 설명할 수 있다.','두 등용적 단계의 압력 변화 방향을 구분하고, 충만의 재개를 설명할 수 있다.'];
function create(panel,course,goLab){
 let questionIndex=0,prediction=null,revealed=false;
 const answers=Array(questions.length).fill(null),checked=tasks.map(()=>false);
 const route=root.CardiacMainTabs;
 const bar=document.createElement('section');bar.id='cycleLabReturn';bar.hidden=true;
 bar.className='cycle-lab-return';
 bar.innerHTML='<div><small>학습 과제 · 01 심장주기</small><strong id="cycleLabTitle"></strong></div><button id="cycleReturn" type="button">← 관찰 과제로 돌아가기</button>';
 $('v7Sim').querySelector('.v7-workbench').before(bar);
 let context=null;
 const resetContext=()=>{context=null;bar.hidden=true;};
 new MutationObserver(()=>{
   if(route.active!=='simulator')resetContext();
 }).observe($('v113SimulatorScreen'),{attributes:true,attributeFilter:['hidden']});
 $('cycleReturn').addEventListener('click',()=>{
   if(!context||route.active!=='simulator')return;
   const origin=context.origin;
   document.documentElement.dataset.v8Direction='forward';
   if(route.switchTo('learning')){
     resetContext();
     // Unit/activity/answers stay in the existing studio. No timeline restoration.
     document.getElementById(origin)?.focus();
   }
 });
 function launch(index,origin){
   if(route.active!=='learning'||course.activeUnitId!==unit)return;
   if(!root.CardiaV9?.ready){goLab();return;}
   if(index!==null&&(!Number.isInteger(index)||!stages[index]))return;
   document.documentElement.dataset.v8Direction='reverse';
   if(!route.switchTo('simulator'))return;
   root.CardiacDashboard.setView('mechanical');
   if(index!==null&&!root.CardiaV9.seekStage(index)){resetContext();return;}
   context={origin};$('cycleLabTitle').textContent=index===null?'현재 위치에서 자유롭게 관찰':stages[index].name+' · 대표 관찰 시점';
   bar.hidden=false;$('cycleReturn').focus({preventScroll:true});root.scrollTo({top:0,behavior:'instant'});
 }
 function completion(){
   const b=$('cycleComplete');
   if(!b)return;
   const done=course.completedUnitIds.includes(unit);
   b.textContent=done?'✓ 학습 완료 표시 취소':'이 단원 학습 완료 표시';
   b.setAttribute('aria-pressed',String(done));
   $('cycleCompletionStatus').textContent=done?'학습자 완료 표시됨 · 연습 정답률과 별개':'완료 표시는 학습자가 직접 결정한다.';
 }
 function discover(){
   panel.innerHTML='<div class="v8-activity-kicker">01 / 핵심 기전</div><h3>전기 신호에서 혈액의 이동까지</h3><p class="cycle-lead">심장주기는 심방·심실의 수축과 이완이 반복되는 과정이다. ECG는 전기적 사건을, 판막과 혈류는 그에 뒤따르는 기계적 사건을 보여준다.</p>'+
   '<div class="cycle-objectives"><strong>학습 목표</strong><ol><li>전기적 활성화와 기계적 반응의 순서를 설명한다.</li><li>각 단계의 판막 상태, 압력 변화와 용적 변화를 비교한다.</li><li>ECG 소견과 실제 환자의 맥박·관류를 구분한다.</li></ol></div>'+
   '<div class="cycle-chain" aria-label="전기-기계적 인과관계"><span>전기적 흥분</span><span>수축·이완</span><span>압력 차 변화</span><span>판막·혈류</span></div>'+
   '<h4>심장주기의 5개 대표 단계</h4><p class="cycle-sub">실제 심장주기는 연속적이다. 이 학습에서는 좌심계 판막을 중심으로 비교한다.</p>'+
   '<div class="cycle-table" role="list" aria-label="심장주기 비교"><div class="cycle-table-head" aria-hidden="true"><span>단계 / ECG 관계</span><span>좌심계 판막</span><span>용적</span></div>'+
   stages.map((s,i)=>'<div role="listitem" class="cycle-stage-row"><div><b>'+String(i+1).padStart(2,'0')+' · '+esc(s.name)+'</b><small>'+esc(s.ecg)+'</small></div><div><span class="cycle-sr">판막: </span>'+esc(s.valves)+'</div><div><span class="cycle-sr">용적: </span>'+esc(s.volume)+'</div><p class="cycle-mechanism">'+esc(s.mechanism)+'</p></div>').join('')+'</div>'+
   '<div class="cycle-nursing"><b>간호학적 연결</b><p>S1은 방실판막 폐쇄와, S2는 반월판막 폐쇄와 관련된다. ECG 파형이 정상적으로 보이더라도 실제 박출과 관류는 맥박·혈압·의식 및 말초관류로 별도 사정한다.</p></div>'+
   '<p class="cycle-model-note">모형의 압력·용적은 상대 지표이며 실제 mmHg·mL·EF가 아니다. 후반 충만에서 용적이 증가하고 RR 초반 충만은 평탄하게 표시된다.</p><details class="cycle-detail"><summary>모형의 범위와 참고문헌</summary><p>이 모형의 압력과 용적은 상대 지표로 mmHg, mL, EF 또는 실제 박출량이 아니다. S1/S2는 좌심계 대표 사건이며 청진 음원이 아니다. RR 초반 filling은 용적 0.88로 평탄하고 후반 filling에서 증가하는 단순화가 적용된다.</p><p>OpenStax (2022), Anatomy and Physiology 2e: <a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity" target="_blank" rel="noopener">§19.2</a> · <a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle" target="_blank" rel="noopener">§19.3</a>. OpenStax, Clinical Nursing Skills: <a href="https://openstax.org/books/clinical-nursing-skills/pages/24-3-nursing-assessment" target="_blank" rel="noopener">§24.3</a>.</p></details>';
 }
 function observe(){
   const direct=!!root.CardiaV9?.ready;
   panel.innerHTML='<div class="v8-activity-kicker">02 / 직접 관찰</div><h3>등용적 수축과 박출을 비교한다</h3><p class="cycle-lead">같은 심박수(예: 80 bpm)에서 관찰해야 단계 차이를 비교하기 쉽다. 현재 HR은 자동 변경하지 않는다.</p>'+
   '<div class="cycle-prediction"><b>관찰 전 예측</b><p>등용적 수축에서 좌심실 압력이 증가할 때 용적은 어떻게 변할까?</p><div class="cycle-choice">'+['증가','일정','감소'].map((x,i)=>'<button type="button" data-predict="'+i+'" aria-pressed="'+(prediction===i)+'">'+x+'</button>').join('')+'</div><button type="button" id="cycleReveal" class="cycle-link" '+(prediction===null?'disabled':'')+'>관찰 후 해설 '+(revealed?'닫기':'확인')+'</button><p id="cyclePredictionFeedback" '+(!revealed?'hidden':'')+'>두 판막이 닫혀 혈액 유입·박출이 없으므로 용적은 일정하다.</p></div>'+
   '<h4>대표 시점 관찰</h4><p class="cycle-sub">'+(direct?'단계 버튼은 관찰실을 열고 기존 시간축으로 해당 대표 시점을 한 번 선택한다. 일시정지 상태에서 판막과 ECG를 비교한다.':'관찰실의 수축·판막 보기와 기존 시간축으로 단계별 현상을 찾는다.')+'</p>'+
   (direct?'<div class="cycle-task-grid">'+stages.map((s,i)=>'<button type="button" class="cycle-task" data-cycle-stage="'+i+'" id="cycleStage'+i+'"><span><b>'+String(i+1).padStart(2,'0')+' · '+esc(s.name)+'</b><small>'+esc(s.observe)+'</small></span><span aria-hidden="true">↗</span></button>').join('')+'</div>':'')+
   '<button id="v8LaunchLab" class="cycle-secondary" type="button">현재 위치에서 관찰실 열기 ↗</button>'+
   '<div class="cycle-checklist"><h4>관찰 기록 <small id="cycleTaskCount">'+checked.filter(Boolean).length+'/3</small></h4><p class="cycle-sub">직접 확인한 항목만 표시한다. 과제 체크는 공식 학습 완료와 별개다.</p>'+tasks.map((s,i)=>'<label><input type="checkbox" data-cycle-check="'+i+'" '+(checked[i]?'checked':'')+'><span>'+esc(s)+'</span></label>').join('')+'</div>';
   for(const b of panel.querySelectorAll('[data-predict]'))b.addEventListener('click',()=>{prediction=Number(b.dataset.predict);revealed=false;for(const x of panel.querySelectorAll('[data-predict]'))x.setAttribute('aria-pressed',String(x===b));$('cycleReveal').disabled=false;$('cycleReveal').textContent='관찰 후 해설 확인';$('cyclePredictionFeedback').hidden=true;});
   $('cycleReveal').addEventListener('click',()=>{revealed=!revealed;$('cycleReveal').textContent='관찰 후 해설 '+(revealed?'닫기':'확인');$('cyclePredictionFeedback').hidden=!revealed;});
   for(const b of panel.querySelectorAll('[data-cycle-stage]'))b.addEventListener('click',()=>launch(Number(b.dataset.cycleStage),b.id));
   $('v8LaunchLab').addEventListener('click',()=>launch(null,'v8LaunchLab'));
   for(const b of panel.querySelectorAll('[data-cycle-check]'))b.addEventListener('change',()=>{checked[Number(b.dataset.cycleCheck)]=b.checked;$('cycleTaskCount').textContent=checked.filter(Boolean).length+'/3';});
 }
 function check(){
   const q=questions[questionIndex],a=answers[questionIndex];
   panel.innerHTML='<div class="v8-activity-kicker">03 / 이해 확인 · 연습용</div><div class="cycle-quiz-nav" role="group" aria-label="문항 선택">'+questions.map((x,i)=>'<button type="button" data-cycle-question="'+i+'" aria-pressed="'+(i===questionIndex)+'">'+(i+1)+' · '+esc(x.kind)+(answers[i]!==null?' ✓':'')+'</button>').join('')+'</div><h3>'+esc(q.prompt)+'</h3><p class="cycle-sub">문항 '+(questionIndex+1)+'/3 · 답을 선택하고 근거를 확인한다.</p>'+
   '<div class="v8-answers">'+q.options.map((x,i)=>'<button type="button" class="v8-answer'+(a===i?' v8-answer-picked':'')+(a!==null&&i===q.correct?' v8-answer-correct':'')+'" data-answer="'+i+'" aria-pressed="'+(a===i)+'"><span>'+String.fromCharCode(65+i)+'</span><strong>'+esc(x)+'</strong><i>'+(a===i?(i===q.correct?'✓':'↺'):'↗')+'</i></button>').join('')+'</div>'+
   (a===null?'<div class="v8-answer-hint">답을 선택하기 전에는 해설이 표시되지 않는다.</div>':'<div class="v8-feedback" role="status"><b>'+(a===q.correct?'정확해요.':'다시 연결해볼까요?')+'</b><p>'+esc(q.why[a])+'</p>'+(a!==q.correct?'<p><strong>정답 근거:</strong> '+esc(q.why[q.correct])+'</p>':'')+'<details class="cycle-detail"><summary>다른 선택지의 근거</summary>'+q.why.map((why,i)=>'<p>'+String.fromCharCode(65+i)+'. '+esc(why)+'</p>').join('')+'</details></div>')+
   '<div class="cycle-quiz-controls"><button id="cycleRetry" type="button" class="cycle-secondary" '+(a===null?'disabled':'')+'>이 문항 다시 풀기</button><button id="cycleNextQuestion" type="button" class="cycle-secondary" '+(questionIndex===questions.length-1?'disabled':'')+'>다음 문항 →</button></div>'+
   '<div class="cycle-completion"><div><b>학습 완료</b><small>풀이 '+answers.filter(x=>x!==null).length+'/3 · 정답 '+answers.filter((x,i)=>x===questions[i].correct).length+'/3 (연습)</small><p id="cycleCompletionStatus"></p></div><button id="cycleComplete" type="button" class="cycle-secondary" aria-pressed="false"></button></div>';
   for(const b of panel.querySelectorAll('[data-cycle-question]'))b.addEventListener('click',()=>{questionIndex=Number(b.dataset.cycleQuestion);check();panel.querySelector('[data-cycle-question="'+questionIndex+'"]').focus({preventScroll:true});});
   for(const b of panel.querySelectorAll('[data-answer]'))b.addEventListener('click',()=>{answers[questionIndex]=Number(b.dataset.answer);check();panel.querySelector('[data-answer="'+answers[questionIndex]+'"]').focus({preventScroll:true});});
   $('cycleRetry').addEventListener('click',()=>{answers[questionIndex]=null;check();panel.querySelector('[data-answer="0"]').focus({preventScroll:true});});
   $('cycleNextQuestion').addEventListener('click',()=>{if(questionIndex<questions.length-1){questionIndex++;check();panel.querySelector('[data-cycle-question="'+questionIndex+'"]').focus({preventScroll:true});}});
   $('cycleComplete').addEventListener('click',()=>{
     if(course.activeUnitId!==unit)return;
     // Delegate to the original single course completion action; no shadow completion state.
     const native=$('v8NativeHost').querySelector('.v113-course-actions button:nth-child(2)');
     if(native){native.click();completion();$('cycleComplete')?.focus({preventScroll:true});}
   });
   completion();
 }
 return Object.freeze({render(phase){if(phase==='discover')discover();else if(phase==='observe')observe();else check();},completion,get answer(){return answers[questionIndex]===null?undefined:answers[questionIndex];}});
}
root.CardiaCycleLesson=Object.freeze({unit,create});
})(window);
