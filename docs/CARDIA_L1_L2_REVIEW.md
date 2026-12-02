# CARDIA Learning Studio L1/L2 — unit 01 review candidate

Baseline: 78da0be7d97df56d7558acf60cd1aba8509992ea (PR #45; main CI and Pages success). Scope: one enhanced unit (cardiac cycle), explicit task linkage, no production approval assumed. Other five units retain original presentation and questions.

## Implementation
- Three activities: core mechanism (3 learning goals, causal chain, 5-stage comparison, bedside assessment, model limitations, source links), observation (prediction, 5 explicit representative point buttons, current-HR free lab, 3 self-reported checks), understanding (3 four-choice items with distractor rationales, retry, question navigation, manual native completion).
- Native route and CardiaV9.seekStage own actual pause/seek. Explicit task launch chooses mechanical view and preserves HR; ordinary navigation/reading/answers do not change A/B. Return to the originating task preserves unit, phase, prediction, answers and checks, not old clock position. No auto-play, no storage, no duplicate course/heart/ECG.
- Practice answers and checkboxes are ephemeral. Completion delegates to native course action; original source/Guided 10 questions remain available. Wiggers opt-in and clinical gate unchanged.
- v8 standalone without v9 stage adapter retains general lab access; v9/actual root provides direct task seeks.
- Sources checked: OpenStax Anatomy and Physiology 2e §§19.2–19.3; Clinical Nursing Skills §24.3; existing V1.12_CLINICAL_CURRICULUM.md. Model pressure/volume are unitless; no patient prediction, no therapeutic advice.
- Risk: separate native clinical and course state, model stage/ECG boundary, focus/return, responsive overflow, existing preview builder parity. Added standalone/root browser test; report CI result separately. Educational validity and real device review remain pending.
- Next: user review of unit 01 preview; then extend approved pattern to five remaining units (L3) and refine bank (L4), verify sources/content and integration (L5).

## References
OpenStax. (2022). Anatomy and physiology 2e, §§19.2–19.3. https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle

OpenStax. (n.d.). Clinical nursing skills, §24.3 Nursing assessment. https://openstax.org/books/clinical-nursing-skills/pages/24-3-nursing-assessment
