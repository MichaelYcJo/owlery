# Inspection: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

The commands ran in `apps/desktop` of a clone at the audited commit. `<cases>` is `node scripts/test-in-electron.mjs`. Each break was one replacement in the file named, taken back after its run.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Round 2's finding 1 is fixed: the inspector's definition reads a decision that answers `fix` by the finding's close, and a case holds the sentence (first judged clause) | `trail/rounds/round-2.md`, the close of finding 1 | `<cases> test/role-bundle-review.test.ts`, with the sentence taken out of `role-bundle/agents/inspector.md` | holds: one case fails, on that sentence, and all pass with it in place |
| The fix of round 2's finding 1 alters no format another program reads (second judged clause) | commit 14872fcc9 | `git show 14872fcc9` | holds: it changes prose of a role's definition, one line of a case and the changelog |
| No case failed where the daemon misstates the route's inspection, and now one does | `trail/rounds/round-1.md`, the close of finding 1 | `<cases> test/chain-judgments.test.ts -t "every fix owes a round"`, with `inspects: true` in the call of `weighingPrompt` | holds: it fails on the sentence of the route with the break, and passes without it. It reads after the harness saw the chain rest |
| The order's cases catch a break of the weighing's place | `trail/phases/phase-2.md` and `trail/phases/phase-3.md`, the calls over `step.ts` | `<cases> test/chain.test.ts`, with no weighing owed, with a judgment asked over `should` findings alone, and with a weighing owed in a pane | holds: one case fails under each of the three |
| A finding that names no place is not read as one in the records | `trail/phases/phase-3.md`, the call over `finding-chains.ts` | `<cases> test/should-weighing.test.ts test/chain-finding-chains.test.ts`, with the condition on an empty list taken out | holds: one case fails |
| The fix pass is given the grounds of each finding weighed `fix` | `trail/phases/phase-3.md`, the call over `prompts.ts` | `<cases> test/chain-prompts.test.ts`, with the weighing not passed on | holds: one case fails |
| The proofer's definition is held to `must` | `trail/phases/phase-1.md`, the call over `proofer.md` | `<cases> test/role-bundle-review.test.ts`, with `severity: should` in place of `severity: must` in the rule | holds: one case fails |
| A filing step, left or marked taken, holds no delegated merge | `trail/phases/phase-4.md`, the call over `pull-request-watch.ts` | `<cases> test/pull-request-watch.test.ts`, with each of the two conditions taken out | holds: one case fails under each |
| A merged line counts filing steps alone | `trail/phases/phase-4.md`, the call over `decisions.ts` | `<cases> test/view-line.test.ts`, with no step counted, and with every step counted | holds: one case fails under each |
| The new cases were seen red against the code before the change | `trail/phases/phase-1.md` and `trail/phases/phase-4.md`, the calls of `agentic red` | `<cases>` over `pull-request-watch`, `view-line`, `role-bundle-review` and `role-bundle-texts`, with `src/daemon/pull-request-watch.ts`, `src/renderer/view/decisions.ts` and `role-bundle/` as 7ac642da4 holds them | holds: twelve cases fail, each on what the change says or does |
| The built app weighed one large and one small `should`, and no round followed | `gaps.md` *Not verified*, the closed row | a read of the run's outputs: its branch's log, `decisions.md`, `round-1.md` and the stored chain | holds: one commit carries the decision, the close and the step; the pass changed one line of the program and a case; the stages are a judgment, a fix pass, the gate and the inspection, with one round record |
| `chain-judgments.test.ts` passes, which failed in the gate's first run at the audited commit | `trail/gate.md`, its first two paragraphs | `<cases> test/chain-judgments.test.ts` | holds: 30 cases passed, the longest in 8.4 s. The change adds cases to the file and reaches the code it runs. The gate's rerun and its next run at the same commit passed it too |
| `## Removes`: no script decides on a finding's severity | `frame/design.md` `## Removes`, first row | `git grep -n -i -E "severity is for people\|no script decides on"` outside `agentory/threads/`, a sample | holds: what is left is a case that refuses the words and two sentences on other values |
| `## Removes`: a filing step holds a delegated merge | `frame/design.md` `## Removes`, second row | a search of `docs/`, `apps/desktop/role-bundle/` and `apps/desktop/src/` for a merge that waits for a step, a sample | holds: each sentence found leaves the filing step out of the hold |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: from the first round, a `should` whose fix is not small goes to a follow-up issue, and the next round is owed only by a fix that was made | `apps/desktop/src/daemon/chain/step.ts#gateBefore`, `apps/desktop/src/daemon/chain/should-weighing.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts#runWeighing` | holds: the weighing comes before the judgment, the fold and the pass, at every round before the rounds stop |
| *Done when* 2: a finding that leaves the issue unmet is a `must` in the proofer's definition and the round record's form | `apps/desktop/role-bundle/agents/proofer.md`, `apps/desktop/role-bundle/docs/forms/the-round-record.md`, `apps/desktop/role-bundle/skills/code-review/SKILL.md` | holds |
| *Done when* 3: neither the round's prompt nor the inspector's has them run again the cases a passed run answers | `apps/desktop/src/daemon/chain/prompts.ts`, `apps/desktop/src/daemon/session-resume.ts`, and both definitions | holds: no prompt orders a run, the line a resumed round gains among them, and both definitions say to read the passed run |
| *Done when* 4: `CLAUDE.md` *Review*'s rule on a chain's third finding still holds | `CLAUDE.md`, `apps/desktop/role-bundle/agents/orchestrator.md` | holds: the rule is unchanged, the two headings it cites stand, and a third finding is settled before any weighing |
| Each of the three AgenticSeal changes is taken, filed or left with its grounds | `frame/grounding.md` *Facts* | holds: each has a row |
| A release in `taken.json` moves only where every listed commit is weighed | the diff | holds: none moves |
| The frame names the reading that shows the change acted | `frame/plan.md` *The reading that shows the change acted* | holds |

## Notes

No note.

```aicd
target: 15a4a4ab5 against 7ac642da4
confirms: round-2#1
Verdict: cleared
```
