# Grounding: the runs a change needs are told from their words

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The runs of a work item* | The slots a run takes, what the listing names and what a later gate runs. *Scope* items 1, 3 and 4 change it, and `## Rule changes` states how. Its reason for a first gate of every file, a reader the listing misses, keeps that gate out of scope. |
| `docs/testing.md` *A document the suite reads* and the header of `scripts/suite-reads.mjs` | A case reaches a file of the repository through a declaration, which is why the listing can stand for the readers of a `package.json`. |
| `CLAUDE.md` *Work items across sessions and machines* | No phase is larger than one spawn closes, and a heavy check runs where its input changed. The built-app files stay for a moved version because their input holds it. |
| `docs/architecture.md` *Overall layout* | A new subject takes a file of its own: the two new modules. |

## Facts

`<scratch>` is this spawn's scratch directory. The probes ran in a clone of the branch there, with a copy of another worktree's installed dependencies at the same manifests.

- **What makes a run of one file wait.** `apps/desktop/scripts/suite-turn.mjs` reads the words itself and takes any word that opens with `-` and holds no `=` as a sign that no file is named. It stands in the repository, and it is what #581 asks to change. At the commit read, over a tree of 683 test files and 12 cores, `<a logic file> --bail 1` and `<a logic file> -t "a b"` asked 8 slots, and `--bail=1` and `--testNamePattern=a b` asked none. (`executed`: `node <scratch>/test_tmp_words.mjs <clone>/apps/desktop`)
- **vitest's reader separates files from values.** For the same words, `parseCLI` of the installed vitest 4.1.12 gave the file as the one filter. It gave none for `-u <file>`, `--bail <file>`, `--changed <file>` and `-- <file>`, threw for `--silent <file>`, read each of `-c`, `-r` and its long form as one option, and gave `[true]` for a `--project` with no name. Loading it took 612 ms on a machine under load. (`executed`: the same command)
- **`--root=`, `--dir=` and `--config=` in the `=` spelling ask by the filters alone today**, though they change which files vitest finds. (`executed`: the same command, for `--dir=` and `--config=`; `--root=` is read from the same loop)
- **The launcher reads its words with that reader already, except where they hold `--all`.** `apps/desktop/test/installed-electron.test.ts` runs a copy in a tree with no vitest, with `--all` and a file, and `apps/desktop/test/suite-turn.test.ts` runs one with `--all`. The later gate's own run is `--all` with a list of files. S4 stands on it.
- **What makes the listing name the whole suite.** vitest returns every file where a given path matches its default `forceRerunTriggers`, and `**/package.json/**` is one. The listing passes no other value. It stands in this repository's call, and it is what #561 asks to change. (read in the installed package)
- **The change of the listing, measured.** `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` printed 683 files, all there are. With an empty list of triggers passed to vitest it printed 100: 72 of `app`, 11 of `logic`, 11 of `process`, 3 of `daemon` and 3 of `pty`. For the root's `package.json` it printed 683 before and none after. The answer took about 2 s before, because no graph was read, and 24 to 26 s after, beside a whole run of another work item. Listings of other paths took 18 to 19 s before the change on the same machine. (`executed`, in the clone)
- **The other default trigger never matched.** `**/{vitest,vite}.config.*/**` does not match `vitest.config.mts` in the picomatch vitest uses, and the listing for `apps/desktop/vitest.config.mts` printed the same 15 files before and after. Its change runs every file at a gate by the gate's own list. (`executed`: `node <scratch>/test_tmp_triggers.mjs <clone>/apps/desktop`, and the listing with `cmp`)
- **What makes a later gate run every file for a moved version.** `scripts/gate-course.mjs` takes each path the `install` entry of `Check inputs` selects as harness, and that entry selects each `package.json`. The version is moved twice a release. In the four squash commits `1993a14f2`, `c68d29521`, `0aeade92a` and `f8fd15c39`, which are on `release/next`, `apps/desktop/package.json` changed by one line and was the only path of the harness. (`executed`: `git diff --name-only` and `--numstat` over each)
- **What the gate's change saves, before it is built.** In the eight whole runs the clone kept on 2026-12-22, the 100 files took 1.16 to 1.30 million ms of the 4.2 to 4.8 million ms of all files. At the counts of those runs, 8 files at once before the built app and 6 built-app files, the newest run's groups were bound by 433 s and 168 s. The 28 listed files of the first group sum to 282 s, about 35 s at 8 at once. So a gate after a moved version falls from about 600 s to about 200 s on that machine, and most of what is left is the built app. These are estimates from the files' times and not a run. (`executed`: a sum over the records in the clone's `owlery-run-times`)
- **The version reaches a built app.** `apps/desktop/build.mjs` writes it into the daemon and the chain command, and `apps/desktop/test/run-app.ts` is declared as a reader of `apps/desktop/package.json`.
- **An undeclared read fails.** `apps/desktop/test/reach-guard.ts` is a setup file of every project of `apps/desktop/vitest.config.mts`, and its case holds a refused read of the root's `package.json`.
- **A harness judgment is asked only of a gate with a last run**, whose commit HEAD holds, so the text to compare with is that commit's.
- **The job `changes` of `.github/workflows/check.yml` runs the gate's `--decide` with Node alone**, so a module the gate imports at its start imports no package.
- **The bound on a file's size**, 1000 lines with a guide of 800, holds under `apps/desktop/src` and `apps/desktop/test`. The test files this work grows stand at 300 (`suite-turn-slots.test.ts`), 589 (`suite-turn.test.ts`), 333 (`tests-reading.test.ts`) and 402 (`gate-course.test.ts`) lines. (`executed`: `wc -l`)
- **No number of this frame is set from runs.** The counts of slots stay those of `apps/desktop/scripts/layers.mjs`, so no limit outside the repository bounds a number here.
- **`pnpm run <script> -- <file>` passes the `--` on.** pnpm 10.33.0 handed the script `--` and the file. (`executed`, in a package of the scratch directory)

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Teach `suite-turn.mjs` the options that take a value, as a list | vitest adds or renames an option, and the run asks for every slot again, or takes a file for a value | The list copies vitest's own, which the launcher already calls |
| Keep both readings and have the count of slots call vitest's reader a second time | The two readings of one run's words part again, as they did here | One reading serves both |
| Add the slots' part to `test-in-electron.mjs`, beside the present reading | The launcher's main file answers for the start of a run and for what the words say, and `suite-turn.mjs` would import its own importer | The reading is one judgment and takes a module of its own |
| Skip an option without `=` and take every other word as a file | `-t test/x.test.ts` counts a case's name as a file, and `--root other` counts too few | It guesses where the reader knows |
| Tell agents to write the `=` form | #581 was reported again and again by agents who had not | It leaves what produces the wait in place |
| Take only `**/package.json/**` out of vitest's list and keep the rest | The kept pattern matches no file of this repository, so it reads as a guard and guards nothing | The empty list is what the listing means: which files read a path |
| Have the listing keep every file for a changed dependency | The command is handed paths and no base, so a changed script line would list the suite again | The gate holds the base, and answers for a dependency |
| Take `package.json` out of the `install` entry | A changed dependency runs the readers alone, and a worktree whose dependencies changed is given no install | It narrows far past the version |
| Count every `package.json` change but one of `dependencies` as no harness | A new `type`, `scripts` or `pnpm` field changes how each file loads or starts, and nothing runs them | The issue asks for the version alone, and each further field needs its own grounds |
| Compare the two texts line by line | A line moved into another object, or a nested `version`, reads as the version | The parsed objects answer exactly |
| Leave out the built-app files too for a moved version | A build that carries a wrong version into the daemon passes the gate | They read the version through the build, and their input selects the file |
| Put the comparison into `gate-course.mjs` | The course of a run also answers for what a `package.json` holds, and the comparison can be tested only by starting a gate | A module of its own is called by a `logic` case |
