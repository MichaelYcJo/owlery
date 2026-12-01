# Phase 2: 1796100368-nothing-stops-a-file-from-growing-past-1000-lines

## What this phase found

**The frame holds for this phase but for one run of its *Verified by* cell.** The cell asks that `node scripts/file-sizes-notice.mjs --grew v0.3.0` name a file that tag holds with fewer lines or does not hold. At `7cb681a7` no file under the folders grew past the guide since `v0.3.0`: the merge base of `v0.3.0` and HEAD is `663dae48`, the tag's own commit, and `git show 663dae48:<path> | wc -l` gave each of the six files past the guide at least the lines it holds now, `apps/desktop/src/daemon/daemon.ts` 7,204 against 834 and `apps/desktop/test/role-session.test.ts` 1,184 against 863 among them (executed). So the command printed its one line that names none, which is the answer S11 states for that tree. The phase ran the same command against `v0.2.0` in its place, which names files (below). The cell is a frame line this phase does not write, and the hand-back names it.

**Each choice the frame left to the build, with what was taken.**

- *A18, where the cases stand.* The judgments of S9 and S10 are pure, so their cases join the group of the judgment's cases in `apps/desktop/test/file-sizes.test.ts`, a `logic` file. The command's cases need git and a process, so they stand in a new `process` file, `apps/desktop/test/file-sizes-notice.test.ts`, which builds one repository as a world (`docs/testing.md` *One world per file*) and runs the command by its path through `ownScript`. `SCRIPT_READERS` of `scripts/suite-reads.mjs` names that file for the command. The gate's cases stay in `apps/desktop/test/repository-gate.test.ts`.
- *A19, the words.* A line of S9 reads `<path>: <count> lines, past the guide of 800.`, and a line of S10 adds `, and <count> at the merge base with <ref>.` or `, and no file at this path at the merge base with <ref>.` The line that names none says which folders and which base. A failure of git names the call, its exit code and what git wrote on one line. The cases pin each line whole (contract rule 14).
- *A20, how the command learns it runs under GitHub Actions.* By `GITHUB_ACTIONS` set to `true`, the variable `apps/desktop/scripts/test-times.mjs` already reads for the same purpose. Under it each line that names a file is printed, then printed again as a `::notice file=<path>::<line>` annotation, with `%`, carriage return and newline escaped in both values and `:` and `,` escaped in the path, as the runner reads them. The command's cases remove the variable from their environment unless a case sets it, so they hold on GitHub's runner, which sets it (`docs/testing.md` *`check` on GitHub*).
- *A21, the walk.* The case and the command share one walk, `treeCounts` of `scripts/file-sizes-notice.mjs`, and the case imports it. H1 reads no file, so the walk cannot stand there, and two walks of the same folders would be one fact in two places (`skills/core/SKILL.md` *The rule a mechanism is kept against*). The walk takes a folder that does not stand as holding no file, so the command runs in a repository that has one folder alone, as the gate's own fixture does. The case on the tree therefore now checks that each folder of `FOLDERS` held a file it counted, before it checks its own count, so a walk that read neither folder still fails there. `countsOfTheTree`, the walk phase 1 wrote in the test file, is gone; `trail/phases/phase-1.md` still describes it, as the record of that phase.

**Choices the frame named nowhere, and the gaps it left.**

- *The gate imports the notice's function and starts no process for it.* `scripts/gate.mjs` calls `grewNotice` of `scripts/file-sizes-notice.mjs` against `nearestBase()`, read once more for the notice before the run's base is read, as S13 and A12 ask. It catches the notice's own failure class, `NoticeFailure`, and the gate's `Refusal` from reading the nearest base, and nothing else, so a defect of the code still ends the gate.
- *A gap of the frame: S13 names a failure of the command, and not a failure of reading the nearest base.* The gate reads that base for the notice before the run's base, so a git failure there would have ended a gate that a newest run decides without that read. The build took one line, `The notice of the files past the guide could not take a base: <the call>`, and went on to the gate's own reading, which reads the base again and refuses as it did before the notice. The case of S13 holds both failures, a base that shares no history with HEAD under a newest run, where the gate still exits 0, and a HEAD with no commit, where it exits 1 at its own refusal. The proofer reads the result.
- *The step of the job `changes` stands last, after the documents' leg.* A failure of the leg then skips the notice, as the gate's leg stops the gate before its notice.
- *`CLAUDE.md`'s rule for the proofer's spawn prompt stands in a section of its own, `## Review`*, beside *Framing and research*, which holds the framer's spawn prompt's rule. The line under *Where the other rules stand* names `scripts/file-sizes.mjs` and states neither count.
- *A constraint the listing keeps.* `scripts/gate.mjs` runs the notice through an import, and the listing names a script's readers from `SCRIPT_READERS` and follows no import of a script a case runs by its path. So a change of `scripts/file-sizes-notice.mjs` alone lists its own case file and `apps/desktop/test/file-sizes.test.ts`, and not `apps/desktop/test/repository-gate.test.ts`. The gate's import of `scripts/documents-check.mjs` stands the same way at `18ecfadf`. A change of H1 lists the gate's cases, which import H1.

**Each new case was seen red (executed).**

- In `apps/desktop`, `node scripts/test-in-electron.mjs test/file-sizes.test.ts` against H1 as it stood at `18ecfadf`, with the two new cases written: both failed, `TypeError: pastGuide is not a function` and `TypeError: grown is not a function`, and the seven older cases passed, exit 1.
- `node scripts/test-in-electron.mjs test/file-sizes-notice.test.ts` with no `scripts/file-sizes-notice.mjs`: all seven cases failed at `Cannot find module '.../scripts/file-sizes-notice.mjs'`, exit 1.
- `node scripts/test-in-electron.mjs test/repository-gate.test.ts` against the gate as it stood at `a7b8a294`, with the cases changed: ten cases failed, the eight older ones that read the gate's output past the documents' leg and the two new ones, and the eight others passed, exit 1. Each of the ten fails at the notice's line, which the old gate does not print. The failure case then held a ref to a tree in place of its second half; that ref turned out to stop no read of the base, so the second half became a HEAD with no commit, which mutant 19 below shows red.
- The assertions that something is not printed or not let through passed against the old code, so each was shown red with its guard removed, by the mutants below: the gate's `--decide` printing the notice (mutant 22, which the existing `--decide` cases caught), each folder holding a counted file (mutants 8 and 9, failing at that line, `apps/desktop/src: expected false to be true`), the gate's two catches (mutants 19 and 20), and no annotation outside GitHub Actions (mutant 14).

**Each unit that adds behaviour was mutated after its commit (executed, `agentic mutate`, one command each, in `apps/desktop`).** H1 ran against `test/file-sizes.test.ts`, the command against `test/file-sizes-notice.test.ts`, and the gate against `test/repository-gate.test.ts`, except where the table names another file.

| # | Mutant | Verdict |
|---|---|---|
| 1 | `pastGuide` names a file at the guide | red |
| 2 | `pastGuide` does not sort | red |
| 3 | `grown` names a file that kept its count | red |
| 4 | `grown` names no path the base does not hold | red |
| 5 | `grown` gives 0, not null, for such a path | red |
| 6 | `GUIDE` is 900, run against all three files | SURVIVED |
| 7 | the walk throws for a folder that does not stand, run against the gate's file | red |
| 8, 9 | the walk reads one folder of the two | red, each |
| 10 | the command reads the counts at the ref's tip, not the merge base | red |
| 11 | the command reads every path at the base, held or not | red |
| 12 | no `,` escaped in the annotation's path | red |
| 13 | no `%` escaped in the annotation's message | red |
| 14 | annotations outside GitHub Actions | red |
| 15 | an annotation of the line that names no file | SURVIVED at `c92d0752`, red at `7cb681a7` |
| 16 | `--grew` taken with more arguments | red |
| 17 | exit 0 where git fails | red |
| 18 | the gate prints no notice | red |
| 19 | the gate lets a failure to read the base through | red |
| 20 | the gate lets the notice's failure through | red |
| 21 | the gate goes on where no base stands | red |
| 22 | the gate prints the notice with `--decide` | red |

Mutant 15 survived because the case under GitHub Actions read the output alone, while the mutant printed the line and then threw. `7cb681a7` has that case read the exit code and the error output too, and the same mutant then failed it with `TypeError: Cannot read properties of null (reading 'replaceAll')`.

Mutant 6 survives by design, and no case was added for it. Every case states the guide as `GUIDE`, imported from H1, and H1 says no other file of code states either count (`frame/design.md` H1). A case that pinned 800 would be that second statement. The limit is held through the tree, where phase 1's mutant of `LIMIT` went red because the listed page stands under 2,000 lines. The guide has no such hold in the tree, so its value is the reader's to check against `frame/design.md` H1.

**The runs on the real path for the guide's half of the first *Done when* item (executed, from the repository's top at `7cb681a7`, with no file of the tree dirty).**

- `node scripts/file-sizes-notice.mjs` printed six lines and exited 0: `apps/desktop/src/daemon/daemon.ts` at 834, `apps/desktop/src/renderer/index.html` at 1385, `apps/desktop/test/chain-judgments.test.ts` at 928, `apps/desktop/test/chain-run.ts` at 955, `apps/desktop/test/repositories.test.ts` at 925 and `apps/desktop/test/role-session.test.ts` at 863. `wc -l` gave `apps/desktop/test/chain-run.ts`, a file it names, 955, and `apps/desktop/src/daemon/record-blocks.ts`, a file it does not, 797.
- `node scripts/file-sizes-notice.mjs --grew v0.3.0` printed `No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with v0.3.0.` and exited 0, for the reason the first paragraph gives.
- `node scripts/file-sizes-notice.mjs --grew v0.2.0` named five files and exited 0: `index.html` at 1385 against 1192, `chain-judgments.test.ts` at 928 with no file at that path, `chain-run.ts` at 955 against 684, `repositories.test.ts` at 925 against 741, and `role-session.test.ts` at 863 against 382. `git show <the merge base>:<path> | wc -l` gave 684, 0 and 741 for the three test files it was run on. `daemon.ts`, which shrank, is not named.
- The gate's own print on the real path is the orchestrator's broad run, and S14 is the orchestrator's read of the job `changes` on the pull request; `gaps.md` holds both.

**The runs of the phase boundary (executed).** From the repository's top, `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed, `CLAUDE.md`, `.github/workflows/check.yml`, `scripts/file-sizes.mjs`, `scripts/file-sizes-notice.mjs`, `scripts/suite-reads.mjs`, `scripts/gate.mjs` and the three test files, printed 14 test files, every one of the layers `logic`, `process` and `pty`. `scripts/suite-reads.mjs` brings most of them, since every test file that imports `apps/desktop/test/own-repository.ts` reads it. None is a built-app file, and the phase changed no path of `test:app`'s entry of `Check inputs`. In `apps/desktop` at `7cb681a7`, `node scripts/test-in-electron.mjs` over the 14 passed: 14 files, 146 cases, exit 0. `a28bb443` changed the gate's opening comment alone, and `node scripts/test-in-electron.mjs test/repository-gate.test.ts` passed at its content, 18 cases, exit 0. `pnpm run typecheck` in `apps/desktop` exited 0 before each code commit and at `a28bb443`. `node scripts/documents-check.mjs` exited 0 after the edit of `CLAUDE.md`. The workflow parses: PyYAML's `safe_load` of `.github/workflows/check.yml` gave the job `changes` the new step last, with its `env` and `run`. The repository configures no linter and no formatter.

**The phase's range holds phase 4's records.** Phase 4's crafter closed its phase in the same worktree while this phase was built, so `fa8e6367`, `596355cc` and `f4e02537` stand between `18ecfadf` and this phase's first commit `a7b8a294`. Each of this phase's commits names only its own paths.
