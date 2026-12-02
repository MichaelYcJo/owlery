# Phase 2: 1796129247-three-test-files-stand-between-900-and-1000-lines

## What this phase found

**The frame holds for phase 2, with three facts of G3, G5 and G6 read against the tree at `0890878b` that do not move the cut.** The build read the frame against that tree, which holds #564's squash merge: `apps/desktop/src/daemon/chain.ts` and the re-exports of `apps/desktop/src/shared/protocol.ts` are gone, so no import line of a test file named them.

- G3 says the definitions below the banner use `A`, `head` and `status` of the units above it. `chain-roles.ts` reads `TODAY`, `NAME`, `DIRECTORY`, `HEADING`, `VERSION`, `write` and `commitAll` of `chain-work-item.ts`, and no more: `A` stands there in a string, and `head` and `status` stand there as an object key and a variable of another unit. The cut of H1 holds, and `chain-roles.ts` imports those seven names alone (read: the word counts of each name over the file's lines with comments removed, then the typecheck).
- G5 counts 48 importers of `./chain-run` on #564's branch. At `0890878b`, 53 test files import it. `daemon-pull-request.test.ts` and `daemon-word.test.ts` import only names that stay in `chain-run.ts`, so 51 files' import lines changed. 30 files still import `./chain-run`, each for names it keeps (executed: `git grep -l -F 'from "./chain-run"' HEAD~1` and the same at HEAD, then `git diff --name-only HEAD~1`).
- G6 says `apps/desktop/test/inspection-sheet-records.test.ts` and `apps/desktop/test/inspection-state.test.ts` cite `chain-run.ts#commitInspection`. Both cite `chain-roles.ts#commitInspection` now, and `node apps/desktop/scripts/citations.mjs` from the top of the worktree prints "Each citation of a unit names a file that declares it." and exits 0 (executed).

**How the modules were cut (H1).** A script in the builder's scratch directory copied line ranges of `chain-run.ts` at `0890878b` and asserted the banner line and the blank lines at the range edges before it wrote anything. `chain-work-item.ts` holds `NOW`, `TODAY`, `NAME`, `DIRECTORY`, `TRAILER`, `HEADING`, `A`, `B`, `VERSION`, `Cleanups`, `write`, `commitAll`, `commitsAfterMain`, `head` and `status`. `chain-roles.ts` holds every definition from the banner on, with the banner. `chain-run.ts` keeps `TOKEN`, the private `WAIT_MS`, and the rest. Each import line keeps the base's order, with the names its file does not read dropped, and each new import of the modules stands before `./remove-folder`. `tsc --noEmit --noUnusedLocals` names no unused import in any file the phase changed (executed; it names five in files the phase did not touch).

**The opening comments.** `chain-run.ts` opens with a comment rewritten for what it now holds, and keeps its sentences on the fake adapter, the broad gate's stand-in command, the bare remote and `gh`. `chain-work-item.ts` and `chain-roles.ts` each open with a comment that names what they hold. `chain-roles.ts` keeps its banner, since the lines under it are the base's.

**The importers.** A second script rewrote each import line of `./chain-run` as up to three lines, in the order `./chain-roles`, `./chain-run`, `./chain-work-item`, with each name placed by the module that defines it, and a `type` modifier kept where the base had one, on the statement or on a name. It asserted that each file held one such line. `apps/desktop/test/chain.test.ts`'s opening comment (*Scope* item 4, left to this phase by phase 1) now names `chain-judgments-route.test.ts` beside `chain-judgments.test.ts`. No file outside `apps/desktop/test` imported `./chain-run`.

**No case was written new and no `agentic mutate` ran**, because the phase moves definitions with their bodies unchanged and re-points imports. That is the row *Names or places only* of the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail*. The existing cases prove the moved code at its new path: the runs below. The census of that row, from the top of the worktree: `git grep -n -E 'from "\./chain-(run|roles)"' -- apps/desktop/test/chain-work-item.ts apps/desktop/test/chain-roles.ts` exits 1 and prints nothing (S4). `git grep -n -E "chain-run\.ts#" -- apps docs` prints only `chain-run.ts#ghStandIn`, `#stageWorld`, `#GhAnswer`, `#until` and `#standing`, and `daemon-chain-run.ts#` lines, each a unit `chain-run.ts` keeps or another file's.

**The comparison of S3**, made by a script in the builder's scratch directory. It counts the lines of `chain-run.ts` at `0890878b`, with a leading `export ` taken off, against the lines of the three files, with the same taken off.

- The only base lines no cut file holds are the seven lines of the old opening comment and `import { basename, dirname, join } from "node:path";`.
- The lines the cut files hold that the base holds fewer times or not at all are the new opening comments, the new import lines, and one blank line.
- The count of lines starting `export ` is the same before and after the cut, 72, so the phase added the word `export` to no definition.
- The comparison was shown to fail: without `chain-roles.ts` in the cut set it names 421 base lines no file holds.

**The case names of S2.** In `apps/desktop`, `ELECTRON_RUN_AS_NODE=1 node_modules/.bin/electron node_modules/vitest/vitest.mjs list --json=<file>` listed the suite at `0890878b` (a detached worktree of the base in the builder's scratch directory, with the two `node_modules` linked) and at `43071983`. The full names, sorted with `LC_ALL=C sort`, form the same list: `diff` exits 0, and each list hashes to `df3bcf7e8c7eee5cc25701bd256e49a7f1f66be8f543e858c24860c7c430a20b` under `shasum -a 256`. The base worktree was removed after the listing.

**The runs of the *Verified by* cell**, each at `43071983`, which holds every file the phase changes except `changelog.md` and this record.

| Run | Result |
|---|---|
| `pnpm run typecheck` in `apps/desktop` | exit 0 |
| `node apps/desktop/scripts/citations.mjs` from the top | exit 0 (S5, by the script `test/citations.test.ts` reads) |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts apps/desktop/test/chain-work-item.ts apps/desktop/test/chain-roles.ts` | prints 53 test files, 46 of the layers `logic`, `process` and `pty`, and 7 of the layer `app` |
| `xargs node scripts/test-in-electron.mjs < <the 46 paths>` in `apps/desktop` | exit 0, 46 files and 763 cases passed, in 90 s; `test/citations.test.ts` among them (S5) |
| `OWLERY_BACKGROUND=1 xargs node scripts/test-in-electron.mjs < <the 7 paths>` in `apps/desktop` | exit 0, 6 files and 46 cases passed, 1 file and 1 case skipped (`test/screenshots.test.ts`, which runs under its own command) |
| `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run screenshots` | exit 1 twice: "the window never showed the blue tab's menu" at line 358 of `apps/desktop/test/screenshots.test.ts`. The same command's body, `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 node scripts/test-in-electron.mjs test/screenshots.test.ts`, fails the same way at `0890878b`, the base of this phase, in a detached worktree. The work commits no shot and the run wrote no tracked file |
| `wc -l` on the three modules | 492, 421 and 62 lines, for `chain-run.ts`, `chain-roles.ts` and `chain-work-item.ts` (S1) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` from the top | exit 0, "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-work-item.ts apps/desktop/test/chain-roles.ts` (S6) | names each importer of the two files, among them `chain-judgments.test.ts`, `chain-start.test.ts` and `chain-judgments-route.test.ts` |

The layer report of that 46-file run reads the files' times in one run of 90 s: `test/chain-pull-request.test.ts` at 89.6 s and `test/chain-start.test.ts` at 71.8 s of the `pty` layer's 60.0 s, the two files `frame/questions.md` Q1 and #630 hold. No other file of the run stood past its budget. That run is a part of the suite and no gate's report.

**The file-size notice could not be shown red** without growing a file past 800 lines; `wc -l` carries S1 on its own: every file this work writes stands under 800 lines, and none of `chain-run.ts`, `chain-judgments.test.ts` and `repositories.test.ts` stands past 650.
