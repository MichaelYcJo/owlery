# Review round 1: 1797057458-every-new-work-item-waits-for-its-whole-setup

```iadd
target: 78d904c1 against origin/release/v0.7.0
```

This is the first round, so no fact is carried from an earlier one. Every reading below was taken at the target, in a clone of the branch made with `git clone --no-local`. That clone had its own `pnpm install`, which ran under the session's lock on the heavy command `install`.

## Findings

### 1. The verdict "The bar fails" holds only at the light load the runs met, and the measurement grounds that load did not matter on a sentence that cannot fail

```iadd
severity: must
kind: frame gap
location: `apps/desktop/measurements/ready-worktree.md:96`, `apps/desktop/measurements/ready-worktree.md:7`, `apps/desktop/measurements/ready-worktree.md:3`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/changelog.md:6`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md:25`
evidence: executed `node test_tmp_sample.mjs <round scratch> <install lock> round` and `node test_tmp_sample.mjs <round scratch> <install lock> b` in the round's scratch folder (rows of `## Probes`); read `apps/desktop/measurements/ready-worktree.md:18`, `apps/desktop/measurements/ready-worktree.md:53-61`, `apps/desktop/measurements/ready-worktree.md:96`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md:25`
```

Why it matters: the verdict is this work item's only product. The orchestrator acts on it to leave five phases unbuilt, and the release notes repeat it (`changelog.md:6`). It compares kind B, a creation that copies the install and then runs `pnpm install`, with the take, git's `worktree unlock` and `worktree move`. Only kind B gets longer as the machine gets busier.

- In the measurement, every run met a 1-minute load average between 2.63 and 5.29 on 12 cores (`ready-worktree.md:18`, `:53-61`). Kind B took 3,748 to 3,895 ms.
- In this round's probe, one sample of each kind ran at loads that another work item's runs put on the same Mac. Kind B took 4,543 ms and 4,669 ms at a load of about 11. It took 5,626 ms at a load of about 17.5: a copy of 2,785 ms against 1,729 to 1,823 ms, and a setup command of 2,588 ms against 1,878 to 1,970 ms. The take at that load took 42 ms.
- The difference at load 17.5 is therefore 5,584 ms, which is over the bar of 5,000 ms. It is 5,395 ms with that round's walk of 189 ms taken off. At load 11 the difference stays under the bar, at about 4.5 s.

These are three samples, a probe and not a proof. Still, they put the point where the verdict flips inside the range of loads this Mac carries while the release's other work items run. `CLAUDE.md` *Work items across sessions and machines* has the orchestrator run those work items side by side, so a person often presses "New work item" while other work runs.

The measurement rules this out with `ready-worktree.md:96`: "no run's time stands outside its kind's spread in the direction of the load". A kind's spread is its longest run less its shortest, so no run of a kind can stand outside it. The sentence cannot fail, and it says nothing about load. `trail/phases/phase-1.md` gives the same sentence as its ground for "No run was made again for the load".

The frame leaves the choice open. The bar's `chosen` row (`frame/plan.md:25`) names the limits outside the repository that bound its numbers: the user's pnpm store, the Mac's one heavy turn and the free disk. It names no machine load and no load band for the runs. `CLAUDE.md` *Framing and research* asks for each such limit to be named beside the rule that sets the number, and it names a machine's cores among them. So the frame neither decides nor leaves to the build the load at which the five runs of each kind stand for a person's press. The build ran at whatever load the machine had, and the orchestrator, the reader of the verdict, breaks on that choice. No correction row answers it at the target.

The choice the frame leaves open, for the orchestrator's correction row or a framer:

```text
Which machine load the bar is decided at. Phase 1 compares kind B with the take.
Kind B grows with the machine's load and the take does not, so the verdict
depends on that load. One of these, or another, has to be stated in the frame:
  (a) The verdict is stated for the load band the runs met, and the band is
      named beside the bar as a limit outside the repository. Q1 then weighs
      a busier machine.
  (b) Five more runs each of kind B and of the take, at the load a release
      run puts on this Mac (another work item's suite running beside them),
      and the bar decided at each band.
  (c) The bar is decided at the heavier band, the one a person's press meets
      while other work items run.
Under each of them, ready-worktree.md:96 states what the runs show of the
load in place of a sentence that cannot fail, and changelog.md:6 states the
band its numbers were taken at.
```

```iadd
verdict: fixed 38ed8adf
answer: Built to H8 of `frame/design.md` (fold `c8e5c791`). The measurement's opening and the verdict that opens `## Before the build` now state the band, a 1-minute load of 2.63 to 5.29 on 12 cores, and the verdict says the runs tell nothing of a heavier load. The sentence at line 96 that could not fail is gone; in its place line 96 states what the tables show within the band (kind B's runs at loads 4.59 to 5.29 took 3,863 to 3,895 ms against 3,748 and 3,844 ms at 3.17 and 3.51, the take 23 to 29 ms throughout) and that no timed run began above 5.54. *The limits outside the repository* (line 100) names the band as the limit beside the bar, gives the round's three samples of kind B and its take with the load before each and each step's time, and one sentence on why the bar is not decided near 17.5, citing no work item record. The title drops "and after" (line 1). `changelog.md`'s take item names the band. `gaps.md` *Not done* (line 12) cites the fold's row of the load beside the bar's verdict. `trail/phases/phase-1.md:27`, the paragraph opening "No run was made again for the load", says "as the measurement states" of the sentence this fix removed; it stays as the phase's record of `41445f71`, and HEAD holds line 96 above in its place, as the second correction row of `frame/plan.md` *Judgments of the run* says. `node scripts/test-in-electron.mjs test/citations.test.ts` in `apps/desktop`, the one file `tests-reading.mjs` prints for the measurement, passed 15 of 15 at `38ed8adf`.
location: `apps/desktop/measurements/ready-worktree.md:1`, `apps/desktop/measurements/ready-worktree.md:100`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/gaps.md:12`
```

### 2. The frame still states the keeper as this pull request's work, and the settle and `agentic pr-body` read those parts as written

```iadd
severity: must
kind: acted-on record
location: `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/design.md:108-167`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/design.md:169-172`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md:70-74`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md:76-82`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md:84-90`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/design.md:44-51`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/design.md:68-84`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/design.md:86`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/design.md:92-98`, `apps/desktop/measurements/ready-worktree.md:1`
evidence: read `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/design.md:108-172`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md:70-96`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/gaps.md:9-11`; executed `git diff --stat origin/release/v0.7.0...78d904c1`, which lists no file under `apps/desktop/src`, `apps/desktop/test` or `docs`, and `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.7.0 --root <the branch worktree> --worktree`, which refuses the check lines at `frame/design.md:144`, `:149`, `:154` and `:159`
```

Why it matters: at the target, the work stops at phase 1. `gaps.md` *Not done* says phases 2 to 6 are not built, and the pull request carries the measurement alone with no `Closes`. The frame's parts that a script reads still describe a keeper this pull request does not hold:

- `frame/design.md` `## Rule changes` holds six operations that write the keeper, the place `ready` and the repository setting into `docs/architecture.md`, `docs/product.md`, `docs/design.md` and their Korean versions. Each `check:` line names `apps/desktop/test/ready-worktree.test.ts` or `apps/desktop/test/ready-setup-run.test.ts`, and the diff makes neither file. `skills/settle/scripts/rule_changes.py` reads this section and no correction row (the plugin's `skills/implement/orchestration.md` *A decision made after the frame is committed stands as a correction row*). The settle would then write rules for a mechanism the tree does not have, with check targets that do not exist. The plugin's `docs/checks/the-pull-request-check.md` notes that a section first read at the settle has "no pull request left to fix it in". The chain check run on this record already refuses the four check lines, at `frame/design.md:144`, `:149`, `:154` and `:159`. Each refusal reads like the one at line 144: "`skills/settle/scripts/rules.py`, the reader `agentic rules --check` uses, refuses this check line, which the settle writes into `docs/architecture.md` as it stands: apps/desktop/test/ready-worktree.test.ts does not exist". Taking out a check line alone would clear that refusal and still leave the rule's sentences for the settle to write.
- `## Removes` explains itself with "The work adds a keeper, a place in the machine's order and a take", and `frame/plan.md` *Operational impact* says the daemon writes `ready-worktrees.json` and keeps a locked worktree for each repository. `agentic pr-body` copies both into the pull request's body, so the reader who merges reads an impact the merge does not have.
- *Phases* rows 2 to 6 still read as work of this item. *Overlap with the release* tells #180 that this work merges first and that #180 "takes its shots of the view with the fact this work adds", but this work adds no fact to the view.
- Two sets of statements are read by the inspector and by a framer spawned later: *Scope* items 2 to 9, the acceptance rows other than *The bar stops the work* and *A moved install runs*, and handovers H1 to H5 and H7. H6 promises a `## After the build` that phase 6 writes, and the measurement's title, "before and after issue #135", promises the same. No correction row says these no longer hold. The one row of *Judgments of the run* says the build goes on Q1's and Q2's defaults. It says nothing of what the stop leaves standing.

Where the fix of finding 1 turns the verdict and the build goes on, this finding no longer holds, and it is closed `rejected` on that ground. Otherwise the orchestrator owes one correction row that names every statement listed above, and, in the same commit, the rewrite in place of each part a script reads. The parts to rewrite were listed by taking the frame apart into the sections the proofer's acted-on list names, not by a search for words:

```markdown
<!-- frame/design.md, in place of the whole of ## Rule changes and ## Removes -->
## Rule changes

- nothing
  why: Phase 1's bar failed (`apps/desktop/measurements/ready-worktree.md` *Before the build*), so the work stops after it and its pull request adds the measurement alone, which changes no rule.

## Removes

- nothing
  why: The work adds one measurement under `apps/desktop/measurements` and changes no code, case or rule.
```

```markdown
<!-- frame/plan.md, in place of the bullets of *Operational impact* -->
- None. The pull request adds a measurement and no code: the daemon writes no new file, keeps no worktree and runs no new heavy command.
```

The orchestrator rewrites *Phases* rows 2 to 6 to say that the work stops after phase 1, citing the correction row, and it rewrites the *Merges first* cell of the #180 row of *Overlap with the release* to say that the two meet in no file. The correction row opens `Which frame statement this corrects:` and then names *Scope* items 2 to 9, the acceptance rows listed above, H1 to H5, H6's second section and H7. In the measurement, the title drops "and after" unless a later phase is built.

```iadd
verdict: fixed c8e5c791
answer: Answered by the fold and the correction rows, not by the fix pass's code. `c8e5c791` rewrote in place `frame/design.md` `## Rule changes` (now `- nothing` with its why) and `## Removes`, `frame/plan.md` *Phases* rows 2 to 6 (not built) and *Operational impact*, added H8 and the row *The load the bar is decided at*, and changed Q1's text. `647d9e88` added the correction row that names every other statement this finding lists (`frame/design.md` *Scope* items 2 to 9, the acceptance rows, H1 to H5, H7 and H6's second section, and the #180 row of *Overlap with the release*), a second row that gives this pull request the version move, rewrote *Operational impact* with that move, and amended `routing.md`'s two items. The measurement's title, the one part this finding names in the fix pass's files, dropped "and after" in `38ed8adf`. The finding's command run again after the last fix commit, `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.7.0 --root <the worktree> --worktree` at `5aa08246`, prints no refusal of a check line of `frame/design.md`; it prints the three open findings of this record, the verifying round owed after `fc2f2672`, and the gate record and inspection not yet written.
location: `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/questions.md:13`, `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/routing.md:21-22`
```

### 3. The measurement's counts of install files that name another folder give no command, and three of its citations point at records the settle removes

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/measurements/ready-worktree.md:87`, `apps/desktop/measurements/ready-worktree.md:3`, `apps/desktop/measurements/ready-worktree.md:102`
evidence: read `apps/desktop/measurements/ready-worktree.md:3`, `apps/desktop/measurements/ready-worktree.md:87`, `apps/desktop/measurements/ready-worktree.md:102`, `apps/desktop/measurements/suite-times.md:322`; executed `find wt-b/node_modules wt-b/apps/desktop/node_modules -type f -exec grep -l -I -F <clone top> {} +` and the same over the moved take worktree with its old folder, which printed 60 and 82 files
```

Why it matters: the measurement writes a command for each of its numbers except the counts on line 87: "82 files named the folder the worktree was installed in" and "60 files named the clone's top". For their method it cites "as `frame/design.md` G6 found". That path is relative to the work item's records, which the settle of the release removes. Line 3 cites `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/plan.md` *Alternatives considered* for the bar, and line 102 cites `frame/design.md` G3 and G4. A reader of the published measurement after the settle cannot open any of these. Lines 3 and 102 also state their facts in place, so they lose only the pointer. Line 87's counts lose their command.

This round ran G6's command over its own sample worktrees and got 60 and 82 files, so the numbers hold. Only their home goes. `apps/desktop/measurements/suite-times.md:322` shows the form this repository already uses for such a case: it names the pull request and the commit that carried the record before the settle removed it.

```markdown
<!-- apps/desktop/measurements/ready-worktree.md:87, the first sentence -->
Text files of the install still named another folder. Each count below is of the files that `find node_modules apps/desktop/node_modules -type f -exec grep -l -I -F <folder> {} +` listed in the worktree, with `<folder>` the folder the install was made in.
```

The bar's citation on line 3 and the citations of G3 and G4 on line 102 become the facts they cite, which those lines already state, or a citation of the frame at this pull request's merge commit, as `suite-times.md:322` cites #1030's records.

```iadd
verdict: fixed 38ed8adf
answer: Line 87 now opens with the command each count came from, `find node_modules apps/desktop/node_modules -type f -exec grep -l -I -F <folder> {} +` run in the worktree, with `<folder>` the folder the take's worktree stood in before its move, or `<clone>` for kind B, and drops the citation of `frame/design.md` G6. Line 3 drops the citation of `frame/plan.md` and states the bar in place, its spread defined as the longest run less the shortest. Line 103 (102 at the target) drops the citations of G3 and G4: it states the one heavy turn by `apps/desktop/src/shared/machine.ts#heavyProposal`, which outlives the settle, and the disk's free space, which the line already gave. The rerun of `grep -n 'frame/\|agentory' apps/desktop/measurements/ready-worktree.md` at `38ed8adf` printed nothing. `test/citations.test.ts`, which judges the new citation of `heavyProposal`, passed 15 of 15.
```

## Confirmations

What matched: whether the change does what #135 asks. It does the part `CLAUDE.md` *Work items across sessions and machines* puts before any mechanism: it measures the saving before a party builds the keeper. It carries no `Closes #135`, so the issue stays open for its *Done when* items. Whether stopping there is sound is finding 1 (read: the issue through `gh issue view 135`, `routing.md`, `git diff --stat origin/release/v0.7.0...78d904c1`).

What matched: whether what worked before still works. The diff changes no file under `apps/desktop/src`, `apps/desktop/test`, `scripts` or `docs`. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/ready-worktree.md` printed `apps/desktop/test/citations.test.ts`, and `node scripts/test-in-electron.mjs test/citations.test.ts` in `apps/desktop` passed 15 of 15, which checks the three citations of a unit that the measurement holds (executed).

What matched: whether the tests protect the change. The diff splits no module and removes, moves or narrows no test, so it touches no seam, and the citations case above reads the new document (executed).

What matched: kind B's copy stands for what a `.worktreeinclude` naming the install would make the creation do. In the clone, `git ls-files --others --ignored --exclude-from=<a file holding node_modules> --directory -z` and `git check-ignore --stdin -z`, run as `apps/desktop/src/daemon/worktree-setup.ts:281-286` runs them, listed exactly `node_modules/` and `apps/desktop/node_modules/`, in 33 ms. `worktree-setup.ts:227-239` copies each one with the same `cp -c -R -P` into a staging folder and then renames it into place. Kind B leaves out only those 33 ms of listing and the rename, which lengthen a creation and would widen the saving by well under the 1.16 s the bar lacks (executed and read).

What matched: kind A stands for today's creation of this repository. `.worktreesetup` holds `pnpm install` and no `.worktreeinclude` stands at the top. The command runs in a login, interactive shell as `apps/desktop/src/daemon/hooks.ts:265-266` starts it. Neither kind times the fetch of the base that `apps/desktop/src/daemon/worktrees.ts:263-270` makes before `worktree add`. A take also reads the base's commit before it takes (`frame/design.md`, the row *A take*), so leaving the fetch out of both sides does not move the difference (read).

What matched: each number of the measurement traces to its tables. The medians 9,031, 3,863, 28, 117 and 530 ms, the spreads 2,822, 147, 47, 69 and 169 ms, the sums of each row, and the differences 3,835, 9,003 and 5,168 ms were recomputed from `apps/desktop/measurements/ready-worktree.md:47-81`. They match the document, `trail/phases/phase-1.md` and `changelog.md` to their rounding. The walk's 12,123 entries were read again in the clone, which gave 12,123 (executed). Each run's step stands as a command the document writes (`ready-worktree.md:26-35`), except the counts of finding 3.

What matched: the moved install runs, the row *A moved install runs*. In this round's moved take worktree and in its worktree of kind B, `pnpm --filter @owlery/desktop run typecheck` exited 0. `apps/desktop/scripts/installed-electron.mjs#electronProblem`, called with `require.resolve("electron")` from `apps/desktop`, returned null, and Electron resolved inside each worktree (executed).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` printed no line, since the diff adds and changes no case. Neither leaves a file or a line to judge (executed, in the clone at the target with the base fetched from the worktree).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a `.bin` shim run in a kind B worktree can load a package from the main checkout's install, since its `NODE_PATH` names that checkout's folders, where the worktree's own install lacks the package. The two checks of the row *A moved install runs* do not read those paths, and this round did not probe it. Kind B counts in the bar only where its worktree is sound. | `apps/desktop/measurements/ready-worktree.md:87` | the orchestrator, with Q1 |
| `frame/questions.md` Q1, the bar and the kind it compares with, and Q2, whether the work is cut, both open on their defaults. | `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/frame/questions.md:13-14` | a person |
| The broad gate. The suite stands `unverified`, as `gaps.md` *Not verified* labels it, and the label is honest: phase 1 ran the one test file the reading map printed and the typecheck. | `agentory/threads/1797057458-every-new-work-item-waits-for-its-whole-setup/gaps.md:7` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_sample.mjs <round scratch> <install lock> install` in the round's scratch folder: `pnpm install` in the clone's top, through `/usr/bin/script -q /dev/null /bin/zsh -l -i -c 'pnpm install'` under the session's install lock | 10,143 ms at a 1-minute load of 12.01; pnpm printed "Done in 8.7s" and a `postinstall` of 6.7 s. This made the clone's own install, which kind B copies from. |
| `node test_tmp_sample.mjs <round scratch> <install lock> round`: one round of kind A, its take and kind B, each step as `ready-worktree.md:26-35` writes it, then the walk and the shell's start | Kind A 9,652 ms (`worktree add` 242, command 9,410), at loads from 13.05 before to 17.51 after. Take 42 ms (unlock 22, move 20) at 17.51. Kind B 5,626 ms (`worktree add` 253, copy 2,785, command 2,588), with a load of 17.87 after. The walk read 12,123 entries in 189 ms. The shell's start took 948 ms. |
| `node test_tmp_sample.mjs <round scratch> <install lock> b`: two more runs of kind B | 4,543 ms (add 172, copy 2,086, command 2,285) at a load of 11.43 before, and 4,669 ms (add 166, copy 2,284, command 2,219) at 10.83 before. |
| `find <worktree>/node_modules <worktree>/apps/desktop/node_modules -type f -exec grep -l -I -F <folder> {} +` in the kind B worktree with the clone's top, and in the moved take worktree with its old folder | 60 files and 82 files, as `ready-worktree.md:87` states. |
| `pnpm --filter @owlery/desktop run typecheck`, and `electronProblem` called with `require.resolve("electron")` from `apps/desktop`, in the moved take worktree and in the kind B worktree | Both typechecks exited 0, and both `electronProblem` calls returned null, with Electron resolved inside each worktree. |
