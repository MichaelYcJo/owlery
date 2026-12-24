# Implementation Plan: a work item without its folder is read from its branch by every reader of its record

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One place for a work item's records, which each reader of a commit takes (H1) | A place that names the wrong directory misleads every reader at once. | chosen, because the readers give the same bytes from the repository's folder (`frame/grounding.md` F3), and one judgment then says that a standing worktree wins |
| The reading of a branch keeps the directory it was made with, and the facts at the same head are read again only where the place now names another directory | A person who edits the routing in the worktree so that another directory names the branch causes one full read. | chosen, because it covers a restart, a failed read and a folder that comes back with one comparison, and costs no git process where nothing changed (F4) |
| In the pass, the record of a work item without a folder is read before the facts of its head | The facts of that work item come later by three git processes. | chosen, because the facts need the directory that read finds (F8) |
| The place covers a folder an archive removed too | The sheet of a removed work item answers where it was refused. | chosen, because the reader of late reversals reads it so today, and two rules for a missing folder would need a second judgment |
| The hold and the batch take the record the daemon holds of the member without a folder | Until the pass has read the branch, that record can hold an answer that no commit holds, and the request goes on with it. | chosen, because it is what the window shows, and it needs no git process; the answer was the person's own |
| A request's batch is refused only where the member without a folder needs a word (Q3, Q4), which narrows the refusal of #1902 | None found: a member whose questions are answered is not written to. | chosen, because the wider refusal keeps the request waiting for a folder that is not needed |
| Each pass turns the resting chains of a request, once it read the records and the branches (amended 2026-12-24, by rounds 1 and 2) | A chain starts at a pass, with nobody at the window. A request that waits for the person has its records read once more at each pass. | chosen, because the person's answers were the word it waited for, and nothing else would start it (F7), and because no act of the daemon tells that a folder came back |
| The leave of a request at the start is judged for a member without a folder after the start's reads of the branches | Where a branch does not answer within the start's limit, that member is judged as holding no batch and leaves its request, as today. | chosen, because the judgment before any read would always find no batch (F6) |
| A change of the route is refused before it is stored | A person has to send it again once the folder is back. | chosen, because #1922 asks for it, and the sentence says so |
| How the units of `apps/desktop/src/daemon/record-source.ts` are cut, and how the held record is kept in the form the hold reads | none | left to the build, because the callers are inside the daemon and H1 and H2 state what they read |
| How the end of a branch's read reaches the subject that turns the request | none | left to the build, because Q2 holds the result, and no other program sees the call |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. On the real path git is real, the daemon is a running one, and a client sends the window's own messages.

Each phase is one crafter's spawn, and the two are one pull request.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* item 1 with its comments of item 4: a work item without a folder shows the facts of its branch's head, its sheet and its late reversals, and its pull request is found (R1 to R8). H1 and H2. The first four items of `## Rule changes`, but the words on the route's change, which phase 2 writes. | The narrow runs. The module's own test file for each place of H1 and the rows of R6; daemon cases on the real path for R1 to R5 and R8; R7 in its file. | 30e04f373 |
| 2 | H1, H2 | *Scope* items 2 and 3 with their comments of item 4: a request goes on where the member without a folder holds its answered batch, and a change of its route is refused (Q1 to Q5, C1, C2). The last two items of `## Rule changes`, and the words on the route's change. | The narrow runs. Daemon cases on the real path for each of Q1 to Q5, C1 and C2, where Q2 waits for the chain's start and sends nothing. | d7a2aeb2b |

Where the work has to be cut, phase 1 merges first.

## Overlap with the release

Read on 2026-12-24: the issues of the work items beside this one, and their frames, of which none was filled in. The files below for them are expected from their issues and not read from a frame.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1301 of release 0.19.3 | `apps/desktop/src/daemon/daemon-reads.ts`, in the read of one branch, with `apps/desktop/src/daemon/branch-read-change.ts` (`frame/grounding.md` F9) | #1301 | It is built and in review, and its release comes first. Phase 1 starts after it is merged and taken in, since both rewrite the same method. |
| #1907 | `apps/desktop/test/inspection-state.test.ts`, and `apps/desktop/src/daemon/inspection-state.ts` if its frame goes past `apps/desktop/src/daemon/commit-reads.ts` | #1907 | It is the smaller change. This work changes where the inspection is read and not what lapses it. |
| #1807 (with #660) | `apps/desktop/src/daemon/daemon-chain-start.ts`, if what a start does with an uncommitted judgment lands there | either | This work touches the hold and the leave there, and no stage's record. The later one takes the base. |
| #1926 (with #1873) | `apps/desktop/src/daemon/daemon-work-items.ts` | either | This work changes one field of a type there, and that one the rename. |
| #1899 | `apps/desktop/src/daemon/daemon-pull-request.ts`, where this work changes the wiring of the look alone | either | The two touch other parts of the file. |
| #1008 (with #1788, #1847) | helpers of the daemon's cases, such as `apps/desktop/test/daemon-record-cases.ts` | either | Whichever is second takes the helper as it stands. |
| each that changes a rule | `docs/architecture.md` and its Korean edition | either | Paragraphs apart merge by git. |

#1928 (with #1778) changes the release dialog, and no shared source or test file is expected.

## Operational impact

No migration, no environment variable, no dependency and no new field of the protocol. A window of an earlier build shows the facts it is sent. After the update, a request that waited for a member without a folder can start its chains at the daemon's start, and so can one whose folders all stand, with a chain that rests on the hold or is parked with no open question (amended 2026-12-24, by round 2). This pull request carries no version move. The screenshot run is owed, since the comments of *Scope* item 4 stand under `apps/desktop/src/shared/`, which `Check inputs` in `agentory/config.json` selects. No file under `apps/desktop/src/renderer/` changes, so the work item commits no shot.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | The issue reports facts that are missing and a request that waits for good, and asks for no new act. | `skills/commit-pr-convention/SKILL.md` |
