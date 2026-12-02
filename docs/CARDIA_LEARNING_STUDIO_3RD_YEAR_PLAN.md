# CARDIA Learning Studio — 간호대 3학년 대상 고도화 설계안

Status: historical 2026-12-01 design proposal, **subsequently implemented in L1~L5 on 2026-12-02**. This document records original design intent; actual current implementation is described in [L5 integration review](CARDIA_L5_INTEGRATION_REVIEW.md). Future phases are governed by [approved ROADMAP.md](../ROADMAP.md). This is not a clinical validation or clinical release. Keep the six unit IDs, original Guided 5-stage/10-question bank, single A/B engine, optional Wiggers and clinical gate.

## Target learner and outcomes
Assume foundational anatomy/physiology, introductory adult nursing, and vital-sign assessment; do not assume independent ECG interpretation or ACLS competence. The learner should be able to explain an event, predict an observation, use the simulator to verify it, and distinguish model output from bedside data. Main reading should use Korean medical terminology and standard abbreviations, with optional terminology explanations. Avoid infantilizing voice and generic prompts.

## Six-unit structure (existing IDs preserved)
| Unit | Essential mechanism | Explicit observation task | Understanding / nursing transfer |
|---|---|---|---|
| unit-cardiac-cycle | Electrical activation precedes mechanical response; 5 representative stages; cyclical filling | Compare atrial systole, isovolumetric contraction, ejection, relaxation, filling at same HR using existing stage controls | Explain why pressure rises with unchanged LV volume; relate ECG to pulse, not infer perfusion |
| unit-conduction | SA → atria → AV delay → His → R/L bundle → Purkinje | Trace P, PR and QRS while stepping native timeline | Explain AV delay and coordinated ventricular activation; distinguish conduction from contraction |
| unit-ecg-timing | P/PR/QRS/ST/T, RR, QT/QTc; rate/regularity and P–QRS relation | Compare model 60/80/120 bpm, read existing measurements rather than infer calibration from animated sweep | Explain RR shortening, distinguish modeled QTc from actual measurement; no pathological rhythm diagnosis |
| unit-mechanics | Pressure gradients, AV/semilunar valves, S1/S2, EDV/ESV/SV/EF concepts (not model values) | Compare valve state during contraction/ejection/relaxation; follow relative volume | Predict valve opening from pressure relation; connect sounds with examination; no conversion of relative LV values |
| unit-wiggers (optional) | Align ECG, relative pressure, LV relative volume, valve/heart sound markers | Enable explicitly in settings; align markers on A time, not B sweep position | Explain flat-volume segments and pressure change; distinguish representative LV markers from full heart sounds |
| unit-nursing | Rate, rhythm, pulse, BP, symptoms, consciousness, respiration, peripheral perfusion; report/reassess | Compare two modeled sinus rates and describe what cannot be inferred | Choose assessments and communicate observations in a fictional short prompt; no treatment/clinical case release |

## Presentation
Keep three-stage navigation, but make it substantive: 01 핵심 기전 (learning outcomes, short teaching text, causal diagram/table, nursing takeaway), 02 직접 관찰 (one specific action, prediction before checking, explicit lab button, task/checklist, return to same unit/activity), 03 이해 확인 (2–3 varied questions per unit: concept, interpretation, nursing transfer; immediate option-specific rationale and retry). The original source/10-question Guided remains accessible; original course completion is explicit and separate from practice. Do not add permanent storage without approval. On mobile avoid new large hero; one column, compact progress, readable text, no nested scrolling for main lesson. 14–16px body, adequate touch and focus; diagrams are purposeful and use current native values only when truly connected.

## Example lesson: isovolumetric contraction
Question: why does LV pressure rise before ejection? Explain QRS ventricular depolarization → muscle tension → LV pressure rises → mitral closes; aortic valve has not yet opened → volume remains constant. Use explicit simulator stage seek via native timeline only when requested. Compare ejection and relaxation; predict what changes and what remains constant. Example understanding check: both mitral and aortic valves closed while LV pressure rises; which phase and what volume change? Correct: isovolumetric contraction, unchanged LV volume. Distractors explain why ejection or relaxation are not correct. Nursing: S1 relates to AV valve closure; actual pulse and perfusion require separate assessment. Left-heart model markers only, no measured pressure/volume/EF.

## Release and verification
First stabilize v9. Next design and prototype one full unit, validate against sources and model; after user acceptance extend to six units. Tests: unit/step/answer focus, practice answer and original completion separation, route return no automatic seek/play, exact native observation only by explicit control, optional Wiggers opt-in/out, all original content/10 questions, mobile and keyboard. Expert review of new teaching/clinical content is still required; no new pathological waveforms or clinical case release as part of this proposal.

## Sources (APA 7; source material, not clinical certification)
OpenStax. (2022). *Anatomy and physiology 2e: 19.2 Cardiac muscle and electrical activity*. https://openstax.org/books/anatomy-and-physiology-2e/pages/19-2-cardiac-muscle-and-electrical-activity

OpenStax. (2022). *Anatomy and physiology 2e: 19.3 Cardiac cycle*. https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle

OpenStax. (2024). *Medical-surgical nursing: 12.2 Dysrhythmia*. https://openstax.org/books/medical-surgical-nursing/pages/12-2-dysrhythmia

OpenStax. (2024). *Medical-surgical nursing: 6.4 Bedside physical assessment in medical-surgical nursing*. https://openstax.org/books/medical-surgical-nursing/pages/6-4-bedside-physical-assessment-in-medical-surgical-nursing

Project primary sources: course-v113.js, guided-questions.js, V1.12_CLINICAL_CURRICULUM.md, Cardiac_v1.13_Three_Tab_Development_Contract.md, prototypes/cardia-v8/cardia-v8.js, prototypes/cardia-v9/cardia-v9.js.
