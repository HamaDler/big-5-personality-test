# Engine and redesign (v2)

**Why:** the app claimed to be the IPIP-NEO-120, but only 68 of its 120 questions
came from it, and "high" only meant "agreed a lot", not "higher than other people".

## Decisions

| Area | Decision |
|---|---|
| Questions | The published 120 items, keys and order (Johnson, 2014). Traits are interleaved. |
| Scores | Percentiles from 410,376 complete records in the author's public data (`scripts/build_norms.py`). |
| Comparison group | Optional sex and age band. Skipping either gives a combined group. |
| Ranges | Lowest 30% / middle 40% / highest 30%. |
| Uncertainty | 80% likely range per score, from each scale's own reliability. |
| Answer quality | Flags long runs, inconsistency, one-sided and very fast answering. Never blocks results. |
| Blends | All 40 high/low trait pairs, ranked by how pronounced both traits are. |
| Emotional Stability | Facets are named for what a high score means ("Calmness", not "Anxiety"). |
| Look | Loom-style guideline: white, cobalt for actions only, pills, large pastel cards. |
| Test flow | One question at a time, keys 1-5, auto-advance, resumes after a refresh. |
| Old data | Old results stay viewable and are labelled. Old half-finished tests restart. |
| Dev tools | Prefill panel, only when `import.meta.env.DEV`; absent from the production bundle. |

## Approaches considered

1. **Real items plus norms** (chosen).
2. Fix the bugs only: leaves questions that no norms exist for.
3. Adaptive test: needs item calibration we do not have.

## Not in scope

Accounts, a backend, translations, dark mode.
