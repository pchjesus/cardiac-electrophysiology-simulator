# CARDIA L5 — integrated six-unit education release review

Date: 2026-12-02. Scope: educational preview, not independent clinical validation.
Baseline production: 78da0be7d97df56d7558acf60cd1aba8509992ea. L1–L4 candidate 4132d121b0c4b9f7a9255c73aaecc2e7b013e91e passed all three workflows before this revision.

## User feedback and fixes
- Natural Korean line wrapping: remove the previous 68ch/75ch lead width limits, keep words together when possible, balance headings and use pretty body wrapping with safe emergency breaks; preserve BPM/ms unit pairs; group learning objectives independently.
- Prioritize lesson panel: desktop path 220–264px (previously 275px minimum / 31.5% of available width, 260px at <=1230px). Keep 13px titles and 11px two-line descriptions. Tablet/mobile retain responsive layout.
- Blank heart: dashboard.setView updated dashboard data-view but only physical mode-button listeners called CardiacMechanical.selectMode. The programmatic learning path could hide the electrical SVG and leave mechanicalView hidden. Fix at the existing v7 dashboard observation boundary, syncing the native mechanical mode when mismatched. No engine coefficients, A/B clock, stage boundaries or clinical gate changes. Mirror identical change in standalone v7 base. Verify actual SVG dimensions/visibility, opposite view hidden, native valve state, explicit/ordinary/free route and settings transitions.
- Free observation preserves existing time, HR and playback semantics. Source return wording reflects original reading.

## Content audit — all 6 units / 18 formative questions
Source review: OpenStax A&P 2e §§19.2–19.4 and Clinical Nursing Skills §24.3. Audit by AI against reference texts and existing model, not human clinical approval.
1. Cycle: retain electrical-before-mechanical, left-sided valve/volume relationships, distinguish filling model's early plateau and late increase. Clarify filling before next atrial contraction, not falsely tied to next P-wave.
2. Conduction: AV delay supports sequential activation and filling, His–Purkinje rapidly activates ventricles. Clarify wording of atrial contraction vs filling.
3. ECG: differentiate ST segment endpoints and T wave; QT endpoint definition, QTc correction and RR formula; distinguish modeled values from patient ECG.
4. Mechanics: define EDV, ESV, SV and EF explicitly, retain relative-value limitation, S1/S2 valve closure events.
5. Wiggers: one physiological clock, relative pressure/volume and representative left-sided markers only; opt-in remains.
6. Nursing: vital signs, pulse, consciousness, symptoms and perfusion integrated; fictional learning prompt, no diagnostic or treatment claim.
All 18 items have four options, one keyed answer, per-option explanations and retry; reviewed for consistency with the corresponding learning objective. No pathological rhythm or case unlock. Independent expert content validation and learner-outcome study remain pending.

## Verification and release
Require exact-head v8 smoke, v9 standalone/root, L1/L2, six-unit suite and historical regression. Browser checks are not clinical certification or human visual signoff. User can roll back to prior production merge if needed.
Sources (APA 7): OpenStax. (2022). Anatomy and physiology 2e, §§19.2–19.4. https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity ; https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle ; https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology
OpenStax. (2024). Clinical nursing skills, §24.3. https://openstax.org/books/clinical-nursing-skills/pages/24-3-nursing-assessment
