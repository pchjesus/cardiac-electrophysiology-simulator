# CARDIA v9 — Stage-Synchronized Observation

Status: **Draft / not merged**, user review HTML. Builds on CARDIA v8.

## Changes
- Removes unnecessary simulator hero, repeated caveat banners and promotional footer in the **observation** workspace (original scientific source notes and Clinical QA access control remain intact)
- Relocates the Electrical / Mechanical toggle into the workbench heading
- Increases ECG displayed height to 226px on desktop and gives it full canvas resolution at the actual visible width; previous/current history points are reprojected on resize without seeking/pausing
- Adds five actual heart-cycle phase navigation buttons in **지금 일어나는 변화**: atrial systole, isovolumetric contraction, ejection, isovolumetric relaxation, late filling
- Previous / next stage presses dispatch the **native timeline input** with model-derived representative midpoints through `CardiacGuidedContent.getObservation(...)`. Native logic pauses playback, seeks A/B, reconstructs ECG, updates heart/valve/electrical events. **No independent physiological timer.**
- The native phase title remains live outside study mode; explanatory stage copy is frozen when paused via step seek
- Expanded deep commentary is taken from `CardiacLearning.getStageNarrative`; freely moving the timeline returns to live observation
- Adds native playback speed choices 0.5× / 1× / 1.5×, respecting the original HR speed mapping and preserving A/B conversion

## Files
- `prototypes/cardia-v9/index.html` — click-through standalone HTML
- `prototypes/cardia-v9/cardia-v9.css` — new additive CSS
- `prototypes/cardia-v9/cardia-v9.js` — new UI + native interaction adapter
- `scripts/build-cardia-v9-preview.py` — deterministic build from original v8 preview
- `tests/test_cardia_v9_preview.py` — Playwright integration smoke across five heart rates and responsive layouts

## Risk control
- Preserves original calculation scripts, Wiggers opt-in, Learning v8 UI, and Clinical QA restrictions
- Full production integration would need this adapter reorganized into maintained source modules and a separate expert review of illustration and text
- Full historical regression check remains independent from this preview-specific smoke
- No automatic merge or production Pages deployment
