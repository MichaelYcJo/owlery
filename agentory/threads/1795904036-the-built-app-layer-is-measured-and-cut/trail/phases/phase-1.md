# Phase 1: 1795904036-the-built-app-layer-is-measured-and-cut

## What this phase found

`<scratch>` below is `/private/tmp/claude-501/-Users-yc-Documents-GitHub-owlery/74f0a312-3b8c-4449-8ec0-7ef88f3a07cf/scratchpad/1795904036-the-built-app-layer-is-measured-and-cut/phase-1`. Every run below was made at `8f5b5b34` with a clean tree, unless the paragraph names the tree before that commit. Each command ran alone on the machine, one at a time. This worktree has no Electron binary of its own, so each command also set `ELECTRON_OVERRIDE_DIST_PATH` to the Electron of the main checkout, `node_modules/.pnpm/electron@45.3.3`.

**The frame holds, and the build follows it.** Each path and line that `design.md` *Scope* items 1 to 4 and `plan.md` *Technical context* name stood where they say at `ec474600`: `build.mjs` wrote `dist/` by fixed paths, `buildApp` stood at `test/built-app.ts:34-38`, `role-bundle.test.ts:399` built in its bundle case, and `vitest.config.mts:35` held `fileParallelism: false` (read). `layers.test.ts`'s fixture holds no `app` file, so the fixture's run has no `app` project and runs no global setup (read, and the file passed, below).

**The bundle case was seen red before `build.mjs` took a folder.** With `buildInto` and the case's new body in the tree and `build.mjs` as it stood at `ec474600`, the case "is the bundle of the tree at dist/bundle…" failed: `AssertionError: expected [ 'hooks/session-start.json' ] to deeply equal [ '.claude-plugin/plugin.json', …(22) ]`, at the case's `expect(filesOf(built)).toEqual(files)`. The old script ignored the folder and wrote `dist/`, so the case's folder held only the planted file (executed, `<scratch>/red-bundle.log`). With the new `build.mjs` the case passed (executed, `<scratch>/green-bundle.log`).

**Decision: the case keeps its name.** Its title says `dist/bundle`, and it now reads the bundle in a folder of its own, which `node build.mjs <folder>` writes as `node build.mjs` writes `dist/bundle`. `design.md` *Scope* item 2 and *Removes* name the case by that title, so a new title would leave both pointing at nothing. The comment above its first build says why the folder is its own. Judged against `design.md` *Scope* item 2.

**Decision: `buildInto` carries no layer guard**, as `design.md` *Data & interfaces* gives it. The global setup runs in vitest's main process, where `OWLERY_TEST_LAYER` is unset, so the guard `appLayerOnly` would refuse it. `buildApp` keeps the guard, and `docs/testing.md` *The layers* names `buildApp` and `BuiltApp.start` as what a `pty` file's case meets, which still holds. A case of a `logic`, `process` or `pty` file that called `buildInto` would not be stopped. No case does: `git grep -n buildInto` prints `test/app-build.ts`, `test/built-app.ts` and `test/role-bundle.test.ts` alone, at `8f5b5b34`.

**The global setup is `apps/desktop/test/app-build.ts`.** It ends in `.ts` and not in `.test.ts`, so `scripts/layers.mjs#filesByLayer` reads it as no test file. It builds `dist/` from `__dirname`, which vitest's main process gives it (executed: each `app` run below built `dist/`).

**Q4 of `questions.md`: vitest 4.1.12 does not run the `app` project's global setup in a run whose files hold no built-app file.** `dist/main.js` had the modification time 1795906073 before and after the `<unit>` run of `test/layers.test.ts test/package.test.ts test/daemon-client.test.ts`, and after the `<unit>` run of `test/chain-gate.test.ts test/gate.test.ts` (executed, `<scratch>/q4-before.txt`, `q4-after.txt`). The opposite was seen in an `app` run: with `dist/` removed, the `<app>` run of `test/role-bundle.test.ts` started at 1795906240 and `dist/main.js` then had the time 1795906241 (executed, `<scratch>/rb-start.txt`). So a `logic`, `process` or `pty` run pays no build. Q4's row is `the work`'s, and this paragraph is its answer. Its Status cell is not this phase's to write.

**Each built-app file's build went, and the search of phase 1 prints nothing.** `git grep --no-color --no-line-number -P 'buildApp\(\)' -- . ':!agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut' | LC_ALL=C sort | diff - agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/keep-1.txt` printed nothing and exited 0 at `8f5b5b34`. The same search over the tree of `ec474600` printed 27 lines opening with `<` and none with `>`, so it can fail (executed). No line of `frame/keep-1.txt` was added, changed or removed. The removals left `beforeAll` unused in `pane-session.test.ts`, `role-bundle.test.ts` and `role-session.test.ts`, and the phase took it out of their imports.

**Three comments the frame did not name stated the old build, and the phase rewrote them.** These are departures from `design.md` *Removes*, which names the opening paragraph of `built-app-launch.md` and the comment of `launch.test.ts` alone:

- `apps/desktop/measurements/built-app-launch.md`, the paragraph under *A launch*. It said that each file builds `dist/` in the suite, in the present tense. It now dates that to 2026-11-25 and says that the run builds once since issue #376. The measurement's numbers stay.
- `apps/desktop/test/launch.ts#launchOnce`, its docstring. It said "One launch as each built-app file makes one: it builds `dist/`". It now says a launch with its build, and that a built-app file's launch is the same without the build.
- `apps/desktop/test/memory.test.ts`. The removed hook left a second blank line, which the phase took out.

**The `app` project's configuration.** It drops `fileParallelism: false` and takes `globalSetup: [appBuild]`, `maxWorkers: 3` and `sequence: { groupOrder: 1 }`, as `design.md` *Data & interfaces* gives it. The other projects set no `groupOrder` and so stay at 0. vitest accepted the configuration in every run below.

**The mutations.** Each ran with `agentic mutate` after the commit `8f5b5b34`, from `apps/desktop`. `<app-case>` is `env OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<electron> node scripts/test-in-electron.mjs test/role-bundle.test.ts -t 'is the bundle of the tree at dist/bundle'`. `<app-clean>` is `sh -c 'rm -rf /Users/yc/Documents/GitHub/owlery-wt-376/apps/desktop/dist && env OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<electron> node scripts/test-in-electron.mjs test/role-bundle.test.ts'`, which removes `dist/` first, so a run in which nothing builds has no build to read (executed, `<scratch>/mutate-*.log`).

| File | Break | Cases | Verdict, and the line that failed |
|---|---|---|---|
| `build.mjs` | `const out = process.argv[2] ?? "dist";` to `const out = "dist";` | `<app-case>` | red: `expected [ 'hooks/session-start.json' ] to deeply equal […]`, `role-bundle.test.ts:403` |
| `build.mjs` | `await rm(join(out, "bundle")` to `await rm(join("dist", "bundle")` | `<app-case>` | red: the folder held 24 files against the tree's 23, `role-bundle.test.ts:403` |
| `build.mjs` | `join(resolve(out), "bundle")` to `join(resolve("dist"), "bundle")` | `<app-case>` | red, at the build and not at the case's assertion. The build wrote the models into `dist/bundle`, whose `agents/inspector.md` already named a model, and `writeDefinitionModels` refused it ("names a model of its own"). So the break is seen, by the build's own refusal |
| `test/built-app.ts` | `["build.mjs", folder]` to `["build.mjs"]` | `<app-case>` | red: `expected [ 'hooks/session-start.json' ] to deeply equal […]`, `role-bundle.test.ts:403` |
| `test/app-build.ts` | `buildInto(join(__dirname, "..", "dist"));` deleted | `<app-clean>` | red: four cases failed, "the app opened no window" and `ENOENT` on the daemon's `daemon.json` |
| `vitest.config.mts` | `globalSetup: [appBuild], ` deleted | `<app-clean>` | red: the same four cases |

`maxWorkers: 3` and `sequence: { groupOrder: 1 }` have no case, since what they change is when files run. The `test:app` run below holds the first: its span was near its longest file's and not its files' sum. The second, that no built-app file starts before the three other layers end, is a whole run's, which `gaps.md` names.

**The phase boundary's runs** (executed, each exit 0):

| Command | Files | Result | Load before, after | Log |
|---|---|---|---|---|
| `<unit>` | `test/layers.test.ts test/package.test.ts test/daemon-client.test.ts` | 3 files, 62 passed, 5.07 s | 2.54, 2.41 | `<scratch>/unit1.log` |
| `<unit>` | `test/chain-gate.test.ts test/gate.test.ts` | 2 files, 37 passed, 26.80 s | 2.04, 1.69 | `<scratch>/unit2.log` |
| `<app>`, with `dist/` removed first | `test/role-bundle.test.ts` | 1 file, 23 passed, 4.45 s | 1.43, 1.47 | `<scratch>/role-bundle.log` |
| `OWLERY_BACKGROUND=1 pnpm run measure:launch` | `test/launch.test.ts` | 2 passed, 18 skipped, and the table printed. The median launch's build was 180 ms, its sum 859 ms, and the median reset 183 ms | 2.34, 3.87 | `<scratch>/measure-launch.log` |
| `node build.mjs <scratch>/build-out` | none | it wrote the whole build under that folder, `bundle/agents/inspector.md` with its model among it. `dist/main.js` kept the time 1795906241, and `find dist -newer <scratch>/marker` printed nothing | | `<scratch>/build-out.log` |
| `OWLERY_BACKGROUND=1 pnpm run test:app` | the `app` project | 17 files passed and 2 skipped, 251 cases passed and 7 skipped. Its span was 72.3 s, from 1795906579 to 1795906652 by the clock. The files sum to 183.6 s, and the longest is `test/terminal-basics.test.ts` at 71.9 s | 3.43, 3.74 | `<scratch>/app-layer.log`, `app-layer-meta.txt` |

The `test:app` run's file times were within a second or so of each file's time alone in `design.md` *Grounding*. `terminal-basics` took 71.8 s against 71.6 s, `daemon-restart` 31.5 s against 31.8 s, and `work-item-menu` 17.2 s against 17.2 s. The span of 72.3 s is the "about 71 s after phase 1" that *Grounding* estimated.

The phase's changed test files are each a built-app file, and the `test:app` run ran each of them. The cases that run only under a variable of their own did not run: the memory measurement, the typed Korean run, `pane-session`, `role-session` and `screenshots`. `gaps.md` names them.

Before each commit the phase typechecked its changed `.ts` and `.mts` files with `tsc --noEmit -p <scratch>/tsconfig.json`, a configuration that extends `apps/desktop/tsconfig.json` and names those 23 files. It exited 0, and `--listFilesOnly` listed 30 files of `apps/desktop/test` and `vitest.config.mts` (executed, `<scratch>/tsc.log`). The repository configures no linter or formatter for them.
