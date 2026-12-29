# Phase 3: 1798364833-a-reversal-reads-applied-once-it-is

## What this phase found

**The frame holds.** S7 to S12, H4 and the statements of R1's rest and of R3 were read against HEAD, and none was false. Two sentences of it say less than the build does. `frame/design.md` *Scope* item 5 and *Cases left out* have the row of a reversal on a route with no review say that no pass has answered it, and the row now also says that none does on that route and how to come to one. The row of *Rule changes* on `docs/design.md` says so.

**What tells the person's word from a pass's.** "Reverse" on a returned decision writes the new words and marks the step beside it taken in one write (`chain/reversal-answers.ts#withPersonsReversal`), as `trail/phases/phase-2.md` asks. The step is the newest one that names the decision (`shared/returned-step.ts#returnedStepOf`), since a decision a pass returned twice has two.

**Choices from the `left to the build` rows.** None of the plan's rows was left to this phase. The units are `shared/returned-step.ts#returnedStepOf` and `#reversible`, `chain/reversal-answers.ts#withPersonsReversal`, `kept-row-ends.ts#decisionKeeps`, and in the view `decisions.ts#NO_PASS_SAYS` and `#RETURNED_AFTER_MERGE_SAYS`.

**Gaps of the frame this phase filled.**

- *The row of a reversal on a route with no review.* It promised a pass with "yet", and no pass runs there. It now says that no fix pass answers it, and that one gets it once the person chose a route with a review with "Route…" and the chain runs on that route. It reads the route the branch's head names, which the chain's order reads too, and `chain/says.ts#reversalUnansweredSays` names the same way on for a merge. On a route with a review the sentence stays, after a cleared inspection too, since the reversal's commit lapses it and "New inspection" then runs the pass. Judged against H6 and S15.
- *The step's own words after the merge.* The step says that the next fix pass gets a reversal said again, and none comes after the merge. The view adds that sentence under the step, beside S10's that no settle reads a mark. Judged against S10.
- *The carry from a work item's worktree.* `decision-carry.ts#opens` said that no stage took the reversal in. It now says whether a fix pass did not carry it out or none answered it. Judged against R1.
- *Two rules `Rule changes` names no row for.* `docs/architecture.md`, the rule that opens "In a pane the session runs each stage", says what `fix-pass` prints under `reversals`. `docs/aicd.md` *The record blocks*, the item on a step left for the person, says that reversing the decision again takes its step. Both stand in the Korean editions. Judged against H4 and S7.

**The scene of the screenshots** holds the returned decision in two places: the merged work item, whose view shows why, "Reverse", the step and what the merge changes for both, and the record of the settle's dialog, whose row shows both presses. The committed shots are the views `merged` and `settle` in both appearances.

**`seen red` against the code before the phase.**

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/decision-record-text.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 5.8s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/reversal-answers.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 5.2s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/decision-carry.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 4.1s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/settle.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 5.3s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/view-decisions.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 3.4s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/view-lists.test.ts -t "where the decisions are chosen"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 3.4s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-command-reversals.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 12.6s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/kept-row-act.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 5.0s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/decision-carry-checkout.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 4.7s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-word.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 48.3s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 80.1s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/late-reversal-carry.test.ts -t "#2048"'"'"'' apps/desktop/src
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 8923a23f1; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 43.2s)
```

```
agentic red --timeout 0 --from cffdd05ab --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts'"'"'' apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as cffdd05ab holds them, exit 0 at HEAD 601531464; 0 of 1 paths did not stand at cffdd05ab, and 0 files of HEAD's were taken out; 20.4s)
```

The case of `apps/desktop/test/watch-marks.test.ts` on S8 passes at the base, whose merge already waits for any step left and goes on at its mark. It stands for the step a pass leaves, and the break of the read of a mark's commit below turns it red.

**Breaks of the new units and of each seam**, run in `apps/desktop` of a clone. Those of the view ran at `601531464` and the others at `03cd56f5a`. No unit they break changed after.

```
agentic mutate src/daemon/chain/reversal-answers.ts --timeout 0 --replace 'return step?.state === "left" ? withStepTaken(reversed, step.id) : reversed;' 'return reversed;' --replace 'return step?.state === "left" ? withStepTaken(reversed, step.id) : reversed;' 'return step === undefined ? reversed : withStepTaken(reversed, step.id);' --tests 'node scripts/test-in-electron.mjs --bail 1 test/reversal-answers.test.ts' --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (23.9s)
```

```
agentic mutate src/daemon/chain/reversal-answers.ts --timeout 0 --replace 'return step?.state === "left" ? withStepTaken(reversed, step.id) : reversed;' 'return reversed;' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-word.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (91.9s)
```

```
agentic mutate src/shared/returned-step.ts --timeout 0 --replace 'steps.findLast(' 'steps.find(' --replace 'state === "decided" || state === "returned"' 'state === "decided"' --tests 'node scripts/test-in-electron.mjs --bail 1 test/reversal-answers.test.ts' --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (278.5s)
```

```
agentic mutate src/daemon/decision-record-text.ts --timeout 0 --replace 'key === "reversal:" || key === "answer:" ? [] : [[key, value]]' 'key === "reversal:" ? [] : [[key, value]]' --replace 'key === "reversal:" || key === "answer:" ? [] : [[key, value]]' 'key === "answer:" ? [] : [[key, value]]' --replace 'moved(block, `carried ${oneLine(home)}`).filter(([key]) => key !== "answer:")' 'moved(block, `carried ${oneLine(home)}`)' --replace 'state !== "reversed" && state !== "returned"' 'state !== "reversed"' --tests 'node scripts/test-in-electron.mjs --bail 1 test/decision-record-text.test.ts' --out <scratch>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (40.2s)
```

```
agentic mutate src/daemon/kept-row-ends.ts --timeout 0 --replace 'state.is === "returned" ? returnedStepOf(steps, id) : undefined' 'returnedStepOf(steps, id)' --replace 'return step?.state === "left" ? { ends' 'return step !== undefined ? { ends' --replace 'if (state.is === "reversed") return {};' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/settle.test.ts' --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (392.4s)
```

```
agentic mutate src/daemon/kept-row-ends.ts --timeout 0 --replace '[...record.steps.map(stepEnds), ...record.decisions.map((decision) => decisionKeeps(decision, record.steps)?.ends ?? null)]' 'record.steps.map(stepEnds)' --tests 'node scripts/test-in-electron.mjs --bail 1 test/kept-row-act.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (27.4s)
```

```
agentic mutate src/daemon/settle.ts --timeout 0 --replace 'decision: id, ...keeps }' 'decision: id }' --replace '; why not: ${state.why}' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/settle.test.ts' --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (31.0s)
```

```
agentic mutate src/daemon/decision-carry.ts --timeout 0 --replace 'if (decisionKeeps(decision, steps) !== null) return null;' 'if (state.is === "reversed") return null;' --replace 'if (decisionKeeps(decision, steps) !== null) return null;' 'if (state.is === "reversed" || state.is === "returned") return null;' --replace 'opens(held.merged ?? null, state.is === "returned")' 'opens(held.merged ?? null, false)' --replace '...(state.is === "returned" ? part("Why it was not carried out", state.why) : []),' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/decision-carry.test.ts' --out <scratch>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (7.3s)
```

```
agentic mutate src/daemon/decision-carry.ts --timeout 0 --replace 'if (decisionKeeps(decision, steps) !== null) return null;' 'if (state.is === "reversed") return null;' --tests 'node scripts/test-in-electron.mjs --bail 1 test/decision-carry-checkout.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (31.1s)
```

```
agentic mutate src/daemon/chain-command-stages.ts --timeout 0 --replace 'reversals: answered.map(becameOf)' 'reversals: []' --tests 'node scripts/test-in-electron.mjs --bail 1 test/chain-command-reversals.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (11.2s)
```

```
agentic mutate src/renderer/view/lists.ts --timeout 0 --replace 'reversible(state) || state === "reversed"' 'state === "decided" || state === "reversed"' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-lists.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (2.6s)
```

```
agentic mutate src/shared/returned-step.ts --timeout 0 --replace 'state === "decided" || state === "returned"' 'state === "decided"' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-late-reversals.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (53.2s)
```

```
agentic mutate src/renderer/work-item-dialogs.ts --timeout 0 --replace 'line?.reversible' '(line?.reversed === null)' --tests 'node scripts/test-in-electron.mjs --bail 1 test/late-reversal-carry.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (274.6s)
```

```
agentic mutate src/renderer/shared.ts --timeout 0 --replace 'if (reverse && line.reversible) {' 'if (reverse && line.reversed === null) {' --tests 'node scripts/test-in-electron.mjs --bail 1 test/late-reversal-carry.test.ts' --out <scratch>
red: the cases failed against the mutation (exit 1) (515.4s)
```

```
agentic mutate src/renderer/view/decisions.ts --timeout 0 --replace 'reversible: reversible(state),' 'reversible: state === "decided",' --replace 'if (opensReturned(step.grounds)) return RETURNED_AFTER_MERGE_SAYS;' '' --replace 'route === "inspection" || route === "direct"' 'route === "direct"' --replace 'route === "inspection" || route === "direct"' 'route === "inspection"' --replace 'if (mergedWorkItem(workItem)) return "";' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-decisions.test.ts' --out <scratch>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (17.1s)
```

```
agentic mutate src/daemon/left-steps.ts --timeout 0 --replace 'return stepsChange(before, after,' 'if (after.includes("state: returned")) return null; return stepsChange(before, after,' --tests 'node scripts/test-in-electron.mjs --bail 1 test/watch-marks.test.ts -t '"'"'#2048 S8'"'"'' --out <scratch>
red: the cases failed against the mutation (exit 1) (84.6s)
```

**The search for each fact the phase changed**, from the repository's top, each with its Korean words beside it.

A settle keeps a directory for a `reversed` decision alone, and only such a one is carried:

```
git grep -nEo '.{60}(reversed decision|decision (a|the) person reversed|`reversed` decision|decision that stands `?reversed).{60}' -- apps/desktop/src apps/desktop/role-bundle docs README.md ':!docs/*.ko.md'
git grep -nEo '.{40}(뒤집힌 결정|`reversed`인 결정).{40}' -- docs
```

- `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/chain/prompts.ts`, `apps/desktop/src/shared/protocol-github.ts` and `docs/architecture.md` on a delegated merge: they speak of a decision that waits for a pass, which is `reversed` alone
- `apps/desktop/src/daemon/daemon-wiring-work-items.ts` and the rules' openings and the commit's subject in `docs/architecture.md`: a returned decision is one the person reversed, and the subject is the same for both
- `docs/architecture.md`, the rule that opens "A reversal the merged commit does not hold": a decision reversed after the merge stands `reversed`
- `docs/aicd.md`, on what lapses an inspection in the window alone: `reversed` alone does, as before
- `docs/roadmap.md`, the rows of releases 0.11.0 and 0.18.0: each says what that release gave

"Reverse" stands on a decision that stands as made alone:

```
git grep -nEo '.{80}(stands (as )?`?decided`?|stand `decided`|"Reverse").{100}' -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
```

- `apps/desktop/src/daemon/build-stages.ts`, the sentence of a change nobody can tell the writer of: "Reverse" there is on a decision that stands as made
- `apps/desktop/src/renderer/index.html`, the comment on a decision's row: it names the press and not its states
- `docs/architecture.md`, on the notices a word ends: it speaks of a ruling

A mark in the view after the merge is told apart for a step that files an issue alone:

```
git grep -nEo '.{100}(files an issue and (stands|is) `?left|step that files an issue).{80}' -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
```

- `docs/architecture.md`, on what a stage's finding becomes and on the body of a settle's pull request: each speaks of a finding's step

**The test files run** are those the phase changed, and those `git grep -l` over `apps/desktop/test` finds for `settle`, `settle-removal`, `kept-row-ends`, `decision-carry`, `decision-carry-checkout`, `chain/reversal-answers`, `returned-step`, `build-stages`, `chain-command-stages`, `daemon-word`, and the view's `decisions`, `lists`, `settle` and `carry`, with the files of the role bundle's texts and with `citations.test.ts`, `file-sizes.test.ts`, `layers.test.ts` and `tests-reading.test.ts`. The phase adds no read of git. The files of the layer `app` ran once whole. The files with a changed case that starts a program ran slowed once. `apps/desktop/test/late-reversal-carry.test.ts` changed after that, where its new case failed alone: the press stood below what the view shows. It scrolls there now, passes alone, and ran slowed again whole. The other readers of `decision-record-text.ts` are left to the suite.

The narrow files, 65 of them, ran in one run just before the commit `fe6bd5788`, over the tree as it then stood: 1215 cases passed and two failed. One was the pin of a table's row in `apps/desktop/test/role-bundle-texts.test.ts`, whose text was put right. The other was a case of `apps/desktop/test/tests-reading.test.ts` at its bound of 60 s. Both files passed in the next run. `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` ended with exit 0, 668 cases passed and 22 skipped. `pnpm --filter @owlery/desktop run screenshots` ended with exit 0 at `a109bb35f`, after which no file under `apps/desktop/src` changed.

Cases that drive another program:

- `apps/desktop/test/daemon-word.test.ts` "takes a second reversal of a decision whose first one": the reversal sent at line 128 stands on the lists holding the decision as returned, shown reached by the wait at line 127; the reads of the commit at lines 131 to 133 stand on the word's commit, shown reached by the wait at line 130; the read of the lists at line 135 stands on the decision listed as reversed, shown reached by the wait at line 134
- `apps/desktop/test/watch-marks.test.ts` "goes on with no new inspection where the step is the one beside": the mark at line 103 stands on the merge held by the step, shown reached by `heldByStep` at line 101; the reads at lines 105 to 107 stand on the merge, shown reached by `merged` at line 104
- `apps/desktop/test/daemon-late-reversals.test.ts` "is named late where the merged commit holds the decision's first reversal": the draft asked at line 169 stands on the reversal's commit and on the lists naming it late, shown reached by the waits at lines 165 and 166; the reads of the lists at lines 173 and 174 stand on the carry's commit read, shown reached by the waits at lines 171 and 172
- `apps/desktop/test/late-reversal-carry.test.ts` "offers "Reverse" on a decision whose reversal was not carried out": the read at line 300, the scroll at line 302 and the press at line 303 stand on the view with the decision's press and its step, shown reached by the wait at line 298; the typing at line 305 stands on the dialog open, shown reached by the wait at line 304; the read at line 308 stands on the row's carry and the step as taken, shown reached by the wait at line 307
- none in `apps/desktop/test/chain-command-reversals.test.ts`, `apps/desktop/test/chain-command-ruling.test.ts`, `apps/desktop/test/decision-carry-checkout.test.ts`, `apps/desktop/test/kept-row-act.test.ts`, `apps/desktop/test/settle.test.ts` and `apps/desktop/test/reversal-answers.test.ts`: git and the units in the case's own process, each call awaited; `apps/desktop/test/daemon-record-reads.test.ts`: the words of a refusal alone; `apps/desktop/test/decision-carry.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/view-decisions.test.ts`, `apps/desktop/test/view-lists.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts` and `apps/desktop/test/returned-record.ts`: values and texts; `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots-settle.ts` and `apps/desktop/test/screenshots-views.ts`: records the run writes before it draws, and no act or wait
