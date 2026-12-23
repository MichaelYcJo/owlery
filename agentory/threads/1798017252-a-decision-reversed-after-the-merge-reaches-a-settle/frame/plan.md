# Implementation Plan: a decision reversed after the merge reaches an issue

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The view says that a late reversal is read by nobody and offers the carry, made in the work item's worktree | The person archives without carrying: the reversal stands on the branch, and they were told | chosen: it holds after a squash merge, after a settle and with the main checkout on any branch (`frame/grounding.md` G2), and it is the second end the issue offers. |
| Late means: `reversed` in the worktree's record and not `reversed` in the record at the merged commit | The clone lacks that commit: `known` is false, and the row says that Owlery cannot tell | chosen: the merged commit is what a settle comes to read, whatever the merge's method. |
| Where the merged commit is unknown, the carry is offered | The merged commit held the reversal after all, and the settle's dialog offers a second carry | chosen: the row names that dialog, and a second issue can be closed, while a reversal said to nobody is lost. |
| The carry in a worktree takes the turn of that worktree's commits and not the queue of the main checkout | A delete of the work item runs meanwhile: the commit fails and the answer names the issue (S10) | chosen: it is the order the word's own commit takes (`frame/grounding.md` G9), and no turn waits inside another. |
| A carry in a worktree is held by what holds a hand commit there | The person waits for a session's end | chosen: a commit beside a working session can meet git's lock after the issue was opened, and the Changes tab holds the same act already. |
| A waiting carry reads the refusal the carry before it left before anything of the checkout or of `gh` | A carry to a number came between and wrote the decision | chosen: the order is what produces #1859 (`frame/grounding.md` G10). A carry that writes the decision takes that refusal back from those that still wait, so the third is told what the checkout says (S16). |
| An `origin` that SSH reads is read by `gh repo view` in a temporary repository whose one remote it is, removed once `gh` ended | The folder cannot be made: the draft is blocked with that reason. A daemon killed meanwhile leaves an empty repository in the system's temporary folder. With `GH_HOST` set to another host, an `origin` at `github.com` over SSH is refused, as the other reads in the checkout are | chosen: `gh` resolves the alias itself, as in Owlery's other reads, and no other remote can answer (`frame/grounding.md` G11 to G13). |
| Three modules of their own: `late-reversals.ts`, `carry-place.ts`, `origin-repository.ts` | None | chosen: each answers for one subject, and `daemon-carry.ts` keeps the order of the carries and their answers. |
| The words of the new sentences | None | left to the build: the scenarios state what each says, no program reads one, and the cases of the same phase pin them. |
| When H1 is read again between the daemon's periodic reads, such as at the reversal's own answer | None | left to the build: S1 bounds it by the next periodic read, H3 names the one read that cannot wait, and nobody breaks on an earlier one. |
| How the dialog tells which screen it closes to | None | left to the build: S12 states what the person sees, and no other module reads it. |
| Whether the scene of the screenshot run gains a merged work item with a late reversal | None | left to the build: the built app's cases hold the row and the dialog, and a run draws every view it drew before. |
| Each further place that states that a carry stands in the main checkout or opens from the settle's dialog alone | A comment the phase does not reach | left to the build: read by the proofer in `trail/phases/phase-N.md` under `## What this phase found`. *Scope* item 6 and `## Rule changes` name the ones the frame's search gave. |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites the files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A second window that waited behind a carry is told of the issue the first opened, and a decision can be carried where `origin` is written with an SSH host alias. *Scope* items 4 and 5, and of item 6 the comment on `mayStand`, the one above the error and the head of `daemon-carry.ts` and `github.ts`; S13 to S20; of H4 `origin-repository.test.ts`; the two `change` items of `## Rule changes`, in each edition of `docs/architecture.md`, on an `origin` that SSH reads and on a carry that waited. | The narrow runs, files of `test:unit`, and of `test:app` for S15. On the real path, for #1857: a running daemon with the machine's own `gh` and `ssh`, on a temporary repository whose `origin` is `git@work:<owner>/<name>.git`, with an `ssh` first on `PATH` that runs the system's with a configuration file holding the alias, answers a draft with the repository's address, and for an alias that leads nowhere, beside an `upstream`, with the refusal. It reads GitHub and writes nothing there. For #1859: the daemon's case of S13 and S14 with real git; only `gh` is a stand-in, since the opening of an issue leaves the machine. | a03dc64a6 |
| 2 | nothing | The daemon tells which reversals the merged commit does not hold, and carries one from the work item's worktree. *Scope* items 1 and 3; H1, H2 and H3; the daemon's side of S1 to S11, and S21; of H4 `daemon-late-reversals.test.ts`; the comments of item 6 on the two messages, `decision-carry.ts` and `decision-carry-checkout.ts`. | The narrow runs, files of `test:unit`. On the real path, for the first *Done when* item of #1842: the case of S1, S2 and S6 on real git, a branch merged by squash and settled on its base, a reversal through the daemon's own message, and a carry to an issue's number. The same carry once by hand with the machine's own `gh` to the number of an open issue, which `gh` reads and Owlery does not write to. | f6ca0eebd |
| 3 | H1, H2, H3 | A person who reverses a decision of a merged work item reads in its view that nothing that merged takes it in, and carries it to an issue from there. *Scope* item 2 and the rest of item 6; the window's side of S1, S3, S5, S6 and S12; of H4 `late-reversal-carry.test.ts`; every item of `## Rule changes` that phase 1 leaves; `user-flow.md`. | The narrow runs, files of `test:unit` and of `test:app`. On the real path, for both *Done when* items of #1842: the built app on a work item whose branch was merged, a reversal by the view's own press, the sentence, the dialog and the carry, with a stand-in for `gh` alone. The screenshot run, since the diff changes `apps/desktop/src/renderer/`. | fc644e4fc |

Each phase is one crafter's spawn. Phase 1 is the smallest, and phase 2 the largest.

**One pull request, with a cut after phase 1.** All three issues change `daemon-carry.ts`, its messages and its case file, so three pull requests would each merge the one before. Phase 1 delivers all of #1859 and #1857 and stands on nothing of the others. Where phase 2 or 3 is spawned a second time, or a review round leaves a `must` finding on them alone, phase 1 merges first as the work of those two issues, and #1842 goes on in a pull request of its own.

## Overlap with the release

Each item was read on 2026-12-23. No frame of the four held a decision that day, so the files are those their issues name.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #281 (with #283) | Files the daemon writes whole. This work stores none. Both can add a line to `apps/desktop/src/daemon/daemon-parts.ts` and to the wiring modules. | whichever is cleared first | Each adds lines of its own. |
| #1542 | The preview and the view of a work item: `apps/desktop/src/renderer/shared.ts`, and `apps/desktop/src/shared/protocol-github.ts`, which this work reads and does not change. Both editions of `docs/design.md` *Components and their states*, in other rows, and the screenshots. | #1542 | It changes what the line and the offer say. Phase 3 is this work's last and spends its rounds after it, so the merge of the base lands there. |
| #1837 | Both editions of `docs/architecture.md`, in other sections. | whichever is cleared first | No rule of one reads the other's. |
| #1861 | None: `pty.ts` and its case file. | whichever is cleared first | No file is shared. |

## Operational impact

No migration, no environment variable and no dependency. The protocol gains one optional field on a work item and one optional field on two messages (H1, H2), and S21 states what builds of different ages do. The carry of a decision where `origin` is an SSH address now calls `git` and `ssh`, through `gh`, in a temporary folder. The work carries no version move.

Which prefix the pull request's title takes: `fix:`.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | Which prefix the pull request's title takes: `fix:`. | The three issues report defects of what release 0.18.0 built, and the view's new press repairs the loss #1842 reports. | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-23 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | Read at the commit that adds the frame. #1842 is held by S1 to S12, with its case in S1 and S2; #1859 by S13 to S16, its two comments in *Scope* item 6; #1857 by S17 to S20. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
