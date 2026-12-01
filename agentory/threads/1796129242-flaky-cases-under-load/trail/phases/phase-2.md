# Phase 2: 1796129242-flaky-cases-under-load

## What this phase found

**The frame holds against the tree at `97309357`, with one exception: what the case of `daemon-word-questions.test.ts` and the case of `theme-controls.test.ts` met in #448 was no bound.** The three cases stand where `frame/design.md` G8 names them. `copyIncluded` starts one `/bin/cp -c -R -P` for each path it copies (`apps/desktop/src/daemon/worktree-setup.ts#cloned`). Every helper the three files use makes its folders under `os.tmpdir()`, and so does the launcher's own folder, so `TMPDIR` moves each of them. The exception is set out under *Scope item 5* below. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Where the two folders stood.** The indexed folder was `/Users/yc/Documents/GitHub/owlery-wt-441/tmpindexd` and the skipped folder was `/Users/yc/Documents/GitHub/owlery-wt-441/t.noindex`. Both names have nine characters, so every path a case made has the same length in both. Both paths are shorter than the real path of the system's temporary folder, `/private/var/folders/xc/qk591x7x7zx2g6840j1wvxvw0000gn/T/`, so no daemon socket in a run folder came nearer the 104-byte limit of macOS than it does in a gate. Before the lock was taken, one marker file was written into each folder. `mdfind -onlyin` found the indexed marker after about 25 s. It found nothing in the `.noindex` folder, and `mdfind` over the whole volume found no trace of the second marker 45 s later. Both folders were removed after the runs, and `git status --short` printed nothing after that.

**A departure the folder's place caused: a case of `worktree-setup.test.ts` that is not #448's failed in all six of that file's timed runs.** The case is *gives the failure of git's command as the copy's, and copies nothing*. It runs `copyIncluded` on a folder that is not a repository and expects git's refusal. Under the worktree, git found the worktree's own repository above that folder, so the case got a copy where it expected a failure. It failed in both arms alike, and its time is about 100 ms. The case #448 names ran in a repository of its own and passed in every run, so its times stand. Run with the system's temporary folder after the change below, the file passed 24 of 24. A later measurement of this kind puts the indexed folder outside any repository.

**The timed runs (*Scope* item 3, S3).** They ran from `apps/desktop` under `caffeinate -s -i`, holding the machine's lock from 03:00:30 to 04:29:14 on 2026-12-02. The 1-minute load was 43.95 when the lock was taken. It fell under 4 at 03:19:31, read every 60 s. Before each run the script waited, polling every 15 s, until the 1-minute load was under 4, and gave up after 10 minutes. It gave up before A2 (load 4.80) and before C6 (load 11.30). The script stands in the scratch directory as `phase-2/runs.sh` and `phase-2/outer.sh`, and every run's output, load and samples stand under `phase-2/runs/`.

- **File time** is the reporter's time for the file (`OWLERY_TEST_TIMES`).
- **Case time** is the time the default reporter prints for the case #448 names. The reporter prints a case's time only above 300 ms.
- **CPU** is each process's CPU time over the run's wall time, read with `ps -axo time` before and after, in percent of one core.
- **Items** is the largest count `mdfind -onlyin <folder> -count 'kMDItemContentTypeTree == "public.item"'` gave in the samples taken every 5 s during the run. It shows whether Spotlight indexed the folder while the cases wrote in it.

| Run | Folder | File time (ms) | Case time (ms) | fseventsd % | mds % | mds_stores % | Load before | Load after | Items |
|---|---|---|---|---|---|---|---|---|---|
| A1 | indexed | 8470 | 5022 | 91 | 14 | 19 | 3.77 | 4.32 | 38 |
| A2 | .noindex | 7597 | 4065 | 95 | 6 | 18 | 4.80 | 4.99 | 0 |
| A3 | indexed | 7771 | 4430 | 94 | 14 | 21 | 3.94 | 4.18 | 45 |
| A4 | .noindex | 7358 | 4039 | 102 | 6 | 5 | 3.80 | 3.53 | 0 |
| A5 | indexed | 7450 | 4022 | 97 | 16 | 22 | 3.53 | 4.08 | 452 |
| A6 | .noindex | 7573 | 4121 | 106 | 38 | 15 | 3.99 | 3.84 | 0 |
| B1 | .noindex | 20144 | 6650 | 97 | 31 | 49 | 3.84 | 4.10 | 0 |
| B2 | indexed | 20423 | 6662 | 164 | 3 | 7 | 3.84 | 5.84 | 148 |
| B3 | .noindex | 20314 | 6656 | 100 | 1 | 1 | 3.76 | 3.16 | 0 |
| B4 | indexed | 19895 | 6589 | 97 | 4 | 10 | 3.16 | 2.78 | 151 |
| B5 | .noindex | 20120 | 6621 | 94 | 1 | 1 | 2.78 | 2.71 | 0 |
| B6 | indexed | 20673 | 6679 | 95 | 4 | 7 | 2.71 | 3.71 | 148 |
| C1 | indexed | 3520 | under 300 | 100 | 5 | 10 | 3.71 | 5.42 | 1 |
| C2 | .noindex | 3826 | under 300 | 162 | 3 | 2 | 3.99 | 5.33 | 0 |
| C3 | indexed | 2901 | under 300 | 162 | 4 | 3 | 3.79 | 5.33 | 1 |
| C4 | .noindex | 3558 | under 300 | 102 | 3 | 8 | 3.86 | 5.47 | 0 |
| C5 | indexed | 4016 | 335 | 96 | 3 | 6 | 3.54 | 5.50 | 10 |
| C6 | .noindex | 3489 | under 300 | 152 | 11 | 2 | 11.30 | 15.20 | 0 |

A is `test/worktree-setup.test.ts`, B is `test/daemon-word-questions.test.ts`, and C is `OWLERY_BACKGROUND=1` with `test/theme-controls.test.ts`. B and C passed every case in every run. A's single failure in each run is the departure above.

**Q1's answer: the runs show indexing lengthening none of the three files.** The test of *Scope* item 3 is that every run in the indexed folder is slower than every run in the `.noindex` folder. It fails for each file, by the case's time and by the file's time:

- A: the indexed case times were 5022, 4430 and 4022 ms, and the `.noindex` ones 4065, 4039 and 4121 ms. A5 was faster than every `.noindex` run, while Spotlight held 452 items of that run's folder.
- B: 6662, 6589 and 6679 ms against 6650, 6656 and 6621 ms. B4 was faster than every `.noindex` run.
- C: file times of 3520, 2901 and 4016 ms against 3826, 3558 and 3489 ms, and the case under 300 ms in five of the six runs.

Spotlight did index the indexed folder during the runs: it held from 38 to 452 items of it in the A runs and about 150 in the B runs, and none of the `.noindex` folder in any run. `mds` took 14 to 16% in the indexed A runs against 6% in two of the three `.noindex` ones, and that cost lengthened no case. `fseventsd` took 91% to 164% of one core in every run of either arm. Its use did not follow the arm, and other sessions' work on the machine also wrote files while the runs ran. The runs read one file at a time near a load of 4, and do not reproduce the writes of a whole gate at the load of 80 that #448 names. What they show is that the folder being indexed does not by itself lengthen these cases. `frame/questions.md` Q1 is not in this phase's writes, so the hand-back gives the orchestrator the answer for its `Status` cell.

**One run showed the load lengthening the `copyIncluded` case.** After the change below, the file ran alone with the system's temporary folder while other sessions' work raised the 1-minute load from 4.56 to 24.17. The case took 19,120 ms, about four times its 4.0 s to 5.0 s near a load of 4. At the load of 80 of #448's gate, the 30,165 ms it took then fits the load alone. Spotlight's indexing is not needed to explain it.

**Scope item 5, file by file.**

- **`worktree-setup.test.ts`, *lists 500 of the paths it copied …*: the bound is now set from what the case waits for (`f51bd587`).** The case copies each of its 501 paths twice, once copied and once refused, and each copy starts one `cp` and makes, writes and renames a staging folder. Its bound is `2 * PATHS * COPY_MS`: 501 paths, 75 ms a copy, 75,150 ms in all, where it was 30 s. The comment above it names what it waits for and where the 75 ms comes from. Near a load of 4 the case took about 4 to 5 ms a copy. `docs/testing.md` *`check` on GitHub* records a case that builds twice taking 373 ms to 470 ms on the owner's Mac and 5306 ms on the runner, up to fourteen times as long. Fourteen times 5 ms is 70 ms, and 75 ms leaves some room above it. A13 left how the bound is set to the build. The comment it replaces measured the case against "the default five seconds", which the layer `process` no longer has: `vitest.config.mts` gives it 20 s.
- **`daemon-word-questions.test.ts`, *refuses an `answerQuestions` that leaves an open question out …*: no change, a departure from *Scope* item 5.** In #448's gate the case failed after 3,286 ms. At `acceecb3`, the gate's commit, every wait of the case gave up after 5 s (`apps/desktop/test/daemon-run.ts`, the client's `until`), and the case had the layer's 20 s. So none of the case's bounds was reached, and the failure was no timeout of a bound. A bound set from what the case waits for would not change what failed. The failure's message stands in no record: `git log --all --since=2026-11-28 -S` for the case's words, for `3286` and for `3 286` under `agentory/` found only the frame. The cause stays unread. The case ends by asserting that the messages after the refusals are only errors, so a late `inbox` from an earlier step of the case would fail it quickly. That reading is not shown by any run.
- **`theme-controls.test.ts`, *opens the rename field of an account whose Rename button is pressed while another client adds an account …*: no change, a departure from *Scope* item 5.** The wait that failed in #448's reading, the 15 s `until` for the rename field, waits for a draw the page makes in its handler of the click. No process or timer stands in between, and the case took under 300 ms in five of six runs. A probe showed a cause that fits the failure. `apps/desktop/src/renderer/press.ts#holdDraws` ends the hold on the window's draws at the window's `blur`, as at a release. So when the window loses focus during the press, the `accounts` message redraws the dialog, the pressed button leaves the page, and Chromium sends no click at the release. The probe `test_tmp_theme_blur.test.ts`, a copy of the file that dispatches one `blur` on the window right after the press, failed that case with the reading's own message, `the window never showed the rename field of the account the login named`, after 15,457 ms. The other 10 cases passed. It ran once, whole, at loads from 12.74 to 11.46, and was removed from the tree after the run. A copy stands in the scratch directory, with its output as `phase-2/blur-probe-2.txt`. In a broad gate, three built-app files run at once, each with a window of its own. Whether a window lost focus in that gate is not shown. A longer bound would not bring a click that was never sent, and a shorter one would not fail more of what it waits for.

Neither departure is filled with a change, since the frame names no other change for these two cases. The hand-back sends both to the orchestrator: H1 reads #448's first item through *Scope* item 5, which these two cases do not meet.

**Seen red.** The bound is a value of the case and adds no behaviour to the product, so no case is new and no unit of `src` changed. To show that the bound reaches the case, `agentic mutate apps/desktop/test/worktree-setup.test.ts --replace "const COPY_MS = 75;" "const COPY_MS = 1;"`, with the case's own run as its tests, gave `red: the cases failed against the mutation (exit 1)`. The case failed with `Error: Test timed out in 1002ms.`, which is `2 * 501 * 1`. `agentic mutate` restored the file from its copy, and `git status --short` printed nothing after.

**The rule of `## Rule changes` stands on no run now.** *Scope* item 5 gives the orchestrator a decision to send to the framer where Q1 shows the cause for no file, which these runs give. The phase does not write `frame/design.md`.

**The narrow runs after the change**, from `apps/desktop`:

- `node scripts/test-in-electron.mjs test/worktree-setup.test.ts`: 24 of 24 passed in 27.36 s.
- `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/worktree-setup.test.ts`, from the repository's top, printed `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/worktree-setup.test.ts`. `node scripts/test-in-electron.mjs test/file-sizes.test.ts`: 9 of 9 passed. The size case belongs to the suite `pnpm --filter @owlery/desktop run test:unit`. The phase's *Verified by* cell names no command for it, so it ran under the launcher alone. `worktree-setup.test.ts` holds 493 lines.
- `pnpm run typecheck`: exit 0.
