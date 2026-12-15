# Phase 1: 1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder

## What this phase found

### The frame, judged before the build

The frame holds as written. `frame/plan.md` *Judgments of the run* holds no correction row. `git diff --stat 36646b32 3768fb56d -- . ':(exclude)agentory/threads'` printed nothing, so each coordinate of *Grounding* and *Technical context* stands at the build's starting commit as the framer read it. Judged against the plugin's `skills/implement/SKILL.md` *The frame is judged before it is built to*.

### What phase 2 reads: the units and how `main.ts` hands them the app's files

This is the choice the first `left to the build` row of `frame/plan.md` *Alternatives considered* leaves, for phase 2's builder.

All units stand in `apps/desktop/src/main/daemon-files.ts`, which imports nothing of Electron:

- `findOrStart(acts)`: the course of a start. It gives the daemon that answers, or starts one where none does, and then removes each copy but the one that daemon runs from. `acts` is `DaemonStartActs<Found>`, where `Found` is any value with an optional `script`, as `Discovery` of `apps/desktop/src/daemon/discovery.ts` now is:
  - `appDir`: the folder that holds the app's `dist/` and `node_modules/`. In `apps/desktop/src/main/main.ts` it is `join(__dirname, "..")`, the folder above the main script, as `daemonScript` is `join(__dirname, "daemon.js")` today. In a package that is `Contents/Resources/app`, and in a checkout `apps/desktop`.
  - `runDir`: the run folder, `runDir` of `main.ts`.
  - `packaged`: `app.isPackaged`. Only a packaged app starts its daemon from a copy. An app started from a checkout starts it from `<appDir>/dist/daemon.js` and writes nothing under `builds/`.
  - `answering()`: the daemon that answers on the run folder, or `undefined`. In `main.ts` it reads `readDiscovery(runDir)` and asks `answers` of `apps/desktop/src/main/daemon-client.ts`. The copy is made only where it gives `undefined`, so a load that finds a daemon writes nothing.
  - `start(script)`: finds or starts a daemon from `script`, as `ensureDaemon(runDir, script, startMs)` does. It rejects with `DaemonEnded` where the process ended before it answered, and `findOrStart` then removes the copy.
- `wholeCopy(appDir, runDir)`: makes or keeps the copy and gives its `daemon.js`. `package:verify` of phase 2 may call it.
- `removeOtherCopies(runDir, script)`, `mayRun(copy, build)`, `buildsFolder(runDir)`, `copyRefusal(folder, refused)`, `DIST_MEMBERS` and `OUTSIDE_MODULES`.

The load's decision stays in `daemonForLoad` of `apps/desktop/src/main/daemon-client.ts`, which ends with `ensureDaemon(runDir, daemonScript, startMs)`. Phase 2 puts `findOrStart` in that place. `otherBuild` keeps comparing a daemon's `build` with the app's own `dist/daemon.js`, and a case added in this phase holds that a `daemon.json` naming a script at another path does not change that answer.

Where the copy cannot be made, `findOrStart` rejects with `copyRefusal`'s sentence, `Owlery could not copy the files of its background process into <builds folder>, so it started none: <what refused>`. The handler of `Channel.daemon` in `main.ts` already answers the window with a rejection's message, so the window shows the sentence with no further wiring.

### Gaps of the frame filled

- **`DaemonEnded`, a new unit of `apps/desktop/src/main/daemon-client.ts`.** *Scope* item 6 removes a copy "whose daemon ended before it answered", and `ensureDaemon` rejected that start and one whose process lives past its wait with the same `Error`. The frame names no way to tell the two apart. `ensureDaemon` now rejects the first with `DaemonEnded`, a subclass of `Error` whose message is unchanged. Phase 2's builder and the round read the result. Judged against `frame/design.md` *Scope* item 6.
- **Two acts handed in, where *Scope* item 1 names "the start of a daemon it calls".** *Scope* item 3 makes the copy only "where no daemon answers", and `ensureDaemon` finds an answering daemon and starts one in one call. A copy made before that call would be written at each load that finds a daemon, and removed again where that daemon is of another build. So the module is handed `answering` beside `start`. Phase 2's builder reads it.

### Choices taken from `left to the build` rows

- **How a half copy that a start is writing is told from one an ended start left.** A copy is written under `builds/.partial-<process id>-<12 hexadecimal characters>`, a name that is no build's. The removal keeps such a folder while a process with that id exists, and removes it otherwise. A crash whose process id the system gives again to a living process leaves its half copy until that process ends. No reader is named in the row.
- **How the copy comes to carry no quarantine attribute.** Each file is copied with Node's `copyFile`, which copies the bytes and the mode alone. A probe in this phase on the build's machine read the attribute after three copies of a file that carried it: `fs.copyFileSync` and `fs.cpSync` of one file dropped it, and `fs.cpSync` of a folder with `recursive` kept it.
- **Whether the copy holds node-pty's folder whole.** Whole: the frame's 5,440 KiB were measured so, and node-pty loads its native file from paths of its own folder.
- **Which test file each case stands in, and its layer.** `apps/desktop/test/daemon-files.test.ts`, `logic`: S1, S2, S4 to S7 and S9's part of the module, with a stand-in for the start. `apps/desktop/test/daemon-files-starts.test.ts`, `process`: S8 through `ensureDaemon` and a stand-in daemon, and S11 with `xattr`. `apps/desktop/test/daemon-files-app.test.ts`, `app`: S3 and H2, with the built daemon, since only the `app` project's global setup builds `dist/`. S10 stands in `apps/desktop/test/discovery.test.ts` and `apps/desktop/test/daemon-client-reads.test.ts`.

### Decisions settled while writing the code

- **A folder under `builds/` that cannot be removed stays, and the start goes on.** The removal is housekeeping, and a daemon that answers is given all the same. The next removal tries again. Judged against `frame/design.md` *Scope* item 4.
- **Each symbolic link is followed while copying**, so no file of the copy names a place of the app's folder. A checkout's `node_modules/ws` is such a link into pnpm's store.
- **A copy follows the `external` lists of `apps/desktop/build.mjs` by a list of its own**, `OUTSIDE_MODULES`, and `build.mjs` now cites it. `gaps.md` *Not done* holds why the list is not derived from the build.

### Constraints the next phase meets

- Two apps of different builds that start a daemon on one run folder at the same moment: the one whose daemon answers first may remove the other's whole copy before the other's daemon writes `daemon.json`. S7 is about two starts of one app, which share one copy. The frame's chosen row "The app removes every folder under `builds/` but the one…" already names the daemon that loses its files.
- The case of S3 starts the built daemon on the suite's Electron, which stands outside the stand-in app folder, so it holds nothing of the app's binary. Q1 of `frame/questions.md` holds that part.
- S9's daemon part, that a daemon started from `dist/` writes that path as its `script`, has no case of its own here: the daemon writes the script Node gives it whatever its folder, and the case of S3 holds that write for a copy. The case of the wiring's decision is phase 2's.

### Seen red and mutation claims

Each block is the command as typed in `<root>/apps/desktop`, then the line the command printed with its verdict. A run of one mutant prints its verdict first and the cases' output after it, so its block quotes that first line.

The cases of `daemon-files.test.ts` against twenty breaks of `daemon-files.ts`: the early return of a copy that may be run, the judgment's comparison, each list, the replacement of a folder that may not be run, the kept copy, the living writer, the folder of `builds/`, the call of `answering`, the packaged course, the removal at `DaemonEnded` both ways, the missing script's refusal, the refusal's sentence, the removal of the other copies, and the removal of a half copy at a refusal and of one a whole copy beat:

```
agentic mutate src/main/daemon-files.ts --replace 'if (mayRun(copy, build)) return script;' '' … (twenty pairs) --tests "node scripts/test-in-electron.mjs test/daemon-files.test.ts --bail 1"
agentic mutate: 20 mutants, 19 red, 1 SURVIVED, 0 with no verdict (153.8s)
```

The survivor was the first, the early return. The case of S2 then also read the time of change of `builds/`, and the mutant was run again:

```
agentic mutate src/main/daemon-files.ts --replace 'if (mayRun(copy, build)) return script;' '' --tests "node scripts/test-in-electron.mjs test/daemon-files.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (5.4s)
```

The case of S11 against a copy of each folder by `cpSync` with `recursive`, and the case of S8 against a removal that never runs at `DaemonEnded`. The first call also held a mutant that copied each file by `cpSync`, which survived: the probe above shows that call drops the attribute as `copyFile` does, so that mutant changes nothing the case can read.

```
agentic mutate src/main/daemon-files.ts --replace '  await copyFile(from, to);' '  (await import("node:fs")).cpSync(from, to);' --replace 'if (error instanceof DaemonEnded) await rm' 'if (false) await rm' --tests "node scripts/test-in-electron.mjs test/daemon-files-starts.test.ts --bail 1"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (7.2s)
```

```
agentic mutate src/main/daemon-files.ts --replace '  if ((await stat(from)).isDirectory()) {' '  if ((await stat(from)).isDirectory()) { (await import("node:fs")).cpSync(from, to, { recursive: true, dereference: true }); return; } if (false) {' --tests "node scripts/test-in-electron.mjs test/daemon-files-starts.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (2.7s)
```

The cases of `ensureDaemon` and of S8 against a start that rejects an ended process with a plain `Error`:

```
agentic mutate src/main/daemon-client.ts --replace 'throw new DaemonEnded(`the daemon did not start' 'throw new Error(`the daemon did not start' --tests "node scripts/test-in-electron.mjs test/daemon-client.test.ts test/daemon-files-starts.test.ts"
red: the cases failed against the mutation (exit 1) (10.1s)
```

The case of the reading of `script` in `discovery.test.ts`, seen red with the reading removed:

```
agentic mutate src/daemon/discovery.ts --replace ', ...(typeof value.script === "string" ? { script: value.script } : {})' '' --tests "node scripts/test-in-electron.mjs test/discovery.test.ts"
red: the cases failed against the mutation (exit 1) (1.8s)
```

The added case of `otherBuild`, which passes against the code before the phase, seen red with the guard it names removed, that is with `otherBuild` also comparing the script's path:

```
agentic mutate src/main/daemon-client.ts --replace 'return found.build === undefined || found.build !== buildOf(daemonScript);' 'return found.build === undefined || found.build !== buildOf(daemonScript) || (found.script !== undefined && found.script !== daemonScript);' --tests "node scripts/test-in-electron.mjs test/daemon-client-reads.test.ts"
red: the cases failed against the mutation (exit 1) (1.7s)
```

The cases of `daemon-files-app.test.ts` against a daemon that names no script, a copy made of links into the app's folder, and a copy without node-pty. The third mutant's first run waited for the machine's slots past the 300 s bound and gave no verdict, and it was run again with a longer bound:

```
agentic mutate src/daemon/main.ts --replace 'build, script: process.argv[1] });' 'build });' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-app.test.ts"
red: the cases failed against the mutation (exit 1) (7.6s)
```

```
agentic mutate src/main/daemon-files.ts --replace '  await copyFile(from, to);' '  await (await import("node:fs/promises")).symlink(from, to);' --replace 'export const OUTSIDE_MODULES = ["node-pty", "ws", "bufferutil", "utf-8-validate"] as const;' 'export const OUTSIDE_MODULES = ["ws", "bufferutil", "utf-8-validate"] as const;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-app.test.ts"
agentic mutate: 2 mutants, 1 red, 0 SURVIVED, 1 with no verdict (337.5s)
```

```
agentic mutate src/main/daemon-files.ts --timeout 1200 --replace 'export const OUTSIDE_MODULES = ["node-pty", "ws", "bufferutil", "utf-8-validate"] as const;' 'export const OUTSIDE_MODULES = ["ws", "bufferutil", "utf-8-validate"] as const;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-app.test.ts"
red: the cases failed against the mutation (exit 1) (230.6s)
```

### The phase boundary's runs

The listing the phase's changed paths were handed to, with the paths `git diff --name-only 3768fb56d 7367690c5` printed:

```
node apps/desktop/scripts/tests-reading.mjs <the eleven paths>
```

It printed 76 test files. Each run below was typed in `<root>/apps/desktop` at `7367690c5`, and each block quotes the command, then the summary line vitest printed or, for the typecheck, its exit code.

The listing's files that are no built-app file, with `test/layers.test.ts` and `test/case-candidates.test.ts`, which read every file of `apps/desktop/test`:

```
node scripts/test-in-electron.mjs <those 28 files>
 Test Files  28 passed (28)
```

The built-app files in one batch, since the phase changed what the built app is built from. The seven files it skipped run only where a variable of their own is set, as `docs/testing.md` *The layers* states:

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  43 passed | 7 skipped (50)
```

The files of the layers `process` and `app` whose cases the phase added or changed, slowed:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-client.test.ts test/daemon-files-starts.test.ts
 Test Files  2 passed (2)
```

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-app.test.ts
 Test Files  1 passed (1)
```

```
pnpm run typecheck
exit 0
```
