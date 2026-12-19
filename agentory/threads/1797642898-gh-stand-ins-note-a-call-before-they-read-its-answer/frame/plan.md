# Implementation Plan: the stand-ins for gh of the issue reads and of the release's milestones note a call before they read its answer (#1477)

## Technical context

The tree as read at `d75fe0e75`, on the base `origin/release/v0.11.0`.

- `apps/desktop/test/creation-issues-cases.ts` *issueGh*, `apps/desktop/test/release-gh.ts` *releaseGh* and `apps/desktop/test/github-stand-in.ts` *githubStandIn*: the three stand-ins and their case-facing functions. What produces the symptom in each is `frame/design.md` G1, and the release stand-in's own rewrites are G4.
- `apps/desktop/test/chain-run.ts` *writeGhStandIn* and *ghStandInAt*: the form the suite already holds for a call that takes one whole answer before it is counted (G2).
- `apps/desktop/test/github-stand-in.test.ts`: the existing case of `githubStandIn`'s order.
- The consumer files of each helper: G7. What they set and when: G3.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Each call of the three stand-ins reads its whole answer once, from what one rename made stand, before it notes itself, and answers from what it read; each `answer`, `write` and `fail` makes its answer stand whole by one rename | A case that set an answer after a call was noted, and meant that call to answer with it, would read the earlier answer. G3 found no such case, and the consumer files of G7 run in phase 1 | chosen: it removes what G1 names, in the helper every consumer goes through, and is the order and the publication `ghStandIn` holds since #1444 (G2) |
| Each case that sets an answer after a note first waits for the noted call's answer | Every case, and every case a later work item writes, has to know the order inside the stand-in. One that does not reads the wrong answer under load and passes on a calm machine | rejected: the producer stands in the suite's own helpers (G1) and is what the issue asks to change (`CLAUDE.md` *Framing and research*, the rule on what produces a symptom) |
| A wait, a retry or a longer bound in the cases that read these stand-ins | The order inside the stand-in is unchanged, so a wait only shortens the odds of the race on a loaded machine, and leaves a noted call free to answer with the next answer | rejected: the failure is an order, not a time, and its producer stands in the repository (G1) |
| The case's `answer` takes a lock that a call also takes | #1444's frame dropped it (G2): the daemon runs in the case's own process, so a lock taken in `answer` stops the daemon while a call holds it, and a call ended with `SIGKILL` leaves it held | rejected |
| A call copies each part with no publication, as `githubStandIn` does at the base | A copy that runs while `answer` writes takes one answer's output with another's code (G1) | rejected |
| A queue of answers, one for each call in its order, replaces one standing answer for each kind | Every consumer sets one answer for every later call of a kind (G3), so a queue changes the contract each of them reads, and a case that sets fewer answers than calls hangs | rejected: the premise that keeps one standing answer for each kind, that the consumers hold once the order inside the stand-in changes, is checked by G3 and by phase 1's runs of the consumer files |
| The publication stands in a new module, `apps/desktop/test/stand-in-answers.ts`, which the three helpers call | none found | chosen: one subject, making an answer stand whole in a stand-in's folder, has one statement for the three helpers (`docs/architecture.md` *Overall layout*) |
| The publication is written inside each of the three helpers | The same steps stand three times, and a fix of one leaves two | rejected |
| The publication is added to `apps/desktop/test/stand-ins.ts` | That module answers for how a stand-in's script is made and run, another subject, and every test file that makes a stand-in reads it | rejected |
| `ghStandIn`'s `answer` in `apps/desktop/test/chain-run.ts` moves onto the new module in this work | `chain-run.ts` is read by 67 test files against the readers G7 lists for the three helpers, so each run of phase 1 would take those files too; #1574 changes the same file in the same release; and its answer carries a held arm and a release the three stand-ins lack | rejected: this work keeps to the three stand-ins of the issue, and `ghStandIn` already holds the order and the publication (G2) |
| The release stand-in's own rewrites of the list and of the description are written in full and made to stand by one rename | none found | chosen: it is #1574's form for its class, which #1574's frame gives to this work for these files (G4) |
| A list call that reads an empty list text reads it again | Every reader of the file has to repeat the guard, and an empty text cannot be told from no milestone | rejected |
| A fail of `releaseGh` is spent by one step that one call alone can win, such as a rename of the fail away from its name | none found | chosen: it gives row 6 of `frame/design.md` *User scenarios & acceptance*, where at the base two calls at once could both take the fail, or one take its code after the other removed it |
| Add a rule to `docs/testing.md` *Stand-ins* that a stand-in takes its answer whole before it notes a call | No check can read whether a stand-in's note races its read, so the rule would rest on each review, and the issue asks for none | rejected |
| The form an answer stands in, for each stand-in: a folder of its parts behind a link moved by one rename, as `ghStandIn` holds, or one file renamed into place | Either form meets rows 1 to 7 where one rename publishes every part of one answer. A form whose step in the shell replaces a link to a folder needs `mv -h`, since a plain `mv` moves the new link into the folder (G5), and only the hosted run of the release's pull request into `main` reads the hosted runner's `mv` | left to the build: the proofer and the inspector stand on whether the build's form replaces a link to a folder from the shell, and read it in `trail/phases/phase-1.md` under `## What this phase found`, with the form each stand-in takes |
| How each new case holds a call at its step: a stand-in for an outside command first on `PATH`, as the cases of `apps/desktop/test/gh-stand-in.test.ts` do, a hold the helper offers, or another way | Rows 1 to 3 state what each case holds, and how it holds the call changes none of it | left to the build: no other person, program or later phase breaks on either way |
| Each member of the class that G6 does not name, found by G6's method, and each member of #1574's class in the three files that #1574's phase record names | G6's search of test files is a sample, and #1574's build may meet a member in these files that this frame did not | left to the build: the proofer and the inspector stand on the list the build takes, and read it in `trail/phases/phase-1.md` under `## What this phase found`, with the method, each member fixed, and each stand-in read and left with its reason |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The suite's stand-ins for `gh` of the issue reads, of the release's milestones and of the dialog's calls of GitHub each answer a call with one whole answer, the one that stood when the call was noted. *Scope* items 1 to 8. | In `apps/desktop`: `pnpm run typecheck` once; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` for the files that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints, `test/release-dialog.test.ts` of the layer `app` among them; and `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>` once for each file whose cases the phase adds. *Done when* 1, each stand-in answers a noted call with one whole answer: the stand-ins are the subject, so their run on the real path is the suite's own consumer files of G7, whose daemon or dialog calls each stand-in, run in the launcher. *Done when* 2, a case of each: the new cases of rows 1 to 3 and the `seen red` block of each in `trail/phases/phase-1.md`. No run goes to the orchestrator: none spawns an agent and none needs a platform the build's machine lacks, so no bound is stated. | `d0bab35e0` |

## Overlap with the release

Read on 2026-12-19: the issues of the release's milestone and the branches of #1566, #1574, #1445, #1140, #1436, #139 and #1096. The frames of #1566, #1445, #1140 and #1436 name none of this work's files, and the branches of #139 and #1096 held their `routing.md` alone. Only #1574 meets this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1574, the `gh` stand-in's count is read empty while it is rewritten | No file by either frame: #1574 changes `apps/desktop/test/chain-run.ts` and the members of its class elsewhere in `apps/desktop/test`, and leaves `apps/desktop/test/creation-issues-cases.ts`, `apps/desktop/test/release-gh.ts` and `apps/desktop/test/github-stand-in.ts` to this work. Both make what a stand-in for `gh` writes whole for a reader that reads it while calls run: #1574 the count, by a rename, and this work each answer and the release stand-in's own rewrites (*Scope* item 3). #1574's `trail/phases/phase-1.md` names each member of its class its build meets in this work's three files, which this work fixes | #1574 | The milestone's description, read on 2026-12-19, orders #1574 before this work since both touch the stand-ins' writes. #1574's diff is the smaller. This work's build takes #1574's work by merging the base once #1574's squash merge stands there, and then reads #1574's phase record from the tree for the members of *Scope* item 3, rather than from a branch that still moves |

## Operational impact

None. The work changes the desktop app's suite alone: no migration, no environment variable, no dependency, and no version move, which the release's first pull request carries.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
