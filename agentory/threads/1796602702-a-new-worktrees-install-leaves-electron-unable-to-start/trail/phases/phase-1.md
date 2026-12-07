# Phase 1: 1796602702-a-new-worktrees-install-leaves-electron-unable-to-start

## What this phase found

The build stands at `72d38e42d`. Every run named below ran at that commit, in a `git clone --no-local` of it, unless it names another place. The output of each stands in `/private/tmp/claude-501/s/821753415852/scratchpad/1796602702-a-new-worktrees-install-leaves-electron-unable-to-start/phase-1/`, under the file name given.

### The frame, judged before the build

The frame holds for phase 1. `apps/desktop/package.json` held the `postinstall` script `electron-rebuild --only node-pty`, `package.json` held `electron` in `pnpm.onlyBuiltDependencies`, and `README.md` and `README.ko.md` held the sentence that the first start downloads the binary (read, at `57384a26`). The `install-electron` command the install runs exists: the install in the worktree printed `apps/desktop postinstall$ install-electron && electron-rebuild --only node-pty` and exited 0, and Electron's package then held `path.txt` and `dist/` (executed, `wt-install.log`).

### What was built, and the two choices the plan left to the build

- **The script is `install-electron && electron-rebuild --only node-pty`.** The plan's row "How the `postinstall` names `install.js`" leaves the form and the order to the build. The package's own command `install-electron` is on the script's path inside a pnpm lifecycle script, so no path through `node_modules/.pnpm` names the Electron version. The download runs first, so an install that cannot download fails before it spends a rebuild. The rebuild reads Electron's version from its package and needs no binary, so the order changes no result. Judged against `frame/plan.md` *Alternatives considered* and `frame/design.md` H2.
- **`electron` left `pnpm.onlyBuiltDependencies`.** The entry allowed nothing for Electron 45.3.3 (`frame/design.md` G2). The frozen install of the new clone still exited 0, so `pnpm-lock.yaml` records no setting for it.
- **The README says the install downloads the binary.** `README.md` reads "The install downloads Electron's binary, and the first start opens the window." and `README.ko.md` reads the same in Korean.

### The runs on the real path

Each is a clone of `72d38e42d` with no `node_modules`, and each install took the lock of the session's heavy commands.

- **S1, a new checkout.** `pnpm install --frozen-lockfile` at the top of `clone-a` exited 0 (`a-install.log`). Electron's package under `node_modules/.pnpm/electron@45.3.3/node_modules/electron` held `path.txt`, which reads `Electron.app/Contents/MacOS/Electron`, and `dist/version`, which reads `45.3.3`. `node scripts/test-in-electron.mjs test/layers.test.ts` in `apps/desktop` then passed 6 cases and its output holds no `Downloading Electron binary` (`a-layers.log`). The machine's download cache held the archive, so the run shows the install's wiring and does not time a download.
- **S3, an install of a checkout that has its binary.** A second `pnpm install --frozen-lockfile` in `clone-a` exited 0 and ran the `postinstall` again (`a-install2.log`). The modification times of `path.txt` and `dist/version` were the same before and after it, so it extracted nothing (`a-before.txt`).
- **S2, the download refused.** In `clone-b`, `ELECTRON_MIRROR=http://127.0.0.1:9/` and `electron_config_cache` set to an empty folder made `pnpm install --frozen-lockfile` exit 1. Its output carries `apps/desktop postinstall: TypeError: fetch failed` and ` ELIFECYCLE  Command failed with exit code 1.`, and the package holds no `path.txt` and no `dist/` (`b-install.log`). The sentence is `install.js`'s own error, as H2 asks.

### Seen red, and mutation

The phase adds no behaviour that has a unit to break: it changes one script string, one setting and two sentences. So no case is new and `agentic mutate` has no file to mutate. The red of S1 is the framer's G1 at `ad0b3812`, where the same install left Electron with no `path.txt` and no `dist/` (executed by the framer, `frame/design.md` G1), and S2 is red against that tree too, since the install then exited 0. This phase did not run the old tree again.

### The set the cell names, and what was run of it

- `pnpm run typecheck` in `apps/desktop` exited 0 (`typecheck.log`).
- `node apps/desktop/scripts/tests-reading.mjs package.json apps/desktop/package.json README.md README.ko.md` prints 318 files for the two `package.json` files, which is the suite whole, and 3 for the two READMEs: `pr-check-hotfix.test.ts`, `pr-check-post.test.ts` and `worktree-ports.test.ts`. The whole suite is the orchestrator's broad gate (contract rule 2), so this phase ran the 3 files the READMEs reach and four of the 318 that read the manifests and the layers: `package.test.ts`, `worktree-setup.test.ts`, `layers.test.ts` and `file-sizes.test.ts`. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <those 7 files>` passed 101 cases in 7 files (`files.log`).
- `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` passed 38 files and skipped 3, 342 cases passed and 11 skipped (`app.log`).
