# Model registry · Software 3.0

Use [the original tutor decision](adaptive-tutor.md) for the 2.7 baseline. Sources of truth are [tutor](../../packages/learning-engine/tutor.mts), [evidence](../../packages/learning-engine/evidence.mts), [graph](../../packages/learning-engine/engine.mts) and [client](../../ui/practice.mts). Parameters are provisional teaching assumptions. Nothing here is an issuer algorithm.

## Choosing one question

Replay the latest 1,500 regular answers plus a pending success. The logistic model shares evidence across domain, lesson, concept, type and item. Decrease training weight with age and same-day repetition. Only the active routine bank is eligible. Score each candidate by due status, errors and confidence, unseen material, recent domain deficit, challenge, estimated uncertainty, memory need, repeated substitutions and earlier lesson needs. Recent prompts and lessons receive penalties. More recent wins increase the case target. The selected exam date controls weights. Committed remediation precedes free ranking.

A miss creates a bounded plan from permanent IDs. Contrast the chosen term and retrieve the keyed term. If a prior miss exists and the pending queue is empty, add a different same-day case when available. Retry the original. Nested misses preserve previous promises and append unused forms. The maximum distinct plan length is 14. Persistent failure can keep a learner on the same topic. Pause or open the lesson to inspect the relevant conditions.

## Knowledge and memory

The trace starts at .25 belief. Prior belief decays by .9 to the power of elapsed days divided by stability. Correct likelihoods are .9 given knowledge and .25 otherwise. For a miss use the complements. Apply Bayes' rule, then a .10 opportunity to learn. Interpolate only 15% toward that result for guessed or same-day successes. Stability starts at one day, falls to 40% on failure with a half-day floor and grows with successful delayed retrieval up to 90 days. The .9 retention threshold contributes to free selection. This heuristic has not been fitted to individual forgetting data. It is not an FSRS implementation. The older Review queue independently uses 1, 3, 7, 14, 30, 60 and 90-day intervals, confidence and intervening lessons.

Review shows full-history evidence for 500 concepts. Recognition requires a non-guessed success. Distinction requires two forms. Application adds first-encounter case success outside an immediate repeat. One then two delayed successes after application evidence support retention and proficiency. Misses reset the sequence. Overdue records cap at distinction. This is a proxy. Some concepts have no direct application question. Expedition trophies retain the older two-form spaced success rule to avoid silently changing past rewards. The rolling tutor view can differ from full-history evidence.

## Adaptive rehearsal

Choose a 150-item unanswered routine scenario pool with largest-remainder domain quotas from the effective edition. Refuse a deficient pool. Preserve weights for the session. A provisional one-parameter logistic model assigns offsets of −.45 to forward recall, zero to reverse recall and .65 to cases. Estimate ability from responses by six bounded Newton steps with a unit normal prior. Choose the largest remaining domain deficit plus four times p times (1−p). Only the unanswered suffix changes. Stop from 100 at approximate standard error ≤.20 with minimum domain coverage or at 150, deadline or manual exit. The standard error is an internal stopping heuristic. Viewing keys in Studio is not detected. The separate reserved pool never enters the selector.

## Validation

Run node tests/engine.mjs and env SUMMIT_LONG_TEST=1 node tests/engine.mjs. Fourteen seeded profiles test scheduling, learning rates, fatigue, irregular gaps, guessing, confidence and repetition. Tests also cover all distractor paths, two blueprints, input order, forgetting and stopping rules. Synthetic checks show behavior only. Before claiming learning gains, predefine a comparator and delayed unseen outcomes, obtain consent, separate participants and item families across evaluation and training, and report uncertainty, leakage, completion and subgroup effects. Revert model changes if they harm retained application, starvation or reliability.

## Applied transfer in 2.9

A previously untried routine case receives 1.25 extra ranking points when its concept was last encountered at least 24 hours ago and has level two or above. Repeated-miss bridges and paired practice prefer cases targeting the expected concept, then the chosen one, then another case within the lesson. The four routine cases never draw from the reserved set. Leadership practice prioritizes last misses, then unseen decisions, then correct ones, oldest first within a group. Select the best candidate from each eligible lesson before taking eight. This practice is targeted and unsuitable for estimating population performance.

## 3.0 interpretation

Both timed selectors exclude recall and the reserved pool for new sessions. Prior sessions resume their original selection. The 400 routine cases include 16 action or role variants. Workshop ranks last misses before unseen items, then last successes, oldest first. A fixed test can repeat material. Rehearsal accuracy reflects practice, prior exposure and wording. No equating, official scoring or predicted passing probability is available.

## Applied coverage in 3.1

Routine .10–.14 supply five decisions with distinct targets per day. The adaptive engine ranks target matches first. A correct related decision is practice evidence. It cannot complete a reserved case. The transfer item exercises the same concept as the held-out case, so even an unseen stem is not evidence of independent domain mastery.

## 3.2 instructor feedback

Teach-back feedback selects the same edition index as the prompt. The additional rubric is guidance for self-evaluation and does not award mastery. Comparisons group equal source, section and note triples while preserving the individual example for each option.
