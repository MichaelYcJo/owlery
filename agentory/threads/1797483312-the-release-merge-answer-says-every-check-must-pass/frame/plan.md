# Implementation Plan: a release's merge answer says every check must pass, though a skipped check lets the merge go (#1395)

## Technical context

The tree as read at `59a1f079e`.

- `apps/desktop/src/shared/protocol-release.ts`: Owlery's words and the reading of a kept answer. Every reader of the answer goes through that reading (`frame/design.md` G2).
- `apps/desktop/src/daemon/releases.ts`: the store of the releases, which keeps an answer as who, the words and the time (G5).
- `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/daemon-releases.ts` and `apps/desktop/src/renderer/view/release.ts`: the readers. They change nothing of their own (G1).
- `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* and its Korean edition: the rule `## Rule changes` rewrites.
- `apps/desktop/test/screenshots-release.ts`: the view `release` of the screenshot run (G7).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Read a kept answer as Owlery's merge where its words equal, for the release's default branch, H1 or the words of releases 0.9.0 and 0.10.0, and as asked under any other words (H2) | A later build that changes H1 and forgets to keep it among the granting words would ask every release opened with H1 again. The logic case that lists each granting set of words fails in that case, and the rule `## Rule changes` writes states the duty. | chosen: those words granted the same merge the close makes now, since the merge went ahead over a skipped check from the day they were first shown (G4). Exact equality keeps the reading a fact of the text and no judgment of its grammar. The store keeps the words the person read, and no field is added to it (G5). |
| Change the words alone, as the issue warns against | Every release opened by a build of releases 0.9.0 and 0.10.0 reads as asked (G2). The dialog asks the person again who merges, and the close leaves the merge and the tag to the person. | rejected: it breaks the issue's second *Done when* item. |
| Rewrite the words of each kept answer to H1 when the store is read | The store then holds words the person never read beside a time at which they never read them. A daemon of an earlier build that still runs after an update reads the rewritten answer as asked. | rejected: the kept words are the record of what the person granted, and a rewrite makes that record false. |
| Replace the reading of the words with a mark of the grant kept beside the answer, a structure in place of the equality of words | The store's read keeps only who, the words and the time and drops any other field (G5), so the mark needs a change of the store. The answers kept before the change carry no mark, so the reading of their words stays anyway, and a daemon of an earlier build drops the mark as it reads. | rejected: the premise that keeps the structure is that the kept words, read by exact equality against the sets of words the code names, tell a grant from no grant. G1 and G2 checked it: each reader goes through that one reading, and the earlier words that gave no close (G3) stay apart from those that did. |
| Read as Owlery's any words that open with "Owlery merges it into `<into>` and tags it when the release closes" | Later words that open the same way and grant a narrower merge would be read as granting the wider one. A reading by the opening of a sentence is a grammar rule over words, which no reader of the answer can check. | rejected: equality to named sets of words answers the same question exactly. |
| Keep the words and have a skipped check hold the release's merge | The release's close would refuse a merge that the work items' delegated merges and the policy let go. Issue #1375 settled that a skipped check lets the merge go, as `docs/architecture.md` and `docs/iadd.md` state. | rejected: it contradicts the policy (`frame/design.md` *Grounding*, the first and third clauses). |
| H1 names the conditions: the inspection has passed, no other check has failed or is still running, and a check GitHub skipped lets the merge go | A later work that adds a hold beyond the checks, such as a review that requests changes, leaves H1 saying "once" of conditions that are no longer all of them. "Once" does not say the merge follows at once, so the words stay true. | chosen: issue #1383 adds a neutral state that the merge reads as today (G6). Words that do not list each state that lets the merge go stay true after it merges, and the issue's first *Done when* item is met by the clause on a skipped check. |
| Words that list the states: "once every check of its pull request has passed or was skipped, Owlery's inspection among them" | Once #1383 stores a neutral check apart, a neutral check lets the merge go while the words say it does not, and a third set of granting words follows. | rejected: G6. |
| A further place outside the policy root that states, cites or reads Owlery's words or the reading, beyond those G1 lists | A comment or a sentence the search did not print keeps stating the earlier words as the only granting words. | left to the build: the proofer of round 1 stands on each further place the build finds and on what the build did to it, and reads it in `trail/phases/phase-1.md` under `## What this phase found`. G1's search is a sample of the places by their words. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Owlery's answer on a release's merge says that a skipped check lets the merge go, and a release opened before the change still reads as Owlery's merge. *Scope* items 1 to 6; H1 and H2. | In `apps/desktop`: `pnpm run typecheck`; each file `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run under `node scripts/test-in-electron.mjs test/<file>`, with each daemon file the phase changes also run once slowed with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`; `OWLERY_BACKGROUND=1 pnpm run test:app`, owed since the phase changes what the built app is built from, which also runs the case of every dialog's foot over the longer words; and the heavy command `pnpm --filter @owlery/desktop run screenshots`, from which the phase commits the view `release` again. The run on the real path for the issue's first *Done when* item is the built-app run in which the app, started from its own entry with its own daemon, shows Owlery's answer in the dialog "Open a release" with H1's words. The run on the real path for its second item is the built-app run on a run folder whose releases file holds an open release kept with the words of releases 0.9.0 and 0.10.0: the dialog lists it with no answer and without the asked sentence. The merge itself goes through the stand-in for gh in the daemon case, since a real merge of a release's pull request into a default branch and its tag are acts that leave the machine. The reading that decides the merge is the one the built-app run shows, and the path of the merge is the one before the change. | 8697078d5 |

## Overlap with the release

The spawn names the release's other work items. This table holds those that meet this work, read on 2026-12-17, when none of them had a frame on its branch.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1383 | It carries the release's version move. It stores a check concluded `NEUTRAL` in a state of its own and leaves the merges reading it as today, which H1's words describe (G6). Its issue names no file of this work's *Scope*. | #1383 | It carries the version move, which merges first. H1 holds under its state whichever merges first, so this work needs no rework after it. |
| #1359 | Its delegated merge waits while a review requests changes. Where its frame extends that hold to the release's close, it adds a condition that H1 does not name, and H1 stays true (*Alternatives considered*, the H1 row). | #1395 | This work is the smaller diff and likelier to be cleared first. Where #1359's build changes Owlery's words, it keeps H1 among the granting words, as the rule this work writes states. |
| #1416 | Its case of every dialog's foot reads the dialog "Open a release", whose Owlery answer grows longer with H1. | #1395 | This work is the smaller diff. #1416 works from runs on the hosted runner, and its build reads the longer words when it merges the base and runs the built-app files. |

## Operational impact

No migration, no new environment variable and no new dependency. Kept answers stay as they were written, and a release opened by a build of releases 0.9.0 or 0.10.0 keeps Owlery's merge (scenario *A release opened before the change*). A daemon of an earlier build that still runs after an update leaves to the person the merge of a release opened with H1's words, until this build's daemon replaces it (scenario *A daemon of an earlier build*).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-17 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back, uncommitted in the worktree on 2026-12-17 and committed in the work item's first commit. *Done when* 1 is H1 and *Scope* item 1; *Done when* 2, an answer stored with the old words reading as Owlery's merge and a case of a release opened before the change, is H2, *Scope* item 5 and the real-path run of *Phases* row 1. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-17 | Which prefix the pull request's title takes: `fix:`, and the pull request carries `Closes #1395` | A release's merge answer told the person that every check must pass, though a skipped check lets the merge go: a defect of what the window says. Both *Done when* items are built: the answer's words say that a skipped check lets the merge go (H1), and an answer stored with the old words still reads as Owlery's merge, held by `test/release-dialog.test.ts` and the daemon cases of the phase. Round 1's one finding, the same promise in the held sentences of the close and the delegated merge, is deferred to #1420. | `skills/commit-pr-convention/SKILL.md`, the prefixes; the issue's *Done when* |
