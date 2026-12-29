# Phase 1: 1798364833-a-reversal-reads-applied-once-it-is

## What this phase found

**The frame holds against the tree with #2167 in it.** Each statement of `frame/design.md` about `agents/crafter.md`, `agents/proofer.md`, `agents/inspector.md`, `skills/implement/fix-pass.md`, `chain/prompts.ts` and `build-stages.ts` was read against HEAD, and none was false. Two places were added to those it lists:

- `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The fix pass* says that a pane's pass hands the block back. The frame names that file for phase 3 alone, and a pane's session that makes the pass itself reads it there. Judged against *Scope* item 6.
- `apps/desktop/src/daemon/last-look.ts#isDecision` lists the states a stored look may hold. Without `returned` in it, the whole look is dropped at the next start. Judged against H6.

**Gaps of the frame this phase filled.**

- *A fourth pin of the old write.* `frame/design.md` *Removes* names three case files. `apps/desktop/test/chain-judgment-cut.test.ts` "keeps a settlement with the person's reversal" pinned it too: its fix pass says nothing of the reversal, and it counted one step. It now expects the settlement's step and then the returned one's. Judged against S4.
- *The record's first pass.* The daemon reads it from the stages it stores. A pane stores none, so `build-stages.ts#passRecorded` reads the branch for a commit of `record-names.ts#fixPassSubject` after the round's. A pass whose answer changed no record leaves no such commit. In a pane, a pass that asks and changes nothing is therefore no first pass, and a second one that asks and says nothing leaves the reversal `reversed` once more. Judged against S4 and H1.
- *A reversal the person makes while a pane's pass runs.* `fix-pass` reads the records after the pass. `owed` now writes the ids its prompt named to `fix-pass-<N>.reversals.json` in the work item's folder of the run folder. A reversal outside that list stays `reversed` for the next pass, and a block on it is refused as S5 has it. Where the file does not read, each reversal the records owe counts as named. The daemon reads the reversals before the pass, so it needs no list.
- *The commit's form.* Whatever length the pass wrote, the record holds git's whole id, as it held the whole id of the head before the phase.
- *An act a role leaves whose grounds open as the returned step's do* gets "The stage says why: " in front (`chain/answers.ts#leftStepsOf`), so the opening tells Owlery's own step alone. Judged against H3.

**Choices from the `left to the build` rows.**

- The units: `chain/reversal-answers.ts#reversalsAnswered` and `#withReversalsAnswered`, `shared/returned-step.ts#returnedGrounds` and `#opensReturned`, `decision-record-text.ts#withReturned`, `record-blocks.ts#REVERSAL_BLOCK`, and `answer-forms.ts#REVERSAL_FORM`.
- The step's `grounds:` open with "On the reversal of decision <id>: ". The step's `how:` names "Reverse" and "Mark taken".
- The window's field with the reason is `Decision.why`, sent for a `returned` decision alone.
- The row reads "Reversed" with "No fix pass has answered this reversal yet." while the work has not merged, and "Reversed, and not carried out" with "Why: <reason>" for a returned one. A returned decision's text is not struck through, since the tree still holds it.

**What phase 2 needs.**

- A kept commit still knows `applied` alone: `KeptCommit.applied`, `decision-record-text.ts#appliedReversals`, `#withReversalsBack` and `#withAppliedReversals`, and `cut-commit.ts` where it reads whether a pass is owed and where it takes a stage back. Until phase 2, a take-back leaves a decision `returned` that the kept commit wrote so. The step beside it is one of the commit's added blocks already.
- No unit finds a decision's newest step by its opening yet. `shared/returned-step.ts` is its place, since the window needs it too.
- The reasons and commits come from `reversalsAnswered`, whose result `recordFixPass` holds as `answered` and does not return.

**What phase 3 needs.**

- `recordFixPass` has to return `answered` for H4, and `chain-command-stages.ts#fixPass` prints it. An entry of H4 is `ReversalAnswered` with `id` named `decision`.
- "Reverse" is not offered on a returned row: `decision-record-text.ts#withReversal` takes a `decided` decision alone, and has to drop the `answer:` line of a returned one. The step's `how:` names that press, so the text is ahead of the window until phase 3.
- `decision-carry.ts` says "not reversed" of a returned decision, `settle.ts#rowsOf` keeps no directory for one, and `view/lists.ts` leaves it out of the filter for decisions that wait.
- The scene of the screenshots holds no returned decision, and no shot was taken in this phase.
- A returned decision holds a merge given to Owlery through its step alone: `pull-request-watch.ts#unreadBeforeMerge` counts `reversed`.

**The statements of R1** are rewritten but for the kept commit's in `cut-commit.ts`, `stage-commit-kept.ts` and `decision-record-text.ts`, which are phase 2's, and the carry's in `decision-carry.ts`, which are phase 3's.

**The run on the real path**, with the built command at `abbe1cbb7` in a scratch repository. Round 1 holds no finding, and decision 9 stands `reversed` with "Sign them with my key.":

```
node <root>/apps/desktop/dist/chain.js fix-pass <scratch>/pass.md --by the-session
{"recorded":"fix-pass","round":1,"commit":"468fb2747144adc065297fe6fdc13e0f6d2872cf","open":[],"asks":[],"left":[]}
```

The commit it names was read with `git show`. Decision 9 stands `returned` there with the person's `reversal:` kept and the reason under it, and the step beside it stands `left`, by `owlery`. The command ran on Node.js 22 and not on the Node.js inside Electron, which a pane's launcher uses.

**`seen red` against the code before the phase.** The first call holds S1 and S2. The second holds S5 at the recorder, whose case was one with the first until `9a011fe88` parted them. The third runs the files of the prompt, the row, the look, the list sent, the record's text, the act's grounds, the unread block and the settle's list together, so its line says that one of them failed, and the breaks below name each file. The cases of `reversal-answers.test.ts`, `chain-reversal-answers.test.ts` and `chain-command-reversals.test.ts` load a module the phase added, so the breaks below stand for them.

```
agentic red --timeout 0 --from d810894b3 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/build-stages.test.ts -t S2'" apps/desktop/src/daemon apps/desktop/src/shared apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as d810894b3 holds them, exit 0 at HEAD 7437c9a06; 0 of 3 paths did not stand at d810894b3, and 2 files of HEAD's were taken out; 11.0s): a file HEAD holds under the paths did not stand at d810894b3, so a case that loads one fails at its import whatever the change did; read the failing line above
```

```
agentic red --timeout 0 --from d810894b3 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/build-stages.test.ts -t became'" apps/desktop/src/daemon apps/desktop/src/shared apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as d810894b3 holds them, exit 0 at HEAD b5e3f703a; 0 of 3 paths did not stand at d810894b3, and 2 files of HEAD's were taken out; 9.9s): a file HEAD holds under the paths did not stand at d810894b3, so a case that loads one fails at its import whatever the change did; read the failing line above
```

```
agentic red --timeout 0 --from d810894b3 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-prompts.test.ts test/view-decisions.test.ts test/last-look.test.ts test/records-sent.test.ts test/decision-record-text.test.ts test/chain-answers.test.ts test/unread-blocks.test.ts test/settle.test.ts'" apps/desktop/src/daemon apps/desktop/src/shared apps/desktop/src/renderer
agentic red: red (exit 1 with the paths as d810894b3 holds them, exit 0 at HEAD b5e3f703a; 0 of 3 paths did not stand at d810894b3, and 2 files of HEAD's were taken out; 39.9s): a file HEAD holds under the paths did not stand at d810894b3, so a case that loads one fails at its import whatever the change did; read the failing line above
```

**Breaks of the new units and of each seam**, run in `apps/desktop`. For a call with one break the second line is the verdict, which the command prints first. The fifth call ran before `b5e3f703a` changed its case, and the last call but one repeats its first break after it. No case watches the second: `written` is the callback the recorder called `applied` before the phase, and the daemon reads its copy of the record on other paths too.

```
agentic mutate src/daemon/chain/reversal-answers.ts --timeout 0 --replace 'if (said.has(id)) throw' 'if (false) throw' --replace 'if (!got.includes(id)) {' 'if (false) {' --replace 'commit === null || !(await holdsCommit(worktree, head, commit))' 'commit === null' --replace 'became: "applied", commit });' 'became: "applied", commit: head });' --replace '!got.includes(id) || (asks && !second)' '(asks && !second)' --replace '.filter((id) => named === null || named.includes(id))' '' --replace '|| (asks && !second)' '|| asks' --replace '|| (asks && !second)' '' --replace 'became: "returned", why: UNSAID }' 'became: "applied", commit: head }' --replace 'return withStep(withReturned(next, each.id, each.why), returnedStep(each.id, decided.get(each.id) ?? "", each.why));' 'return withReturned(next, each.id, each.why);' --replace 'grounds: returnedGrounds(id, why),' 'grounds: why,' --tests "node scripts/test-in-electron.mjs --bail 1 test/reversal-answers.test.ts" --out <scratch>
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (731.1s)
```

```
agentic mutate src/daemon/build-stages.ts --timeout 0 --replace 'withReversalsAnswered(record, answered)' record --replace 'reversalsAnswered(worktree, given.answer, step.reversals, head,' 'reversalsAnswered(worktree, "", step.reversals, head,' --tests "node scripts/test-in-electron.mjs --bail 1 test/build-stages.test.ts -t became" --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (30.2s)
```

```
agentic mutate src/daemon/build-stages.ts --timeout 0 --replace 'named: given.named ?? null }' 'named: null }' --replace 'subject === fixPassSubject(round)' false --replace 'subject === fixPassSubject(round)' true --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-command-reversals.test.ts" --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (21.1s)
```

```
agentic mutate src/daemon/chain-command-stages.ts --timeout 0 --replace 'named: reversalsNamed(context, basename(at.directory), step.round)' 'named: null' --replace 'JSON.stringify(reversals)' '"[]"' --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-command-reversals.test.ts" --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.4s)
```

```
agentic mutate src/daemon/daemon-chain-run.ts --timeout 0 --replace 'second, refused, written' 'second: false, refused, written' --replace 'const written = (): void => this.readsRecord(held);' 'const written = (): void => undefined;' --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-reversal-answers.test.ts" --out <scratch>
agentic mutate: 2 mutants, 0 red, 2 SURVIVED, 0 with no verdict (28.6s)
```

```
agentic mutate src/daemon/chain/prompts.ts --timeout 0 --replace '...reversalLines(given.reversals),' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-prompts.test.ts" --out <scratch>
red: the cases failed against the mutation (exit 1) (5.0s)
```

```
agentic mutate src/daemon/chain/answers.ts --timeout 0 --replace 'The stage says why: ' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-answers.test.ts" --out <scratch>
red: the cases failed against the mutation (exit 1) (3.5s)
```

```
agentic mutate src/daemon/records-sent.ts --timeout 0 --replace '...(state.is === "returned" ? { why: state.why } : {}),' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/records-sent.test.ts" --out <scratch>
red: the cases failed against the mutation (exit 1) (2.8s)
```

```
agentic mutate src/daemon/last-look.ts --timeout 0 --replace '"returned"' '"returnedx"' --tests "node scripts/test-in-electron.mjs --bail 1 test/last-look.test.ts" --out <scratch>
red: the cases failed against the mutation (exit 1) (4.3s)
```

```
agentic mutate src/renderer/view/decisions.ts --timeout 0 --replace 'state === "reversed" && !mergedWorkItem(workItem)' 'state === "reversed"' --replace 'stands: state === "returned"' 'stands: false' --replace '`Why: ${why ?? ""}`' '""' --replace '"Reversed, and not carried out"' '"Reversed"' --tests "node scripts/test-in-electron.mjs --bail 1 test/view-decisions.test.ts" --out <scratch>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.5s)
```

```
agentic mutate src/daemon/record-blocks.ts --timeout 0 --replace 'if (state === "returned" && answer === undefined)' 'if (false)' --replace 'if (state !== "returned" && answer !== undefined)' 'if (false)' --replace '(field(block, "verdict:")?.value === "returned" && !block.fields.has("answer:")' '(false' --tests "node scripts/test-in-electron.mjs --bail 1 test/decision-record-text.test.ts test/reversal-answers.test.ts" --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.8s)
```

```
agentic mutate src/daemon/chain/unread-blocks.ts --timeout 0 --replace 'CLOSING_BLOCK, REVERSAL_BLOCK, FAILURE' 'CLOSING_BLOCK, FAILURE' --tests "node scripts/test-in-electron.mjs --bail 1 test/unread-blocks.test.ts" --out <scratch>
red: the cases failed against the mutation (exit 1) (4.8s)
```

```
agentic mutate src/daemon/decision-record-text.ts --timeout 0 --replace 'if (state !== "reversed") throw new Error(`decision ${id} is ${state}, and only a reversed decision is written returned`);' '' --replace 'oneLine(why)]]' 'why]]' --tests "node scripts/test-in-electron.mjs --bail 1 test/decision-record-text.test.ts" --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.4s)
```

```
agentic mutate src/daemon/build-stages.ts --timeout 0 --replace 'second: given.second,' 'second: true,' --replace 'second: given.second,' 'second: false,' --replace ' || answered.some(({ became }) => became === "reversed")' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-reversal-answers.test.ts" --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (62.7s)
```

```
agentic mutate src/daemon/daemon-chain-run.ts --timeout 0 --replace 'second, refused, written' 'second: false, refused, written' --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-reversal-answers.test.ts" --out <scratch>
red: the cases failed against the mutation (exit 1) (44.0s)
```

```
agentic mutate src/daemon/settle.ts --timeout 0 --replace ': state.is;
  return `${code(word)}' ': "";
  return `${code(word)}' --tests "node scripts/test-in-electron.mjs --bail 1 test/settle.test.ts" --out <scratch>
red: the cases failed against the mutation (exit 1) (24.9s)
```

**The test files run beside the ones the phase changed** were chosen by `git grep -l` over `apps/desktop/test` for each unit and field the phase changed, with the files that count git processes and `citations.test.ts`. Those of the layers `logic` and `process` all ran. Of the slower layers, those ran whose cases reach a fix pass or the record it writes, with `apps/desktop/test/decisions-and-questions.test.ts` and `apps/desktop/test/late-reversal-carry.test.ts` on the built app. Left to the suite are `apps/desktop/test/daemon-archived-record.test.ts`, `apps/desktop/test/daemon-branch-facts.test.ts`, `apps/desktop/test/daemon-branch-name.test.ts`, `apps/desktop/test/daemon-branch-record.test.ts`, `apps/desktop/test/daemon-new-inspection.test.ts`, `apps/desktop/test/daemon-since-merge.test.ts`, `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-word-panes.test.ts` and `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, which write or read a reversal that no pass answers. Left to phase 3's run of the built app are `apps/desktop/test/answer-dialog.test.ts`, `apps/desktop/test/carry-dialog.test.ts` and `apps/desktop/test/settle-dialog.test.ts`.

Cases that drive another program:

- `apps/desktop/test/chain-reversal-answers.test.ts` "stays reversed where the first pass asks": the start of the chain at line 42 stands on the reversal in the daemon's record, shown reached by the answer `done` at line 40; the reads of the prompts, the commits, the record and the lists at lines 44 to 59 stand on both passes and the inspection's end, shown reached by the wait for `rested` at line 43
- `apps/desktop/test/chain-judgment-cut.test.ts` "keeps a settlement with the person's reversal": the read of the steps at line 468 stands on the chain's second run, shown reached by the wait for `rested` in `refusedAfter`; the case's acts and waits are as they were
- none in `apps/desktop/test/chain-command-reversals.test.ts`, `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/reversal-answers.test.ts` and `apps/desktop/test/settle.test.ts`: each runs git, and the first the command's functions in its own process, and awaits each call; `apps/desktop/test/chain-judgments.test.ts`: the words of one title and one line of a prompt; `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/chain-answers.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/last-look.test.ts`, `apps/desktop/test/records-sent.test.ts`, `apps/desktop/test/role-bundle-review.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`, `apps/desktop/test/unread-blocks.test.ts` and `apps/desktop/test/view-decisions.test.ts`: functions on values, texts of the tree and a store's file in a folder of the case's own; `apps/desktop/test/chain-roles.ts`: a fix pass that also answers each reversal
