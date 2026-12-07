# Phase 1: 1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand

## What this phase found

The phase was built on `ce68b49d`, the committed frame. Its code and cases are `02345c79`, and `a82c1207` adds two assertions to the reader of a pass's closes. `012d60e0` corrects two lines the read of the range found, the opening comment of `chain-answers.test.ts`, which did not name the closes a pass hands back, and the name of the closing kind's case in `record-blocks.test.ts`, which did not name the second `closes:` line it refuses. `<p1>` below is the folder `1796602704-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand/phase-1` of the session's scratchpad, where each command's output stands.

### The frame, judged before the build

The frame holds for *Scope* items 1, 2 and 3 and for H1 and H2, and no `chosen` row or handover departs from what the phase built. Three of its facts were opened before the build.

- G4 (read): `chain/settlement.ts` at `ce68b49d` placed each close block at the end of its finding's section, after its last line that is not blank, refused a finding with no section and one closed already, and read the written text back before giving it.
- G6 (executed): `git grep -n "fixPassRecord" 30658e52 -- apps/desktop/src` names `build-stages.ts`, `comment-stages.ts` and the module that declares it, `chain/answers.ts`.
- G9 (executed): `git show 30658e52:<path> | wc -l` gives 357 lines for `chain/settlement.ts`, 333 for `round-record.ts`, 325 for `chain/answers.ts` and 644 for `record-blocks.ts`, as the frame states. At `a82c1207` they hold 330, 333, 371 and 647, and the new `record-closes.ts` holds 76.

*Removes* names four rows. The phase took the first: the writing of close blocks left `chain/settlement.ts` (its `closedAt`) for `record-closes.ts#withCloses`. The other three, `chain/answers.ts#fixPassRecord`, `#padding` and their cases in `chain-answers.test.ts`, stand at `a82c1207`. `build-stages.ts` and `comment-stages.ts` still call `fixPassRecord`, and *Scope* items 4 and 5, which change those two callers, are phase 2's. Removing it here would break both chains between the phases. This is the order of the plan's phases and no departure, but the crafter of phase 2 owns the three rows.

### Choices taken from `left to the build` rows

The row "The names, arguments and inner shape of the writer and of the answer's reader, and how each is handed the record's reader" was taken so. The proofer of round 1 and the crafter of phase 2 read the result.

- **The writer** is `record-closes.ts#withCloses(text, closes, of, whose)`. A close is `RecordClose`: the finding's number, the `verdict:` value, and the `answer:` and `location:` values, each null where the close holds none. `of` is a `FindingsRecord`: the record's reader, and what a sentence calls the record and one of its findings, as `the round's record` and `finding`. `whose` names whose close blocks a refusal of the written text names, as `the settlement's`. Phase 2 hands the batch's record to it as a `FindingsRecord` whose reader gives each comment as a finding, as `comment-stages.ts#BATCH_READING` does today for `fixPassRecord`.
- **The answer's reader** is `chain/answers.ts#closesOf(answer, findings, of)`. It takes the committed record's findings already read, so the recorder reads the committed record once, and `of` is a `ClosedRecordNames`, what a sentence calls the record and a finding, the round record's where none is given. It gives the closes the lowest finding first.
- **The kind of H1** is `record-blocks.ts#CLOSING_BLOCK`, named `closing`. Its keys are `closes:` and then `CLOSE_BLOCK`'s own keys, taken by reference, so a change of the close kind's keys, shapes or counts changes the pass's kind with it, as H1 asks.

The row "The exact words of each refusal and of each prompt's new lines" was taken so for the refusals of `closesOf`. The prompts are phase 2's. Each refusal names the finding and the rule, and ends with what the pass writes instead, `closesRule`, which is exported so that phase 2 can end the sentence of S4 with it:

- S2: "its answer closes finding 1 twice: a pass hands back one `closes:` block for each open finding it answers and none for a closed one, and it edits no line of the round record"
- S3, a closed finding: "its answer closes finding 2, which the round record closes already: " and the same ending.
- S3, a number the record holds no finding of: "its answer closes finding 9, and the round record holds no finding 9; its open findings are 1, 3 and 4: " and the same ending. Where the record holds one open finding it says "its open finding is 1", and where it holds none, "it holds no open finding".
- A block the block reader refuses: "the reader refuses line 5 of its answer's close: " and the reader's reason, as `blocksOf` words each kind's refusal.

### Decisions settled while building

- **`closes:` takes `[1-9][0-9]*`, as H1 writes it.** The ids of the other answer kinds carry a bound of 15 digits (`record-blocks.ts`, `ID`), which H1 does not state. A finding's heading is read with the same unbounded shape (`round-record.ts`, `FINDING_HEADING`), and both sides become a `Number`, so a number of more than 15 digits reads alike on both. Judged against `frame/design.md` H1.
- **The writer writes an `answer:` line wherever the close holds one, an empty one among them.** The settlement gives its grounds as the answer, an empty text where the orchestrator wrote none, and wrote the line before. An empty `answer:` reads in the close kind's shape `.*`. Judged against S11.
- **The writer sorts the closes by their sections.** The settlement no longer sorts, and the passes of phase 2 hand closes in any order (S5).
- **`closesOf` refuses in this order: a second close of one finding, a close of a closed finding, a number the record holds no finding of.** A block that closes a closed finding twice is refused as closed, at its first block.
- **`closesOf` gives no close for an answer that holds no `closes:` block, and refuses nothing for it.** S6 is the recorder's stop of a pass that leaves a finding open, which phase 2 builds.
- **The settlement's refusals keep their sentences.** "the round's record holds no section of finding 3", "finding 2 of the round's record is closed already" and "the reader refuses line N of the round's record with the settlement's close blocks: " are now the writer's, given the settlement's names. The cases of `chain-settlement.test.ts` that pin them stand unchanged.

### S11: the settlement's close blocks

The settlement's cases stand unchanged and pass at `02345c79` (executed, `<p1>/green.log`). The writer keeps `closedAt`'s steps: the split of the lines, the line end read from the record, the walk up over blank lines, the line end added to a last line that has none, the block's assembly and the splice after one blank line. One step changed: the `answer:` and `location:` lines are written only where the close holds them. The settlement gives every close an answer and no location, so it writes the same two lines as before.

### Seen red

- The three test files ran at the tree with the new cases written and no code (executed, `<p1>/red.log`). The case of `record-blocks.test.ts` failed on reading `opener` of an undefined `CLOSING_BLOCK`. `record-closes.test.ts` failed to import its module. The four cases of `chain-answers.test.ts` under "a pass's closes in its answer" failed with `closesOf is not a function`. Each unit did not exist, so each red is the unit's absence.
- The assertions of `a82c1207`, one open finding and none, passed against `02345c79`'s code. Mutants 8 and 9 of `<p1>/mutate-answers.txt` show them red.

### Mutation

Each run used `agentic mutate` after the commits it reads, one call for each file, with `--bail 1` in `--tests`, and each file was restored from the command's copy (executed). A batch prints each mutant's verdict and none of the cases' lines, so one mutant was also run alone.

- `src/daemon/record-closes.ts` against `test/record-closes.test.ts`, 10 mutants, 10 red (`<p1>/mutate-closes.txt`): the guard of a missing section, the guard of a closed finding, the sort reversed, the walk over blank lines, the line end added to a last line, the line end fixed to a line feed, an empty answer dropped, `location:` before `answer:`, the read of the written text, and the blank line before a block. The empty answer, run alone, failed on the case that opens "writes only the lines a close holds" (`<p1>/mutate-closes-answer.txt`).
- `src/daemon/chain/answers.ts` against `test/chain-answers.test.ts`, 10 mutants, 10 red (`<p1>/mutate-answers.txt`): each of the three refusals removed, the sort removed, an absent answer and an absent location read as empty, the open findings filtered the other way, the count's verb swapped, the sentence of no open finding never taken, and the record's name dropped from `closesRule`.
- `src/daemon/record-blocks.ts` against `test/record-blocks.test.ts`, 4 mutants, 4 red (`<p1>/mutate-blocks.txt`): `closes:` taking a 0 or a leading zero, `closes:` of any number, the close kind's last key left out, and the kind named `close`.
- `src/daemon/chain/settlement.ts` against `test/chain-settlement.test.ts`, 4 mutants, 4 red (`<p1>/mutate-settlement.txt`): the eager write with the id `1` removed, a finding left to fix closed too, the grounds dropped from the answer, and the decision's id fixed at `1`.

### The set the phase ran

The listing and the runs of the set below ran at `a82c1207`, one command at a time. `012d60e0` changes a comment and a case's name alone, and after it `chain-answers.test.ts` and `record-blocks.test.ts` ran again, 51 cases passing, with `pnpm run typecheck` exiting 0 (executed, `<p1>/after-read.log`).

- **The listing.** `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed, `apps/desktop/src/daemon/record-blocks.ts`, `record-closes.ts`, `chain/answers.ts`, `chain/settlement.ts` and `round-record.ts`, and the three test files it changed, printed 177 test files (executed, `<p1>/reading.txt`): 30 of the layer `logic`, 53 of `process`, 73 of `pty` and 21 of `app`. Among them stand `file-sizes.test.ts` and `citations.test.ts`.
- **The files that are not built-app files.** `node scripts/test-in-electron.mjs` over the 156 of them, in `apps/desktop` (executed, `<p1>/set-other.log`): 154 files passed and 2 were skipped, 2558 cases passed and 5 were skipped, exit 0.
- **The built-app files.** The *Verified by* cell names `pnpm --filter @owlery/desktop run test` over the listing alone. `docs/testing.md` *The runs of a work item* has a phase that changed what the built app is built from run every built-app file in one batch with `OWLERY_BACKGROUND=1 pnpm run test:app`, since a built-app file reads the built app and no import names it, and `apps/desktop/src/` is such a path. That command is the one the cell does not name. It ran in `apps/desktop` (executed, `<p1>/set-app.log`): 37 files passed, 3 were skipped and 1 failed, exit 1. The failed file, `menu-dialogs.test.ts`, is none of the 177 the listing prints, and its case "names in the removal's dialog each work item of the repository and each running session" failed at `menu-dialogs.test.ts:692`, which reads the removal dialog's checkboxes after a second click on `#remove-delete` and found the first click's state, `[true, false, false, false]`. The phase changed nothing the renderer draws. The file then ran alone, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/menu-dialogs.test.ts`, and passed with 16 cases (executed, `<p1>/menu-alone.log`). So it failed in one run of two, and this phase does not chase it.
- **The typecheck.** `pnpm run typecheck` in `apps/desktop` exited 0 at `02345c79`, at `a82c1207` and at `012d60e0` (executed).
- **The citations.** `node apps/desktop/scripts/citations.mjs` at the top printed "Each citation of a unit names a file that declares it." and exited 0 on the code `02345c79` then committed, before the commit (executed). `citations.test.ts` passed in the run of the 156 files.

The phase delivers no promise of the issue, so no run on the real path is owed in it, as its *Verified by* cell states.
