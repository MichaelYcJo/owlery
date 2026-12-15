# Phase 2: 1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder

## What this phase found

### The frame, judged before the build

The frame holds as written, with one part that HEAD contradicts. `frame/plan.md` *Judgments of the run* holds no correction row. Judged against the plugin's `skills/implement/SKILL.md` *The frame is judged before it is built to*.

- **The release's version move had not reached the base when this phase wrote the README.** *Scope* item 8 of `frame/design.md` names the release that carries this work "by the version `apps/desktop/package.json` holds once the base holds the release's version move". The row of #1228 in `frame/plan.md` *Overlap with the release* says #1228 merges first and that phase 2 merges the base that holds the move before it writes the paragraph. On 2026-12-15, after `git fetch origin --prune`, `git show origin/release/v0.8.0:apps/desktop/package.json` printed `"version": "0.7.0"`, and `gh pr view 1268` printed the state `OPEN` for #1228's pull request. So the phase could not keep the item as stated.
- **What the build made instead.** The README names the last published release before this work: "Quit Owlery Completely…" comes first where the Owlery being replaced is version 0.7.0 or earlier, and a plain Quit is enough where it is a later version. The first half is a fact of a published release. The second half holds for every release after 0.7.0 that holds this work, and fails only for a release cut from `main` after 0.7.0 that does not hold it. `gaps.md` *Not done* holds what is left. Judged against the plugin's `skills/agent-contract/SKILL.md` rule 19, which holds a version number written before the commit that moves it as a prediction of a state outside the branch.

### Choices taken from `left to the build` rows

- **Each further place of the tree, outside the policy root, that says the daemon's files, the role bundle or the chain command stand inside the app.** The search below printed one place this work makes false: the comment on `packagerConfig` in `apps/desktop/src/package/package.ts`, which gave the user's `claude` loading the bundle from `dist/bundle` as a reason the app's files stay a folder. It now gives the copy as that reason. The comments of `apps/desktop/src/daemon/main.ts` and `apps/desktop/src/daemon/adapters/claude-roles.ts` and the two sentences of `apps/desktop/role-bundle/README.md` hold as they stand, since the copy keeps the layout of `dist/` and is made from the app's files. The test files the search prints name `/app/dist/bundle` as a made-up path handed to a function. The search:

  ```
  git grep -n -i -E 'beside this script|dist/bundle|leave those files|inside the app|in the app.s folder|ships? (inside|in) the app|bundle inside|from the app.s folder' -- ':!agentory/threads' ':!docs'
  ```

  The search is a sample of the spellings in view. The row names the round's proofer as its reader.

### How the app is wired, for the round

- **`daemonForLoad` of `apps/desktop/src/main/daemon-client.ts` is handed the act that attaches**, in place of the call of `ensureDaemon` it ended with. `apps/desktop/src/main/main.ts` hands it `findOrStart` of `apps/desktop/src/main/daemon-files.ts`, with `appDir` the folder above the main script, `packaged` from `app.isPackaged`, `answering` from the new `answeringDaemon(runDir)`, and `start` from `ensureDaemon(runDir, script)`. The act is handed in, and not imported, because `apps/desktop/src/main/daemon-files.ts` imports `DaemonEnded` from `apps/desktop/src/main/daemon-client.ts`, and an import back would make a cycle. *Scope* item 3 places the wiring in `apps/desktop/src/main/main.ts`. `daemonForLoad` no longer takes `startMs`, which no caller passed.
- **`answeringDaemon(runDir)` is the check `ensureDaemon` opened with**, moved into a function of its own, so `findOrStart` and `ensureDaemon` ask the same question. A load that finds a daemon still sends it one hello, `answering`'s, since `findOrStart` calls no `start` then.
- **`package:verify` runs the copy's checks after the status line reads that the daemon runs.** The window asks for its daemon only once `findOrStart` has removed the other copies, so the removal has run by then. The planted folder of another build is named `0` sixty-four times, which no `daemon.js` gives as its SHA-256.
- **The window's sentence where no copy can be made** needed no wiring: the handler of `Channel.daemon` answers the window with the rejection's message, as `trail/phases/phase-1.md` says.

### Two apps of different builds starting on one run folder at once

Phase 1's hand-back named the case and filed nothing. This phase's wiring makes it reachable in the packaged app. Two packaged apps of different builds, on one user data folder, each find no daemon at the same moment. Each makes its own copy and starts its own daemon from it, since the daemon holds no lock on its run folder (`apps/desktop/src/daemon/main.ts` writes `daemon.json` at its start whatever stands). The app whose daemon answers first removes the other's copy, which is already whole and named for its build. The other daemon then runs from a removed folder and opens no new pane: node-pty starts `spawn-helper` from that folder at each pane. Before this work the same race left two daemons on one run folder as well, with their files in place. It needs two installs of different builds that share the user data folder, opened within the second a start takes. The frame's chosen row "The app removes every folder under `builds/` but the one…" already accepts that a daemon no window waits for loses its files. Judged against `frame/plan.md` *Alternatives considered*, that row. Nothing was filed, as the spawn asked.

### Seen red and mutation claims

Each block is the command as typed in `<root>/apps/desktop`, then the last line it printed, or for a run of one mutant its first, which holds the verdict.

The new case of `daemonForLoad` and the cases of `ensureDaemon`, against a load that starts the script itself in place of calling the act it is handed, and against an `answeringDaemon` that gives the named daemon whether or not it answers:

```
agentic mutate src/main/daemon-client.ts --replace '  return attach();' '  return ensureDaemon(runDir, daemonScript);' --replace '  return named && (await answers(named)) ? named : undefined;' '  return named;' --tests "node scripts/test-in-electron.mjs test/daemon-client.test.ts test/daemon-files-starts.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (19.1s)
```

The new case of `test/daemon-restart.test.ts`, the case of S9's wiring, against an app that takes itself for packaged. Its failing line read `daemon.json`'s `script` under `run/builds/<build>/` where `dist/daemon.js` was expected:

```
agentic mutate src/main/main.ts --timeout 1200 --replace 'packaged: app.isPackaged,' 'packaged: true,' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-restart.test.ts -t 'starts the daemon of an app started from a checkout'"
red: the cases failed against the mutation (exit 1) (28.6s)
```

The checks `package:verify` adds, seen red against a package built from `apps/desktop/src/main/main.ts` and `apps/desktop/src/main/daemon-client.ts` as `978bdf728` holds them, with `apps/desktop/src/package/package.ts` as HEAD holds it. The two files were written through a scratch index, as the plugin's `skills/agent-contract/SKILL.md` rule 22 gives the form, and put back from HEAD after the run. `agentic red` with the same command ended with `agentic red: could not run: PermissionError: [Errno 1] Operation not permitted. No verdict, and the paths hold what HEAD holds.`

```
node scripts/package.mjs && node scripts/verify-package.mjs
package:verify: FAILED daemon.json's script: <work>/Owlery.app/Contents/Resources/app/dist/daemon.js, not <work>/ud/run/builds/9baf92356d99c5f8399d248b4585541d35af460cc336d73bb364931a5256e153/daemon.js, the script of the copy of the package's build in builds/ of the run folder
```

`<work>` is the temporary folder `package:verify` made under the system's temporary folder.

### The phase boundary's runs

The listing the phase's changed paths were handed to, with the paths `git diff --name-only 978bdf728 57554faa5` printed:

```
node apps/desktop/scripts/tests-reading.mjs <the eight paths>
```

It printed 63 test files. Each run below was typed in `<root>/apps/desktop` at `57554faa5`, but `package` and `package:verify`, typed at `1476bd9cd`, whose code is the same. Each block quotes the command, then the summary line it printed or its exit code.

The listing's files that are no built-app file, with `test/layers.test.ts` and `test/case-candidates.test.ts`, which read every file of `apps/desktop/test`:

```
node scripts/test-in-electron.mjs <those 15 files>
 Test Files  15 passed (15)
```

The built-app files in one batch, since the phase changed what the built app is built from. The seven files it skipped run only where a variable of their own is set, as `docs/testing.md` *The layers* states:

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  2 failed | 41 passed | 7 skipped (50)
```

The two that failed are cases of the stand-in editor: "opens the worktree's file of a file too large to draw in the editor chosen in Settings at a press of Open in editor (scenario 12)" of `test/diff-view.test.ts`, and "opens the drawn file in the editor chosen in Settings at the line in sight at a press of Open in editor (scenario 3)" of `test/files-view.test.ts`. Each read its stand-in's note as empty. The stand-in writes the note with the shell's `>>`, which makes the file before it writes the line, and each case waits for the file to exist and then reads it (`test/diff-view.test.ts`, the case's `until` on `existsSync(openedFile)`), so a read between the two finds the file empty. This phase changes neither the opener nor the stand-in. The two files, run again alone at the same commit:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/diff-view.test.ts test/files-view.test.ts
 Test Files  2 passed (2)
```

The files of the layer `process` whose cases the phase added or changed, slowed:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-client.test.ts test/daemon-files-starts.test.ts
 Test Files  2 passed (2)
```

The file of the layer `app` whose cases the phase added, slowed:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-restart.test.ts
 Test Files  1 passed (1)
```

```
pnpm run typecheck
exit 0
```

At the repository's top, for `README.md` and `README.ko.md`:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The real path of the issue's first, third, fourth and fifth *Done when* lines, on the build's machine, which signs ad hoc (S12). The variables of the Developer ID signature were left out of the environment, and the packaged output was removed once the runs were read:

```
pnpm --filter @owlery/desktop run package
The package: <root>/apps/desktop/out/Owlery-arm64.dmg
```

```
pnpm --filter @owlery/desktop run package:verify
size <root>/apps/desktop/out/Owlery-arm64.dmg: 127828458 bytes; the app copied out of it: 295028 KiB on disk (du -sk)
```

The lines of that run that hold the checks this phase added:

```
ok   daemon.json's build is the SHA-256 of the package's dist/daemon.js
ok   daemon.json's script is builds/9baf92356d99c5f8399d248b4585541d35af460cc336d73bb364931a5256e153/daemon.js of the run folder, outside the app
ok   the planted folder of another build is gone, the planted folder of the package's build was replaced by a whole copy whose script has the package's bytes, and nothing else stands under builds/
ok   the copy's node-pty, loaded by the app's binary as Node, ran a process that printed its line
--   not signed with a Developer ID certificate, so Gatekeeper's assessment and the notarization ticket are not checked
```
