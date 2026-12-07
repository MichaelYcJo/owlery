# Implementation Plan: a new worktree's install leaves Electron unable to start (#619)

## Technical context

The tree as read at `ad0b3812`.

- `apps/desktop/package.json`, its `postinstall` script, which every install of the workspace runs (`frame/design.md` G1 and G8).
- `package.json`, its `pnpm.onlyBuiltDependencies` (G2).
- `apps/desktop/scripts/test-in-electron.mjs`, the launcher every run of the suite goes through, which loads Electron before it takes the machine's turn (G5).
- Electron 45.3.3's own `index.js` and `install.js` under `node_modules/.pnpm`, which the work calls and does not change (G2, G4, G6, G7).
- `apps/desktop/test/suite-environment.test.ts` and `apps/desktop/test/suite-turn.test.ts`, which start the launcher under `ELECTRON_OVERRIDE_DIST_PATH` (G7).
- `README.md` *Run it* and `README.ko.md` *실행* (G9).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The `postinstall` of `apps/desktop` runs Electron's `install.js`, and the launcher names a missing binary | An install made where Electron's download cannot be made now fails where it once exited 0 and left an Electron that could not start. That is S2, and the setup's line shows it | chosen: every checkout installs through this script (G8): the daemon's setup through `.worktreesetup`, `check` and `package`, and an agent's install in a worktree or a clone. The download then runs outside every role sandbox, once per checkout, before any run, and the launcher only has to name the case an install did not cover (S9, S10) |
| `.worktreesetup` runs `install.js` after `pnpm install` | A worktree an agent makes by hand, a clone a proofer or a crafter installs, and `check`'s runners still get no binary from the install, and their first launcher run downloads, or fails as G3 shows | rejected |
| The launcher alone names the missing binary, and the install stays as it is | Every new worktree still needs the hand step the issue counts, now with a better sentence. A daemon-run crafter's worktree still has no binary, since its sandbox refuses the download | rejected |
| The launcher downloads a missing binary itself through `install.js`, and names the cause where that fails, keeping what Electron's `index.js` does today | Two runs in one worktree both extract into one `dist/`, since the launcher loads Electron before its turn and a `logic` or `process` run takes none (G5). A role session's run spends its time on a download its sandbox refuses | rejected |
| The launcher checks nothing, and Electron's own `index.js` keeps downloading at the first `require` | Today's state: a refused download prints G3's sentence, which names no missing file and asks for a link of pnpm's to be deleted | rejected |
| A patch of Electron's package under `patches/` that downloads at install | A patch to carry and refit at every move of Electron's version, for a step a script of the workspace can run | rejected |
| A `postinstall` in the root `package.json` | Electron is a dependency of `apps/desktop` alone, so the root's script would reach its package through a path inside `node_modules/.pnpm` that names its version | rejected |
| An install whose download fails still exits 0, with the download's error printed and the launcher left to say it later | The setup's line reads as a success over a worktree whose first run fails, which is the issue's report | rejected |
| The sentence names `node <the package's folder>/install.js` as the command that restores the binary | Where `install.js` cannot download, the command fails as the install would, and prints the download's own error | chosen: it is the step that did not run, and it runs from any folder, since `install.js` reads its own location. Whether pnpm runs the workspace's `postinstall` again on an install of a checkout that is up to date was not probed, so `pnpm install` is named only where no Electron package is installed (S7) |
| The sentence names `pnpm install` for a missing binary too | The person runs it, pnpm may find nothing to do, and the binary stays missing | rejected |
| The check stands in a module of its own, `apps/desktop/scripts/installed-electron.mjs` | none found | chosen: `docs/architecture.md` *Overall layout* places a subject in a module of its own, and the launcher wires the git home, the stand-in, the turn and vitest, each a subject of its own module or function |
| The check stands as a function of the launcher | The launcher gains a fourth subject, and the check's case has to import the file that runs vitest | rejected |
| The check holds where `ELECTRON_OVERRIDE_DIST_PATH` is set too | The cases of G7 start the launcher with a stand-in Electron and no `path.txt` on a checkout not yet downloaded, and would fail | rejected |
| `electron` stays in `pnpm.onlyBuiltDependencies`, kept for a later Electron that has an install script again | The entry allows nothing today (G2), and two crafters took it as the cause of the missing binary. A later Electron with an install script is still installed by the `postinstall` | rejected |
| How the `postinstall` names `install.js`, by the package's `install-electron` command or by its path, and whether it runs before or after the rebuild of node-pty | none | left to the build: both forms run the same file of the same package, and the install's result and its exit are S1, S2 and H2 either way, so no person, program or later phase breaks on either |
| Where the check stands in the launcher's start relative to the refusal of an empty list of files that #977 adds | none | left to the build: both exit 1 before the turn and before vitest, so H1 holds either way and no reader breaks on the order |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A new checkout's `pnpm install` downloads Electron's binary, and fails where the download fails. *Scope* items 1 and 4, the `## Removes` row of `package.json`, H2 | In `apps/desktop`: `pnpm run typecheck`; the files `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <those files>`; `OWLERY_BACKGROUND=1 pnpm run test:app`, since `apps/desktop/package.json` is an input of `test:app` in `Check inputs` of `agentory/config.json`. On the real path, each in a `git clone --no-local` of the phase's commit under the scratch folder, with no `node_modules`, the install taking its turn as a heavy command: S1, `pnpm install --frozen-lockfile` at the top exits 0, the package holds `path.txt` and its binary, and `node scripts/test-in-electron.mjs test/layers.test.ts` in `apps/desktop` passes with no `Downloading Electron binary...`; S3, the same install again downloads nothing; S2, in a second clone, the install with `ELECTRON_MIRROR=http://127.0.0.1:9/` and `electron_config_cache` set to an empty folder exits with a code other than 0 and prints `install.js`'s error | `72d38e42d` |
| 2 | nothing | The suite's launcher checks the installed Electron before it loads it, names what is missing and the command that restores it, and downloads nothing. *Scope* items 2 and 3, the `## Removes` row of the launcher's download, H1, and `apps/desktop/test/installed-electron.test.ts`, the file the check line of `## Rule changes` names | In `apps/desktop`: `pnpm run typecheck`; `node scripts/test-in-electron.mjs test/installed-electron.test.ts`, and the files `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, `suite-environment.test.ts` and `suite-turn.test.ts` among them, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <those files>`, once on a checkout whose Electron holds `path.txt` and once with `path.txt` moved aside (S6). On the real path, in a `git clone --no-local` of the phase's commit under the scratch folder, installed: S4, with `path.txt` moved aside the launcher prints the sentence and exits 1 with no vitest started; S5, with `path.txt` back and the binary under `dist/` moved aside, the same; S10, the command the sentence names restores the binary and the launcher then passes `test/layers.test.ts`; S7, in a clone with no `node_modules`, the launcher prints the sentence that names `pnpm install` and exits 1 | `df0dd3dae` |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #977, `test/977-the-daemon-pty-and-process-cases-wait-on-time`, read at `12f9ccd4` on 2026-12-07 | `apps/desktop/scripts/test-in-electron.mjs`, where #977 refuses an empty list of files just before the launcher's `require("electron")`, at the place *Scope* item 3 puts the check. `apps/desktop/package.json` *scripts*, where #977 adds `--all` to `test`, `test:unit` and `test:app` and this work changes `postinstall`. `suite-turn.test.ts`, which #977 changes and which runs the launcher under the override (S6). #977 also gives `check.yml`'s install steps a timeout of 10 minutes, which Electron's download now runs under, and `rerun-unstarted.yml` reruns an install step that failed in a run's first attempt, which S2's failure on a runner meets | #977 | The owner put #977 first in the release, and its diff is many times this work's. This work takes #977 by merging the base once #977 merges, and its rounds read the launcher with both changes in place |
| #67, `feat/67-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed`, read at `bb175401` on 2026-12-07 | `README.md`: #67 changes the paragraph that opens "The verdict is a check", and this work the line under *Run it* | #67 | Its rounds have ended and it merges after #977. The two paragraphs are apart, so the merge of the base is git's alone |

#523 and #869 meet none of this work: read at `7748a144` and `30658e52` on 2026-12-07, each branch held its `routing.md` alone, and their issues name the crafter's definition, `skills/verify/SKILL.md`, the daemon's round record and its settlement, none of which this work changes or reads.

## Operational impact

- `pnpm install` of the workspace downloads Electron's binary, from the machine's download cache where it stands there, and fails where the download fails. A new worktree's setup, `check`'s install steps and `package`'s install step all meet it.
- A checkout installed before this change whose Electron has no binary gets the launcher's sentence at its next run, where the launcher once downloaded the binary itself. The command the sentence names restores it.
- No new dependency and no environment variable.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-07 | What did the reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. The issue asks for a startable Electron after a worktree's setup, or a launcher that names what is missing and how to restore it; the frame does both (postinstall and the launcher's check), and S1 to S10 hold each. | the frame as the framer left it on `ad0b3812`, uncommitted, committed with this row | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-07 | Which rows of *What the daemon could do beyond the issue* move out: nothing cheap stays inside the scope; the three candidates are filed as #988 (setup again after a merge that moves a dependency, milestone 9), #989 (a role session told its setup failed, milestone 8) and #990 (a hand step met in two work items, milestone 8). `routing.md` *Order* said the work touches no file #977 changes; the frame's *Overlap with the release* reads the launcher, `apps/desktop/package.json`'s scripts and `suite-turn.test.ts` changed by #977 too, so the orchestrator repairs *Order*: this work merges after #977 and takes it by merging the base. | `frame/design.md` *What the daemon could do beyond the issue*; `frame/plan.md` *Overlap with the release* | `CLAUDE.md` *Framing and research*; `skills/implement/merge-order.md` |
