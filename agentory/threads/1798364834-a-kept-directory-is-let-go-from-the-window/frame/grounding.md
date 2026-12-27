# Grounding: a kept directory is let go from the window (#2023)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, "A person settles a repository's records from the window" | The act is a commit in the main checkout, on its branch, under the person's identity and hooks, and nothing is pushed |
| `docs/architecture.md` *Records are committed to the repository*, "A person carries a reversed decision to an issue" | The third press takes that road, its trailer and its handling of an issue that was opened and not written |
| `docs/architecture.md` *Records are committed to the repository*, "A work item's records are the one source" | The answer goes into the record itself, and no second store holds which directory may go |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Owlery files nothing: the person copies the issue" | A step has "Mark taken" and no carry |
| `docs/architecture.md` *Overall layout* | The modules of *Scope* items 1 to 4 |
| `docs/aicd.md` *The record blocks* | The forms of H4 |
| `docs/design.md` *Components and their states* | Each press and the new dialog has its form there |
| `docs/roadmap.md` *Releases and the tracker* | One pull request closes #2023, and this repository's own releases are settled by the plugin, so S8 reaches other repositories first |

## Facts

**What produces the symptom.** Two things in the repository, and the work changes both.

1. The dialog of the settle gives a press to the row of a reversed decision alone (`apps/desktop/src/renderer/view/settle.ts`, `apps/desktop/src/daemon/settle.ts`).
2. After the merge, every other act on a record is written and committed in the work item's worktree, on a branch that no longer reaches the base (`apps/desktop/src/daemon/daemon-word.ts`), while the settle reads the commit the main checkout stands at (`apps/desktop/src/daemon/settle-removal.ts`). No act writes a merged stage's question, a row of the memo or a phase of the plan at all.

**The reasons a settle keeps a directory for** were taken from each place that makes a row, `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/settle-removal.ts` and `apps/desktop/src/daemon/closing-memo.ts`, and `apps/desktop/src/daemon/plan-parts.ts` and `apps/desktop/src/daemon/memo-openings.ts` on the branch of #1744.

**`executed`, by a probe.** `node --experimental-transform-types --no-warnings test_tmp_kept.mjs <clone of #1744's branch> <scratch>`, on a repository git made with one directory for each reason, called that branch's own plan and settle:

- A directory was kept for each of: a reversed decision, an open question, a stage's question with no ruling, a left step that files an issue, a refused block, an open row of the memo for the person and one for a later part, a memo of the old form, one with no block, one that does not read, a phase with an empty Status cell and one `in progress`.
- Each form of H4 that the readers of today take lets the directory go: a step `taken`, a question `answered` with `carried to #12`, a memo row `closed` with free text in `closure:`, a Status cell `deferred #12`.
- An `answered` question whose grounds open `On question 1: ` leaves the stage's question without a ruling, so the reader of rulings has to change.
- A mark committed on the work item's branch left the directory kept. The same mark committed in the main checkout let it go, and the settle removed it.

**Structural assumptions**

- A checkout's plan is blocked by a changed path under the records root's `threads/`, by an operation of git under way and by no branch, and it names a path (`apps/desktop/src/daemon/settle-removal.ts`). S4 stands on it.
- The carry in a checkout already checks the commit, the branch, the record's own state and git's identity, commits one path and puts the text back (`apps/desktop/src/daemon/decision-carry-checkout.ts`). *Scope* item 4 stands on it.
- A daemon that does not know a request answers `error` and names its type (`apps/desktop/src/shared/protocol.ts`). S17 stands on it.
- The plan reader takes one Status cell for each phase, and its writer changes a cell in place (`apps/desktop/src/daemon/plan-record.ts`).
- The reader of a stage's rulings is one module that the chain, the settle and the refusal of a chain's start call (`apps/desktop/src/daemon/chain/stage-rulings.ts`). H4's ruling changes it once.
- A pull request whose commits declare no work item passes Owlery's check as `Not judged: no work item is declared` (`docs/aicd.md`).

**Where a rule on a base stands.** Outside the repository, at GitHub, and it is read at a push. Nothing here pushes.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Leave the acts and only write into the row that a commit of the person's own removes the directory | A person who answered a question still edits a file by hand, and the answer is lost with the directory | It answers the symptom. The issue asks for the act |
| Open a pull request of Owlery's own for each act | One question ended costs a branch, a push, a run of the checks and a merge, and the directory cannot go in the same run | The settle and the carry write in the checkout and leave the push to the person |
| Write the act in the work item's worktree and bring it to the base | The branch is merged and often deleted, and the worktree is gone | There is nothing to write in |
| Have the plan read marks from each worktree | A settle on another machine, or after the worktree is gone, gives another plan for the same commit | A plan stands on one commit |
| A press "Let it go anyway" on every row, the unread records among them | A question nobody answered goes with its directory, and nothing holds that it was dropped | The issue asks that the step is taken or the question ruled, and that a row only the records end says so |
| Write the person's answer to a stage's question as a decision | A release's pull request lists it under the decisions made without asking | It was asked |
| Write it as a step | A step holds something the person does, and the settle would read it as filed | It is an answer |
| An act that opens an issue from a step's text | A finding that tells of a hole is public before the person has read it | The policy clause above |
| Leave the plan's open phase to the records | A part given up after its first part merged keeps its directory at every release, with a hand edit as the only way on | It is a reason a person meets, and the carry fits it: `deferred #<N>` is a form the plan's reader takes |
| Give the plan's phase an "Answer…" | The Status cell takes a commit or an issue, and words of a person are read as an open phase | It would need a new form of the plan, for a part whose rest is worth an issue or nothing |
| Put the acts into `apps/desktop/src/daemon/daemon-word.ts` or `apps/desktop/src/daemon/settle.ts` | Both files answer for other subjects and grow toward the limit of lines | A new subject lives in its own module |
| One press that ends all rows of a directory | One answer stands for questions the person did not read | Each row is a question of its own |
