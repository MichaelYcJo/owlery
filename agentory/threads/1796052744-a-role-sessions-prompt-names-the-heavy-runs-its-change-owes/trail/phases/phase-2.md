# Phase 2: 1796052744-a-role-sessions-prompt-names-the-heavy-runs-its-change-owes

## What this phase found

### The frame read against the commit the phase began at

The phase began at `cd543264`, the orchestrator's judgment of the fold. The coordinates phase 2 builds on hold there (read): `scripts/suite-reads.mjs` exports `SUITE_READS` alone, with the comment's two items `frame/design.md` *Removes* names; its readers are `scripts/gate.mjs`, `apps/desktop/test/own-repository.ts` and `apps/desktop/test/repository-gate.test.ts` (`git grep -n SUITE_READS`, executed); `apps/desktop/package.json` holds the script `screenshots`, which the heavy command `pnpm --filter @owlery/desktop run screenshots` runs; `CLAUDE.md:20` holds the bullet G3 names with the prose list *Removes* names; `agentory/config.json` names the three heavy commands and the `Broad gate` entry alone. `apps/desktop/assets/` and `patches/` stand at the top, so each path of the entry of `test:app` names a folder or file the tree holds.

Two statements of the frame do not hold against the tree as this phase built it. Neither stands in a file this phase writes, so the hand-back names each for the fold:

1. `frame/design.md` *Data & interfaces* says `tests-reading.mjs` lists "with the results cache off and vite's cache in a temporary folder". The script keeps the results cache off and sets no cache folder. A run of vitest's Node API over this repository, with no cache folder and no stream of its own, wrote no file under `apps/desktop` and printed nothing to standard output (executed, a probe with `find apps/desktop -newer <mark>` after it). What did write was vite's default loader of `vitest.config.mts`, which bundles the configuration into `apps/desktop/node_modules/.vite-temp/` (executed, the same `find`). The script loads the configuration with vitest's `configLoader: "runner"`, which reads it in place. Judged against *Scope* item 8 and the purpose of a listing a sandboxed session runs: a file written in the worktree is the cost, and a cache folder nothing writes to guards nothing.
2. A test file that runs a script by its path is not listed for that script. `node apps/desktop/scripts/tests-reading.mjs scripts/gate.mjs scripts/documents-check.mjs apps/desktop/scripts/tests-reading.mjs` printed nothing and exited 0 (executed), while `test/repository-gate.test.ts`, `test/documents-check.test.ts` and `test/tests-reading.test.ts` each run one of those scripts as a process. Vitest's graph follows imports alone, as G12 says, and a spawned script is no import. `role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once* says a test file reads a path when its cases open it, import it or load it, so a crafter's prompt that names "the test files that read the paths changed" misses these. The three files were found by `grep -n -E '"scripts", "[a-z-]+\.mjs"|scripts/[a-z-]+\.mjs' test/*.test.ts` in `apps/desktop`, which is a sample: a file that builds a script's path another way is not in it. *Scope* item 8 states the listing as imports, the paths given and `SUITE_READERS`, so this phase builds that and adds no reader of spawned scripts.

### Decisions settled while building

- **`tests-reading.mjs` exports `testsReading(paths, { desktop, top, readers })`, and runs it as a command only where it is the script Node started.** The case of the fixture package calls it over a folder of its own, whose test files each write a file if they are loaded. The command gives it the desktop app's folder, the repository's top, and `SUITE_READERS`. Judged against S9, whose "loads no test module" no run over this repository can show.
- **Each given path is resolved from the repository's top that the script's own place names**, and not from the working directory. The daemon runs the command in the worktree's top, and a crafter may run it from any folder.
- **A test file among the given paths is listed by vitest's own filter**, which keeps a test file whose module is among the related paths. The script adds no code for it, and the fixture case pins it with `pkg/test/c.test.ts`.
- **A path given more than once, or named both by the graph and by `SUITE_READERS`, prints once, and the lines print sorted.** The fixture case's readers name `pkg/test/a.test.ts`, which the graph also lists.
- **No path lists nothing.** Vitest's filter returns no test file where `related` is empty and the run does not watch. The script held its own guard for it until `1baf564d`, which a mutant removed with the case still green; the case of no path pins vitest's answer.
- **S10's declaration case asks each heavy command but `test` to name its input, and `Tests reading paths` to read as `node apps/desktop/scripts/tests-reading.mjs`.** Before, it asked only that nothing went unread, which held while this repository declared nothing. `test` keeps no entry, as `frame/design.md` *Out, and why* states: its narrow runs are by file, which the listing names, and its whole run is the broad gate's.
- **`SUITE_READERS` keeps `SUITE_READS` in its order**, so `repository-gate.test.ts`, whose case reads `SUITE_READS.at(-1)`, reads the same document.

### Seen red, and each unit broken

Each new case ran red before its code:

- `test/tests-reading.test.ts`, both cases, before `tests-reading.mjs` stood: each failed on its first assertion, `expected 1 to be +0`, with `Cannot find module '.../apps/desktop/scripts/tests-reading.mjs'` (executed, `node scripts/test-in-electron.mjs test/tests-reading.test.ts`). That red names no guard of the script, so each guard was shown red by the breaks below.
- `test/records-place.test.ts`, the case of S10, before `agentory/config.json` changed: `AssertionError: expected [] to deeply equal [ 'install', 'test:app' ]`, on the line that asks each heavy command but `test` to name its input (executed, `node scripts/test-in-electron.mjs test/records-place.test.ts -t "S10 of #472"`).

`agentic mutate` was run on each unit that adds behaviour, after its commit (executed):

| File | Breaks | Cases | Verdict |
|---|---|---|---|
| `apps/desktop/scripts/tests-reading.mjs`, at `ea180898` | no dedupe; no sort; no reader named; absolute paths printed; paths given unresolved; the default config loader; the temporary folder kept; no cache folder; no stream of its own; every test file listed in place of the related ones; the lines joined by commas | `node scripts/test-in-electron.mjs test/tests-reading.test.ts` | 8 red. The default loader, the cache folder and the streams survived. `1baf564d` removed the cache folder and the streams, which guarded nothing, and gave the fixture package a `node_modules`, where the default loader writes |
| `apps/desktop/scripts/tests-reading.mjs`, at `1baf564d` | no dedupe; no sort; no reader named; absolute paths printed; paths given unresolved; the default config loader; every test file listed; the lines joined by commas; the first argument dropped | the same | 9 red |
| `scripts/suite-reads.mjs`, at `1baf564d` | the readers of `docs/design.md` emptied, the break `frame/plan.md` phase 2 names | the same | red, on `expected [ …(25) ] to include 'apps/desktop/test/themes.test.ts'` at `test/tests-reading.test.ts:36` (executed, the output kept by the run's own command) |
| `apps/desktop/scripts/tests-reading.mjs`, at `1baf564d` | the default config loader, run again to read its failing line | the same | red, on `expected [ 'node_modules', …(9) ] to deeply equal [ 'node_modules', 'src', …(7) ]` at `test/tests-reading.test.ts:74`, the line that reads the fixture package after the listing |
| `agentory/config.json`, at `1baf564d` | `Tests reading paths` removed; the entry of `screenshots` removed; an empty pathspec in that entry; a key `lint` in `Check inputs` | `node scripts/test-in-electron.mjs test/records-place.test.ts -t "S10 of #472"` | 4 red |

`CLAUDE.md` and `changelog.md` are prose that no case reads.

### The phase's runs

Each run below is of the tree at `1baf564d`, the phase's last code commit (executed):

- In `apps/desktop`, `node scripts/test-in-electron.mjs test/tests-reading.test.ts test/records-place.test.ts test/repository-gate.test.ts`: 3 files, 64 cases passed, exit 0.
- In `apps/desktop`, `node scripts/test-in-electron.mjs test/themes.test.ts`: 17 cases passed, exit 0.
- From the top, `node apps/desktop/scripts/tests-reading.mjs scripts/suite-reads.mjs agentory/config.json` printed `apps/desktop/test/records-place.test.ts`, `apps/desktop/test/repository-gate.test.ts` and `apps/desktop/test/themes.test.ts`, exit 0. Over every path the phase changed, `git diff --name-only cd543264 HEAD`, it printed those three and `apps/desktop/test/tests-reading.test.ts`, each of the layer `process` but `themes.test.ts`, of the layer `logic`. Each ran in the two runs above, so no further file and no built-app file was owed.
- A typecheck of the changed TypeScript files and what they import, `npx tsc --noEmit -p <scratch>/tsconfig.changed.json`, a configuration that extends `apps/desktop/tsconfig.json` with `include` empty and `files` naming `test/tests-reading.test.ts`, `test/records-place.test.ts`, `test/repository-gate.test.ts`, `test/own-repository.ts`, `scripts/tests-reading.mjs` and `scripts/suite-reads.mjs`: exit 0, and `--listFilesOnly` names each of them. The repository's typecheck is the broad gate's (`gaps.md`).

### `frame/questions.md` Q2, measured

The time and memory of the script, from the top, on the owner's Mac (MacBookPro18,1, 10 cores, 16 GB, macOS 26.6) on 2026-12-01, at load averages 5.41, 4.52 and 6.25 (executed, `/usr/bin/time -l`):

| Paths | Lines printed | Real | Maximum resident memory |
|---|---|---|---|
| `apps/desktop/src/daemon/heavy-runs.ts docs/design.md`, three runs | 26 each, `apps/desktop/test/heavy-run.test.ts` and `apps/desktop/test/themes.test.ts` among them | 2.57 s, 2.44 s, 2.39 s | 517 MB, 489 MB, 538 MB |
| the seven modules phase 1 changed | 58 | 2.56 s | 474 MB |

The second half of Q2, whether the script runs in a crafter's role session under Claude Code's sandbox, waits for the first build stage that meets it, as the row's default says. What this phase ran in its place: the same command under `sandbox-exec` with a profile that refuses every write outside `/dev`, `/private/var/folders` and `/private/tmp`, and every network use, exited 0 and printed the same 26 lines (executed). The same profile refused `touch apps/desktop/test_tmp_probe` with `Operation not permitted` (executed), so it can refuse a write in the worktree. That run shows the listing needs no write and no network. It does not show what Claude Code's own profile refuses beyond writes and the network, such as starting esbuild's process.

### What the fold needs

- `docs/testing.md:123` and `docs/testing.ko.md:123` close with "The list's own comment says which case reads each of its paths." `scripts/suite-reads.mjs` now holds that in `SUITE_READERS`, and its comment no longer says it. The policy root changes through `frame/design.md` *Rule changes*, which holds no operation for that sentence.
