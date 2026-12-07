# Design: a new worktree's install leaves Electron unable to start (#619)

The ticket is issue #619, with its one comment of 2026-12-05, which moved it to milestone 4 because a daemon-run work item that runs built-app files or shots would need a hand `install.js` step. The issue leaves open whether the worktree's setup restores Electron's download, the launcher names what is missing, or both.

This frame decides both, in two places that every checkout already goes through. The desktop app's `postinstall` runs Electron's own `install.js`, so every `pnpm install` of the workspace leaves a startable Electron, a new worktree's setup among them. The suite's launcher checks the installed Electron before it loads the package, and where the binary is missing it names what is missing and the command that restores it, and downloads nothing.

## Grounding

The tree as read at `ad0b3812`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Agent adapters*, the rule that opens "A role session's commands run in the operating system's sandbox" | A role session's command reaches no host but the loopback, and a crafter's commands write only in the worktree, the repository's git folder and its scratch folder. So the download belongs to the install, which the setup runs outside every sandbox, and the launcher, which role sessions run, downloads nothing (*Scope* items 1 and 3) |
| `docs/architecture.md` *Overall layout*, the rule that opens "Each subject of the code stands in a module of its own" | The judgment whether the installed Electron can start, and the sentence that names what is missing, are a subject of their own, placed in a module of their own (*Scope* item 2) |
| `docs/architecture.md` *State lives in three places*, the rule that opens "A repository names in its own tree the ignored files a new worktree gets and the command it runs" | Owlery's own `.worktreesetup` holds the command a new worktree runs, and the daemon runs it in the person's login shell, outside the role sandbox. The fix stands in what that command runs, so neither the daemon nor `.worktreesetup` changes (*Scope*, out) |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the rule that opens "A setup that fails leaves its work item created and usable" | A setup command that ends with a code other than 0 shows "Setup failed" on the work item's line. An install whose download fails therefore fails, and the person sees it at the setup (S2, H2) |
| `docs/testing.md` *The layers*, the rule that opens "Every layer runs in Electron's Node, through `apps/desktop/scripts/test-in-electron.mjs`" | Every run of the suite goes through the launcher, so one check there covers every run, the built-app files and the shots among them (*Scope* item 3), and the rule this work adds stands in that section (`## Rule changes`) |
| `docs/testing.md` *The runs of a work item*, the rule that opens "A file that fails in the broad gate's whole run runs again alone" | The gate fails on a failure its record places on no file, so a launcher that exits 1 before vitest starts fails the gate and needs no record of its own (H1) |

**G1. A new checkout's `pnpm install --frozen-lockfile` exits 0 and leaves Electron with no binary.** `executed`: `git clone --no-local` of this worktree at `ad0b3812` into the framer's scratch folder, then `pnpm install --frozen-lockfile` at its top. The install exited 0 and printed `apps/desktop postinstall$ electron-rebuild --only node-pty` and, as the only ignored build script, `electron-winstaller@5.4.0`. `node_modules/.pnpm/electron@45.3.3/node_modules/electron` then held `abi_version checksums.json cli.js electron.d.ts index.js install.js LICENSE package.json README.md`: no `dist/` and no `path.txt`.

**G2. Electron 45.3.3 has no install script, so no setting of pnpm runs its download, and `pnpm.onlyBuiltDependencies` allows nothing for it.** `read`: the package's `package.json` holds no `scripts` field, and its `bin` names `install.js` as `install-electron`. `pnpm-lock.yaml` records no build for `electron@45.3.3`. The package's `index.js` runs `install.js` itself at the first `require("electron")` where `path.txt` is missing or the binary it names is not in `dist/`. Two crafters' phase records read the missing binary as pnpm's unapproved build scripts (commit `279364175`, phase 1 of #550, and `cc203c2be`, of #656: "the build scripts are not approved"), and #496's round 1 (`1e64d2d7b`) ran `install.js` by hand. G1 shows the approval is not the cause.

**G3. Where the download is refused, the launcher's first run fails with a sentence that names no missing file and a remedy that does not fit pnpm.** `executed`: in the clone of G1, `ELECTRON_MIRROR=http://127.0.0.1:9/ electron_config_cache=<an empty scratch folder> node scripts/test-in-electron.mjs test/layers.test.ts` in `apps/desktop` printed `Downloading Electron binary...`, `TypeError: fetch failed`, and then `Error: Electron failed to install correctly. Please delete \`node_modules/electron\` and run "npx install-electron --no" manually.` with a stack through the launcher's `require("electron")`, and exited 1. In a pnpm workspace `apps/desktop/node_modules/electron` is a link into `node_modules/.pnpm`, so the remedy it gives deletes the link.

**G4. Where the download is allowed, the first `require("electron")` downloads the binary.** `executed`: in the same clone, `node -e 'console.log(require("electron"))'` in `apps/desktop`, with the machine's download cache, printed `Downloading Electron binary...` and the binary's path, in 3.37 s of real time. `path.txt` then held `Electron.app/Contents/MacOS/Electron` and `dist/version` held `45.3.3`. So today the launcher downloads at its first run where it can, inside a test run's time.

**G5. The launcher loads Electron before it takes the machine's turn, and a run of `logic` and `process` files takes no turn.** `read`: `apps/desktop/scripts/test-in-electron.mjs` requires `electron` at the top of its run, before it takes the machine's turn (`docs/testing.md` *The runs of a work item*). So two runs in one worktree whose Electron is missing both start `install.js` into the same `dist/` today, and a check placed before that `require` runs before the turn and before vitest.

**G6. `install.js` writes `path.txt` only after the archive is extracted, and does nothing where the binary of its version stands.** `read`: `install.js` of Electron 45.3.3 exits 0 at once where `dist/version` is the package's version, `path.txt` names the platform's binary and that binary exists. Otherwise it downloads through `@electron/get`, extracts into `dist/`, and writes `path.txt` last. So an install cut during the download or the extraction leaves no `path.txt`, and a second install of a checkout that has its binary downloads nothing.

**G7. Under `ELECTRON_OVERRIDE_DIST_PATH`, Electron's package downloads nothing, and two cases start the launcher under it.** `read`: `index.js` returns the override folder joined with `path.txt`'s content, or `electron` where `path.txt` is missing, before it looks for a binary. `apps/desktop/test/suite-environment.test.ts` and `apps/desktop/test/suite-turn.test.ts` start the launcher with a stand-in Electron in such a folder, and each reads `path.txt` only where it stands. A check in the launcher that refused a missing `path.txt` under the override would fail those cases on a checkout whose Electron is not downloaded.

**G8. Every install of the workspace runs the desktop app's `postinstall`, and every checkout this issue names installs through it.** `read`: `.worktreesetup` holds `pnpm install`; `.github/workflows/check.yml` (jobs `unit` and `app`) and `.github/workflows/package.yml` run `pnpm install --frozen-lockfile`; G1's log shows the `postinstall` of `apps/desktop` running in a new clone. `@electron/get` downloads into a temporary folder and moves the archive into its shared cache, comparing hashes where a file already stands there, and each checkout extracts into its own `node_modules/.pnpm`. So two checkouts that install at once each get a binary of their own.

**G9. The places that state how Electron's binary arrives.** `executed`: `git grep -n -I -e 'first start downloads' -e '처음 실행할 때 Electron' -e 'install\.js' -e 'install-electron' -e 'onlyBuiltDependencies' -e 'approve-builds' -e 'path\.txt' -e 'postinstall' ad0b3812 -- . ':(exclude)agentory/threads' ':(exclude)pnpm-lock.yaml'` printed these, each placed:
- `README.md` *Run it* and `README.ko.md` *실행*, "The first start downloads Electron's binary", which this work makes false: *Scope* item 4.
- `apps/desktop/package.json`, the `postinstall` script: *Scope* item 1.
- `package.json`, `pnpm.onlyBuiltDependencies`: `## Removes`.
- The comments over the install steps of `.github/workflows/check.yml` and `.github/workflows/package.yml`, "The desktop app's postinstall rebuilds node-pty for Electron". They stay true as they stand, since the `postinstall` still rebuilds node-pty.
- `apps/desktop/test/suite-environment.test.ts` and `apps/desktop/test/suite-turn.test.ts`, which read `path.txt` under the override: G7, kept as they stand.
- `apps/desktop/test/fixtures/sample-pane.sh` and `apps/desktop/test/pane-links.test.ts`, which print another program's `postinstall` and a file `owlery-path.txt`: neither is about Electron.

No document under `docs/` and no file of `apps/desktop/role-bundle/` printed a line.

**G10. The bound on a file's size holds for `apps/desktop/src` and `apps/desktop/test` alone.** `read`: `scripts/file-sizes.mjs` names those two folders, so the launcher and the new module under `apps/desktop/scripts/` stand under no limit, and the new test file stands under the guide of 800 lines and the limit of 1,000.

## Scope

In:

1. **The install downloads Electron's binary.** The `postinstall` script of `apps/desktop/package.json` runs Electron's `install.js` as well as the rebuild of node-pty, so every `pnpm install` of the workspace leaves the Electron package with `path.txt` and the binary it names (S1, S3), and an install whose download fails exits with a code other than 0 (S2, H2). A new worktree's setup, which runs `pnpm install` from `.worktreesetup`, reaches it with no change to either.
2. **A module judges whether the installed Electron can start.** `apps/desktop/scripts/installed-electron.mjs` holds that judgment, made as Electron's own `index.js` makes it, without running that file, and the sentence that names what is missing (S4 to S7). Its case stands in `apps/desktop/test/installed-electron.test.ts`, the file the check line of `## Rule changes` names.
3. **The launcher asks that module before it loads Electron.** `apps/desktop/scripts/test-in-electron.mjs` asks the module before its `require("electron")`, and where Electron cannot start it writes the module's sentence and exits as H1 states (S4 to S10).
4. **The README says the install downloads the binary.** `README.md` *Run it* and `README.ko.md` *실행* state that `pnpm install` downloads Electron's binary, in place of the sentence that the first start does (G9).

Out:

- `.worktreesetup` and the daemon's setup of a worktree, which #59 built: the command already runs `pnpm install`, which runs the `postinstall` (G8).
- `pnpm --filter @owlery/desktop start`, which starts Electron through the package's own `cli.js`. After *Scope* item 1 the install has downloaded the binary it starts, and its own download where the binary is missing stays Electron's.
- A binary of another version or platform in `dist/`. Electron's `index.js` does not check either, and each version of Electron installs into a folder of its own under `node_modules/.pnpm`.
- The comments over the install steps of `check.yml` and `package.yml`, which stay true as they stand (G9). Where #977 meets them is `frame/plan.md` *Overlap with the release*.
- A way for a role session to download Electron through its sandbox. The install runs outside it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A new checkout | Given a new worktree or clone with no `node_modules`, when `pnpm install --frozen-lockfile` or `pnpm install` at its top exits 0, then the Electron package under `node_modules/.pnpm` holds `path.txt` and the binary `dist/<its content>` names. A launcher run in `apps/desktop` then starts vitest and prints no `Downloading Electron binary...` | Phase 1's run on the real path in a scratch clone |
| S2 The download fails at the install | Given a new checkout where Electron's download cannot be made, when `pnpm install` runs, then it exits with a code other than 0 and its output carries `install.js`'s error. A worktree's setup that runs it shows "Setup failed" | Phase 1's run on the real path, with the download refused as G3 refused it |
| S3 An install of a checkout that has its binary | Given a checkout whose Electron package holds its binary, when `pnpm install` runs again, then nothing is downloaded and the binary stays | Phase 1's run on the real path |
| S4 The launcher, with no `path.txt` | Given an Electron package with no `path.txt`, when the launcher runs, then it writes one sentence to its error output that names the package's folder as an absolute path, says that `path.txt` and `dist/` are missing because Electron's download did not run or did not finish there, and names the command that restores them, `node <the package's folder>/install.js`. It exits 1, takes no turn, starts no vitest and downloads nothing | The case of *Scope* item 2, and phase 2's run on the real path |
| S5 The launcher, with `path.txt` and no binary | Given `path.txt` whose binary is not under `dist/`, when the launcher runs, then the sentence names the binary's path under `dist/` as missing, with the same folder and command, and it exits as in S4 | As S4 |
| S6 The launcher, under `ELECTRON_OVERRIDE_DIST_PATH` | Given the variable set, when the launcher runs, then it checks nothing and starts as it does today, whether `path.txt` stands or not (G7) | The cases of `suite-environment.test.ts` and `suite-turn.test.ts` that start the launcher under it, on a checkout with and without `path.txt` |
| S7 The launcher, with no installed Electron package | Given a checkout whose dependencies are not installed, when the launcher runs, then the sentence says the workspace's dependencies are not installed and names `pnpm install` at the repository's top, and it exits as in S4 | Phase 2's run on the real path, in a clone with no `node_modules` |
| S8 Two launcher runs at once | Given a worktree whose Electron is missing, when two launcher runs start at once, then each writes the sentence and exits 1, and neither extracts into `dist/` | Follows from S4's "downloads nothing", which the case of *Scope* item 2 and phase 2's run hold |
| S9 An interrupted install | Given an install cut during Electron's download or extraction, then `path.txt` is missing (G6), the launcher says S4, and the next install or the named command downloads the binary again | S4's case, and G6 |
| S10 A checkout installed before this change | Given a worktree installed before this change whose Electron has no binary, when the launcher runs, then it says S4 where it once downloaded at its first run, and the command it names restores the binary | Phase 2's run on the real path, which runs the named command and the launcher again |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | Where the installed Electron cannot start (S4, S5, S7), the launcher writes its sentence to its error output and exits 1. It does this before it takes the machine's turn, starts vitest or writes the failure record `OWLERY_TEST_FAILURES` names. Where `ELECTRON_OVERRIDE_DIST_PATH` is set, it checks nothing | `scripts/gate.mjs`, which reads a failure its record places on no file as the run's failure; the scripts of `apps/desktop/package.json` and the agents and people who run the launcher |
| H2 | `pnpm install` of the workspace exits with a code other than 0 where Electron's download or extraction fails, and its output carries `install.js`'s error | The daemon's setup of a worktree, which shows "Setup failed"; the install steps of `check.yml` and `package.yml`; an agent or a person who installs a checkout |

## What the daemon could do beyond the issue

- **Inside the scope, cheap:** nothing beyond the issue. The setup's line already shows "Setup failed" when the install fails (S2), and the daemon needs no knowledge of Electron for it.
- **Candidate for a follow-up issue:** run a work item's `.worktreesetup` again after a merge of the base that touches a path the `install` entry of `Check inputs` selects. A lockfile that moves Electron to another version installs it into a new folder, so a worktree set up before the merge has no binary for the new version until it installs again.
- **Candidate for a follow-up issue:** read the phase records the daemon already holds for a set-up a crafter made by hand that its brief did not name, and show the same step met in two work items. This issue took two crafters' records and a triage to find (G2).
- **Candidate for a follow-up issue:** hand a role session the result of its worktree's setup, with the failing line of its output, in the stage's prompt, so a crafter whose worktree's setup failed knows it before its first run.

## Rule changes

- add
  file: docs/testing.md
  section: The layers
  to: **The install downloads Electron's binary, and the launcher starts no run where the installed Electron cannot start.** The `postinstall` of `apps/desktop` runs Electron's `install.js`, so each `pnpm install` of the workspace, a new worktree's setup and `check`'s install among them, leaves Electron's package with its `path.txt` and the binary that file names under `dist/`, and an install whose download fails fails. Electron's own package downloads its binary at the first `require("electron")` where the install left none, inside a test run's time. Where that download was refused, as a role session's sandbox refuses every host but the loopback, the run failed with a sentence that named no missing file and asked for `node_modules/electron` to be deleted (issue #619). So `apps/desktop/scripts/test-in-electron.mjs` checks the package before it loads it, as Electron's own `index.js` checks it. Where `path.txt` or the binary it names is missing, the launcher names what is missing, in which folder, and the command that restores it, and exits 1 before it takes the machine's turn or starts vitest. It downloads nothing. Under `ELECTRON_OVERRIDE_DIST_PATH` it checks nothing, since Electron's package downloads nothing there either.
    check: apps/desktop/test/installed-electron.test.ts
- add
  file: docs/testing.ko.md
  section: 레이어
  to: **설치가 Electron의 바이너리를 내려받고, 설치된 Electron이 시작할 수 없으면 실행기는 실행을 시작하지 않습니다.** `apps/desktop`의 `postinstall`이 Electron의 `install.js`를 돌립니다. 그래서 작업 공간의 `pnpm install`은 새 worktree의 설정과 `check`의 설치를 포함해 모두 Electron 패키지에 `path.txt`와 그 파일이 `dist/` 아래에서 가리키는 바이너리를 남기고, 내려받기가 실패한 설치는 실패합니다. Electron 패키지는 설치가 바이너리를 남기지 않았으면 처음 `require("electron")`을 할 때 테스트 실행의 시간 안에서 바이너리를 내려받습니다. 역할 세션의 샌드박스가 루프백 말고는 어떤 호스트에도 닿지 못하게 하듯 그 내려받기가 막힌 곳에서는, 빠진 파일을 말하지 않고 `node_modules/electron`을 지우라고 하는 문장으로 실행이 실패했습니다(이슈 #619). 그래서 `apps/desktop/scripts/test-in-electron.mjs`는 패키지를 불러오기 전에, Electron 자신의 `index.js`가 보는 대로 패키지를 봅니다. `path.txt`나 그 파일이 가리키는 바이너리가 없으면 실행기는 무엇이 어느 폴더에 없는지와 그것을 되돌리는 명령을 말하고, 기계의 차례를 잡거나 vitest를 시작하기 전에 1로 끝납니다. 실행기는 아무것도 내려받지 않습니다. `ELECTRON_OVERRIDE_DIST_PATH`가 정해져 있으면 Electron 패키지도 거기서 아무것도 내려받지 않으므로, 실행기는 아무것도 보지 않습니다.
    check: apps/desktop/test/installed-electron.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The entry `electron` of `pnpm.onlyBuiltDependencies` | `package.json` | Electron 45.3.3 has no install script, so the entry allows nothing (G2), and two crafters read it as the cause of the missing binary. The download lands in the `postinstall` of `apps/desktop` (*Scope* item 1) |
| The launcher's download of a missing Electron at its first run, through the package's `index.js` (G4) | `apps/desktop/scripts/test-in-electron.mjs`, a behaviour and no unit, since the launcher's start stays | The install downloads the binary (*Scope* item 1), and the launcher names a missing one (*Scope* item 3, H1) |
| The sentence that the first start downloads Electron's binary | `README.md` *Run it*, and `README.ko.md` *실행* | The install downloads it (*Scope* item 4) |

Framed 2026-12-07 by framer, before the build.
