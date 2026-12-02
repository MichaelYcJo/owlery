# Phase 1: 1796129247-three-test-files-stand-between-900-and-1000-lines

## What this phase found

**The frame holds for phase 1, except for two operations of `## Rule changes`, one line they leave out, and one fact of G7 that does not move the cut.** The build read the frame against the tree at `1daba1dd`, which holds `origin/release/v0.3.2` at `5caba7c8` and so #564's squash merge. The cuts of H2 fall where G7 and G8 put them. At `1daba1dd`, *a round whose record the check would refuse* starts at line 37 of `apps/desktop/test/chain-judgments.test.ts`, *the orchestrator's judgment of a route left to it* at line 579, and the file's last line is 934. The case *writes repositories.json in the run directory, readable by the user alone* starts at line 629 of `apps/desktop/test/repositories.test.ts`, and the group *RepositoryStore, started from work-items.json* at line 811. The parts that do not hold:

- The first two operations of `frame/design.md` `## Rule changes`, for *State lives in three places* in `docs/architecture.md` and *상태는 세 곳에 둡니다* in `docs/architecture.ko.md`, cannot be applied. Their `from:` line, `check: apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-repositories.test.ts`, stands twice in each section: at lines 266 and 281 of each edition at `1daba1dd`, and twice at `35efd472` too. `apply_op` of the plugin's `skills/settle/scripts/rule_changes.py` refuses each with "the `from` text appears 2 times in section …". The other fourteen operations apply. G16 says every operation applied at `35efd472`, so G16 does not hold for these two. The check was a probe, `test_tmp_rules.py` in the builder's scratch directory, which calls `parse` and `apply_op` on each operation against the documents at `1daba1dd`.
- The second of those lines stands under *A daemon that cannot read `repositories.json` keeps the file aside and starts with no repositories, and it writes over no file it could not read.* Every case of `repositories.test.ts` about a refused file moved to `repositories-file.test.ts`: the `it.each` over `REFUSED` and the five cases after it, up to *answers that it kept nothing aside, and renames nothing, …*. So after this phase, that line names `repositories.test.ts`, which holds none of the rule's cases, and does not name `repositories-file.test.ts`, which holds them. `## Rule changes` holds no operation that names this line apart from the line at 266. The framer reads both lines for the operations that tell them apart. Judged against `frame/plan.md` *Alternatives considered* row 15, which re-points a `check:` line whose rule's cases move.
- G7 says that the group's own `recordAt` and `VERDICT_COMMIT` are read by the first two groups alone. The third group, *the orchestrator's judgments*, reads both at `1daba1dd`: `recordAt` in its case on a proofer's question, and `VERDICT_COMMIT` in its cases on a reversed decision and on refused calls. All three groups stay in `chain-judgments.test.ts`, so the cut of H2 holds and `chain-judgments-route.test.ts` reads neither name.

**The cleanups of `repositories-cases.ts` (row 19 of *Alternatives considered*, left to the build).** `cleanups` and `runDir` stand in `repositories-cases.ts`, exported. Each of the two test files keeps the base's `afterEach`, which drains the imported `cleanups`. vitest gives each test file a module graph of its own, so the two files share no array. The cases of `repositories-file.test.ts` that push onto `cleanups` themselves push onto the same array, as in the base.

**The opening comments (row 20).** `chain-judgments.test.ts` keeps its opening comment as it stood. That comment already named the three groups the file keeps and none of the two that moved. `chain-judgments-route.test.ts`, `repositories-file.test.ts` and `repositories-cases.ts` each open with a comment that names what they hold. `repositories.test.ts` had no opening comment and gets none.

**The order (row 21).** Each definition and each case keeps the base's order. Each import line keeps the base's order with the names its file does not read dropped. tsc runs without `noUnusedLocals` in `apps/desktop/tsconfig.json`, so it would not name an unused import. Each file's import names were taken from a count of each imported name over the file's lines with strings and comments removed. The typecheck holds that no needed name is missing.

**How the lines moved (row 22).** A script in the builder's scratch directory copied the line ranges. It asserted the start of each range's first and last line before it wrote anything.

**Which file each helper of `repositories.test.ts` went to.** `repositories-cases.ts` holds `cleanups`, `runDir`, `PLACE`, `OWN`, `UNSET`, `PLAIN`, `SETUP`, `whole`, `file` and `counts`, each with its comment. Those are G8's shared list plus `cleanups`, which `runDir` pushes onto. `CUT`, which G8 does not name, is read by `OLD` alone, so it stands with `OLD` in `repositories-file.test.ts`, as H2 places a helper only one file reads. `export const { repo: _repo, ...OWN } = PLACE;` exports `_repo` beside `OWN`, because S3 lets the build add only the word `export` before a definition.

**The layers (Scope item 6).** `repositories.test.ts` now opens with `// layer: logic`. Its 28 cases ran in the `logic` project and passed, under the guard that makes each starter of `node:child_process` throw (executed). `repositories-file.test.ts` stays at `// layer: process`, because its case *puts a work item whose folder is a linked worktree's under the repository of its main checkout* runs git through `temporaryRepository` and `git` of `apps/desktop/test/repositories.ts` (read). `chain-judgments-route.test.ts` stays at `// layer: pty`, because its group *a chain whose route is left to the orchestrator* starts a `Daemon` through `standing` (read).

**The three times of S7**, each a file run alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`. Each time was read from the reporter's `pty` line, and the load is `sysctl -n vm.loadavg` before and after the run. A sibling worktree ran its own suite during these runs, and the third run waited 73 s for the turn that worktree's built-app run held. Times taken under load like this compare one file before and after the change and meet no budget (`docs/testing.md` *The budget*).

| File | Commit | Cases | Time alone | Load before, after |
|---|---|---|---|---|
| `test/chain-judgments.test.ts`, before the cut | `1daba1dd` | 37 | 46.3 s | 7.10, 10.02 |
| `test/chain-judgments.test.ts`, after the cut | the tree `32bdbb8a` commits | 23 | 29.0 s | 10.44, 15.36 |
| `test/chain-judgments-route.test.ts` | the tree `32bdbb8a` commits | 14 | 12.4 s | 15.36, 8.25 |

**The case names of S2.** `ELECTRON_RUN_AS_NODE=1 node_modules/.bin/electron node_modules/vitest/vitest.mjs list --json=<file>` in `apps/desktop` listed 89 entries for `test/chain-judgments.test.ts` and `test/repositories.test.ts` at `1daba1dd`. It listed 89 for the four files at the tree `32bdbb8a` commits. The full names, sorted with `LC_ALL=C sort`, are the same list at both, and `diff` exits 0. Each sorted list hashes to `5dbff7796103ea2779d4297310b9995d3ae602c7616d99e674fc7fe7520d8f9c` under `shasum -a 256`. The comparison was shown to fail: the head's list without the names of the two moved groups differs from the base's, and `diff` exits 1. The projects at the head are `pty` for both judgments files, `logic` for `repositories.test.ts` and `process` for `repositories-file.test.ts`.

**The comparison of S3**, made by a script in the builder's scratch directory. The script counts the lines of each base file at `1daba1dd` against the lines of the files cut from it, with a leading `export ` taken off.

- The only base lines no cut file holds are import lines: three of `chain-judgments.test.ts` and one of `repositories.test.ts`.
- The lines the cut files hold that the base holds fewer times or not at all are import lines, the new opening comments and layer lines, blank lines, and the opening `describe` and closing `});` of the groups *a work item's chain* and *RepositoryStore* repeated under *Scope* item 5. They are also the base's `cleanups`, `afterEach`, `builtWork` and comment lines that `chain-judgments-route.test.ts` repeats so that it builds its own `built` world (G7), and the base's `afterEach` lines that both repositories files repeat.
- Ten lines carry `export`, all in `repositories-cases.ts`.

**What this phase did not change, though it names the cut files.** `apps/desktop/test/chain.test.ts` lines 13 to 15 say that the judgments stand in `chain-judgments.test.ts`. That comment is *Scope* item 4's, which `frame/plan.md` gives to phase 2. The row of `chain-judgments.test.ts` in `apps/desktop/measurements/suite-times.md` is a dated measurement and stays. The `check:` lines of `docs/` are the settle's, through `## Rule changes`.

**No case was written new and no `agentic mutate` ran**, because the phase moves cases and helpers with their bodies unchanged. That is the row *Names or places only* of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*. The existing cases prove the moved code at its new path: 23 and 14 passed in the two judgments files, and 28 and 24 in the two repositories files. Two searches, run from the top of the worktree, make the census:

- `git grep -n -E 'from "\./(repositories|chain-judgments)\.test"'` exits 1, so no file imports either cut test file. A search of the same form for `from "\./repositories"` found `import { branchOf, git } from "./repositories";` in `chain-judgments.test.ts`.
- `git grep -n -E '(chain-judgments(-route)?\.test|repositories(-file)?\.test|repositories-cases)\.ts#'` exits 1, so no citation names a unit of the five files. A search of the same form found the citation `repositories.ts#identify` in `docs/testing.md`.

**The runs of the *Verified by* cell**, each at the tree `32bdbb8a` commits, unless the row names `1daba1dd`. No file changed between a run and the commit.

| Run | Result |
|---|---|
| `pnpm run typecheck` in `apps/desktop` | exit 0 |
| `node scripts/test-in-electron.mjs test/repositories.test.ts test/repositories-file.test.ts` in `apps/desktop` | exit 0, 52 passed |
| `node apps/desktop/scripts/tests-reading.mjs` with the five paths the phase changed | names the four test files, `citations.test.ts` and `file-sizes.test.ts` |
| `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts` in `apps/desktop` | exit 0, 24 passed |
| `wc -l` on the five files | 572, 388, 584, 337 and 32 lines, for `chain-judgments.test.ts`, `chain-judgments-route.test.ts`, `repositories.test.ts`, `repositories-file.test.ts` and `repositories-cases.ts` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` from the top | exit 0, "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/stages-before-build.ts` (S6) | names `chain-judgments-route.test.ts` |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/whole-file.ts` (S6) | names `repositories-file.test.ts` and `repositories.test.ts` |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/repositories-cases.ts` (S6) | names `repositories-file.test.ts` and `repositories.test.ts` |

The size notice could not be shown red without growing a file past 800 lines. `wc -l` carries S1 on its own: every file stands under 800 lines, and none of the three old names stands past 650.
