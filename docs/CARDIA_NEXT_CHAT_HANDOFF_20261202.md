# CARDIA — 새 채팅 인수인계 (R1 개발 시작)

작성: 2026-12-02. 상태: **현재 로드맵 R0~R6 승인·메인 반영 후 다음 개발은 R1.1부터**. 이 문서는 맥락 복구용이며 새 기능 구현 완료를 의미하지 않는다.

## 시작할 때 확인할 것
- Repository: `pchjesus/cardiac-electrophysiology-simulator`
- 운영 URL: https://pchjesus.github.io/cardiac-electrophysiology-simulator/
- 최신 `main` SHA/배포·PR·CI는 **GitHub에서 그 시점에 다시 확인**. 직전 안정 기준은 `f2101ff6469447cc8a71bc9c6b28c7f33678d84b` (PR #47 부트 가드). 이 인수인계 문서가 병합된 후에는 SHA가 달라짐.
- **최우선 계획 문서**: [ROADMAP.md](../ROADMAP.md) — R0~R6 범위·수용기준·위험·임상 공개 조건.
- 원칙: AGENTS.md / docs/AI_ASSISTED_DEVELOPMENT_BPLUS_v1.0.md / docs/EDUCATIONAL_UI_DESIGN_STANDARD_v1.1.md / 프로젝트 AI-Assisted Software Development Skill v1.4.md.
- 현재 구현: UI CARDIA v9, L1~L5 (6단원×3문항=18, 원본 Guided 5단계/10문항), 세 개의 보기(전기/기계/선택형 위거스), 기본 HR 동율동 엔진 및 A/B 시계, 학습↔관찰 복귀, 임상 기능은 QA 잠금, 첫 화면 부트 가드 PR #47.
- 현재 코드 주요 출처: `script.js`, `mechanics.js`, `wiggers-profile.js`, `course-v113.js`, `guided-learning.js`, `ui/cardia/cardia-v7.js`, `prototypes/cardia-v8/cardia-cycle-lesson.js`, `prototypes/cardia-v8/cardia-v8.js`, `prototypes/cardia-v9/cardia-v9.js`. 배포 `index.html`, 오프라인 `prototypes/cardia-v9/index.html`.
- R0 부트 가드가 화면을 일찍 노출하지 않도록 `data-cardia-target`과 `cardia-boot-pending` 및 생성 스크립트를 보존.

## 바로 수행할 다음 작업 — R1.1
1. main과 관련 코드·정식 문서 확인: 6단원 공통 스튜디오, 18개 기본 문항, 기존 Guided 10문항과 `basic/intermediate/advanced` 수준 표시, 단원 상태·복귀 코드.
2. **기본/심화 6×2 매트릭스**: 학습목표, 학생에게 보이는 해설, 관찰 과제, 문제 유형, 예상 오개념, 모형 한계/출처를 빠짐없이 정의. 기존 컨텐츠 단순 중복·정보 숨김 금지.
3. **R1.2 대표 1단원**의 모드 UI와 학습/관찰실 연동을 설계·브랜치 프로토타입으로 구현. 현재 6단원 UI와 시간축 보존, 학습 답안 독립, 기본 모드 우선/심화 선택, 원본 Guided 및 임상 QA 잠금을 보호.
4. Playwright 검증: HR 30·80·180, 관찰실 왕복, 단원/모드/문항/포커스 상태, 320~1920px·한글 줄바꿈, 동기화된 심장 도식/ECG, Wiggers opt-in/out, 원본 5단계·10문항, 부트 가드. 기존 전체 회귀도 시행.
5. 사용자에게 **실제 클릭 가능한 HTML 브랜치**를 먼저 제시하고 UX·교육 방향 확인. 승인 전에는 새 R1 기능을 main에 병합하지 않음.

## 위험과 미승인 항목
- R3 이후 비정상 리듬은 HR 프리셋으로 재현되지 않음. A/B 시계/ECG 파형/심장 역학 모델 검증을 통과하기 전 구현 완료 주장 금지.
- 임상 QA 내용은 공개하지 말 것; 독립 전문가 검수·사용자 명시적 공개 승인 필요.
- 영속 저장, 로그인, 12유도/치료 모델, 대규모 앱 재작성은 승인되지 않음.
- 개발 문서의 역사적 버전 설명은 실제 최신 main보다 뒤처질 수 있으므로 코드·CI를 먼저 확인.

## 다음 채팅 추천 시작 메시지
"CARDIA R1.1 개발을 시작하자. GitHub `pchjesus/cardiac-electrophysiology-simulator`의 최신 main 및 `ROADMAP.md`, `docs/CARDIA_NEXT_CHAT_HANDOFF_20261202.md`를 확인하고, 6단원 기본·심화 학습 콘텐츠 매트릭스를 만든 다음 01 심장주기 대표 구현을 별도 브랜치 HTML로 제작·검증해 줘. 기존 동율동 엔진, A/B, Guided 10문항, 임상 QA 잠금, 관찰실 왕복/부트 가드를 보존하고, 사용자 승인 전에는 기능을 main에 병합하지 마."
