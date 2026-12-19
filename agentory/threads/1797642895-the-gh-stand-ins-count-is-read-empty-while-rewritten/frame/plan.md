# Implementation Plan: the gh stand-in's count is read empty while it is rewritten (#1574)

## Technical context

The tree as read at `703843453`, on the base `origin/release/v0.11.0`.

- `apps/desktop/test/chain-run.ts` *writeGhStandIn* and *ghStandInAt*: the stand-in's text and its case-facing reads. The producer and the order of its steps are `frame/design.md` G1, G4 and G5.
- `apps/desktop/test/gh-stand-in.test.ts`: the stand-in's own cases, and how a case holds a call at an outside command (G6).
- The members of the class and their readers: `frame/design.md` G8.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The call writes its number to a new file and renames it over `count`, the rename in a subshell that ignores `SIGTERM` and runs again while it ends with a signal's code | A rename the close's signal ended before it ran would leave the count short of a call whose notes stand; the subshell's form, as the `rmdir`'s, rules that out (G5) | chosen: it removes what produces the empty read. The probe of G2 found no empty read in 435,800 against 2042 in 6000, and the issue measured 30 of 30 runs green with the widened write (G3) |
| `count()` reads the file again, or the case waits longer, where the count reads empty | The stand-in still empties the file. Every reader of the count, the cases that read `calls()` between two steps among them, has to repeat the guard. The guard tells an empty file from no call only by guessing. A wait shortens the failure's odds and leaves its cause | rejected: G1 shows the producer stands in the repository's suite and is what the issue asks to change, so the work changes it and not its reader (`CLAUDE.md` *Framing and research*, the rule on what produces a symptom) |
| `count()` takes the stand-in's lock before it reads | A case that holds a call while that call holds the lock, as the case of G6 does at its `rmdir`, then reads `calls()` and waits for itself. Each read also waits behind every call the daemon makes | rejected |
| The count is dropped, and the calls are counted by the `call-<n>` files that stand | A call the close ends before its count leaves its `call-<n>`, which the next call overwrites, so a listing counts a call no count named. `call-<n>` is itself written by a truncating `printf` | rejected |
| Replace the stand-in's lock and count with one file each call appends its arguments to | The bodies, environments and held process ids are kept by the call's number, which a call takes under the lock, and two calls appending at once take no number. The premise that keeps the structure, that only the reads from outside the stand-in are unordered, is checked in G4 | rejected: the structure is kept |
| The other members are fixed in their readers, which wait past an empty file | A reader that waits for a file that is not empty still reads a note written in several writes in part. Each new reader has to repeat the guard. The issue asks for the writers to change | rejected |
| The other members are each written to a new file renamed over their target | none found | chosen: it is the issue's third *Done when* item, and the form the suite already uses where it writes a file a case reads as soon as it stands (G8's `port` files and pane notes) |
| A member found in the files of #1477's three stand-ins is fixed here | Two work items of the release would change the same files, and #1477 rewrites how each of them publishes its answers | rejected: such a member goes to #1477's frame (*Overlap with the release*) |
| Add a rule to `docs/testing.md` *Stand-ins* that a stand-in writes a file read while it runs by a rename | No check can read whether a read races a write, so the rule would rest on each review. The issue asks for none, and its cost would fall on every later stand-in's review | rejected |
| The name of the new file the count is written to before its rename | Nothing in the suite lists the stand-in's folder (G10), so no reader meets it | left to the build: no other person, program or later phase reads the name |
| How each case holds a call at its step: a stand-in for the outside command first on `PATH`, as G6, or another hold | Rows 1 and 3 of `frame/design.md` *User scenarios & acceptance* state what each case holds, and how it holds the call changes none of it | left to the build: no other person, program or later phase breaks on either way |
| The form of each member's new write, such as how an opener's note keeps an earlier line | Row 4 states what each reader reads, whatever the form | left to the build: no other person, program or later phase breaks on either way |
| Each member of the class that G8 does not name, found by *Scope* item 3's method | The frame read a sample of the readers (G8), so the build can meet a member the frame did not | left to the build: the proofer and the inspector stand on the list the build takes, and read it in `trail/phases/phase-1.md` under `## What this phase found`, with the method, what it listed, each member fixed, and each write it read and left with its reason. A member in #1477's three files is named there and not fixed |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The suite's stand-in for `gh` publishes its count of calls whole, so a case never reads it empty, and the other stand-ins whose files a case reads while they write are written the same way. *Scope* items 1 to 4. | In `apps/desktop`: `pnpm run typecheck` once; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` for the files that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints, of the layers `process`, `daemon`, `pty` and `app`; and `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<the file of the new cases>` once. *Done when* 1, the count written whole: the stand-in is the subject, so its run on the real path is the suite's own, `test/daemon-pull-request.test.ts`, whose daemon calls the stand-in, run in the launcher, with the new cases of rows 1 and 3. *Done when* 2, the case red then green: the `seen red` block of `trail/phases/phase-1.md`. *Done when* 3, the other stand-ins: the files that read each changed path run green, and `trail/phases/phase-1.md` names the method and the list. No run goes to the orchestrator: none spawns an agent and none needs a platform the build's machine lacks, so no bound is stated. | `fdfcbad03` |

## Overlap with the release

Read on 2026-12-19: the issues #1566, #1477, #1445, #1140, #1436, #139 and #1096 of the release's milestone, and their branches, each of which held its `routing.md` alone. Only #1477 meets this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1477, the stand-ins for `gh` of the issue reads and of the release's milestones | No file by either issue: #1477 names `apps/desktop/test/creation-issues-cases.ts`, `apps/desktop/test/release-gh.ts` and `apps/desktop/test/github-stand-in.ts`, which this work leaves to it. Both change how a stand-in for `gh` makes what it writes whole for the reader that reads it while calls run: this work the count's publication by a rename, #1477 each answer's. A member of this work's class in those three files is #1477's to fix, and phase 1's record names each one the build meets, such as a file one call of `apps/desktop/test/release-gh.ts` rewrites with `>` while another call reads it | #1574 | The milestone's description, read on 2026-12-19, orders #1574 before #1477 since both touch the stand-ins' writes. This diff is the smaller, and #1477's frame can then take the publication by a rename from the tree and the list of members its files hold from `trail/phases/phase-1.md`, rather than from a branch that still moves |

## Operational impact

None. The work changes the desktop app's suite alone: no migration, no environment variable, no dependency, and no version move, which the release's first pull request carries.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` *Scope* item 2, the item opening "Two new cases of the stand-in's own cases". In its place: phase 1 adds two new cases of the stand-in's own cases, which hold rows 1 and 3 of *User scenarios & acceptance*, each holding the call at its step by a script first on `PATH` (G6), and the case of row 1 is shown red against the old write widened by the same hold (row 2). Phase 1 also changes the existing last case of `apps/desktop/test/gh-stand-in.test.ts` ("… `rmdir` ends with the code of a signal"): it also puts first on `PATH` a stand-in for `mv` that ends once with code 143, and reads that the count names the call. | Without it no case holds the rename's loop that runs `mv` again after a signal's code; the mutant that removed the loop stayed green until the case changed (`trail/phases/phase-1.md`). | The plugin's `skills/implement/SKILL.md` *A new test starts from its group* |
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` *Grounding* G10, "no reader lists the stand-in's folder". In its place: one reader lists it, `apps/desktop/test/daemon-pull-request-comments.test.ts:295`, which keeps the files that open `held-` and so never meets `count.new`; the rows that stand on G10 keep their conclusion. | Round 2 named the reader as a nit. | The plugin's `skills/implement/SKILL.md` *Document layout* |
| 2026-12-19 | Whether the rounds end at round 2 or go on to round 3: they end at round 2, and the inspector reads the work. | Round 2 confirmed both of round 1's closes, re-ran round 1's probe at the target with 0 of 60 calls read ahead, and found no defect. | `docs/running/the-run.md` *The rounds* |
| 2026-12-19 | Which prefix the pull request's title takes: `test:`. | The change is the suite's stand-ins and their readers; nothing a person sees changes. | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-19 | Under which `PATH` the broad gate runs on this Mac: the session's own, with no folder put first. | The branch merges `origin/release/v0.11.0`, which holds #1566's change of the quarantine case. | The plugin's `skills/verify/orchestration.md` *The broad gate* |
