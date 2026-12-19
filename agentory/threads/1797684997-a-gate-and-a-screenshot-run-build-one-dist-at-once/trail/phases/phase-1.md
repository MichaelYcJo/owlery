# Phase 1: 1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once

## What this phase found

**The frame holds as written.** It holds no correction row. Its paths, its list of readers (G6) and its handover H1 matched the tree at `dd48fdd84`. The build kept every `chosen` row and H1 as stated. It found no gap a program or a person outside this phase breaks on.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.** The proofer reads these.

- The variable that hands the app folder to vitest's processes is `OWLERY_TEST_APP`. The folder inside the run's folder is `app`. The module `apps/desktop/test/run-app.ts` holds `RUN_APP`, `NO_RUN_APP`, `runApp`, `runAppDist`, `buildInto` and `makeRunApp`. Only the launcher and the suite's own code read them.
- The launcher names the folder by the run's folder's path with no link in it (`realpathSync`). Node and Electron give a script's own folder with its links resolved, so the daemon's discovery file names `/private/var/...` where `os.tmpdir()` gives `/var/...` on macOS. Row A3 compares the discovery file's script with `runAppDist()`. Read from that, and not run without the resolution, the two would differ on macOS without it. The case `the run's app folder` of `apps/desktop/test/suite-environment-reads.test.ts` holds it.
- The editors' measurement keeps its own removal of its bundles. They now stand in `dist/candidates/` of the run's app folder. The measurement removes them when its process exits, so no other file of the run starts an app beside them, and the launcher removes them with the folder. `BUNDLES` became the function `bundlesFolder()`, because a constant read at import would throw `NO_RUN_APP` in a run with no app folder. The comments of `editor-candidates.ts`, `editor-measurement.ts`, `editor-measurement.test.ts` and `editor-typed.test.ts` now give that reason in place of the packager's.
- Readers of the worktree's `dist/` that G6 did not list: none that reaches it by path. The method was a search of every line holding the word `dist` (`git grep -n -w 'dist' -- apps/desktop/test apps/desktop/scripts apps/desktop/vitest.config.mts scripts`, 260 lines at the phase's start), each line read past the fixture texts that name no folder of the machine. It found comments that stated the old place of the build. The build rewrote those in `vitest.config.mts`, `test/fixture-projects.ts`, `test/launch.ts`, `test/memory.ts`, `test/running-case.test.ts` and `test/running-case-projects.test.ts`.

**Choices the frame names nowhere, and that no other program breaks on.**

- `BuiltApp` starts the app with its working folder set to the run's app folder, as `electron .` runs in `apps/desktop`. The old comment there said the reach guard read the start's argument as no reach because it named the working folder; the run's folder stands outside the repository, so the comment went. `pnpm run test:app` passed with it.
- `buildInto` moved from `test/built-app.ts` to `test/run-app.ts`, so the module that builds the run's app holds the one call of `build.mjs`, and `built-app.ts` imports it. `role-bundle-app.test.ts` imports it from there. The move adds no behaviour. Its census, `git grep -n 'buildInto' -- apps/desktop scripts` at `e741da272`, printed the definition in `run-app.ts` and the imports and calls in `built-app.ts` and `role-bundle-app.test.ts`, and no import of it from `built-app.ts`. The case of `role-bundle-app.test.ts` that builds into a folder of its own passed under `pnpm run test:app`.
- `scripts/suite-reads.mjs` names `apps/desktop/test/run-app.ts` in place of `built-app.ts` as the reader of `apps/desktop/build.mjs`, and adds `run-app.ts` and `run-app.test.ts` as readers of `apps/desktop/package.json`. `ownPath` throws for a reader the map does not name (`apps/desktop/test/own-repository.ts`).
- The case of row A4 stands in `apps/desktop/test/suite-environment.test.ts`, the launcher's file of the layer `process`, as the row leaves the file to the build. The stand-in for Electron that the file's PATH case wrote inline became the file's helper `electronStandIn`, which both cases call.
- The case of `apps/desktop/test/suite-environment-reads.test.ts` that compares the whole environment `suiteEnvironment` gives now holds `OWLERY_TEST_APP` too.

**Each new case was seen red.** Each block is the command as typed from `apps/desktop`, then the last line it printed. `<root>` is the repository's top and `<scratch>` this phase's scratch folder outside it.

The case of row A2 in `apps/desktop/test/run-app.test.ts` is seen red with the module's choice of folder broken so that the build goes into `apps/desktop/dist`, as *Done when item 2* asks (mutant 1). Its failing line is the build's own `ENOTEMPTY: directory not empty, rmdir '<root>/apps/desktop/dist/bundle/docs/forms'`, the defect of the issue. Mutant 2 makes `runApp` take an empty value as a folder, mutant 3 drops the link `node_modules` and mutant 4 drops the copy of `package.json`; the A5 case and the A2 case fail on them.

```
OWLERY_BACKGROUND=1 agentic mutate test/run-app.ts --replace 'buildCommand(join(folder, "dist"))' 'buildCommand(join(APP_DIR, "dist"))' --replace 'if (folder === undefined || folder === "") throw' 'if (folder === undefined) throw' --replace '  symlinkSync(join(APP_DIR, "node_modules"), join(folder, "node_modules"));' '' --replace '  copyFileSync(ownPath("apps/desktop/package.json", __filename), join(folder, "package.json"));' '' --tests 'node scripts/test-in-electron.mjs test/run-app.test.ts' --cwd <root>/apps/desktop --out <scratch>/mutants-run-app-2
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (9.7s)
```

The case of row A5 is seen red with the global setup's call of `makeRunApp` removed: `AssertionError: promise resolved "undefined" instead of rejecting`.

```
OWLERY_BACKGROUND=1 agentic mutate test/app-build.ts --replace '  await makeRunApp();' '' --tests 'node scripts/test-in-electron.mjs test/run-app.test.ts' --cwd <root>/apps/desktop --out <scratch>/mutants-app-build
red: the cases failed against the mutation (exit 1) (8.5s)
```

The case of row A6 in `apps/desktop/test/reach-guard-judgment.test.ts` is seen red with `apps/desktop/dist` put back among the exclusions: `apps/desktop/dist/x.js: expected null to be 'apps/desktop/dist/x.js'`.

```
OWLERY_BACKGROUND=1 agentic mutate test/reach-guard.ts --replace 'const EXCLUDED = [".git", "apps/desktop/test"];' 'const EXCLUDED = [".git", "apps/desktop/dist", "apps/desktop/test"];' --tests 'node scripts/test-in-electron.mjs test/reach-guard-judgment.test.ts' --cwd <root>/apps/desktop --out <scratch>/mutants-reach-guard
red: the cases failed against the mutation (exit 1) (8.5s)
```

The launcher's cases are seen red in one batch. Mutant 1 names the folder by the path `os.tmpdir()` gives, and the case `is \`app\` in the run's folder, named by that folder's path with no link in it` fails. Mutant 2 names no app folder, and the case of `suite-environment-reads.test.ts` that compares the whole environment fails. Mutant 3 drops the launcher's removal of its folder when vitest ends, and the case of row A4, `stands in the run's folder under the system's temporary folder while vitest runs, and is gone once the launcher ends`, fails at its own end. The command was typed with a line break inside the second and third `--replace` texts, written `\n` here.

```
OWLERY_BACKGROUND=1 agentic mutate scripts/test-in-electron.mjs --replace 'OWLERY_TEST_APP: join(realpathSync(home), "app"),' 'OWLERY_TEST_APP: join(home, "app"),' --replace '    OWLERY_TEST_APP: join(realpathSync(home), "app"),\n' '' --replace '  } finally {\n    rmSync(home, { recursive: true, force: true });\n  }' '  } finally {\n  }' --tests 'node scripts/test-in-electron.mjs test/suite-environment-reads.test.ts test/suite-environment.test.ts --bail=1' --cwd <root>/apps/desktop --out <scratch>/mutants-launcher
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (31.5s)
```

**The seam this change touches, broken.** The seam is the call by which `BuiltApp`'s start hands Electron the run's app folder, `apps/desktop/test/built-app.ts#BuiltApp.launch`. With the folder broken back to `apps/desktop`, which no run builds any more, `test/daemon-restart.test.ts` fails at its start of the app: `Error: the app opened no window`.

```
OWLERY_BACKGROUND=1 agentic mutate test/built-app.ts --replace '    const appFolder = runApp();' '    const appFolder = join(__dirname, "..");' --tests 'node scripts/test-in-electron.mjs test/daemon-restart.test.ts --bail=1' --timeout 1200 --cwd <root>/apps/desktop --out <scratch>/mutants-built-app-2
red: the cases failed against the mutation (exit 1) (312.5s)
```

A first run of that call, with the default bound of 300 s, ended `timed out` with no verdict before the mutant ran: its baseline waited for the machine's slots behind another worktree's whole suite. Mutant 1 of `run-app.ts` built into the worktree's `apps/desktop/dist`, and that folder was removed after the call, so the run on the real path started with it absent.

**The suites the phase ran**, each at `e741da272` from `apps/desktop`:

- `pnpm run typecheck` exited 0.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/run-app.test.ts test/suite-environment.test.ts test/suite-environment-reads.test.ts test/reach-guard-judgment.test.ts` exited 0: 4 files, 21 cases passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/run-app.test.ts test/running-case-projects.test.ts test/tests-reading.test.ts test/layers.test.ts test/reach-guard.test.ts test/editor-candidates.test.ts test/launcher-list.test.ts test/built-app.test.ts test/gate-course.test.ts test/records-place-config.test.ts test/repository-gate.test.ts` exited 0: 11 files, 88 cases passed.
- `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0: 57 files passed and 7 skipped, 426 cases passed and 13 skipped, in 199.00 s. `apps/desktop/dist` stood absent after it.
- From the repository's top, `git grep --no-color -n -e '__dirname, "\.\.", "dist"' -e 'APP_DIR, "dist"' -- apps/desktop/test` printed one line, `apps/desktop/test/run-app.test.ts:51`, and exited 0. That line is the case of row A5, which reads by `existsSync` and `statSync` that the refused global setup wrote nothing into the worktree's `apps/desktop/dist`; the correction row of `frame/plan.md` *Judgments of the run* on the **Absence** sentence states the search's result so. The build's own run of the search, before `run-app.test.ts` was first committed, printed nothing, because `git grep` reads no untracked file.

`node apps/desktop/scripts/tests-reading.mjs <the paths the phase changed>` printed 593 test files, since the reach guard and the configuration it changed load in every project. This is the plan's only phase, so the files of that class the plan row does not name by name are the broad run's (`skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, the row *Phase boundary*), and the broad gate's command runs the whole desktop suite.

**The run on the real path** started both runs at once twice inside its 25 minutes, from <scratch>/real-path.sh and <scratch>/real-path-2.sh, each a shell script that starts `OWLERY_BACKGROUND=1 pnpm run test:app` and `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` in `apps/desktop` in the background and stops both by their process ids at the bound. In the first, both exited 0 and neither output held `ENOTEMPTY`, but the screenshot run waited for the machine's slots until `test:app` had ended, so the two builds did not run at once. In the second, `test:app` exited 0 and the screenshot run was still waiting for other worktrees' turns at the bound. `apps/desktop/dist` stood absent before and after each. `gaps.md` holds the promise as not verified, and names who takes it. This is a limit outside the repository that bounds the run, as G12 names it: the machine's slots, which other worktrees' runs held at the time.

The 7 files `pnpm run test:app` skipped run only where a variable of their own is set. Five of them are files the phase changed or read through a helper it changed: `role-session.test.ts`, `pane-session.test.ts`, `editor-measurement.test.ts`, `editor-typed.test.ts` and `launch.test.ts`. None of their cases ran, and `gaps.md` names them.
