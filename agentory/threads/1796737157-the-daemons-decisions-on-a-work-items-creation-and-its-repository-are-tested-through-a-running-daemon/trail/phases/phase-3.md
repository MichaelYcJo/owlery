# Phase 3: 1796737157-the-daemons-decisions-on-a-work-items-creation-and-its-repository-are-tested-through-a-running-daemon

## What this phase found

The phase started from `cab89b7b`, which follows phase 2's last build commit `ae5116d9` with phase 2's record, its Status cell and its row of `gaps.md` alone (`git diff --stat ae5116d9 cab89b7b` printed `trail/phases/phase-2.md`, `frame/plan.md` and `gaps.md`). Its build commits are `753e9561`, and `7ef6d5f2`, which corrects two comments the read of the range found (*Runs of the phase*).

**The frame holds, with the one departure below (read).** *Scope* items 3 and 4 to 7, A1 to A6, H1 and H2 hold for what the phase built. No rule's `check:` line names `work-item-start.test.ts` (G9), so the phase adds no operation to `## Rule changes`. The chosen rows of `frame/plan.md` *Alternatives considered* that phase 3 meets are built as stated:

- `WorkItemsSubject.whyNoRun` keeps its name and signature, so `daemon.ts` and the subjects that call it are unchanged.
- `PanesSubject.start` reads the kinds that continue, then the account, then `whyNoRun`, then the store's worktree, as it read them before, and keeps the session's start, the `started` answer and the inbox after it.
- `whyNoRun` reads the folder only where the store, the archive and the delete leave the work item runnable.

The departure is G5's sort of "answers a start that asks a kind that", which the phase sorts `cut` and not `moved`.

### The split

**`apps/desktop/src/daemon/work-item-start.ts` decides whether something starts in a work item.** It exports two functions:

- `whyNothingStarts(workItemId, workItem, reads)` returns why nothing starts in a work item, or null. It is handed the stored work item as a value, the sets of archives and deletes under way, and the read of a folder as a function, which it calls last. `WorkItemsSubject.whyNoRun` hands it `existsSync`.
- `startAsked(message, reads)` returns the work item, whether the start continues the latest conversation, and the pane's own account, or throws its first refusal. It is handed `continues`, `accountSetting` and `whyNoRun` as functions, and calls each where `PanesSubject.start` called it before.

The names and the shapes are choices under the `left to the build` row of `frame/plan.md` *Alternatives considered* on the names, the arguments and the shape of the values. `startAsked` follows phase 1's `creationAsked` and phase 2's `repositorySettings`: each refusal is thrown, and its message is the sentence the client is sent. `PanesSubject.start` now holds one `try` around the call, where before it held one around the read of the account alone. Each refusal it sent before is sent from that `catch` with the same `requestId` and message. `whyNothingStarts` returns its reason, as `whyNoRun` did, because the subjects that call `whyNoRun` read a string or null.

**`PanesSubject.start` reads the worktree from the store itself after the decision.** Before this phase it read it through `worktreeFor`, which called `whyNoRun` again. `worktreeFor` stays as it was for `runSetup`, which is #1054's part (G1). The worktree is read in the same place, after `whyNoRun`, and a start whose `whyNoRun` is null finds its work item in the store, so the `undefined` arm that returns with no answer is kept and reached as before (read).

**The comments that stood inside `whyNoRun` moved into `whyNothingStarts`'s docstring.** They give the grounds of each arm: an archive ends the sessions, a delete's git is about to remove the folder, and a person can remove a folder by hand. `whyNoRun`'s docstring cites `work-item-start.ts#whyNothingStarts`. The other citations of `daemon-work-items.ts#WorkItemsSubject.whyNoRun` in the tree still name a method its file declares, and `node apps/desktop/scripts/citations.mjs` read each of them (*Runs of the phase*).

**The header comments of `daemon-creation.test.ts` and `daemon-creation-panes.test.ts` name `work-item-start.test.ts`.** The cut case "answers a start that asks a kind that" keeps its title. This is a choice under the `left to the build` row on titles.

### H1: the sorting record of the phase

#### `apps/desktop/test/daemon-creation.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses a start that names no work item" | moved | `work-item-start.test.ts` (`logic`) | `apps/desktop/src/daemon/work-item-start.ts#startAsked` | The call holds each start that names no work item, one that asks to continue and an id that is no number among them, and that the decision reads nothing after it. That `start` sends a refusal and starts no session is the kept case's fact below. |
| "answers a start that asks a kind that" | cut | `daemon-creation.test.ts` (`daemon`); `work-item-start.test.ts` (`logic`) | `apps/desktop/src/daemon/work-item-start.ts#startAsked` | The call holds the sentence, and that a refused kind leaves the account and the work item unread. What stays is that the daemon hands the decision its own kinds: `PanesSubject.continues` reads the kinds the options offer, and no other case reaches it through a refusal. The case now runs on a daemon with no work item, since the decision reads the kinds before the work item. |
| "answers a start that names a work item" | kept | `daemon-creation.test.ts` (`daemon`) | - | The start's refused arm end to end: `whyNoRun`'s sentence is sent, and no session is listed. The sentence is a call of `work-item-start.ts#whyNothingStarts` besides. |
| "answers a start in a work item whose" | moved | `work-item-start.test.ts` (`logic`) | `apps/desktop/src/daemon/work-item-start.ts#whyNothingStarts` | The call holds the folder that does not stand, with the folder read last and only there. That `whyNoRun` hands it `existsSync` is read through the daemon by the cases that refuse an act in a work item whose folder is gone, `daemon-hand-git.test.ts` "refuses staging in a work item whose folder is gone" among them, which a mutant shows (*Seen red and mutation*). |

The cases of `work-item-start.test.ts` also hold `whyNoRun`'s two arms that no row of G5 reads: an archived work item, or one an archive is under way for, and a work item a delete is under way for.

### Departures from the frame

- **G5 sorts "answers a start that asks a kind that" `moved`; the phase sorts it `cut`.** G5's grounds say that the refusal is the start's, from the message and the kinds offered. `startAsked` is handed whether a kind continues as a function, so `work-item-start.test.ts` stands in for the kinds. The kinds the daemon offers are read by `PanesSubject.continues`, over the options' `paneKinds`. `grep -rn "continues no conversation" test/ src/` in `apps/desktop`, at the tree `753e9561` committed, printed that sentence in `daemon-creation.test.ts`, `work-item-start.test.ts` and `work-item-start.ts` alone, beside a title of `pane-kinds.test.ts`. So, by that search, moving the case whole would leave the refusal of the daemon's own kinds with no case, and a `continues` that answers true for every kind would fail no case the search found (read). The mutant `continues: (kind) => this.continues(kind)` to `continues: () => true` in `daemon-panes.ts` is red against `daemon-creation.test.ts` at `753e9561`. The case no longer builds a work item: it runs on `daemon()` with no world, as the kept case beside it does. So `daemon-creation.test.ts` no longer builds `paneWorkWorld`, and imports neither `daemonWithWorkItem` nor `world`. Phase 1 departed from G5 on the same ground, for the relative folder `"."` (`trail/phases/phase-1.md` *Departures from the frame*).

### Seen red and mutation

- **`work-item-start.test.ts` was seen red case by case through `agentic mutate` at `753e9561`.** The module does not exist before `753e9561`, so against the old code every case fails at the import and none on its guard. Instead, 20 guards of the two functions were each taken out once. The command was `agentic mutate <apps/desktop>/src/daemon/work-item-start.ts --cwd=<apps/desktop> --tests="node scripts/test-in-electron.mjs test/work-item-start.test.ts --bail=1"`, with 20 `--replace` pairs. It printed `20 mutants, 20 red, 0 SURVIVED, 0 with no verdict` (executed). The mutants take out:
  - in `whyNothingStarts`: the arm of a work item the store does not hold, and the id its sentence names; the archive's time and the archive under way, each alone; the delete under way; the folder's read; a read of the folder moved before the archive's arm; the archive's arm placed after the delete's; and the null where something can start;
  - in `startAsked`: the check that the work item is a number; `true` alone as a request to continue; the condition that the start asks to continue, and the read of the kinds, each alone; the kind asked, read as Claude Code's; `?? null` for no account; the account asked, read as none; a read of `whyNoRun` moved before the kinds and the account; the refusal of a reason; the id `whyNoRun` is asked for; and the returned request to continue.
- **Three mutants of the subjects' calls were run against the daemon's cases at `753e9561` (executed).** Each printed red.
  - `agentic mutate <apps/desktop>/src/daemon/daemon-panes.ts --cwd=<apps/desktop> --tests="node scripts/test-in-electron.mjs test/daemon-creation.test.ts --bail=1"`, with two pairs, printed `2 mutants, 2 red, 0 SURVIVED, 0 with no verdict`. `continues: () => true` is the departure's ground above. `whyNoRun: () => null` took out the reason the kept case "answers a start that names a work item" reads, and its run took 33.9 s against the baseline's 7.2 s, as the case waited for an error that was never sent.
  - `agentic mutate <apps/desktop>/src/daemon/daemon-work-items.ts --cwd=<apps/desktop> --tests="node scripts/test-in-electron.mjs test/daemon-hand-git.test.ts --bail=1"`, with `folderStands: existsSync` to `folderStands: () => true`, printed red. Its failing line was `daemon-hand-git.test.ts:95`, which expected the folder's sentence and received `Nothing was staged: spawn git ENOENT.`
- **The guards no mutant took out (read):**
  - in `whyNothingStarts`: the text of the archive's, the delete's and the folder's sentences, the id each of `archiving.has` and `deleting.has` is asked for, and the folder `folderStands` is handed;
  - in `startAsked`: the text of the two refusals it writes itself, the account's returned value as `own`, and the `workItemId` returned;
  - in `PanesSubject.start`: the call `accountSetting: (value) => this.accountsSubject.accountSetting(value)`. `daemon-accounts-panes.test.ts` refuses a start under an account the daemon does not keep, with the sentence `No account 9 is kept.`, and it passed in the set run below.
  - Each `logic` case compares these with `toEqual` against the whole value, the whole sentence or the whole list of reads. No mutant ran against them, so this record claims nothing of them beyond those comparisons.

### H2: the time of each test file the phase changed (executed)

Each file ran alone, with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. The time is the launcher's report line for the file's layer. The load is the 1-minute figure of `sysctl -n vm.loadavg`, read just before each run, a figure only.

- **Before 1** ran at `cab89b7b` before any edit.
- **Before 2** ran the code of `cab89b7b` again for `daemon-creation.test.ts`, after the set run below. The phase's two source files and two changed test files were restored to it through a scratch index in this worktree, and restored to HEAD after. `git status --porcelain` printed nothing before and after.
- **After 1** ran at `753e9561` just after the set run, and **after 2** ran at `753e9561` after before 2, while other worktrees' suites loaded the machine.

| File | Load, before 1 | Before 1, s | Load, before 2 | Before 2, s | Load, after 1 | After 1, s | Load, after 2 | After 2, s |
|---|---|---|---|---|---|---|---|---|
| `daemon-creation.test.ts` | 3.43 | 7.2 (21 tests) | 20.72 | 11.1 (21 tests) | 16.90 | 6.9 (19 tests) | 29.71 | 10.3 (19 tests) |
| `daemon-creation-panes.test.ts` | 3.20 | 2.0 | - | - | 15.68 | 2.2 | - | - |
| `work-item-start.test.ts` (new) | - | - | - | - | 15.68 | 0.0 | - | - |

| Source file | Lines at `cab89b7b` | Lines at `753e9561` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-panes.ts` | 849 | 841 |
| `apps/desktop/src/daemon/daemon-work-items.ts` | 664 | 657 |
| `apps/desktop/src/daemon/work-item-start.ts` (new) | - | 92 |

The two runs of the same code before the change differ by 3.9 s, at loads of 3.43 and 20.72. `daemon-creation.test.ts` lost two cases and its one world, and its runs after differ from those before by 0.3 s and 0.8 s, each at a higher load than the run it is set against. Those differences are inside the spread of one tree's runs, so the phase claims no saving. `daemon-creation-panes.test.ts` changed in its header comment alone.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`.

- **The listed files.** `node apps/desktop/scripts/tests-reading.mjs` over the six paths `753e9561` changed listed 151 test files: 6 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`.
  - The run took the 107 files outside `app`, with `layers.test.ts` and `reach-guard.test.ts`, which read every file of `apps/desktop/test/`, where the phase added one.
  - The command was `node scripts/test-in-electron.mjs <109 files>` at `753e9561`. It exited 0, with 109 files and 1,077 tests passed, at a load of 4.39 before and 19.34 after. It printed three `daemon` files past their budget, `chain-judgments.test.ts`, `chain-pull-request.test.ts` and `chain-start.test.ts`, which the phase did not change.
  - The files the cell names are among them: `work-item-start.test.ts`, `daemon-creation.test.ts`, `daemon-creation-panes.test.ts`, `citations.test.ts` and `file-sizes.test.ts`.
  - The 44 built-app files did not run (`gaps.md` *Not verified*).
- **The cases of *Scope* item 6.**
  - In `daemon-creation.test.ts` and `daemon-creation-panes.test.ts`, they passed before at `cab89b7b` and after at `753e9561`, in H2's runs. They include the two cases phase 3's *Verified by* cell names for A1: "answers a start that names a work item it does not hold", and "starts a pane in the worktree of the work item the start message names", which started a `/bin/sh` pane's process in a real worktree and read its folder from the pane's output.
  - In `daemon-creation-issues.test.ts`, `daemon-repositories.test.ts` and `daemon-route-work-item.test.ts`, they passed before at `cab89b7b`'s code, through the scratch index of H2, with 21, 18 and 11 tests in one command, at a load of 29.53. They passed after in the set run.
- **The slowed runs.** `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>` passed for both changed files of the layers `daemon` and `pty`. `daemon-creation.test.ts` ran 19 tests in 15.2 s, and `daemon-creation-panes.test.ts` 7 tests in 11.5 s, at `753e9561`.
- **The typecheck.** `pnpm run typecheck` in `apps/desktop` exited 0 at the tree `753e9561` committed. No lint or format command is configured.
- **The citations.** `node apps/desktop/scripts/citations.mjs`, from the repository's top, exited 0 at the tree `753e9561` committed: "Each citation of a unit names a file that declares it."
- **After `7ef6d5f2`.** That commit changes two comments: `StartReads.accountSetting`'s docstring in `work-item-start.ts`, which had called a null account System default where `startAsked` takes it for none, and the comment in `PanesSubject.start`, which had dropped "where it names one". At its tree, `pnpm run typecheck` exited 0, `node scripts/test-in-electron.mjs test/work-item-start.test.ts test/daemon-creation.test.ts` passed 2 files and 30 tests, and `node apps/desktop/scripts/citations.mjs` exited 0.
- **The broad gate** was not run. It is the orchestrator's.
