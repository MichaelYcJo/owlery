# Implementation Plan: the daemon merges a cleared pull request into the release branch where the person delegated the merges (#918)

## Technical context

The tree as read at `3ae66377c`.

- `apps/desktop/src/daemon/daemon-pull-request.ts`: the watch's subject, which keeps the order of a merge's reads and its turn of the base (`frame/design.md` G4 and G11). It takes the call of H1 and the hold, and no more of this work (G15).
- `apps/desktop/src/daemon/base-tip.ts`, `apps/desktop/src/daemon/merge-method.ts`, `apps/desktop/src/daemon/head-runs.ts` and `apps/desktop/src/daemon/merge-reviews.ts`: the modules of the reads a merge takes today, each a judgment from `gh`'s answer and its call, never throwing. The new module of *Scope* item 1 stands beside them.
- `apps/desktop/src/daemon/chain/pull-request.ts`: the merge's conditions from values, which this work leaves as they are.
- `apps/desktop/test/watch-merge.test.ts`: the daemon cases of the watch's merge against a stand-in `gh` (G12).
- `docs/aicd.md` *What holds for every workflow* and `docs/aicd.ko.md` *모든 워크플로에 성립하는 것*: the rule the work adds a sentence to (G14).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The watch reads the pull request's base once more as its last call before `gh pr merge`, in a module of its own (H1, *Scope* item 1). | One more call of `gh` for each merge. A base changed between that call and the merge call is still merged into, and nothing closes that window of one call (G5). | chosen: the policy lets Owlery merge only into the base the person chose and never into the default branch, and today the base is read once, before the wait for the base's turn and the reads a merge takes (G4). The session's merge reads it last for the same reason (G3). |
| The base is judged from the watch's first read alone, as today. | A pull request given another base while an earlier merge into its base takes its turn is merged into that other base, the default branch among the bases it can be given. `--match-head-commit` does not refuse it, since the head did not move. | rejected: it leaves the one condition of item 7 that the merge call itself cannot hold unread for the whole wait (G4). |
| The call of `gh pr merge` is replaced by a call that names the base, so no read is needed. | `gh pr merge` has no such flag (G5), so the daemon would hold a second way to ask a merge, beside the one the press and the close of a release use. | rejected: the premise that keeps `gh pr merge` is that it is the one merge call the watch, the press and the close of a release share, and that no flag of it names a base, checked by G5 and by the read of `apps/desktop/src/daemon/github.ts`. |
| The read of the base joins the four reads a merge takes at once (`MergeReads`). | The base is then read while the reviews are paged and the runs listed, and the head is read again after it, so the window stays as long as the slowest of those reads. The close of a release takes `MergeReads` too, and would take a read this issue does not ask of it. | rejected: the read is the last call, after the head is read again. |
| The read's code stands in `apps/desktop/src/daemon/base-tip.ts`, beside the comparison of the head with the base. | That file answers whether a head holds its base's tip, from GitHub's compare. A second input and a second judgment there make one file answer for two subjects. | rejected: the read stands in `apps/desktop/src/daemon/base-again.ts`. |
| The press of "Merge" reads the base again too. | A press is the person's own merge, which item 7 holds to none of the watch's conditions, and a change of what a press refuses is a change of a flow a person follows. | chosen: the orchestrator took the fourth part of `frame/design.md` *What the daemon could do beyond the issue* into this work (*Judgments of the run*); the press reads the base in its turn of the base, through the same `base-again.ts`. |
| The watch asks a merge GitHub refused again after a wait. | A second ask answers a failure whose producer is not shown (`frame/design.md` G7): where the refusal stands until a run is started again, each ask is refused the same way, and where it does not, nobody learns what refused the first. | rejected: `agents/framer.md` lets a retry stand in place of the change of the producer only where the producer stands outside the repository or the person took the narrowing, and neither is shown. `frame/questions.md` Q2. |
| The watch starts the cancelled run of `inspection` again before it asks the merge. | It acts on the cancelled run as the producer of the refusal, which no read shows (G7), and starts a run on GitHub at each head a body edit follows a push at (G8). | rejected: the same ground; the second and third parts of *What the daemon could do beyond the issue* hold what could follow Q2. |
| A merge GitHub refused becomes a state of the line that waits for the person, in this work. | The line's rule, a type of the protocol, the window's words, the documents of the line's states and the shots change in one pull request with the merge's read. | rejected for this work: it is a pull request of its own, the first part of *What the daemon could do beyond the issue*. |
| Each further place outside the policy root that states the order of the watch's reads before a merge, a comment or a docstring among them, beyond those a search for the merge's words finds. | A sentence that says the head is the last thing read before the merge stays, and the next reader takes it for the order. | left to the build: the proofer stands on which places the build rewrote, and reads them in `trail/phases/phase-1.md` under `## What this phase found`. The search of `apps/desktop/src` for `before the merge`, `just before the merge` and `right before it asks`, run at `3ae66377c`, is a sample of them. |
| Whether the daemon case of A5 is a new case or an existing case of the close that reaches the read. | Either holds the promise that a close during the read merges nothing. | left to the build: no other person, program or later phase reads which case holds it. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Owlery reads a pull request's base on GitHub once more as its last read before it merges a delegated pull request, and merges nothing where the base is no longer the one it judged or the read fails. *Scope* items 1, 2, 3 and 4; H1; the same read at a person's press of "Merge" (A7); the operations of `## Rule changes`. | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` with each test file that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, of every layer, each under the command of the suite that owns it; `OWLERY_BACKGROUND=1 pnpm run test:app` only where the phase changed what the built app is built from, which a path the `test:app` entry of `Check inputs` in `agentory/config.json` selects is; `pnpm run typecheck`; `pnpm --filter @owlery/desktop run screenshots` only where the phase changes a path the `screenshots` entry of `Check inputs` selects, a stand-in of `apps/desktop/test/fixtures/sample-gh/` among them, and never beside a suite run in the same worktree. The run on the real path of the read (A1, H1): the phase's own function, through the person's `gh`, read-only, against an open or merged pull request of this repository on GitHub, gives the base GitHub names for it; the build takes it. The promise that a daemon of this build merges a delegated pull request on GitHub after that read (the issue's second *Done when* item) has its run on the real path in `frame/questions.md` Q1, since a merge leaves the machine and a person takes that act; the daemon cases with a stand-in `gh` hold it until then. The rule of `## Rule changes`: the cases its check line names, which read the document in the tree. No run of this phase is given to the orchestrator, so no bound in minutes is stated. | a35ab230d |

The work is one part. It does not fall into parts that merge on their own.

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #683 | #683 merges the base into each open work item after a merge into that base. Its frame did not stand on its branch on 2026-12-20, so where both change is read from its issue: the watch's merge in `apps/desktop/src/daemon/daemon-pull-request.ts`, whose going through is what #683 acts after. Whether #683 also changes `docs/aicd.md` *What holds for every workflow* is not known until its frame stands. | #918 | This diff is the smaller on the watch, and #683 reads the merge after the read this work adds, so the merge of the base falls in rounds #683 spends anyway. |
| #239 | `docs/aicd.md` *What holds for every workflow*: #239 changes the line that holds item 7 and leaves the sentence this work quotes as it is (`frame/design.md` G17, read on 2026-12-20). The item is one line of the file, so git cannot merge the two changes. | #239 | #239 is of the release before this one and was in review on 2026-12-20. This work takes it by a merge of the base, whose resolution keeps both changes of the line. |
| #1107 | #1107 merges the release's pull request and the settle's pull request, and reads H1 for both. It is framed after this work. | #918 | The reader is framed on the handover it reads. |

#1259 and #1638 were read from the spawn's line on each alone, and by those lines neither meets this work: #1259 publishes a draft release from the window, and #1638 changes which commit a build stage reads the closing memo from.

## Operational impact

- No migration, no new environment variable and no new dependency. No message and no field of the store changes (A8).
- The daemon makes one more call of the person's `gh` for each merge the watch asks, a read of the pull request (H1).
- A delegated pull request whose base changed on GitHub while its merge waited is not merged, and its view says why (A2).
- `routing.md` gives this pull request no version move of the release.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-20 | Which part of *What the daemon could do beyond the issue* this work takes: its fourth, the press "Merge" reads the base once more before its merge call too, through the same `base-again.ts`. The others are filed: the cause of #1630's refusal as #1640 (`frame/questions.md` Q2's follow-up, release 0.13.0), the refused merge's line and named cause as #1641 (`backlog: ideas`), and the read before the release's and the settle's merges on #1107. | The press calls the same merge after the same first read, and the frame names it the cheapest part; the check and its sentence are the ones H1 builds. | `CLAUDE.md` *Framing and research*, the bullet *Each framer's spawn prompt asks for a short part of `frame/design.md` headed What the daemon could do beyond the issue* |
| 2026-12-20 | Which frame statement this corrects: *Scope* Out's item on a person's press of "Merge", A7, the press's row of *Alternatives considered*, phase 1's *Delivers* and `## Rule changes`, written in place: the press reads the base once more in its turn of the base and merges nothing where it moved or the read fails, and `## Rule changes` holds the press's sentences in `docs/aicd.md`, `docs/architecture.md` and their Korean editions as HEAD holds them. | The row above took the press into this work without naming the frame statements it changes; phase 1 (`0baa4055e`) built it with its case and its document sentences. | `frame/design.md` *Scope*, A7 and `## Rule changes` |
