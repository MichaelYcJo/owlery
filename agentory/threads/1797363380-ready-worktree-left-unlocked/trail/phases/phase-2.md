# Phase 2: 1797363380-ready-worktree-left-unlocked

## What this phase found

### The frame

The frame held, as its one correction row corrects it. The row's sentence about the pin of a refused removal concerns phase 1's cases, and this phase did not meet it.

### Choices taken from `left to the build` rows

- **How the screenshot run's scene makes a ready worktree the daemon could not remove** (`frame/plan.md` *Alternatives considered*): `apps/desktop/test/screenshots-app.ts` makes a worktree of the scene's repository with `git worktree add --detach --lock --reason`, puts a folder in place of its `.git` file, and writes the run folder's `ready-worktrees.json` listing it as leaving, before the app starts. The daemon's start then leaves it standing and the dialog names it. The worktree stands in a folder made under `/tmp` apart from the scene's temporary folder (`unremoved` in the file), removed with the scene, because the dialog's row prints the folder's whole path and the temporary folder of the machine the run ran on holds a name that belongs to that machine. Judged against `frame/design.md` H3 and the repository's rule that no record names the machine. The proofer reads the same dialog in the shots.

### Gaps of the frame, filled

- **The wording of the row's second line.** `frame/design.md` `## Rule changes` says the row gives why and that the person removes the folder by hand, and fixes no sentence. The build takes `<why>. Once you remove this folder by hand, the daemon's next start removes git's record of it.`, where `why` already ends in a full stop (the keeper's own sentence for a worktree git no longer lists) the second full stop is not added. The sentence is `LEFT_BY_HAND` and `leftWorktreeRows` in `apps/desktop/src/renderer/view/machine.ts`. Readers: the proofer of round 1, and `docs/design.md` *Components and their states*, whose row for the dialog states the same content without the words.
- **A long entry wraps.** The list takes the class `whole` of `dialog .named.whole`, so a folder's path and git's line of refusal take the lines they need and are not cut with an ellipsis, as the Accounts dialog's list is read whole. `listUnder` in `apps/desktop/src/renderer/machine.ts` gains a `whole` argument. Reader: the proofer reading the shot.
- **The `check:` lines of the two `add` operations name four files.** The design names `ready-worktree.test.ts` and `view-machine.test.ts`. Phase 1's cases of the keeper stand in `ready-worktree-removal.test.ts`, which phase 1 chose, and the daemon's `left` stands in `daemon-machine.test.ts`, so the line names `ready-worktree-removal.test.ts`, `ready-worktree.test.ts`, `view-machine.test.ts` and `daemon-machine.test.ts` in `docs/architecture.md` and `docs/architecture.ko.md`. Reader: `apps/desktop/test/citations.test.ts`, which passed, and the proofer.

### Departures from the frame

- `frame/design.md` `## Rule changes` writes the `add` operation of `docs/architecture.md` *State lives in three places* with `check: apps/desktop/test/ready-worktree.test.ts apps/desktop/test/view-machine.test.ts`. The build wrote the line named in the gap above.
- The case through the built app removes the folder by hand and then has a second daemon started by the window's load of a `daemon.json` that holds no build, as `apps/desktop/test/daemon-restart.test.ts` does for a daemon that runs nothing, in place of the menu's "Restart Daemon…". Both start a daemon of this build on the run folder; the frame names "the daemon started again".
- `apps/desktop/test/daemon-machine-queue.test.ts`, a case of the layer `pty` that the plan row does not name, read the `worktrees` object of the `Machine` whole, so it now holds `left: []`. No other file read the object whole.

### Decisions settled while writing the code

- **`left` is built at each `machineNow`.** `MachineSubject.machineNow` reads `leftWorktrees` through a new `MachineUses.leftWorktrees`, wired in `apps/desktop/src/daemon/daemon.ts` to `ReadyKeeper.leftWorktrees`, so the hello's `ready` and each `machine` carry the keeper's current list, and phase 1's `worktreesCounted` call from `ReadyKeeper.attempt` is what tells the clients when it changes. A daemon given no reader of the machine sends no `Machine`, so no `left` either. Judged against `frame/design.md` H2 and H3.
- **The caption and the list stand inside the row `data-cap="worktrees"`**, made once and filled in place with `listUnder`, as the agents' and the heavy commands' lists are, so a `machine` message that arrives while a person types takes no field away.

### What the build did not take

The Q1 notification: `frame/questions.md` Q1 holds it open with the dialog alone as its default, and the build keeps the default.

### Seen red and mutation claims

The cases of the daemon's `Machine` and of the view were seen red against the commit before the phase, `<root>/apps/desktop` being the working folder.

```
agentic red --from 4d180adb5 --tests "node scripts/test-in-electron.mjs test/view-machine.test.ts test/daemon-machine.test.ts test/daemon-machine-queue.test.ts" src/daemon/daemon-machine.ts src/daemon/daemon.ts src/renderer/view/machine.ts src/renderer/machine.ts src/shared/protocol-machine.ts
agentic red: red (exit 1 with the paths as 4d180adb5 holds them, exit 0 at HEAD f5177e94e; 0 of 5 paths did not stand at 4d180adb5, and 0 files of HEAD's were taken out; 43.6s)
```

The view's two cases failed at their call of `leftWorktreeRows`, a unit that did not stand, so their red for the behaviour they name comes from the mutants. The daemon's case "lists in `worktrees.left` each ready worktree its file lists as leaving" failed on its own assertion, and so did three older cases whose `Machine` now holds `left: []`.

The unit `leftWorktreeRows` (`apps/desktop/src/renderer/view/machine.ts`) was mutated at `f5177e94e`: the list read as none, the title as why, the full stop kept where `why` has one, and the sentence of what the person does cut off.

```
agentic mutate apps/desktop/src/renderer/view/machine.ts --replace '(machine?.worktrees.left ?? [])' '[]' --replace '({ title: folder, detail:' '({ title: why, detail:' --replace '/[.!?]$/.test(why) ? why :' 'false ? why :' --replace ' ${LEFT_BY_HAND}`' '`' --tests "node scripts/test-in-electron.mjs test/view-machine.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mut-view
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (3.9s)
```

The seam between the keeper and the Machine message was broken at the two calls that carry the list, each alone, under the case of `apps/desktop/test/daemon-machine.test.ts` "lists in `worktrees.left` each ready worktree its file lists as leaving and git refuses to remove". The first is `apps/desktop/src/daemon/daemon-machine.ts#MachineSubject.machineNow`, the second the wiring `leftWorktrees` in `apps/desktop/src/daemon/daemon.ts`. The batch printed its summary line below the first call's output, so the line is read from each call's `--out` file.

```
agentic mutate apps/desktop/src/daemon/daemon-machine.ts --replace 'keepFreeBytes: KEEP_FREE_BYTES, left: this.leftWorktrees() }' 'keepFreeBytes: KEEP_FREE_BYTES, left: [] }' --tests "node scripts/test-in-electron.mjs test/daemon-machine.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mut-dm
red: the cases failed against the mutation (exit 1) (217.0s)
agentic mutate apps/desktop/src/daemon/daemon.ts --replace 'leftWorktrees: () => this.ready.leftWorktrees(),' 'leftWorktrees: () => [],' --tests "node scripts/test-in-electron.mjs test/daemon-machine.test.ts --bail=1" --cwd apps/desktop --timeout 600 --out <scratch>/mut-d
red: the cases failed against the mutation (exit 1) (41.0s)
```

The dialog's drawing (`apps/desktop/src/renderer/machine.ts`, and `apps/desktop/src/renderer/index.html` for its rule) was broken under the case of `apps/desktop/test/machine-dialog.test.ts` "names under the caption "Ready worktrees not removed"", through a script that rebuilds `dist` before each run, since the case runs on the built app. The three mutants of `machine.ts` were the list drawn not whole (red through the cut line), the list drawn empty, and the list drawn only where the row is absent. The one mutant of `index.html` took the muted colour off the second line.

```
agentic mutate apps/desktop/src/renderer/machine.ts --replace 'leftWorktreeRows(held.machine), true)' 'leftWorktreeRows(held.machine), false)' --replace 'listUnder(worktrees, "worktrees-left", "machine-left-head", "Ready worktrees not removed", leftWorktreeRows(held.machine), true)' 'listUnder(worktrees, "worktrees-left", "machine-left-head", "Ready worktrees not removed", [], true)' --replace 'if (worktrees) listUnder(' 'if (!worktrees) listUnder(' --tests "sh <scratch>/dialog-run.sh" --cwd apps/desktop --timeout 600 --out <scratch>/mut-r
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (150.0s)
agentic mutate apps/desktop/src/renderer/index.html --replace '.heavy-ran, .worktrees-left) .detail' '.heavy-ran) .detail' --tests "sh <scratch>/dialog-run.sh" --cwd apps/desktop --timeout 600 --out <scratch>/mut-h
red: the cases failed against the mutation (exit 1) (140.9s)
```

`<scratch>/dialog-run.sh` holds `node build.mjs || exit 2` and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts -t "Ready worktrees not removed"`.

### The phase's runs

Every run below ran at `f5177e94e` unless it says otherwise, in `<root>/apps/desktop`, with git 2.54.0.

- `node scripts/tests-reading.mjs` over the files the phase changed since phase 1's close printed 176 test files: 122 outside the built app and 54 built-app files. The 122 include the plan row's `test/view-machine.test.ts`, `test/machine.test.ts` and `test/daemon-machine.test.ts`, `test/file-sizes.test.ts` and `test/citations.test.ts`; `test/ready-worktree.test.ts` stands in none of those lists and ran beside `test/ready-worktree-removal.test.ts`: `Test Files  2 passed (2)`.
- `node scripts/test-in-electron.mjs <the 122>`, run at `d16e1c168`: `Test Files  2 failed | 120 passed (122)`. One failure was the case of `test/daemon-machine-queue.test.ts` that read `worktrees` whole, which `f5177e94e` repairs. The other, `test/chain-pull-request.test.ts` "keeps the pull request the stage stored while a read of the watch asked gh…", passed with the repaired file in a second run: `Test Files  2 passed (2)`, `Tests  36 passed (36)`. It is a file that failed in one run of two, and the phase touches nothing it reads.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 54>`, after `node build.mjs`: `Test Files  47 passed | 7 skipped (54)`.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-machine.test.ts test/machine-dialog.test.ts`, the changed files of the layers daemon and app, once: `Test Files  2 passed (2)`. No file of the layer `process` changed.
- `pnpm run typecheck`: exit 0.
- `OWLERY_TEST_ALONE=1 OWLERY_SCREENSHOT_DIR=<scratch> pnpm --filter @owlery/desktop run screenshots`: `158 screenshots`, `Test Files  1 passed (1)`. The view `machine` changed in both appearances of the one theme the run drew, `night-watch-light-machine.png` and `night-watch-dark-machine.png`, which stand in `screenshots/` of the work item's folder. No other view's shot is committed.
- `agentory/config.json` declares no `Fast checks` key, so no such run was made.

### The run on the real path

`OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts` after `node build.mjs`: `Test Files  1 passed (1)`, `Tests  12 passed (12)`. Its case "names under the caption "Ready worktrees not removed"…" starts the built app over a run folder whose `ready-worktrees.json` lists a ready worktree under git's lock with a folder in place of its `.git` file. After the daemon's start the dialog shows the caption and a row whose name is the folder and whose second line is git's `fatal: validation failed, cannot remove working tree: …` line and the sentence of what the person does, git still lists the worktree locked, and the file still lists it. After the folder is removed by hand and a daemon of this build is started on the run folder, git lists no worktree there, the file lists nothing, and the dialog shows neither the caption nor a row.
