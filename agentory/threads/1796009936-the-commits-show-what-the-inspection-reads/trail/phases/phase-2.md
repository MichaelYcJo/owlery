# Phase 2: 1796009936-the-commits-show-what-the-inspection-reads

## What this phase found

**The frame holds for *Scope* items 7 to 14.** Every reader the frame names stands at `8bd494d2`, the head the phase began at: `inspection-sheet-records.ts#roundFiles`, `#lapsedByOf` and `#backRecords`, `chain-records.ts#lastRun` and `#lastVerdict`, `worktrees.ts#commitNamed` and `#firstCommitOutside`, and `daemon.ts#readBranch`, `#inspectionOf` and `#workItemOf`. `last-look.ts#lookOf` names the fields it keeps, so it keeps no `commitMarks` and needed no change. The line numbers of *Grounding* have moved since `ffeb4a1b`, and no coordinate names a function that is gone.

**The marks and the lines stand in one element, `.tail`, in the row's grid area `counts`.** *Scope* item 11 puts the marks after the subject and before the counts. A grid column of their own would hold a column gap on every commit's row, those with no mark among them, so every subject would lose that width. With one element, a row with no mark is laid out as before. In the preview the element is a flex row. In the view's facts column it spans the row's second line and wraps. Judged against `docs/design.md` row *A row of a list of records*, which this phase writes.

**`commitsNamed` asks no name that holds a line's end, and refuses a reply of another length.** A name with a line's end would be two lines of `cat-file`'s input. Each line after it would then answer the name before it, so the name is given null and not asked. The function also throws where git prints another count of lines than it was asked. Each name is asked once, and no name asks git nothing. The frame's interface gives none of the three. Grounds: `skills/core/SKILL.md` *The rule a mechanism is kept against* has a script read a reply only where it reads it exactly.

**`commitMarks` takes the lapse's commit as `firstCommitOutside` gives it.** That function prints `%H`, so the commit is whole, and resolving it again would cost a name in the batch for nothing. The other files `commitMarks` reads are read at once, one git process each, where `backRecords` reads them one after another. The count of processes is the one `frame/plan.md` *Technical context* states.

**`shared/inspection-sheet.ts#joined` is now exported, and `view.ts` joins the rounds with it.** The rounds' words, "Rounds 3 and 4" and "Rounds 1, 2 and 3", are the sentence-list join that function already gives the sheet. Grounds: `skills/core/SKILL.md` *The rule a mechanism is kept against*: a fact has one source.

**`CommitLine.marks` holds the type `CommitLineMark`, an interface of `view.ts`.** It has the four fields `frame/design.md` *Data & interfaces* gives inline. `shared.ts` reads the type by its name.

**Each mark is `role="img"` with its whole words as its `aria-label` and its `title`.** A screen reader then reads "The inspection cleared this commit" in place of the word "Cleared". The inspection's place inside the verdict's mark is presentational there, and its own words stand in its `title`, which a pointer on the place shows. Judged against *Scope* item 10 and `docs/design.md` *Principles* 4.

**"Lapsed it" is at weight 600, and `docs/design.md` names that number.** *Scope* item 11 says "the heavier weight". The page's only named heavier weight, `--weight-changed`, is the weight of a changed work item's title, and its comment says it sets the width of a title's box. Weight 600 is the one `.caption` and `.state-words` use.

**A verdict's mark carries the inspection's place where the commit it names starts with `WorkItem.inspection.commit`.** The inspection names its commit whole where the repository holds it, and the mark's commit is whole by then, so the test is equality there. A prefix test also holds a short name.

**The reading the daemon keeps for a branch gains `marks`.** A work item created on a new branch at its base commit is kept with `marks: []`, as it is with no inspection. `#workItemOf` sends `commitMarks` only where the reading holds a mark, so a work item with no records is sent as before, and no case that compares a whole work item changed.

**`docs/design.md` and `docs/design.ko.md` are written in this phase, rows *A row of a list of records* and *The inspection's place*.** The second row now names the commit's row as one more place the inspection's place stands. `shared.ts#markPlace`'s docstring names it too (`6a90a7ec`). The read of the range found the comment on `Daemon#branches` still listing what it keeps without the marks, and `a19908f8` adds them.

**Seen red.** All new cases were written over `8bd494d2` with `src/shared/protocol.ts`'s two types alone, before any code. `node scripts/test-in-electron.mjs test/inspection-sheet-records.test.ts test/worktrees.test.ts` failed 4 of 137 cases: the three new cases of `commitMarks` and the new case of `commitsNamed`, each on `TypeError: … is not a function`. `node scripts/test-in-electron.mjs test/view.test.ts` failed 3 of 687 cases. The two new cases of the marks failed on `expected [ undefined, undefined, undefined ]` and `expected undefined`. The first case of `commitLines`, which now reads `marks: []`, failed on its sixth field. The new case of `test/daemon-inbox.test.ts` was shown red by the mutants D1 to D3 below, each with only its guard removed. The changed cases of `test/approval-line.test.ts` ran neither red nor green: `gaps.md` *Not verified* names them.

**Mutation.** `agentic mutate` at `35f9db52`, one command for each pair, gave 18 red and 0 survived.

- `src/daemon/worktrees.ts`, under the case of `commitsNamed`:
  - W1: a name of no commit given the object git printed;
  - W2: the guard on a line's end removed, red on `git printed 6 lines for 5 names asked of it`;
  - W3: the return for no name removed.
- `src/daemon/inspection-sheet-records.ts`, under the three cases of `commitMarks`:
  - R1: a round whose name resolves to none still marked;
  - R2: the gate's mark dropped;
  - R3: the verdict's word fixed at `cleared`;
  - R4: the lapse's mark dropped.
- `src/daemon/chain-records.ts`, under the same cases:
  - R5: `lastRun`'s refusal guard removed, red on the refused gate record's mark. So the case pins that a refused `trail/gate.md` marks nothing, apart from the refused `inspection.md` beside it.
- `src/renderer/view.ts`, under the cases of `commitLines`:
  - V1: the rounds' sort removed;
  - V2: "Round" never singular;
  - V3: a whole commit matched by equality with the short hash;
  - V4: the place on every verdict's mark;
  - V5, V6 and V7: the gate's words, a withheld verdict's whole words and the lapse's words changed.
- `src/daemon/daemon.ts`, under the new case of `test/daemon-inbox.test.ts`:
  - D1: `commitMarks` not sent, red on the case's wait;
  - D2: an empty list sent, red on `expected true to be false`;
  - D3: the marks read with no inspection, red on the lapse's mark.

The units that only the built-app cases read had no mutation run, since no built-app run could start (`gaps.md`). Those units are `shared.ts#commitTail` and the rules of `.tail` and `.commit-mark` in `index.html`.

**The phase boundary's runs, at `35f9db52`.** Each command ran in `apps/desktop` under `caffeinate -s -i`.

- `node scripts/test-in-electron.mjs test/view.test.ts test/inspection-sheet.test.ts test/last-look.test.ts test/themes.test.ts test/chain-records.test.ts test/refresh.test.ts` passed 748 of 748 cases in 6 files.
- `node scripts/test-in-electron.mjs test/inspection-sheet-records.test.ts test/worktrees.test.ts test/inspection-state.test.ts` passed 152 of 152 cases in 3 files.
- `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts` alone passed 117 of 117 cases.

**Files of the set that the *Verified by* cell does not name.** They read a path the phase changed, and each ran under its layer's command.

- `test/pull-request.test.ts` imports `src/shared/inspection-sheet.ts`. Its command is the layer `process`'s, `node scripts/test-in-electron.mjs test/pull-request.test.ts`, and it passed 40 of 40 cases.
- Six files import `src/daemon/daemon.ts` and are no file the cell names: `test/daemon-work-items.test.ts`, `test/daemon-word.test.ts`, `test/daemon.test.ts`, `test/gate.test.ts`, `test/chain-pull-request.test.ts` and `test/accounts.test.ts`. Their command is the layer `pty`'s, `node scripts/test-in-electron.mjs` with the six files, and it passed 470 of 470 cases.
- Other files read `daemon.ts` or `worktrees.ts` through `test/chain-run.ts` or `test/daemon-run.ts`. `git grep -l -e chain-run -e daemon-run -- apps/desktop/test` lists every file that names either helper. The files it lists that no command above ran were not run, and `gaps.md` names them for the broad gate.
- The built-app files that read `view.ts` or `daemon.ts` belong to `OWLERY_BACKGROUND=1 pnpm run test:app`, which the cell names, and that run is in `gaps.md`.

From the repository's top, `node scripts/documents-check.mjs` exited 0 and printed "The documents' leg passed: 8 documents, each with its Korean twin."

**The typecheck of the changed files alone.** `tsc -p` over a config under the phase's scratch directory exited 0 at `35f9db52`, at `6a90a7ec` and at `a19908f8`. The config extends `apps/desktop/tsconfig.json`. It lists `renderer.ts`, which declares `window.owlery`, the seven changed source modules and the five changed test files. This is no run of the repository's typecheck, which is the broad gate's.

**For phase 3.** The screenshot scene's lapsed work item is made by `chain-run.ts#commitInspection`, which writes `trail/gate.md`. So its view shows four marks: "Round 1" on the routing's commit; "Gate passed" and "Cleared" with the parted place on the cleared commit; and "Lapsed it" on the commit that changes `avatars.ts`. A wait can read them as `#view-detail section.commits .commit-mark`, each mark's words in its text, its whole words in its `title`, and the place as `.commit-mark .mark[data-inspection]`.
