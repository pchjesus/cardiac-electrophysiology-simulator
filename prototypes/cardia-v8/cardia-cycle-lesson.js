/* CARDIA Learning Studio L1–L5 — six-unit third-year nursing educational curriculum.
 * Owns only ephemeral practice, prediction and task UI; original course owns completion.
 * General physiology: OpenStax A&P 2e §§19.2–19.3. Nursing assessment: OpenStax
 * Clinical Nursing Skills §24.3. Existing model boundaries: V1.12_CLINICAL_CURRICULUM.md.
 */
(function(root){
'use strict';
const $=id=>document.getElementById(id);
const unit='unit-cardiac-cycle';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 .replace(/(\d) (bpm|ms|mL|mmHg)\b/g,'$1\u00a0$2')
 .replace(/(P)–(QRS)/g,'$1\u2060–\u2060$2')
 .replace(/(\S) · (\S)/g,'$1\u00a0·\u00a0$2');
const stages=[
 {id:'atrial_systole',name:'심방 수축',ecg:'P파 이후',valves:'승모판 열림 · 대동맥판 닫힘',volume:'증가',mechanism:'심방 압력이 올라가 이완기 말 심실 충만을 보완한다.',observe:'심방 수축 중 승모판이 열리고 상대 용적이 증가하는 방향을 확인한다.'},
 {id:'isovolumetric_contraction',name:'등용적 수축',ecg:'QRS 이후',valves:'두 판막 닫힘',volume:'일정',mechanism:'심실 압력은 증가하지만 대동맥판이 아직 열리지 않아 혈액이 박출되지 않는다.',observe:'두 판막이 닫혀 있는 상태와 상대 용적이 유지되는 이유를 설명한다.'},
 {id:'ejection',name:'심실 박출',ecg:'QRS 이후 수축 지속',valves:'승모판 닫힘 · 대동맥판 열림',volume:'감소',mechanism:'좌심실 압력이 대동맥 압력을 넘으면 박출이 일어나며 용적이 감소한다.',observe:'대동맥판 개방과 박출 방향을 앞 단계와 비교한다.'},
 {id:'isovolumetric_relaxation',name:'등용적 이완',ecg:'T파와 이완은 관련되나 동시 아님',valves:'두 판막 닫힘',volume:'일정',mechanism:'대동맥판이 닫힌 뒤 승모판이 열리기 전까지 압력이 감소한다.',observe:'등용적 수축과 판막 상태는 같지만 압력 변화 방향이 반대임을 설명한다.'},
 {id:'filling',name:'심실 충만',ecg:'다음 심방 수축 전까지 이어짐',valves:'승모판 열림 · 대동맥판 닫힘',volume:'증가(모형 RR 후반)',mechanism:'심실 압력이 심방 압력보다 낮아지면 승모판이 열리고 수동 충만이 재개된다.',observe:'승모판이 열린 상태에서 혈류 방향을 확인한다. 모형 RR 초반 충만은 상대 용적이 평탄하다.'}
];
const questions=[
 {kind:'기전 이해',prompt:'전기적 활성화와 실제 심장 수축의 관계로 가장 적절한 것은?',options:['전기적 활성화와 기계적 수축은 무관하다.','전기적 활성화가 기계적 반응에 앞선다.','판막이 열려야 전기 자극이 시작된다.','QRS군은 심실 박출이 끝났다는 뜻이다.'],correct:1,why:['전기적 흥분은 수축을 유발하는 과정과 연결된다.','탈분극이 먼저 일어나며 실제 수축과 압력 변화가 뒤따른다.','판막 개폐는 압력 차에 따른 기계적 사건이다.','QRS군은 심실 탈분극이며 박출 종료를 직접 표시하지 않는다.']},
 {kind:'관찰 결과 해석',prompt:'좌심실 압력이 상승하지만 승모판과 대동맥판은 모두 닫혀 있다. 해당 단계와 용적 변화는?',options:['심실 박출 — 감소','등용적 수축 — 일정','등용적 이완 — 일정','심실 충만 — 증가'],correct:1,why:['박출 단계에서는 대동맥판이 열려 있어야 한다.','유입과 박출이 없는 동안 압력은 상승하고 용적은 일정하다.','등용적 이완은 용적이 일정하지만 압력이 감소한다.','충만 단계에서는 승모판이 열려 혈액이 유입된다.']},
 {kind:'간호학적 적용',prompt:'가상 학습 상황: 모니터에서 규칙적인 QRS군이 보인다. 실제 순환 상태를 이해하기 위해 가장 타당한 판단은?',options:['규칙적 QRS만으로 말초관류가 충분하다고 판단한다.','QRS군의 크기로 실제 일회박출량을 계산한다.','맥박·혈압·의식·증상·말초관류를 함께 확인한다.','T파 종료 시각으로 실제 대동맥판 폐쇄를 확정한다.'],correct:2,why:['전기적 리듬만으로 기계적 박출 및 관류를 보장할 수 없다.','파형 크기는 실제 박출량의 직접 측정값이 아니다.','ECG는 전기적 정보이므로 환자의 혈역학과 관류를 별도로 사정해야 한다.','재분극과 판막 폐쇄의 정확한 시각은 ECG 한 점으로 확정할 수 없다.']}
];
const tasks=['심박수를 동일하게 유지하고 5개 대표 단계를 순서대로 관찰했다.','등용적 수축과 박출에서 대동맥판 상태 및 용적 변화의 차이를 설명할 수 있다.','두 등용적 단계의 압력 변화 방향을 구분하고, 충만의 재개를 설명할 수 있다.'];

// Curriculum data is intentionally separate from renderers and native physiology.
const A='unit-cardiac-cycle';
const cycleData={name:'심장주기',view:'mechanical',title:'전기 신호에서 혈액의 이동까지',lead:'전기적 흥분이 수축과 이완에 앞서고, 압력 차이가 판막 개폐와 혈류를 결정한다.',goals:['전기·기계적 사건의 순서 설명','판막·압력·용적 변화 비교','ECG와 환자 관류 구별'],chain:['전기적 흥분','수축·이완','압력 차 변화','판막·혈류'],rows:stages.map(s=>[s.name,s.ecg,s.valves,s.volume,s.mechanism]),nursing:'제1심음(S1)은 방실판막 폐쇄, 제2심음(S2)은 반월판막 폐쇄와 관련된다. ECG만으로 실제 박출이나 관류를 판단하지 않고 맥박·혈압·의식·말초관류를 사정한다.',note:'상대 압력·용적은 실제 mmHg·mL·EF가 아니다. 모형 RR 초반 충만은 상대 용적이 평탄하며 후반에서 증가한다.',prediction:['등용적 수축 중 압력이 상승할 때 용적은?',['증가','일정','감소'],'두 판막이 닫혀 유입·박출이 없으므로 용적은 일정하다.'],observeTitle:'등용적 수축과 박출 비교',observeLead:'같은 HR에서 대표 시점을 비교한다. 단계 선택 시에만 시간축이 이동한다.',actions:stages.map((s,i)=>({label:s.name,desc:s.observe,stage:i})),tasks,questions,refs:[2,3]};
const q=(kind,prompt,options,correct,why)=>({kind,prompt,options,correct,why});
/* R1.2: comparative learning, distinct from Guided and the original three-item bank. */
const advancedCycleData={
 ...cycleData,
 title:'심장주기 · 전기와 기계적 지표 비교',
 lead:'같은 심박수에서 ECG·압력·판막·상대 용적을 비교하고 모형의 해석 범위를 구별합니다.',
 goals:['등용적 수축·박출·이완에서 둘 이상의 지표 비교','전기 사건과 기계 사건의 선후 관계 설명','상대값과 실제 환자 EF·관류를 구별'],
 chain:['ECG 사건','압력 방향','판막 개폐','상대 용적과 한계'],
 rows:[
 ['등용적 수축','QRS 이후 수축','두 판막 닫힘','일정','심실 압력은 오르지만 유입·유출이 없어 상대 용적은 일정하다.'],
 ['심실 박출','탈분극 뒤 기계적 반응','승모판 닫힘 · 대동맥판 열림','감소','좌심실 압력이 대동맥 압력을 넘어 박출이 시작된다.'],
 ['등용적 이완','T파와 이완은 동시 아님','두 판막 닫힘','일정','심실 압력이 내려가지만 승모판 개방 이전에는 용적이 일정하다.']
 ],
 nursing:'모형의 ECG·판막·상대 용적을 이해해도 실제 환자의 맥박·혈압·일회박출량·관류는 별도로 사정해야 합니다.',
 note:'정상 동율동의 교육용 모형이며 상대 압력·용적은 무단위 지표로 실제 mmHg·mL·EF가 아닙니다. RR 초반 filling의 평탄한 상대 용적은 실제 충만 양상의 재현이 아닙니다.',
 prediction:['같은 HR에서 등용적 수축 다음 박출 단계가 시작되면 함께 일어나는 현상은?',
 ['대동맥판이 열리고 상대 용적이 감소한다.','두 판막이 열린 상태로 용적이 일정하다.','QRS 크기로 실제 EF를 계산할 수 있다.'],
 '박출에서는 대동맥판이 열리고 상대 용적이 감소합니다. 이는 모형의 방향 정보이지 환자 EF 측정이 아닙니다.'],
 observeTitle:'QRS 이후 세 단계 비교',
 observeLead:'현재 위치 관찰은 시간을 유지합니다. 특정 단계 버튼을 직접 누른 때에만 기존 시간축이 해당 관찰점으로 이동합니다.',
 actions:[cycleData.actions[1],cycleData.actions[2],cycleData.actions[3]],
 tasks:['같은 HR에서 등용적 수축의 압력 상승·용적 유지를 연결했다.','대동맥판 개방 전후에 상대 용적의 방향이 달라짐을 비교했다.','등용적 이완의 압력 하강·용적 유지와 실제 EF 추론의 한계를 설명했다.'],
 questions:[
 q('통합 관찰','같은 HR에서 ① QRS 이후 두 판막 닫힘·압력 상승·용적 일정, ② 이어서 대동맥판 개방·상대 용적 감소가 관찰된다. 가장 타당한 설명은?',
 ['① 박출 → ② 충만','① 등용적 수축 → ② 박출','① 등용적 이완 → ② 충만','ECG만으로 판막·용적 직접 확정'],1,
 ['①에는 대동맥판 개방이 없어 박출이 아니다.','압력 상승·용적 유지 후 대동맥판 개방·용적 감소로 이어진다.','①의 압력 상승은 이완과 맞지 않는다.','ECG만으로 기계적 사건을 직접 측정할 수 없다.']),
 q('모형 한계','모형의 상대 용적이 박출 전 0.88, 박출 후 0.48이었다. 가장 적절한 해석은?',
 ['실제 환자 EF가 확정된다.','실제 일회박출량은 0.40 mL이다.','상대 용적 감소는 확인되나 실제 EF·관류는 별도 평가해야 한다.','규칙적 QRS가 실제 혈압 정상임을 보장한다.'],2,
 ['무단위 상대값으로 환자 EF를 확정할 수 없다.','상대 지표의 차이는 실제 mL가 아니다.','모형의 정성적 경향과 환자 측정값은 다르다.','ECG는 실제 혈압·관류의 직접 측정이 아니다.'])
 ]
};

const bank={
[A]:cycleData,
'unit-conduction':{name:'전기전도',view:'electrical',title:'심방에서 심실로 이어지는 흥분',lead:'동방결절의 자동능으로 시작된 정상 흥분은 심방을 거쳐 방실결절에서 지연된 뒤 심실 전도계로 전달된다.',goals:['정상 전도 순서 설명','방실결절 지연의 기능 이해','전도와 실제 수축 구별'],chain:['동방결절·심방','방실결절','히스다발·좌우각','푸르키녜 섬유'],rows:[['동방결절 (SA)','자동능으로 정상 박동 시작'],['심방 전도','심방 탈분극 → P파'],['방실결절 (AV)','전도 지연 → 심실 수축 전 충만 시간 확보'],['히스–푸르키녜계','심실의 빠르고 조직적인 탈분극 → QRS군']],nursing:'P파와 QRS군의 관계와 리듬을 확인하되, 전도 신호만으로 실제 맥박과 관류를 추정하지 않는다.',note:'정상 동율동의 전도 모형이다. 방실차단이나 이소성 흥분, 세포 활동전위는 직접 재현하지 않는다.',prediction:['방실결절의 전도 지연은 무엇을 돕는가?',['심실 충만 시간 확보','대동맥판의 능동 수축','심실 재분극 제거'],'심방 수축에 이어 심실이 수축하도록 시간적 여유를 제공한다.'],observeTitle:'전도 경로와 ECG 연결',observeLead:'전기전도 보기에서 시간축을 천천히 이동하며 활성 구조와 파형을 비교한다.',actions:[{label:'전도 경로 관찰',desc:'재생 속도를 낮추거나 일시정지 후 시간축을 이동한다. P파·PR 간격·QRS군을 비교한다.',stage:null}],tasks:['동방결절에서 심실 전도계까지의 순서를 추적했다.','P파·PR 간격·QRS군의 의미를 설명할 수 있다.','전도와 수축이 동일 사건이 아님을 설명할 수 있다.'],questions:[q('기전 이해','방실결절의 전도 지연이 중요한 이유는?',['심방 수축으로 심실 충만을 보완한 뒤 심실 수축이 이어지도록 돕는다.','심실 재분극을 차단한다.','판막을 직접 열어 준다.','동방결절의 자동능을 없앤다.'],0,['심방과 심실의 순차적 활성화에 기여한다.','재분극은 별개의 전기적 과정이다.','판막은 압력 차로 열린다.','정상 박동은 동방결절에서 시작한다.']),q('관찰 해석','QRS군과 가장 직접적으로 연관되는 현상은?',['심방 탈분극','심실 탈분극','심실 박출 완료','대동맥판 폐쇄'],1,['P파에 해당한다.','심실 전기적 활성화를 반영한다.','기계적 사건이다.','판막 폐쇄는 ECG 한 점으로 확정할 수 없다.']),q('간호 적용','정상 전도처럼 보이는 파형을 확인한 후에는?',['관류가 충분하다고 확정한다.','QRS 크기로 혈압을 계산한다.','실제 맥박·혈압·증상을 함께 확인한다.','판막 상태를 확정한다.'],2,['전기적 리듬과 순환은 다르다.','혈압은 별도 측정한다.','전기적 정보와 환자 사정을 연결한다.','실제 판막 상태는 이 파형만으로 확정하지 못한다.'])],refs:[2]},
'unit-ecg-timing':{name:'ECG 읽기',view:'electrical',title:'파형과 시간 간격을 구별한다',lead:'ECG는 심장의 전기적 활동을 기록한다. 파형, 리듬, P파와 QRS군의 관계, 시간 간격을 함께 해석한다.',goals:['P·PR·QRS·ST·T 의미 구별','RR과 심박수 관계 설명','QT와 QTc의 한계 이해'],chain:['심박수·규칙성','P–QRS 관계','시간 간격','환자 사정'],rows:[['P파 / PR 간격','심방 탈분극 / 심방 탈분극 시작부터 심실 탈분극 시작까지'],['QRS군','심실 탈분극'],['ST 분절 / T파','ST는 QRS군 종료부터 T파 시작까지이며, T파는 심실 재분극을 반영'],['RR / QT·QTc','RR은 연속 R파 간격. QT는 QRS 시작부터 T파 끝까지, QTc는 심박수 보정 QT']],nursing:'ECG 이상 여부를 해석할 때에는 기록 상태, 증상과 활력징후도 고려한다. 실제 ECG는 기록 조건과 기준에 맞춰 측정한다.',note:'모형의 표시 간격과 QTc는 교육용 근사치다. 애니메이션 화면의 픽셀을 실제 ECG 용지 눈금으로 간주하지 않는다.',prediction:['HR이 증가하면 일반적으로 RR 간격은?',['길어짐','짧아짐','항상 일정'],'RR = 60,000 ÷ HR (ms). HR이 증가하면 RR은 짧아진다.'],observeTitle:'심박수에 따른 시간 간격 비교',observeLead:'현재 HR을 유지한 채 관찰실을 열고, 직접 60·80·120 bpm을 설정하여 기존 측정값을 비교한다.',actions:[{label:'ECG 시간 간격 관찰',desc:'심박수 조절부와 측정값·세부 자료를 열어 RR·PR·QRS·QTc를 비교한다.',stage:null,rate:true,metrics:true}],tasks:['60·80·120 bpm에서 RR을 비교했다.','P파와 QRS군, T파의 의미를 구별했다.','모형 QTc를 실제 환자 측정값으로 해석하지 않는다.'],questions:[q('기전 이해','PR 간격의 범위는?',['P파 시작~QRS 시작','QRS 시작~T파 끝','두 R파 사이','T파 끝~P파 끝'],0,['심방 탈분극 시작부터 심실 탈분극 시작까지다.','QT 간격에 해당한다.','RR 간격에 해당한다.','PR의 정의가 아니다.']),q('관찰 해석','모형 HR 120 bpm에서 RR의 이론값은?',['1000 ms','750 ms','500 ms','120 ms'],2,['60 bpm에 해당한다.','80 bpm에 해당한다.','60000÷120=500 ms이다.','심박수와 시간 단위는 다르다.']),q('간호 적용','모형 QTc를 해석하는 적절한 방법은?',['실제 환자의 투약 판단에 바로 사용','실제 진단과 동일하게 해석','심실 수축력을 직접 계산','심박수 보정 개념을 익히되 실제 ECG와 구분'],3,['환자 자료가 아니다.','교육용 근사치다.','QTc는 수축력 지표가 아니다.','실측과 모델을 분리한다.'])],refs:[2]},
'unit-mechanics':{name:'판막과 수축',view:'mechanical',title:'압력 차이가 만드는 혈류',lead:'방실판막과 반월판막은 압력 차에 따라 수동적으로 열리고 닫힌다. 심실 압력과 용적은 서로 다른 변수다.',goals:['판막 개폐의 압력 조건 설명','등용적 구간과 박출 비교','SV·EF의 정의와 모델 한계 구별'],chain:['심실 수축','압력 상승','반월판막 개방','혈액 박출'],rows:[['방실판막','심방 압력이 심실보다 높으면 열림'],['반월판막','심실 압력이 동맥보다 높으면 열림'],['S1 / S2','방실판막 / 반월판막 폐쇄와 관련'],['EDV·ESV·SV·EF','EDV: 이완기말 용적, ESV: 수축기말 용적. SV = EDV − ESV, EF = SV / EDV × 100%']],nursing:'심음과 혈압·맥박·관류를 함께 평가한다. 판막 개폐 도식은 실제 청진과 심초음파를 대체하지 않는다.',note:'앱의 상대 용적은 mL나 EF가 아니다. 위 수식은 생리학 개념이며 모델 값으로 환자 SV·EF를 계산하지 않는다.',prediction:['대동맥판이 열리는 주요 조건은?',['좌심방 압력 증가','좌심실 압력이 대동맥 압력보다 높아짐','T파 종료'],'좌심실과 대동맥 사이의 압력 차로 판막이 수동적으로 열린다.'],observeTitle:'판막 상태와 용적 비교',observeLead:'같은 HR에서 등용적 수축, 박출, 등용적 이완을 비교한다.',actions:[{label:'등용적 수축',desc:'두 판막 닫힘과 용적 유지.',stage:1},{label:'심실 박출',desc:'대동맥판 개방과 혈류 방향.',stage:2},{label:'등용적 이완',desc:'두 판막 닫힘과 압력 하강.',stage:3}],tasks:['등용적 수축·박출·이완을 비교했다.','압력 차와 판막 상태를 설명할 수 있다.','상대 용적과 실제 SV·EF를 구별한다.'],questions:[q('기전 이해','판막을 열고 닫는 주된 조건은?',['판막의 능동 수축','압력 차','ECG 전극','심박수 수치만'],1,['판막은 수동적으로 움직인다.','양쪽 공간의 압력 차가 개폐를 결정한다.','ECG는 기록 장치다.','심박수만으로 개폐를 정할 수 없다.']),q('관찰 해석','등용적 수축과 이완의 공통점은?',['압력 상승','대동맥판 열림','용적 일정','혈액 박출'],2,['이완에서는 압력 하강이다.','두 판막이 닫힌다.','유입과 유출이 없어 용적이 일정하다.','박출은 별도 단계다.']),q('간호 적용','모형 상대 용적 0.48의 의미는?',['48 mL','EF 48%','실제 SV 48 mL','단위 없는 교육용 지표'],3,['실제 단위가 없다.','EF가 아니다.','실제 박출량이 아니다.','정성적 변화 이해를 위한 값이다.'])],refs:[3,4]},
'unit-wiggers':{name:'위거스 도표',view:'wiggers',title:'하나의 시간축에서 심장 사건 읽기',lead:'위거스 도표는 ECG와 압력, 심실 용적, 판막 및 심음 사건의 시간 관계를 통합해 보여준다.',goals:['곡선과 사건 표지 구분','등용적 구간 해석','모델 상대 수치의 한계 설명'],chain:['ECG','압력 변화','용적 변화','판막·심음'],rows:[['ECG','전기적 활성화와 재분극'],['압력 곡선','좌심방·좌심실·대동맥 압력의 상대 변화'],['좌심실 용적','충만 증가, 박출 감소, 등용적 유지'],['판막·심음 표지','좌심계 대표 사건: 승모판 폐쇄(S1), 대동맥판 폐쇄(S2)']],nursing:'동일 시간에서 여러 지표를 비교하되 실제 환자의 청진·혈압·관류를 별도로 확인한다.',note:'선택형 도표의 압력과 용적은 상대 지표이며 심음은 소리가 아닌 표지다. 좌우 심장 사건의 미세한 차이는 재현하지 않는다.',prediction:['용적이 일정한 구간에서 압력은?',['항상 일정','상승 또는 하강 가능','항상 0'],'등용적 수축에서는 상승하고 등용적 이완에서는 하강한다.'],observeTitle:'압력·용적 곡선 비교',observeLead:'선택 학습이 켜진 상태에서 위거스 도표를 열고 공통 생리학적 시간축(A)의 사건을 비교한다.',actions:[{label:'등용적 수축 표지',desc:'압력 상승과 용적 유지 구간.',stage:1},{label:'박출 표지',desc:'대동맥판 개방과 용적 감소.',stage:2},{label:'등용적 이완 표지',desc:'압력 하강과 용적 유지 구간.',stage:3}],tasks:['동일 시간축에서 ECG·압력·용적을 비교했다.','두 등용적 구간을 구분했다.','S1/S2 표지와 실제 청진을 구별한다.'],questions:[q('기전 이해','위거스 도표의 주된 목적은?',['심전도만 확대','서로 다른 사건의 시간 관계 비교','실제 혈압 측정','자동 진단'],1,['여러 생리 사건을 보여준다.','공통 시간축에서 비교한다.','이 앱은 상대 지표만 표시한다.','진단용이 아니다.']),q('관찰 해석','용적 일정·압력 하강의 단계는?',['박출','등용적 수축','등용적 이완','심방 수축'],2,['박출 중 용적 감소다.','수축 중 압력 상승이다.','판막이 닫힌 채 압력이 하강한다.','충만을 보완하는 단계다.']),q('간호 적용','이 앱의 S2 표시가 의미하는 것은?',['실제 청진 음원','실제 우심실 압력','환자의 심잡음','대동맥판 폐쇄 대표 사건'],3,['음원은 아니다.','상대 모형이다.','심잡음을 재현하지 않는다.','좌심계 대표 사건을 표시한다.'])],refs:[3]},
'unit-nursing':{name:'간호 관찰',view:'electrical',title:'모니터 수치에서 환자 사정으로',lead:'심박수와 리듬은 사정의 일부다. 동일한 HR이라도 증상, 혈역학, 기저질환과 관류 상태에 따라 의미가 달라진다.',goals:['심박수와 실제 맥박 구별','증상·활력징후·관류 통합','사정 결과를 보고·재평가와 연결'],chain:['환자 확인','ECG·활력징후','증상·관류','보고·재평가'],rows:[['ECG·맥박','리듬 및 전기적 박동과 실제 맥박을 비교'],['혈압·호흡','혈역학 및 호흡 상태를 함께 확인'],['의식·증상','어지럼, 흉부 불편감, 호흡곤란 등 확인'],['말초관류·보고','피부 상태와 말초 맥박 등 사정 결과를 종합하고 변화 보고']],nursing:'가상 상황에서 HR 50 bpm만으로 안정성 또는 치료 필요성을 단정하지 않는다. 환자의 증상과 활력징후, 관류를 함께 확인한다.',note:'모형은 정상 동율동의 속도 변화만 제공한다. 실제 환자의 혈압·심박출량·치료 반응을 예측하지 않는다.',prediction:['ECG가 규칙적이면 실제 관류는 충분하다고 단정할 수 있을까?',['가능하다','불가능하다'],'ECG는 전기적 정보이며 실제 순환 상태는 별도 사정이 필요하다.'],observeTitle:'동일한 파형과 서로 다른 심박수',observeLead:'현재 HR을 보존하여 관찰실을 열고 50·80·120 bpm을 직접 비교한다. 환자 상태를 예측하지 않는다.',actions:[{label:'심박수·리듬 관찰',desc:'HR을 직접 바꾸고 파형과 RR 변화를 확인한다. 실제 환자 사정 항목을 생각한다.',stage:null,rate:true}],tasks:['서로 다른 HR에서 정상 동율동 모형을 관찰했다.','ECG로 확인할 수 있는 것과 없는 것을 구분했다.','추가로 확인할 환자 정보를 설명할 수 있다.'],questions:[q('기전 이해','정상 ECG 모형이 직접 나타내는 정보는?',['전기적 활동','실제 혈압','실제 산소포화도','실제 말초관류'],0,['전기 신호를 표현한다.','별도 측정이 필요하다.','별도 사정 항목이다.','파형만으로 판단할 수 없다.']),q('관찰 해석','가상 환자의 HR 50 bpm을 확인했다. 적절한 해석은?',['즉시 안정으로 확정','HR만으로 치료 확정','증상·혈압·의식·관류와 함께 판단','실제 심박출량을 HR로 계산'],2,['느린 HR만으로 안정성을 알 수 없다.','다른 사정이 필요하다.','전기 신호와 환자 상태를 종합한다.','SV 등 필요한 자료가 없다.']),q('간호 적용','가상 환자 사정 내용을 보고할 때 적절한 것은?',['숫자만 전달','ECG와 활력징후, 증상 및 변화 함께 전달','모형 상대 압력으로 대체','이전 결과만 보고'],1,['환자 상태와 맥락이 중요하다.','객관적 관찰과 변화가 함께 필요하다.','실제 환자 자료가 아니다.','현재 사정 및 변화가 중요하다.'])],refs:[2,5]}
};
const refs={2:['OpenStax · 심근과 전기 활동','https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity'],3:['OpenStax · 심장주기','https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle'],4:['OpenStax · 심장 생리','https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology'],5:['OpenStax · 간호 사정','https://openstax.org/books/clinical-nursing-skills/pages/24-3-nursing-assessment']};

function create(panel,course,goLab){
 const memory=Object.fromEntries(Object.keys(bank).map(id=>[id,{questionIndex:0,prediction:null,revealed:false,answers:[null,null,null],checked:[false,false,false]}]));
 const advancedMemory={questionIndex:0,prediction:null,revealed:false,answers:[null,null],checked:[false,false,false]};
 let active=A,d=bank[A],level='basic',lastPhase='discover';
 const m=()=>active===A&&level==='advanced'?advancedMemory:memory[active];
 const levelRow=document.createElement('section');levelRow.id='r1CycleLevels';levelRow.className='r1-cycle-levels';
 levelRow.hidden=true;levelRow.setAttribute('aria-label','심장주기 학습 수준');
 const label=document.createElement('strong');label.textContent='학습 깊이';
 const buttons=document.createElement('div');buttons.className='r1-level-buttons';
 buttons.setAttribute('role','group');buttons.setAttribute('aria-label','심장주기 기본·심화 수준');
 for(const [value,title] of [['basic','기본 · 기전 이해'],['advanced','심화 · 비교와 해석']]){
  const b=document.createElement('button');b.type='button';b.dataset.r1Level=value;b.textContent=title;
  b.addEventListener('click',()=>{if(active!==A||level===value)return;level=value;renderPhase(lastPhase,active);b.focus({preventScroll:true});});
  buttons.append(b);
 }
 const hint=document.createElement('p');hint.id='r1LevelHint';
 levelRow.append(label,buttons,hint);
 document.querySelector('#v8Learning .v8-stepper')?.before(levelRow);

 const route=root.CardiacMainTabs;
 const bar=document.createElement('section');bar.id='cycleLabReturn';bar.hidden=true;
 bar.className='cycle-lab-return';
 bar.innerHTML='<div><small>학습 과제 · 01 심장주기</small><strong id="cycleLabTitle"></strong><p id="cycleLabDescription"></p></div><div class="studio-lab-actions"><button id="cycleJumpMetrics" type="button" hidden>측정값 보기 ↓</button><button id="cycleReturn" type="button">← 관찰 과제로 돌아가기</button></div>';
 $('v7Sim').querySelector('.v7-workbench').before(bar);
 const metricsReturn=document.createElement('button');metricsReturn.id='cycleReturnFromMetrics';metricsReturn.type='button';metricsReturn.textContent='← 학습 과제로 돌아가기';metricsReturn.hidden=true;
 $('v7Metrics').after(metricsReturn);
 let context=null;
 const optIn=()=>document.querySelector('.ps6-app')?.dataset.ps6Wiggers==='on';
 const resetContext=()=>{context=null;bar.hidden=true;$('cycleJumpMetrics').hidden=true;metricsReturn.hidden=true;};
 const app=document.querySelector('.ps6-app');
 new MutationObserver(()=>{if(context?.unit==='unit-wiggers'&&!optIn())resetContext();}).observe(app,{attributes:true,attributeFilter:['data-ps6-wiggers']});
 new MutationObserver(()=>{
   if(route.active==='simulator')return;
   const previous=context;
   resetContext();
   // Both the explicit return and ordinary nav restore the originating task.
   // An unavailable or different unit must never inherit stale task context.
   if(route.active==='learning'&&previous&&course.activeUnitId===previous.unit){
     const target=$(previous.origin);
     if(target&&(panel.contains(target)||$('v8NativeHost').contains(target))&&!target.disabled&&target.getClientRects().length)target.focus();
   }
 }).observe($('v113SimulatorScreen'),{attributes:true,attributeFilter:['hidden']});
 const returnToLesson=()=>{
   if(!context||route.active!=='simulator')return;
   document.documentElement.dataset.v8Direction='forward';
   route.switchTo('learning');
 };
 $('cycleReturn').addEventListener('click',returnToLesson);
 metricsReturn.addEventListener('click',returnToLesson);
 $('cycleJumpMetrics').addEventListener('click',()=>{
   if(!context?.metrics||route.active!=='simulator')return;
   $('v7References').open=true;
   const target=$('v7Metrics');target.tabIndex=-1;target.focus();target.scrollIntoView({block:'start',behavior:'instant'});
 });
 // Original source CTA uses the same return context rather than a parallel route.
 $('v8NativeHost').addEventListener('click',event=>{
   const btn=event.target.closest('.v113-course-actions .v113-primary');
   if(!btn)return;
   event.preventDefault();event.stopImmediatePropagation();
   btn.id='studioNativeObserve';
   launch(null,btn.id);
 },true);
 function launch(action,origin){
   if(route.active!=='learning'||course.activeUnitId!==active||d.view==='wiggers'&&!optIn())return;
   if(action?.stage!=null&&!root.CardiaV9?.ready)return;
   const from=active, cfg=d;
   document.documentElement.dataset.v8Direction='reverse';
   if(!route.switchTo('simulator'))return;
   root.CardiacDashboard.setView(cfg.view);
   if(action?.stage!=null&&!root.CardiaV9.seekStage(action.stage)){resetContext();return;}
   if(action?.rate)$('v7RatePanel').open=true;
   if(action?.metrics)$('v7References').open=true;
   context={origin,unit:from,metrics:!!action?.metrics};
   $('cycleJumpMetrics').hidden=!context.metrics;metricsReturn.hidden=!context.metrics;
   bar.querySelector('small').textContent='학습 과제 · '+cfg.name;
   $('cycleLabTitle').textContent=action?action.label:'현재 위치에서 자유롭게 관찰';
   $('cycleLabDescription').textContent=action?.desc||'기존 시간축과 현재 심박수를 유지한다.';
   $('cycleReturn').textContent=origin==='studioNativeObserve'?'← 원문 학습으로 돌아가기':'← 관찰 과제로 돌아가기';
   bar.hidden=false;$('cycleReturn').focus({preventScroll:true});root.scrollTo({top:0,behavior:'instant'});
 }
 function completion(){
   const b=$('cycleComplete');
   if(!b)return;
   const done=course.completedUnitIds.includes(active);
   b.textContent=done?'✓ 학습 완료 표시 취소':'이 단원 학습 완료 표시';
   b.setAttribute('aria-pressed',String(done));
   $('cycleCompletionStatus').textContent=done?'학습자 완료 표시됨 · 연습 정답률과 별개':'완료 표시는 학습자가 직접 결정한다.';
 }
 function discover(){
   const cycle=active===A;
   const rows=cycle?'<div class="cycle-table-head" aria-hidden="true"><span>단계 / ECG</span><span>좌심계 판막</span><span>용적</span></div>'+d.rows.map((r,i)=>'<div role="listitem" class="cycle-stage-row"><div><b><span class="cycle-number">'+String(i+1).padStart(2,'0')+'</span> '+esc(r[0])+'</b><small>'+esc(r[1])+'</small></div><div><span class="cycle-sr">판막: </span>'+esc(r[2])+'</div><div><span class="cycle-sr">용적: </span>'+esc(r[3])+'</div><p class="cycle-mechanism">'+esc(r[4])+'</p></div>').join(''):d.rows.map(r=>'<div role="listitem" class="studio-concept"><b>'+esc(r[0])+'</b><p>'+esc(r[1])+'</p></div>').join('');
   panel.innerHTML='<div class="v8-activity-kicker">01 / 핵심 기전</div><h3>'+esc(d.title)+'</h3><p class="cycle-lead">'+esc(d.lead)+'</p>'+
   '<div class="studio-goals"><b>학습 목표</b><span class="studio-goal-list">'+d.goals.map(x=>'<span class="studio-goal-item">'+esc(x)+'</span>').join('')+'</span></div>'+
   '<div class="cycle-chain" aria-label="핵심 흐름">'+d.chain.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'+
   '<div class="'+(cycle?'cycle-table':'studio-concepts')+'" role="list" aria-label="핵심 개념">'+rows+'</div>'+
   '<div class="cycle-nursing"><b>간호학적 연결</b><p>'+esc(d.nursing)+'</p></div>'+
   '<p class="cycle-model-note">'+esc(d.note)+'</p><details class="cycle-detail"><summary>참고문헌 및 모형 설명</summary><p>'+esc(d.note)+'</p><p>'+[...new Set([...d.refs,5])].map(i=>'<a href="'+refs[i][1]+'" target="_blank" rel="noopener">'+esc(refs[i][0])+'</a>').join(' · ')+'</p></details>';
 }
 function observe(){
   const state=m(),direct=!!root.CardiaV9?.ready;
   panel.innerHTML='<div class="v8-activity-kicker">02 / 직접 관찰</div><h3>'+esc(d.observeTitle)+'</h3><p class="cycle-lead">'+esc(d.observeLead)+'</p>'+
   '<div class="cycle-prediction"><b>관찰 전 예측</b><p>'+esc(d.prediction[0])+'</p><div class="cycle-choice">'+d.prediction[1].map((x,i)=>'<button type="button" data-predict="'+i+'" aria-pressed="'+(state.prediction===i)+'">'+esc(x)+'</button>').join('')+'</div><button type="button" id="cycleReveal" class="cycle-link" '+(state.prediction===null?'disabled':'')+'>관찰 후 해설 '+(state.revealed?'닫기':'확인')+'</button><p id="cyclePredictionFeedback" '+(!state.revealed?'hidden':'')+'>'+esc(d.prediction[2])+'</p></div>'+
   '<div class="studio-observe-head"><h4>관찰 과제</h4><button id="v8LaunchLab" class="cycle-secondary" type="button">현재 위치에서 관찰실 열기 <span aria-hidden="true">↗</span></button></div>'+
   (direct?'<div class="cycle-task-grid">'+d.actions.map((a,i)=>'<button type="button" class="cycle-task" data-cycle-stage="'+i+'" id="cycleStage'+i+'"><span><b>'+esc(a.label)+'</b><small>'+esc(a.desc)+'</small></span><span aria-hidden="true">↗</span></button>').join('')+'</div>':'<p class="cycle-sub">기존 관찰실에서 해당 보기와 시간축을 이용한다.</p>')+
   '<div class="cycle-checklist"><h4>관찰 기록 <small id="cycleTaskCount">'+state.checked.filter(Boolean).length+'/3</small></h4><p class="cycle-sub">직접 확인한 항목만 표시한다. 공식 학습 완료와 별개다.</p>'+d.tasks.map((x,i)=>'<label><input type="checkbox" data-cycle-check="'+i+'" '+(state.checked[i]?'checked':'')+'><span>'+esc(x)+'</span></label>').join('')+'</div>';
   for(const b of panel.querySelectorAll('[data-predict]'))b.addEventListener('click',()=>{state.prediction=Number(b.dataset.predict);state.revealed=false;for(const x of panel.querySelectorAll('[data-predict]'))x.setAttribute('aria-pressed',String(x===b));$('cycleReveal').disabled=false;$('cycleReveal').textContent='관찰 후 해설 확인';$('cyclePredictionFeedback').hidden=true;});
   $('cycleReveal').addEventListener('click',()=>{state.revealed=!state.revealed;$('cycleReveal').textContent='관찰 후 해설 '+(state.revealed?'닫기':'확인');$('cyclePredictionFeedback').hidden=!state.revealed;});
   for(const b of panel.querySelectorAll('[data-cycle-stage]'))b.addEventListener('click',()=>launch(d.actions[Number(b.dataset.cycleStage)],b.id));
   $('v8LaunchLab').addEventListener('click',()=>launch(null,'v8LaunchLab'));
   for(const b of panel.querySelectorAll('[data-cycle-check]'))b.addEventListener('change',()=>{state.checked[Number(b.dataset.cycleCheck)]=b.checked;$('cycleTaskCount').textContent=state.checked.filter(Boolean).length+'/3';});
 }
 function check(){
   const state=m(),questions=d.questions,answers=state.answers;let questionIndex=state.questionIndex;const q=questions[questionIndex],a=answers[questionIndex];
   panel.innerHTML='<div class="v8-activity-kicker">03 / 이해 확인 · 연습용</div><div class="cycle-quiz-nav" role="group" aria-label="문항 선택">'+questions.map((x,i)=>'<button type="button" data-cycle-question="'+i+'" aria-pressed="'+(i===questionIndex)+'">'+(i+1)+' · '+esc(x.kind)+(answers[i]!==null?' <span class="studio-quiz-mark" aria-label="응답 완료">✓</span>':'')+'</button>').join('')+'</div><h3>'+esc(q.prompt)+'</h3><p class="cycle-sub">문항 '+(questionIndex+1)+'/'+questions.length+' · 답을 선택하고 근거를 확인한다.</p>'+
   '<div class="v8-answers">'+q.options.map((x,i)=>'<button type="button" class="v8-answer'+(a===i?' v8-answer-picked':'')+(a!==null&&i===q.correct?' v8-answer-correct':'')+'" data-answer="'+i+'" aria-pressed="'+(a===i)+'"><span>'+String.fromCharCode(65+i)+'</span><strong>'+esc(x)+'</strong><i>'+(a===i?(i===q.correct?'✓':'↺'):'↗')+'</i></button>').join('')+'</div>'+
   (a===null?'<div class="v8-answer-hint">답을 선택하기 전에는 해설이 표시되지 않는다.</div>':'<div class="v8-feedback" role="status"><b>'+(a===q.correct?'정확해요.':'다시 연결해볼까요?')+'</b><p>'+esc(q.why[a])+'</p>'+(a!==q.correct?'<p><strong>정답 근거:</strong> '+esc(q.why[q.correct])+'</p>':'')+'<details class="cycle-detail"><summary>다른 선택지의 근거</summary>'+q.why.map((why,i)=>'<p>'+String.fromCharCode(65+i)+'. '+esc(why)+'</p>').join('')+'</details></div>')+
   '<div class="cycle-quiz-controls"><button id="cycleRetry" type="button" class="cycle-secondary" '+(a===null?'disabled':'')+'>이 문항 다시 풀기</button><button id="cycleNextQuestion" type="button" class="cycle-secondary" '+(questionIndex===questions.length-1?'disabled':'')+'>다음 문항 →</button></div>'+
   '<div class="cycle-completion"><div><b>학습 완료</b><small>풀이 '+answers.filter(x=>x!==null).length+'/'+questions.length+' · 정답 '+answers.filter((x,i)=>x===questions[i].correct).length+'/'+questions.length+' (연습)</small><p id="cycleCompletionStatus"></p></div><button id="cycleComplete" type="button" class="cycle-secondary" aria-pressed="false"></button></div>';
   for(const b of panel.querySelectorAll('[data-cycle-question]'))b.addEventListener('click',()=>{state.questionIndex=questionIndex=Number(b.dataset.cycleQuestion);check();panel.querySelector('[data-cycle-question="'+questionIndex+'"]').focus({preventScroll:true});});
   for(const b of panel.querySelectorAll('[data-answer]'))b.addEventListener('click',()=>{answers[questionIndex]=Number(b.dataset.answer);check();panel.querySelector('[data-answer="'+answers[questionIndex]+'"]').focus({preventScroll:true});});
   $('cycleRetry').addEventListener('click',()=>{answers[questionIndex]=null;check();panel.querySelector('[data-answer="0"]').focus({preventScroll:true});});
   $('cycleNextQuestion').addEventListener('click',()=>{if(questionIndex<questions.length-1){state.questionIndex=++questionIndex;check();panel.querySelector('[data-cycle-question="'+questionIndex+'"]').focus({preventScroll:true});}});
   $('cycleComplete').addEventListener('click',()=>{
     if(course.activeUnitId!==active)return;
     // Delegate to the original single course completion action; no shadow completion state.
     const native=$('v8NativeHost').querySelector('.v113-course-actions button:nth-child(2)');
     if(native){native.click();completion();$('cycleComplete')?.focus({preventScroll:true});}
   });
   completion();
 }
 function renderPhase(phase,id){
  if(!bank[id])return;
  active=id;lastPhase=phase;d=id===A&&level==='advanced'?advancedCycleData:bank[id];
  levelRow.hidden=id!==A;
  for(const b of buttons.querySelectorAll('button')){
   const chosen=b.dataset.r1Level===level;
   b.setAttribute('aria-pressed',String(chosen));b.classList.toggle('r1-active',chosen);
  }
  hint.textContent=level==='advanced'
   ?'둘 이상의 지표를 비교해 해석합니다. 기존 Guided 5단계·10문항 및 기본 답안과 별개입니다.'
   :'기전과 단일 관찰부터 시작합니다. 기본 3문항과 심화 2문항의 답안은 독립적으로 유지됩니다.';
  if(phase==='discover')discover();else if(phase==='observe')observe();else check();
 }
 return Object.freeze({render:renderPhase,completion,get answer(){return m().answers[m().questionIndex]??undefined;},get level(){return level;}});

}
root.CardiaCycleLesson=Object.freeze({unit,has:id=>Object.hasOwn(bank,id),create});
})(window);
