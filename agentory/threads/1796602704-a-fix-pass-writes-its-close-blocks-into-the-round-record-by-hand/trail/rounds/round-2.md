# Review round 2: 1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand

```iadd
target: 533bb856, fixes 593f6fa6..533bb856
```

This is the verifying round after round 1's fix pass, and the round that reads the merge of the base. Its range runs from round 1's target, `593f6fa6`, to the branch's head, `533bb856`. The range holds round 1's record (`dcaa569e`), the fold of findings 2, 3 and 4 (`0d59c7d2`), the fix commits `40ceeaa9`, `a24ef82d`, `5d4a2553`, `85e9db7c`, `8e0d73cf` and `6ef0a1b5`, the closes (`712a6a18`), and `533bb856`, which merges `origin/release/v0.5.0` at `809dce22` (#523, pull request #997). The round reviewed the branch's own commits of the range, read as `git diff 0d59c7d2 6ef0a1b5` for the code and the bundle and `git diff 593f6fa6 712a6a18` for the records. For the merge it read `git show 533bb856`, which prints no resolution hunk, since the merge auto-resolved. It read the base's side as `git diff 788d64d4 809dce22` only to hold this work against the merged tree. The work item's records were read whole at the target: `routing.md`, the three frame files, `gaps.md`, `changelog.md`, both phase records and round 1's record.

Carried from round 1, and not re-established: where each subsystem lives (`chain/answers.ts`, `build-stages.ts`, `comment-stages.ts`, `stage-commit.ts`, the prompts) and what each helper is for. Every verdict below is this round's own. The fix pass's mutation runs and its narrow set of 131 files are read as claims. This round ran the seven test files the fix range changed and the bundle's case files the merge touches, and one probe of the expectation the fix pass did not see red. The scratch folder named below is `1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand/round-2/` of the session's scratchpad.

## Findings

### 1. A pass cut after `git add` of its record leaves Owlery's text in the index, which the next pass's prompt lists as a draft and the crafter's own commit carries

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/build-stages.ts:417-421`, `apps/desktop/src/daemon/comment-stages.ts:71-75`, `apps/desktop/test/chain-start.test.ts:654-661`
evidence: executed `sh test_tmp_staged.sh` in the scratch folder; read `apps/desktop/src/daemon/worktree-stands.ts:266-287`, `apps/desktop/src/daemon/stage-commit.ts:61-84`, `apps/desktop/src/daemon/commit-reads.ts:135-147`, `apps/desktop/src/daemon/chain/prompts.ts:246`, `apps/desktop/src/daemon/build-stages.ts:417-424`, `apps/desktop/src/daemon/comment-stages.ts:71-77`
reopens: round-1#2
```

Why it matters: round 1's finding 2 named a record that Owlery wrote and did not commit, which the next pass's prompt lists as "a draft no party has read" for the crafter to "keep or undo". Its close says the stage now writes the committed record back and the prompt names it as no draft. That holds where only the worktree's file holds Owlery's text. It does not hold where the index holds it too. `commitRecords` runs the write, then `commitPaths` runs `git add -- <paths>` and then `git commit` (`worktree-stands.ts:277-281`), and a commit hook runs inside that `git commit`. A refusal resets the index (`worktree-stands.ts:271-274`). The daemon's end, or a pane's command killed, after the `git add` and before the commit lands, does not. S12 names exactly this cut: "after Owlery wrote the pass's record and before its commit".

The next pass's stage then writes `committed` over the worktree's file alone (`build-stages.ts:421`, `comment-stages.ts:75`). The index still holds Owlery's text of the cut pass, close blocks included. The probe shows the result. After the write-back, `git status --porcelain=v1` prints `MM trail/rounds/round-1.md`. `uncommittedPaths` (`commit-reads.ts:135-147`) takes that entry, so the prompt lists the record under "An earlier stage left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each." (`prompts.ts:246`). The same prompt's line says Owlery wrote the record back. S13's Then, "the prompt lists no draft of the record", is not kept. The probe then commits a fix the way a crafter does, `git add -- feature.txt` and `git commit`. That commit carries `trail/rounds/round-1.md` too, with the cut pass's close block in it. The pass's recorder does not see it: `passedRecord` compares the worktree's file with the text at the head the order read before the pass. So the record commit that follows lands on a fix commit that already wrote a close block into the round record by hand, which is what this work stops. The S12 case at `chain-start.test.ts:654-661` stands the cut up with the file written and not staged (`status` is `[" M <record>"]`), so no case holds this state.

The fix keeps the write-back as it stands and adds the index. Each stage reads whether the index holds the record otherwise than the head, counts that as a text to write back, and unstages the path after it writes the file. The head is the order's head when the stage builds the prompt, in the daemon's chain and in a pane.

```ts
// build-stages.ts#fixPassStage, in place of the lines at :418-421; comment-stages.ts#commentsStage takes the same lines for the batch's record.
// NAME NOT IN TREE in build-stages.ts and comment-stages.ts: `gitIn` stands in `./worktree-git` and is not imported there.
const file = join(place.directory, ROUNDS_FOLDER, roundFile(step.round));
const path = relative(place.worktree, file);
const left = repositoryFileText(file);
// A cut between `commitPaths`' `git add` and its commit leaves Owlery's text in the index as well as in the file.
const staged = (await gitIn(place.worktree, ["diff", "--cached", "--quiet", "--", path])).failed;
const rewritten = staged || left === null || firstDifference(committed, left) !== null;
if (rewritten) {
  writeRecordFile(place.worktree, file, committed);
  await gitIn(place.worktree, ["reset", "--quiet", "--", path]);
}
```

Precondition at the OS boundary: the worktree's head is the head the order read (`standing.head`), which holds in the daemon's chain before the pass and in a pane at `owed`, so `git reset -- <path>` sets the index entry to the text `committed` holds. The fix pass also owes a case for each pass's stage. In `chain-start.test.ts`, the S12 case runs `git(a.worktree, "add", "--", record)` after it writes Owlery's text, and asserts that the prompt names no draft and that `status` prints nothing before the crafter's commit. `comment-stages.test.ts` and the two pane files take the same staged state for their S13 cases. The docstrings of `fixPassStage` and `commentsStage`, and the changelog's bullet "it writes the committed record back before the pass, and the pass's prompt says so and lists the record as no draft", then hold as they read.

```iadd
verdict: fixed dc740245
answer: The paste-ready fix was read against *Scope* items 4 and 5, S12 and S13 and taken as written: `build-stages.ts#fixPassStage` and `comment-stages.ts#commentsStage` now run `git diff --cached --quiet -- <path>` before the write-back, count a record the index holds otherwise than the worktree's head as a text to write back, and run `git reset --quiet -- <path>` after they write the file. `gitIn` is imported from `./worktree-git`, which already holds it, so the fix adds no unit. Both callers of each stage read the standing at the worktree's head (`chain-command-stages.ts:109`, `daemon-chain-run.ts:319`), so the reset puts back the text `committed` holds. The fix adds a read beside the comparison and replaces none of it. What the changed lines handled before, each kept: a record as committed in the file and the index is not written back and the prompt has no line for it (`chain-start.test.ts:616` and `comment-stages.test.ts:173`, expectations added in this pass and green before it); a record with a changed line is written back (the S13 case of `chain-start.test.ts` opening "reads a round record as the branch's head holds it", and the S13 cases of the two pane files); a removed record is written back (the pane files' "A record the worktree no longer holds" lines); a record that differs from the committed one in line ends alone is not written back (the S4 case of `chain-answers.test.ts`, at the comparison the stages call, and the new read compares the index with the head, which a checkout's line ends do not reach, read). Guards added: 10. Four take the staged state the finding names: the S12 case of `chain-start.test.ts` with the record staged, and the S13 cases of `comment-stages.test.ts`, `chain-command-stages.test.ts` and `chain-command-comments.test.ts` with the record staged. All four were run red against the code before the change, each at its status or draft line (`chain-start.test.ts:678`, `comment-stages.test.ts:162`, `chain-command-stages.test.ts:335`, `chain-command-comments.test.ts:96`; `red-before.log`). The other six were run red against a mutant that removes only their guard. Two hold a record that only the index holds otherwise (64524f42): red where the read of the index is dropped (`chain-command-stages.test.ts:346`, `chain-command-comments.test.ts:113`). Two hold an index entry removed while the file stands as committed (96a702db): red where `--cached` is dropped (`:350`, `:117`). The two expectations of an untouched record named above are red where every record counts as staged (`chain-start.test.ts:616`, `comment-stages.test.ts:173`). The expectations that the crafter's own commit carries `feature.txt` alone (`chain-start.test.ts:682`, `comment-stages.test.ts:165`) were not seen red on their own lines, since each case fails earlier, at its status or draft line, under the old code and under the mutant that drops the reset. `agentic mutate` over `src/daemon/build-stages.ts` gave 4 mutants, 3 red and 1 surviving (`mutate-build-stages.txt`), and over `src/daemon/comment-stages.ts` the same (`mutate-comment-stages.txt`). In both files the survivor compared the index with the worktree (`git diff` without `--cached`), which misses an index entry removed while the file stands as committed. The removed-entry cases of 96a702db turn it red in both files (`mutate-build-stages-2.txt`, `mutate-comment-stages-2.txt`), and no mutant survives. Each mutant was also run alone, to read its failing line (`mutate-bs-m1.txt` to `-m3.txt`, `mutate-cs-m1.txt` to `-m3.txt`). 6085c90c corrects the docstring of `fixPassStage` and the changelog's bullet to name the index. The narrow set: `node apps/desktop/scripts/tests-reading.mjs` over the paths of `git diff --name-only 109caf15 HEAD` listed 103 files (`tests.txt`). Its 95 files outside the built-app layer passed under `node scripts/test-in-electron.mjs` in `apps/desktop`, 1436 cases, exit 0 (`narrow-run.log`). `OWLERY_BACKGROUND=1 pnpm run test:app` ran 41 files: 37 passed, 3 were skipped and 1 failed (`set-app.log`). The failure is the scroll expectation of `diff-view.test.ts:304`. That file fails alone too (`diff-view-alone.log`), and with `build-stages.ts` and `comment-stages.ts` as `109caf15` holds them (`diff-view-base.log`), so it fails on the base too, reads no path of this fix, and is not chased here. `citations.test.ts` and `file-sizes.test.ts` passed again at 6085c90c (`text-cases.log`). `pnpm run typecheck` in `apps/desktop` exits 0. The run of S1 and S2 on the real path covers `build-stages.ts`, and its row of `gaps.md` `## Not verified` stands open. The finding's probe runs git alone and no code of Owlery's, so it was not run again: the four staged cases hold its state. The scratch files named here stand in the folder `1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand/fix-2/` of the session's scratchpad.
location: `apps/desktop/test/comment-stages.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-command-comments.test.ts`, `agentory/threads/1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand/changelog.md`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `chain/answers.ts#firstDifference` (`:296-305`) compares the two texts line by line, split on `\r\n|\r|\n`, and gives null where no line differs. `passedRecord` refuses on that (`:328-329`), and both stages use it for the write-back (`build-stages.ts:420`, `comment-stages.ts:74`), so the comparison S4 and the write-back share is one. The close's list of what the replaced byte comparison handled is read against `chain-answers.test.ts:174-196`. Each item stands there: identical texts taken, a changed line, an added blank line, an appended block, an appended line, a lost last line end, a truncated record, a record that lost its blank line too, and a removed record, each refused at its line, and a line-end difference alone, whole, in part or in the other direction, taken. The `85e9db7c` departure from round 1's paste-ready fix is read: a text whose last line ends leaves an empty piece, so the blank line of the longer text is named, as the replaced comparison named it. That is right, read case by case at `:304`. The finding's search, run again at the target, prints only the lines the close names (`adoption.ts:13`, `adoption.test.ts:130`, `claude-conversations.test.ts:78`, `:226` and `:256`, `daemon-record-reads.test.ts:160`, `daemon-word-questions.test.ts:65` and `:201`, `daemon-word.test.ts:251`, `pr-check-gate.test.ts:192`), each about another file, executed. Round 1's probe, written again from its *Probes* row, prints `DIFFERENT BYTES` and a clean status again, executed. `chain-answers.test.ts` passes in the run below, executed. The mutation runs the close names were read as claims, in `fix-1/mutate-answers-3.txt` of the session's scratchpad: 3 mutants, 3 red.

```iadd
confirms: round-1#2
```
What holds: `fixPassStage` and `commentsStage` write the committed record over the worktree's file where a line of it differs or none stands, and hand `rewritten` to the prompt (`build-stages.ts:417-429`, `comment-stages.ts:71-80`). `recordFixPass` and `recordComments` write `committed` back where `commitRecords` throws, and stop with H4's sentence: git's first words, the record standing as committed or why it could not be written back, and that the closes are handed back again (`build-stages.ts:490-504`, `comment-stages.ts:122-136`). The survivor of the close's mutation run of `build-stages.ts`, the dropped rethrow of an error that is no `ChainStop`, is equivalent, read: `commitRecords` turns each error of its write and of its commit into a `ChainStop` (`stage-commit.ts:73-82`). The cases the close names pass in the run below, executed. Where the index holds Owlery's text too, the close does not hold, and finding 1 reopens it; that part is no confirmation.

```iadd
confirms: round-1#3
```
What holds: `frame/design.md` *Scope* item 6 and S10 now read the newest stage of the kind `fix-pass` under the round the pass runs under, which is what `chain/step.ts#failedPass` (`:508-511`) reads, and `frame/plan.md` *Alternatives considered* holds the rejected row for the newest stage of every kind. Read.

```iadd
confirms: round-1#4
```
What holds: `frame/design.md` `## Rule changes` holds both statements of the rule in `docs/architecture.md` and in `docs/architecture.ko.md`. Each of the four `from:` texts stands once in its document at the target, executed with `grep -c -F` on each. `frame/plan.md` *Overlap with the release* holds the row for #67 with G13's probe. Read.

```iadd
confirms: round-1#5
```
What holds: `apps/desktop/role-bundle/docs/forms/the-round-record.md:107-110` says a finding stays open until a fix pass's answer closes it or the settlement rejects or defers it, whose close block Owlery writes. `role-bundle.test.ts:424-425` pins the sentence and refuses "Owlery writes no close". The finding's search, run again, prints only the lines the close names, executed. `role-bundle.test.ts` passes in the bundle's run below, executed.

What matched: the one expectation the fix pass did not see red, in the case of `chain-judgments.test.ts` opening "holds the pass to the record as the commit before the pass holds it" (`:175`, its expectation at `:186-187`). This round showed it red with only its guard removed. In a clone of the target in the scratch folder, the write-back of `fixPassStage` was taken out, and the case alone ran. It failed at the wait for the chain to rest, with the chain stopped by "the round record at ... differs from the committed one at line 12", which is the S4 refusal the write-back exists to prevent (`test_tmp_red.log`). The expectation pins that guard, executed.

What matched: the two sentences of `trail/phases/phase-2.md` that HEAD contradicts, at `:23` ("The comparison is byte for byte, a blank line and a line end among it") and at `:42` ("The next pass is then refused by S4 until that draft is undone ..."). The plugin's `skills/implement/fix-pass.md` *The close blocks, last* has a phase record's sentence that a fix makes false stay as it reads, with the close's `answer:` naming it and what HEAD holds. The close of round 1's finding 1 names `:23` and the close of finding 2 names `:42`, each with what HEAD holds. A phase record is no record a later step acts on (`agents/proofer.md` *A round reads the records a later step acts on*), so neither sentence grounds a finding. Read.

What matched: the merge of the base. `apps/desktop/role-bundle/agents/crafter.md` is the one file both sides changed, by the comparison `comm -12` of `git diff --name-only 788d64d4 712a6a18` and `git diff --name-only 788d64d4 809dce22`. #523 changed the paragraph opening **The broad gate is not yours, and its label is.**, which now cites contract rule 22. This work changed *Job*, step 9 of the fix pass and the two paragraphs that name the last close block handed back. The paragraphs are apart, and the merged definition reads as one: no sentence of this work's names `git stash`, a run against older code or rule 22, executed with `git grep -n -i -E "stash|worktree add|seen red|run red"` over this work's prompts and `skills/implement/fix-pass.md`, whose two hits at `:89` and `:100` are text neither side changed. Contract rule 22 and the citations in `skills/verify/SKILL.md` and `agents/crafter.md` contradict no unit of this work's diff and no sentence of its records. The bundle's case files ran after the merge and passed, executed.

What matched: H4's sentence of S15 for each pass and each chain, read against the four cases that pin it (`chain-judgments.test.ts:228-246`, `comment-stages.test.ts:145-170`, `chain-command-stages.test.ts:355-363`, `chain-command-comments.test.ts:152-160`). Read.

What matched: the closing memo's `## Not verified`. The broad gate stays `unverified` with the orchestrator as its answerer, and the real-path run of S1 and S2 stays with the orchestrator, as the *Verified by* cell of phase 2 gives it. Both labels are honest. Read at `gaps.md:7-9`.

The S15 sentence is built twice, in `build-stages.ts:502` and `comment-stages.ts:134`, and each copy is pinned by its own cases, so a change of one copy reads as no change of the other; this is a note for whoever next edits either recorder, and no finding.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the daemon's run of a chain's stages alone; this work adds the read of `chain/step.ts#failedPass` at two calls, whose logic stands in the order's module, and the fix range does not change the file.

One subject: `apps/desktop/test/chain-command-stages.test.ts` still holds the cases of the chain command's stage subcommands alone; the fix range grows its fix-pass case with the S13 and S15 assertions of the pane's `owed` and `fix-pass`.

One subject: `apps/desktop/test/chain-judgments.test.ts` still holds a chain whose rounds and fix passes are judged; the fix range adds the S15 case under its own "a fix pass held to its record" and moves `refuseOnce` out to `chain-work-item.ts`.

One subject: `apps/desktop/test/chain.test.ts` still holds the logic of the chain's order alone; its growth in this work is one case of `failedPass`, and the fix range does not change it.

One subject: `apps/desktop/test/role-bundle.test.ts` still holds the cases that read the bundle's texts alone; the fix range adds the pin of the round record form's sentence on the settlement's closes.

## Not judged

| What | Location | Who answers |
|---|---|---|
| S1 and S2 on the real path, with a real crafter session on the bundle as the app ships it | `agentory/threads/1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand/gaps.md:9` | the orchestrator, after the last round, as the row names it |
| The suite, the typecheck and `test:app` at `533bb856`: this round ran the seven test files the fix range changed and the bundle's case files, and read the fix pass's narrow set, its `test:app` run and its typecheck as claims | `agentory/threads/1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand/trail/rounds/round-1.md`, the close of finding 2 | the orchestrator, at its runs on the real path and the broad gate |

## Probes

| Command | Result |
|---|---|
| `sh test_tmp_staged.sh` in the scratch folder, once: a throwaway repository with a committed round record, Owlery's text written and staged with `git add`, the committed text written back over the file, then a fix committed with `git add -- feature.txt` and `git commit` | `git status --porcelain=v1` printed `MM trail/rounds/round-1.md` after the write-back; the fix commit carried `feature.txt` and `trail/rounds/round-1.md`, and the record at that commit held one `verdict:` line |
| `sh test_tmp_eol.sh` in the scratch folder, once: round 1's probe written again from its row, a throwaway repository with `*.md text eol=crlf` and a fresh worktree of it | `cmp` printed `DIFFERENT BYTES`, and `git status --porcelain` printed nothing |
| In a clone of `533bb856` in the scratch folder, the write-back of `build-stages.ts#fixPassStage` taken out by an edit, then `node scripts/test-in-electron.mjs test/chain-judgments.test.ts -t "holds the pass to the record as the commit before the pass holds it"` in `apps/desktop`, once | 1 failed and 36 skipped, exit 1: the wait for the chain to rest timed out, with the chain stopped by the S4 refusal at line 12 (`test_tmp_red.log`) |
| `node scripts/test-in-electron.mjs test/chain-answers.test.ts test/chain-prompts.test.ts test/chain-judgments.test.ts test/chain-start.test.ts test/comment-stages.test.ts test/chain-command-stages.test.ts test/chain-command-comments.test.ts` in `apps/desktop` at `533bb856` | 7 files passed, 175 cases passed, exit 0 (`fix-files-run.log`) |
| `node scripts/test-in-electron.mjs test/role-bundle.test.ts test/role-bundle-frame.test.ts test/role-bundle-review.test.ts test/role-bundle-shared-skills.test.ts test/role-bundle-taken.test.ts test/citations.test.ts` in `apps/desktop` at `533bb856` | 6 files passed, 87 cases passed, exit 0 (`bundle-run.log`) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` at the worktree's top | named `daemon-chain-run.ts` (893), `chain-command-stages.test.ts` (951), `chain-judgments.test.ts` (961), `chain.test.ts` (820) and `role-bundle.test.ts` (862), each past the guide of 800, exit 0 |
