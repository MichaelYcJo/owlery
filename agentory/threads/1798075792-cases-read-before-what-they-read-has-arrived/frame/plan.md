# Implementation Plan: cases that read before what they read has arrived

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The offer of a resume reads an archive under way as `archived`, and a refused archive sends the lists | A refused archive leaves the pane without its offer until the next lists | chosen: the daemon's lists were wrong and not the case (`frame/grounding.md` F2, F6), and the lists after the refusal end the failure scenario |
| A read dropped for a chain's run leaves the next read's due time as it was | The watch asks GitHub once more at the end of such a run | chosen: the daemon and not the case, because the daemon's wait is what makes the merge late (F3). One condition does it, so the daemon's part stays in this work |
| `listsRead` in `apps/desktop/test/daemon-run.ts`, used by the seven cases and the file's two copies | A case that means to hold what `ready` itself carries would lose that | chosen: none of the seven holds it, and `daemon-inbox-reads.test.ts` does with a daemon that waits |
| The name `listsRead` | none | chosen: `docs/testing.md` names it |
| H4 and the case of one gate at a time wait for the stage in the client's lists | The daemon could leave the stage out for good, and the case fails at its bound with the last value read | chosen: that is the failure the case should give |
| K4 waits for the row of the draft to go, and the refresh still answers before the drafts are read | A draft that never leaves the inbox fails the case at its bound, which names the row | chosen: the daemon answers a refresh once git and the pull requests are read, and the window draws the drafts when they come, so no person is left with the old list. A refresh that waited for the drafts would wait for one more call of `gh` for each repository |
| How the offer learns of an archive under way: a field of what `resumeOffer` reads, or the work item handed to it | none | left to the build: no other person, program or phase reads it |
| How `listsRead` numbers its requests | none | left to the build: no reader matches the number, as long as no case uses it |
| How the red runs of S5 hold the read of git, and whether a case keeps the held read after its fix | none | left to the build: no later phase reads it, and `heldGit` with `READ_OF_THE_BRANCHES` in `daemon-run.ts` is one way |
| The titles of the new cases | none | left to the build: nothing matches them by spelling |

## Phases

The two phases stand on nothing of each other. Phase 1 goes first because it changes the product.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon offers no resume it would refuse during an archive, and reads a pull request again once the chain's run that dropped its read ends. *Scope* items 1 and 2 | In `apps/desktop`: `pnpm run typecheck`, then `node scripts/test-in-electron.mjs test/<file>` for `conversation-start`, `daemon-resume`, `daemon-archive`, `daemon-archive-panes`, `daemon-work-items-archive`, `daemon-work-items-archive-panes`, `daemon-pull-request`, `daemon-bring-up`, `daemon-merge-pass`, `chain-pull-request`, `citations` and `file-sizes`, each with `.test.ts`. S1 and S3 by the probes of `frame/grounding.md` F2 and F3 in a clone, red before and green after; S2 and S3 by their new cases on a running daemon, shown red against the code before the change. The hosted job `unit` that #1788 names runs on the release's pull request into `main`, a later act that the orchestrator reads. Before the merge the probe of F2 holds the promise | 1614d54ca |
| 2 | nothing | One helper waits for the daemon's read of git, and the ten cases that read too early wait for what they read. *Scope* items 3 to 7, H1 | In `apps/desktop`: `pnpm run typecheck`, then `node scripts/test-in-electron.mjs test/<file>`, once at speed and once with `OWLERY_TEST_SLOW=1`, for `daemon-work-items`, `daemon-reads-branches`, `daemon-creation-panes`, `daemon-repositories`, `daemon-work-items-archive-panes`, `daemon-unsaved-edits`, `daemon-diffs`, `chain-gate-closed`, `chain-gate` and `keyboard-place`, each with `.test.ts`; at speed for `daemon-record-reads`, `daemon-word-questions` and `daemon-reads-records`, which stand on `withStoredWorkItems` or `handedOver`, and for `citations` and `file-sizes`. S5, S6 and S7 by the probes of F1, F4 and F5, each case red before and green after. The built app is started by `keyboard-place`. The sort of the clears is read again after a merge of the base that adds one | 9c844df10 |

Each phase is one crafter's spawn, and the two are one pull request. Where the work has to be cut, phase 1 merges first.

## Overlap with the release

Read on 2026-12-24: the frames of the items below as they stood in their worktrees, and `release/next`, which #1301 had reached. #1301 changed `apps/desktop/src/daemon/daemon-reads.ts` and shares no file with this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1926 (with #1873) | `apps/desktop/test/daemon-work-items.test.ts`, whose case of a rename #1847 names | #1926 | Its frame gives the same order: this work repairs the wait over the rename as it then stands |
| #1899 | `apps/desktop/src/daemon/daemon-pull-request.ts`, in other parts, and the count of its lines | #1899 | This work changes one condition and its comment there, which is the smaller to place again |
| #1922 | `apps/desktop/src/daemon/daemon-pull-request.ts`, where its frame changes the wiring of the look alone | either | The later one merges the base, and runs `file-sizes.test.ts` again |

#1807 (with #660), #1907 and #1928 (with #1778) name no source or test file that this work changes.

## Operational impact

None: no migration, dependency, setting or message between the daemon and the window changes. Where the daemon reads a pull request again as a chain's run ends, it makes one more read through `gh` than before.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`. The row below holds its grounds.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | Two defects of the shipped daemon end with the work, so `test:` would name less than it changes, though the branch is named `test/` | the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md`, its prefix vocabulary |
