# Review round 2: 1796341441-the-inspection-texts-have-taken-no-agenticseal-change

```iadd
target: 6bba55d5, fixes 9722b2f0..6bba55d5
```

This is a verifying round. It read `git diff 5043cfb8..6bba55d5`, round 1's target to the head, in the branch's worktree, checked out clean at `6bba55d5`. The range holds the framer's fold `a856beac`, the fix pass `d8d7392a` and the two commits that close round 1's findings. It holds no merge of the base: `origin/release/v0.4.0` is an ancestor of the head, and the log of the range shows no merge commit. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, both phase records and `trail/rounds/round-1.md` whole at the target. The work item declares no `agentory/parity.json`.

What this round carried from round 1 without re-establishing it: where each unit lives (`commit-reads.ts#commitsOutside`, `stage-records.ts#inspectionStage` and `#roundsUnread`, `chain/standing.ts`), the wiring of both launches to `inspectionStage`, and round 1's reading of H2, H3 (b), S3 to S11 and the bundle's three texts outside H1's paragraph. The fix diff does not touch those units, so they are coordinates here and not verdicts. Each verdict below was reached on the code at `6bba55d5`.

The fix pass's account is a claim. Where this record says *claimed X; found Y*, Y was opened at the target.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: claimed, `holdsNotes` reads only the text the newest run block's run wrote; found, `apps/desktop/src/daemon/inspection-records.ts:202-211` slices the record's lines from the end of the run block before the newest (`runs.at(-2)?.end`, or 0 for the first run) to the line above the newest block's opener (`newest.line - 1`). It skips the `# Broad gate:` heading only where the slice starts at the record's first line. That is H3 (a) word for word, as the fold `a856beac` wrote it at `frame/design.md:98`, and S1 and S2 at `:80-81`. The close's class, read against `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate*: the fix replaces the way the unit decides, so its answer owes what the replaced code handled. The replaced code handled a record with no run block, blank lines, the heading on the first line, the lines of the run blocks themselves, text below the newest block and text above an older block. The fix keeps the first five and drops the last, as the frame now decides (`frame/plan.md:31-32`). Each is held by an assertion of `apps/desktop/test/inspection-records.test.ts:58-82`: no block (`:72-73`), blank lines between blocks (`:61`), the heading (`:60`, `:77-78`), text below the newest block (`:74`), and the older note (`:67`, `:70`). The three assertions at `:77-79` are the ones the close says it added for the three surviving mutants. Reading each against its mutant, the slice cut one line short misses the note at `:79`. A heading skipped below an older block misses `:78`, and a heading skipped on every line misses `:77`. The fix pass's logs agree: `fix-pass-1/mutate.txt` in the work item's scratch folder ends with 10 mutants, 7 red, 3 survived, and `mutate2.txt` with the 3 re-run, 3 red. The round read these logs and did not re-run the mutation. The finding holds no `recurs:` line and the defect is no race, so no other list is owed. The bundle's half: `apps/desktop/role-bundle/agents/inspector.md:247-261` holds the newest-run sentence, the older-block sentence and the sentence on what answers an earlier reason. `apps/desktop/test/role-bundle-review.test.ts:166` and `:172` pin them, read with white space flattened. The cases ran green in the run of `## Probes`.

```iadd
confirms: round-1#2
```
What holds: claimed, H3 (c) now states what the build walks; found, `frame/design.md:98` says the branch's own commits are those the branch holds and its base does not, on every line merged into the branch, a side line's included, and that no merge commit is one of them. `apps/desktop/src/daemon/commit-reads.ts:385-398` walks `--full-history --no-merges` from the target to the inspected commit, leaving out the commits the shared commit holds. The two agree. `git grep -n -e "own line" -e "branch's own"` over the work item's records, rounds aside, no longer prints "own line" in the frame. It prints `frame/design.md:29`, `:98` and `:164`, `changelog.md:9` and `trail/phases/phase-2.md:10`, each saying "the branch's own", executed.

```iadd
confirms: round-1#3
```
What holds: claimed, the docstring of `NOTE_RULE_LEAD` names `test/role-bundle-review.test.ts`; found, `apps/desktop/src/daemon/chain/prompts.ts:219` names it. That file reads the definition with the constant at `apps/desktop/test/role-bundle-review.test.ts:164`. `git grep -n -F "chain-prompts.test.ts" -- apps/desktop/src` prints nothing (exit 1), executed.

What matched: the texts that state which notes count, searched as the spawn prompt asks. `git grep -n -i -E "above (a|any|its|the|that|an older|every)( newest| older)? (run )?block|text above|notes? above|holdsNotes|NOTES_ABOVE_LINE"` over the tree, and `git grep -n -i -E "passed over|one run of two|gate's notes|the notes|OWLERY_GATE_NOTES"` over `apps/desktop/role-bundle`, `apps/desktop/src`, `docs` and `pr-check`, executed. Each text these print that a step acts on says the newest run's text, or says nothing of which run. `inspector.md:243-261` and `NOTES_ABOVE_LINE` (`chain/prompts.ts:208`) say the newest run's text. So do the docstrings of `holdsNotes`, `inspectionPrompt` (`prompts.ts:262-266`) and `inspectionStage` (`stage-records.ts:112-114`). In the records, so do S1, S2 and H3 (a) (`frame/design.md:80-81`, `:98`), the rule change's `to` in both editions (`:164`, `:169`), the plan's rows (`frame/plan.md:28`, `:31-32`), `frame/questions.md:8` and `changelog.md:5` and `:9`. The others say nothing of which run, so no reader of them acts on the old fact. These are `docs/architecture.md:375`, `docs/testing.md:122`, `docs/roadmap.md:117`, `gate.ts:28`, `daemon-gate.ts:169-179`, `chain/says.ts:60`, `daemon-chain-run.ts:804`, `frame/questions.md:14` (Q1), `gaps.md:7` and the titles of the cases at `chain-prompts.test.ts:396`, `inspection-records.test.ts:58` and `chain-command-inspection-reads.test.ts:26` and `:66`. The search is a sample under contract rules 12 and 19: a sentence that states the fact in other words escapes it.

What matched: `trail/phases/phase-2.md:9` and `:17` still describe the first choice, a line above the newest block outside every block. The close's `answer:` names them. A phase record is the build's account of its phase, and `agents/proofer.md` does not list it among the records a later step acts on, so this is no finding. The inspector's step 2 reads it as phase 2's claim, against the round 1 record that says what replaced it.

What matched: whether the newest-run reading still lets a note a person wrote by hand withhold. S1 (`frame/design.md:80`) defines a note as text the repository's command wrote, so S1 asks no hand-written note to withhold. The reading decides by position, not by author, read at `inspection-records.ts:202-211`. A line a person commits between the newest run block and the one before it is read as the newest run's note, and the prompt names H1's paragraph. A line a person appends below the newest block is read by neither the old code nor the new. It becomes the newest run's text only when the next run's block lands below it, and the gate writes that block only after the branch changed its input (`docs/architecture.md:375`, fact 20). A line above an older block withheld under the old code and no longer does, which is the change the frame decided. None of this departs from S1.

What matched: S2's third sentence, that a record whose only text stands above an older block gives no line. The unit case at `inspection-records.test.ts:67` holds it. The wiring from the file at the head to `holdsNotes` is the one round 1 read (`stage-records.ts:132`), which the fix diff did not change. Phase 2's run on the real path still stands. Its scratch gate command writes a note at every run (`phase-2/real-path.mjs:17-18`), and its newest and only run wrote one, so the new reading names the paragraph there as the old one did, read.

What matched: the fix pass's new and changed cases against their group. The new assertions sit inside the one case of `holdsNotes` and each holds a boundary no other assertion holds. The two new pins in `role-bundle-review.test.ts` hold sentences no other case pins. No duplicate was found, read.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by one docstring line, from 868 lines at the merge base to 869. The line names what the inspection's prompt hands, so the file still holds the daemon's run of a work item's chain (`ChainRunSubject`) and nothing else. The fix diff does not touch the file.

Comment gaps of cases that hold no fact the frame states, outside `## Findings`: none found.

The round wrote no probe file. Each claim above was settled by reading at the target or by the runs in `## Probes`. This round leaves nothing open. The orchestrator's runs on the real path come due next, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether an inspector's role session on a real `claude` login acts on the changed definition and the prompt's three lines (`frame/questions.md` Q1) | `gaps.md:7` | The owner, on a real login, as `routing.md` *Why this way* quotes the delegation |
| The whole `pnpm run test:app` run, which both phases owe and neither took | `gaps.md:8` | The orchestrator's broad gate |
| The broad gate: the full suite, the repository-wide lint and the typecheck, which no agent runs (contract rule 2). The suite stands `unverified` here | the branch at `6bba55d5` | The orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | Exit 0. It named one file: `apps/desktop/src/daemon/daemon-chain-run.ts`, 869 lines, past the guide of 800, 868 at the merge base (the *One subject* line above) |
| `node apps/desktop/scripts/tests-reading.mjs` over the six paths under `apps/` the fix diff changes | Exit 0, 113 test files |
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs` over those 113 files, in `apps/desktop` at `6bba55d5` | Exit 0: 111 files passed and 2 were skipped (`screenshots.test.ts` and `role-session.test.ts`, which run only in their own runs), 1903 cases passed and 7 were skipped. `inspection-records`, `role-bundle-review`, `chain-prompts` and `chain-command-inspection-reads` passed in it. Eight files of the `pty` and `process` layers ran past their time budget, none of them a file the fix diff changes. The budget report fails no run |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree` | Exit 0. It refused no line of this record and printed no notice at a line of `frame/design.md` and no `File length` line. It names the gate record and `inspection.md` as not yet written, which the orchestrator's broad run and the inspector write |
