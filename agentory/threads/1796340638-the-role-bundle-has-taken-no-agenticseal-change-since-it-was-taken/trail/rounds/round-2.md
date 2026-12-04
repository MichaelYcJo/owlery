# Review round 2: 1796340638-the-role-bundle-has-taken-no-agenticseal-change-since-it-was-taken

```iadd
target: 2c9a3ffc against origin/release/v0.4.0
```

The round reviews what came after round 1's target `7e883f41`, at `2c9a3ffc`. That is the fold `8b33b71f` and the fix pass's case `8ac8a136`, which close round 1's two findings; phase 2, `4a1eca67..268df237`, with its records `bbae7b99` and `7400c6e7`; and the orchestrator's fold `2c9a3ffc`. Phase 2 owes *Scope* items 7, 8, 10 for the code and 11, H4, and S2, S3, S5 and S10. The range holds no merge of the base after round 1's `be083c19`. The base has moved on to `b092afeb` since, and the round does not merge it, as the orchestrator asked.

Carried from round 1 and not established again: the frame's facts of the tree as the framer read them; H1, H2 and H3 as round 1 found them, since phase 2 changed neither `taken.json` nor the H1 section of `skills/implement/fix-pass.md`; and #545's command's output for the five texts. Every verdict below is this round's own, reached at `2c9a3ffc`.

## Findings

None. The round found no defect in phase 2's code, its cases, its records or the fold.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the third cell of the first `## Removes` row (`frame/design.md:196`) names where the removed reading landed: `agents/proofer.md` *Order of work* step 3 and *The implementer's account is a claim* for the phase records and `gaps.md` `## Not done`, and the proofer's rule on the records a later step acts on for the rows of `## Not verified`. Phase 2 changed neither `agents/proofer.md` nor that row: `git diff 7e883f41..2c9a3ffc -- apps/desktop/role-bundle/agents/proofer.md` prints nothing, and the fold `2c9a3ffc` changes only the two `check:` lines. The fix was one cell of a record, so it replaced no mechanism and fixed no race, and the finding held no `recurs:` line: none of the lists a fix owes applies (executed and read).

```iadd
confirms: round-1#2
```
What holds: the case at `apps/desktop/test/role-bundle-review.test.ts:276` pins the nine items of the list of records in `agents/proofer.md:139` to `151`, and the pane's proviso in `skills/code-review/SKILL.md` and `docs/forms/the-round-record.md`. Round 1's `evidence:` command run again prints a match in that file for each phrase that printed nothing before: `a keep file of the frame` 1, ``the rows of `frame/questions.md` `` 1, ``where every `evidence:` line is `read` `` 3. Phase 2 changed only the S4 case of that file, at line 226, and left this case as `8ac8a136` wrote it. The case passed in this round's run (see `## Probes`). Its red is the fix pass's claim, read: each assertion holds one literal sentence of the text, so taking that sentence out fails the assertion that names it. The fix wrote a case and replaced no mechanism, so none of the lists a fix owes applies (executed and read).

What matched: Scope item 7 and S5, the fix pass's prompt. `apps/desktop/src/daemon/chain/prompts.ts:183` adds one line where `open` is not empty. The line names `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* through `FIX_CLASS_SECTION` (`prompts.ts:138`), and the three things a fix owes, each where the crafter judges it applies, so the prompt decides nothing. `open` is the round record's unclosed findings (`chain/step.ts:377`), so "where the round record holds an open finding" in the fix pass's document and in the rule change says what the code does. The daemon and a pane's `owed` both build this prompt through `build-stages.ts#fixPassStage` (`build-stages.ts:380`, imported at `chain-command-stages.ts:40`). The recurring units' line stands below the new one, unchanged (read). Cases: `chain-prompts.test.ts`, the fix pass's two cases, and `chain.test.ts`, the recurring case, hold the line and where it stands; the no-open case holds its absence. The S5 run on the real path is the build's, and the phase record names its kept outputs, `s5/fix-pass-prompt.md` and `s5/fix-pass-rules.md` (read as a claim, not opened).

What matched: H4 word for word, and Scope item 8. `foldPrompt` (`chain/judgments.ts:75` to `92`) gives one line per open finding, `finding <n>:` followed by its kind in backticks or "its block gives no kind". It also says that `handover mismatch`, `decision changed` or `frame gap` grounds on the frame, the three `FRAME_KINDS` names at line 63, joined by `record-blocks.ts#listed` with "or". `foldOf` is unchanged, so the answer's form holds. `runFold` (`daemon-chain-run.ts:642`) takes the findings from `Standing.rounds`. `standingOf` reads each committed round record at the head and stops the chain on a refused line (`chain/standing.ts:221` to `226`). So the kinds come from the committed record, and a `kind:` value outside the six never reaches the cast at `round-record.ts:302`: `FINDING_BLOCK` accepts only the six values (`record-blocks.ts:162`). The fold's round is `last.round` of the same standing, so the `?? []` at line 642 cannot be reached (read).

What matched: S2 and S3. The case at `chain-orchestrator.test.ts:210` holds the three open findings with `frame gap`, `unforeseen defect` and no kind, and a closed fourth finding whose kind is named nowhere. Its second prompt holds a finding the given findings do not hold. The case of `chain-handover.test.ts` at line 542 holds the daemon's path, from a proofer's committed `kind: frame gap` to the fold's prompt. `round-record.test.ts` holds the reader's `kind` for a block with the line and for one without. Each assertion compares exact lines, so a mutant that drops or flips a kind fails it. That matches the phase record's mutation list (read).

What matched: S10. Both prompts are built from the standing at the head, from committed records alone, and nothing is kept between two builds (read `daemon-chain-run.ts:642`, `build-stages.ts:380`).

What matched: Scope item 11 and the fold `2c9a3ffc`. The `to` of both `## Rule changes` entries states what the code does: the fix pass's prompt names the section where a finding is open and decides nothing, and the fold's prompt names each open finding's kind, or that its block gives none, and the three kinds that ground on the frame. The three rules the entry restates match the H1 section's bold leads and its sentence that each kept item is held by a case that passes before the change (`fix-pass.md:60` to `72`). The fold adds `apps/desktop/test/chain-orchestrator.test.ts` to both `check:` lines, and that file holds the fold's half of the rule in the case at line 210. All three files the line names stand (read). This closes the gap the phase record raised.

What matched: where the build put each unit. The plan names no new subject. The kind is read in `round-record.ts`, where the round record is read. `FindingKind` is a type exported from `record-blocks.ts`, which spells the values. The fold's prompt stays in `judgments.ts` beside the other judgments' prompts (read).

What matched: the phase record's claim on `agents/crafter.md` step 9, which lists what the fix pass's prompt names and leaves out the new line. Step 9 sends the crafter to `skills/implement/fix-pass.md`, whose opening now says the prompt names the section (`fix-pass.md:14` to `17`), and the crafter reads its own prompt. No step acts wrongly on the omission. *Scope*, out, gives `agents/crafter.md` to the split's item on the frame and the build. The same holds for `agents/orchestrator.md:373`, whose fold rule the new prompt lines contradict nowhere (read).

What matched: the records a later step acts on, at `2c9a3ffc`. `gaps.md` `## Not verified` gains phase 2's row for the fold and the fix pass on a real login, naming the owner. No row left: the diff of `gaps.md` over `7e883f41..2c9a3ffc` removes no line. `## Not done` says nothing is left in phase 2. The `Status` cell of phase 2 reads `268df237`. The changelog's line on the two prompts states what the code does, a kind that decides nothing included (executed and read).

What matched: the new cases in their group. The phase changed existing cases, and added no case whose content an earlier case of its function already holds. The handover case's one new assertion is the only case that runs the daemon's path from a committed record to the fold's prompt (read).

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.4.0.", so it names no file and no line of judgment is owed (executed).

A comment that misleads its next editor, named here because no finding is owed for it: `apps/desktop/test/chain-prompts.test.ts:30` to `33`. The new `FIX_CLASS_LINE` constant and its doc comment were put between `NO_RUNS`'s doc comment and `NO_RUNS`. So the comment at line 30, "The heavy runs of a work item...", now sits above `FIX_CLASS_LINE`, and `NO_RUNS` has none. No party reads it at a step.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the orchestrator agent at the daemon's fold, on a real `claude` login, reads the kinds as the proofer's reading and judges each finding from its block (S3), and whether a crafter's fix pass acts on *A fix covers the class, not the coordinate*: `frame/questions.md` Q1, as `gaps.md` `## Not verified` names it | `frame/questions.md` Q1 | The owner, on a real login, as `routing.md` *Why this way* quotes |
| H4 lists three kinds that ground on the frame. A finding of the kind `acted-on record` located in `frame/design.md` or `frame/plan.md`, as round 1's finding 1 was, also needs a change of the frame, and the prompt does not name it among them. The prompt says the kind decides nothing, and the build holds H4 word for word, so this is a question about H4 and not a defect of the build | `apps/desktop/src/daemon/chain/judgments.ts:63`; `frame/design.md` H4 | The orchestrator, at its reading of this round, and the framer where it sends H4 back |
| The built-app files of the listing that start only under their own variable, `pane-session.test.ts`, `role-session.test.ts` and `screenshots.test.ts`: skipped in this round's run | `apps/desktop/test` | The owner's real-login runs, and the screenshot run where its inputs change |
| The typecheck and the full suite, labelled `unverified` by contract rule 2 | `apps/desktop` | The orchestrator's broad gate |

The round leaves nothing open. What comes due is the orchestrator's merge of the base (`b092afeb`), its runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` in the worktree | exit 0; names no file |
| `node apps/desktop/scripts/tests-reading.mjs <the 18 paths of 4a1eca67..2c9a3ffc>` from the top | exit 0; 124 test files, 11 of them built-app files (first line `// layer: app`) |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs <the 113 files of the listing that are no built-app file>` in `apps/desktop` | exit 0; 111 files passed and 2 were skipped, `pane-first-start.test.ts` and `pane-memory.test.ts`, each run only under its own variable; 2,050 cases passed and 5 were skipped. `chain-prompts.test.ts`, `chain.test.ts`, `chain-orchestrator.test.ts`, `chain-handover.test.ts`, `chain-judgments.test.ts`, `round-record.test.ts` and `role-bundle-review.test.ts` are among those that passed |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs <the 11 built-app files of the listing>` in `apps/desktop` | exit 0; 8 files and 59 cases passed; `pane-session.test.ts`, `role-session.test.ts` and `screenshots.test.ts` were skipped, 8 cases in all |
| `git grep -c -F -e '<phrase>' -- apps/desktop/test` for three of round 1's finding 2 phrases | `a keep file of the frame` 1, ``the rows of `frame/questions.md` `` 1, ``where every `evidence:` line is `read` `` 3, each in `role-bundle-review.test.ts` |
| `git diff 7e883f41..2c9a3ffc -- <the work item's gaps.md> \| grep '^-'` | prints the file's header line alone: no row left |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the worktree> --worktree` from the plugin's root exit 0; it refuses no line of this record, and names the gate record and the inspection as not yet written |
