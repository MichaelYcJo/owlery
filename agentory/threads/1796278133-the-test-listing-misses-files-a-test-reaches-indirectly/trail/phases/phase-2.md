# Phase 2: 1796278133-the-test-listing-misses-files-a-test-reaches-indirectly

## What this phase found

**The frame holds for phase 2, with the departures below.** Each file and name that *Scope* items 7 and 8, H1 and H5 state was read at `028c33d4`, and each stood as phase 1 left it. `frame/questions.md` Q1 and Q2 are open, and the build takes their defaults. Q1's default (a) is the `screenshots` entry phase 1 wrote, which this phase does not touch. Q2's default (a) is the measuring run, which this phase leaves to the orchestrator (`gaps.md` *Not verified*).

### Decisions the build took, each with its grounds

- **How the guard knows the running test file and its declarations** (`frame/plan.md` A19, left to the build). `apps/desktop/test/own-repository.ts` keeps a module-level list of each place `ownFile` and `ownPath` returned, and exports it as `declaredPlaces()`. The guard imports that module and reads the list at each act. It takes the test file from `expect.getState().testPath` when the setup file runs. Both hold for one test file because the configuration keeps vitest's default `isolate` under the `forks` pool, so each test file runs in a process of its own and loads both modules anew. A probe of three files with `--maxWorkers=1` showed three different process ids. The reader is the proofer. It was judged against *Scope* item 7, which says a path is declared where `ownFile` or `ownPath` returned it "in the same test file's run".
- **Which functions the guard wraps** (`frame/plan.md` A20, left to the build). The guard replaces the exports of `node:fs`, of `promises` of `node:fs` and of `node:child_process` through `createRequire`, then calls `syncBuiltinESMExports`, so an ES import, a `require` and a package's code all meet the wrapper.
  - `node:fs`: `readFileSync`, `readFile`, `readdirSync`, `readdir`, `opendirSync`, `opendir`, `openAsBlob`, `copyFileSync`, `copyFile`, and `openSync` and `open` where their flags can read.
  - `node:fs/promises`: `readFile`, `readdir`, `opendir`, `copyFile`, and `open` where its flags can read.
  - `node:child_process`: `spawn`, `spawnSync`, `execFile`, `execFileSync` and `fork`, read as a command, an argument list and options, and `execSync`, read as a command line and options. The promised form of `execFile`, which `promisify` runs in its place, is wrapped as well.
  - Left out, since each reaches a wrapped function first, so the read or the start is noted all the same: `createReadStream` opens with `open`; `cpSync`, `cp` and `cp` of `node:fs/promises` copy each file with `copyFileSync` or `copyFile`; `globSync` and `glob` list each folder with `readdirSync` or `readdir`; `exec` starts its shell with `execFile`. The fixture of `reach-guard.test.ts` calls each of these, and each case that checks the lines expects its path. Mutants first showed the entries for `createReadStream`, `cpSync`, `cp`, `exec` and the glob's root redundant, and the build then removed them (`d0387b38`, `5c89b08c`).
  - The reader is the proofer.
- **A start's environment counts only values that differ from the environment the test file began with.** *Scope* item 7 says a start is a reach where "the value of one of its environment variables" names a path. Read literally, every start in the tree would note `PWD`, `INIT_CWD` and `npm_package_json`, which name the repository's folders whenever `pnpm` runs the suite. Those values reach the process whether the case names them or not. So the guard snapshots `process.env` when the test file begins and reads a start's value only where it differs from that snapshot. Each value is split at the path delimiter. The fixture's inherited `OWLERY_INHERITED` holds this. It was judged against *Scope* item 7's purpose, that a case's own reach is noted.
- **A start's `cwd`, and an argument that names that folder, is no reach.** *Scope* item 7 says the folder a process starts in is not read as a reach. An argument such as `.` with `cwd` set to the same folder names that folder, so the guard drops it too. A start's command and arguments are also judged against the excluded roots and the top, the same as a read.
- **Which place each reach of G2's sample declares** (`frame/plan.md` A21, left to the build). The reader is the proofer.
  - `apps/desktop/role-bundle` as one folder, read by `chain-command-run.ts`, `claude-adapter-cases.ts`, `daemon-role-sessions-cases.ts`, `daemon-word-questions.test.ts`, `stage-models.test.ts` and `workflow.test.ts`. Product code reads many files under the folder it is handed (agents, inspectors, workflows, skills), so a file's grain would need one place for each.
  - `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` alone, for `pr-check.test.ts`, since the case reads that one form.
  - `apps/desktop/package.json` alone, for `korean-input.test.ts`, `records-dialog.test.ts` and `records-place-workflow.test.ts`.
  - `apps/desktop/scripts/suite-turn.mjs` and `apps/desktop/scripts/layers.mjs`, each alone, for `suite-turn.test.ts`, which copies both by path (phase 1's note *For phase 2*).
  - `apps/desktop/vitest.config.mts` gains the reader `reach-guard.test.ts`, whose fixture configuration imports it by its absolute path, as `layers.test.ts` does.
- **`FOLDERS` and `CASE_READS` stay unjoined to `PATH_READERS`** (`frame/plan.md` A18, left to the build). Phase 1 left them in the listing's `OWN_WITHIN` for the guard to need. This phase's guard records and refuses nothing, and its *Delivers* cell names G2's sample, which holds neither case. So the measuring run lists the reads of `file-sizes.test.ts` and `citations.test.ts` under those places, and phase 3 declares them with the rest of its list. `gaps.md` *Not done* says so.

### Departures from the frame

- **S6 and S11 say "another file of the same worker"; under this configuration no two test files share a worker's process.** Vitest's default `isolate` gives each test file a process of its own (the probe above). So the case that holds the per-file declaration runs two fixture files one at a time (`--maxWorkers=1 --no-file-parallelism`). One file declares a place, and the other reads that place and is noted. That is the reading S6 holds, and no statement of the frame is false for the build. Phase 3's refusing arm meets the same fact.
- **A read can write the same line twice.** `readFileSync` without an encoding opens its file through `openSync`, and both are wrapped. H5 allows a repeated line, so the cases compare the set of lines.
- **A fixture's test file is named by a path that opens with `../`.** The fixtures stand in a temporary folder outside the top, so their path from the top climbs out of it. A test file of the tree stands under the top and is named without `../`, as H5 states.

### What the cases hold, and how each was seen red

`apps/desktop/test/reach-guard.test.ts` (new, layer `process`; S11) holds 11 cases.

- Four pure cases of `reachOf`, the judgment of one path, over a temporary folder that stands for the top: a path from the top, the top, a path outside it, a missing path, each excluded root, a declared place and a path beside a declared folder whose name opens with the folder's.
- One case of the configuration: `projectsOf` over a temporary root with one file of each layer gives each project the guard as a setup file.
- Six cases of the recording arm. Each runs fixture files through the configuration's own `projectsOf`, in a vitest of their own with a JSON report, as `layers.test.ts` does. Three runs start at once: five files with `OWLERY_REACHES` set, two files one at a time with it set, and one file with it unset. The cases read each read and each start the fixtures name (24 paths read, 9 started), with nothing else. They also hold whole lines from two files that each read 200 times at once, the per-file declaration, and the unset arm, which writes no file and leaves `readFileSync` unwrapped.

Before `vitest.config.mts` loaded the guard, 6 of the 11 cases failed: the configuration case and five of the recording arm. The four pure cases and the unset case passed. After the wiring, all 11 passed.

`agentic mutate` ran with `--tests "node scripts/test-in-electron.mjs test/reach-guard.test.ts --bail=1"`.

- Over `apps/desktop/test/reach-guard.ts` at `5264e891`: 34 mutants, 26 red and 8 survived. Two survivors were the string and numeric flag checks, whose write-only fixture targeted `LICENSE`, which another fixture reads. The fixture now targets `apps/desktop/build.mjs` and `apps/desktop/tsconfig.json`. The other six were the entries for the glob's root, `createReadStream`, `cpSync` and `exec`, a re-entry flag and a check that a function was already wrapped. `d0387b38` removed them.
- At `d0387b38`: 23 mutants, 19 red and 4 survived. Survivors: the `cp` entries of `node:fs` and of its promises, and a mark set on each wrapper. `5c89b08c` removed all three. The fourth was the `readFileSync` entry, which a read without an encoding reaches through `openSync`. A fixture now reads `docs/name.md` as text, which reaches no open.
- At `5c89b08c`, over the changed units: the `readFileSync` entry removed, and the setup made to run where the variable is unset, were each red. A third mutant gave the variable a fallback inside the check that it is set, where it is always set. That mutant changes nothing, so its survival is no verdict. The same fallback with the check removed was red at the unset case.
- Over `apps/desktop/test/own-repository.ts` at `8d3d2560`: the note of a place removed, and each helper's return made undeclared, were each red (3 of 3). Then a look for an already-noted place was cut, since nothing watched it (`54afdcc6`).
- Over `apps/desktop/vitest.config.mts` at `54afdcc6`: the guard removed from each of the four projects' setup files was red (4 of 4).

### The narrow runs of G2's sample

The narrow run was taken once before the declarations and once after. Each time, `OWLERY_REACHES` named a file in scratch, and `node scripts/test-in-electron.mjs` ran in `apps/desktop` over nine files: `stage-models`, `workflow`, `records-place-workflow`, `suite-turn`, `pr-check`, `daemon-word-questions`, `claude-adapter`, `daemon-role-sessions` and `chain-command`. Both runs passed 162 of 162 cases.

- Before (`786800ad`): 322 lines, 56 of them distinct. They were reads of files under `apps/desktop/role-bundle/` by `chain-command`, `daemon-role-sessions`, `daemon-word-questions`, `pr-check`, `stage-models` and `workflow`; `apps/desktop/package.json` by `records-place-workflow`; `suite-turn.mjs` and `layers.mjs` by `suite-turn`; and `.github/workflows/owlery-inspection.yml` by `records-place-workflow`. No line named a read of vitest's own.
- After, with the declarations of `29adf52a`: one line, `records-place-workflow.test.ts`'s read of `.github/workflows/owlery-inspection.yml`. That read lies outside G2's sample, so the measuring run lists it for phase 3.
- `claude-adapter.test.ts` wrote no line before the declarations. Its helper's declaration follows G2's sample, and the helper's other importers (`claude-roles`, `claude-role-launch`, `claude-launch`, `claude-streams`) were not in the narrow run.

### Runs, at the head each names

- The phase-boundary set at `54afdcc6`: `node apps/desktop/scripts/tests-reading.mjs` ran from the top for the 16 paths changed since `028c33d4`, and listed 53 files. The 51 of layers `logic`, `process` and `pty` ran in one command in `apps/desktop`, `node scripts/test-in-electron.mjs <the 51 files>`, and passed: 51 files, 847 cases. The set holds `reach-guard.test.ts`, `layers.test.ts`, `repository-gate.test.ts`, `tests-reading.test.ts`, `file-sizes.test.ts`, `citations.test.ts`, and each file of K2, K3 and K5 the phase changed.
- The two `app` files of the set, `korean-input.test.ts` and `records-dialog.test.ts`, ran at `54afdcc6` with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts test/records-dialog.test.ts`. They passed 35 cases. One case was skipped: the person's typed run, which runs only where its variable is set.
- `pnpm run typecheck` in `apps/desktop` at `54afdcc6`: exit 0.
- On the real path, `reach-guard.test.ts` runs its fixture files through the configuration's own projects. Its run in the set above is that run.

### Further places that name what this phase adds

`git grep -n -e OWLERY_REACHES -e declaredPlaces -e reach-guard -- . ':!agentory/threads/'` at `54afdcc6` printed lines in `own-repository.ts`, `reach-guard.ts`, `reach-guard.test.ts`, `vitest.config.mts` and `scripts/suite-reads.mjs`, each written by this phase. No document under `docs/` names them, and `frame/design.md` *Rule changes* writes the rule at settle. `git grep -c -e 'join(__dirname, "..", "role-bundle")' -e 'join(__dirname, "..", "package.json")' -e '"role-bundle", "docs", "forms"' -- apps/desktop/test` printed nothing (exit 1), so no case of G2's sample still builds those paths itself. The same search over `028c33d4`, the positive control, counted 12 lines in 10 files, each a file this phase changed. `suite-turn.test.ts` builds its copies' paths in a loop that pattern does not match; the range's hunk shows it replaced.

### For phase 3

- `records-place-workflow.test.ts` reads `.github/workflows/owlery-inspection.yml` by a path it builds (the narrow run above).
- `file-sizes.test.ts` and `citations.test.ts` read under `FOLDERS` and `CASE_READS`, which no declaration covers yet (A18 above).
- The guard is loaded in the `app` project too, so `test:app` records the reaches of the built-app files.
- Each test file runs in a process of its own, so the refusing arm can keep the guard's module-level state as the recording arm does.
