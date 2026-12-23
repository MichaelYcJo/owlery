# Implementation Plan: a work item without its folder shows its records

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The record of a folder gone by hand is read from the branch, in the pass at a head that no pass has read the record at since the daemon started or last found the folder standing, and at the start | A read the pass makes comes after the lists that a client is sent first, so a client can see the last record held for the length of three git processes. | chosen, because it is right after a half-removed folder and costs nothing while the head stays (`frame/grounding.md` F4, F5, F6) |
| Until the branch's record is read, and where the branch does not say, the lists keep what was last held, and the stored times stay | A record nobody committed stays listed until the daemon ends, where no commit of the branch holds a directory of the work item. | chosen, because an empty record would say that there was none, and a later read may find it |
| The pass leaves the issue as #1877 decides it | A branch whose `issue.md` changes while the folder is gone is read for it at the next start only. | chosen, because the folder's own answer is newer than any commit, and `docs/architecture.md` says that no timer asks git for the issue |
| The branch answers for no work item whose branch name another work item of the repository holds | A person who gave two work items one branch on purpose sees no committed record of either. | chosen, because it is the rule the issue has, and another work item's decisions would be shown otherwise |
| `apps/desktop/src/daemon/branch-issue.ts` is renamed to the record | A diff of moved lines. | chosen, because the old name would be false |
| A batch is refused whole where a member's folder is gone by hand | A person answers nothing of the request until the folder is back or that work item is archived. | chosen, because it is refused today, and the sentence now names what to put right |
| The menu of a removed work item leaves the two entries out | A person who wants the old path finds it in the line's tooltip alone. | chosen, because no entry of the menu then reaches nothing (`frame/grounding.md` F8) |
| How a reader of the records takes a commit's bytes and a folder's file through one judgment | Two judgments drift. | left to the build: no other person, program or phase reads the form, and B1 and B2 hold the result |
| How long the pass waits for a read of a branch before it ends git, and how often the log names a failure that stays | A pass waits for a repository on a drive that stopped answering. | left to the build: nobody reads the number, and B5 holds that the next pass tries again |
| Whether the first pass after a start reads a record the start read already | One read more for each start. | left to the build: the lists are the same either way, and B9 allows one read at a head |
| The full text of W1's sentence | A sentence that names no way on. | left to the build: W1 holds what it says, and no program reads it |
| Each further comment that states an old fact | A comment stays false. | left to the build: the proofer stands on it, and reads it in the phase record of the phase that changes the fact, `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. In the runs on the real path git is real, the daemon is a running one, and a client sends the window's own messages.

Each phase is one crafter's spawn, and the two are one pull request.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A work item whose folder a person removed by hand shows the decisions, questions and steps its branch holds, in the running daemon and after a restart (#1902). *Scope* item 1 and its comments of item 4; H1 and H2; the items of `## Rule changes`, but the last sentence of the first and of the Korean one, which phase 2 writes. | The narrow runs. On the real path: a daemon case that removes the folder, reads the lists and starts the daemon again (B1, B2), with B3, B4, B7, B8 and B10 beside it, and B9 by a case that notes git's calls. B5 and B6 by the module's own file and one daemon case. | 0a822fd54 |
| 2 | H1, H2 | A person's word on such a work item is refused with a sentence that names the folder (*Scope* item 2), and the menu of an archived work item whose folder was removed offers nothing that reaches no folder (#887, *Scope* item 3); their comments of item 4, and the sentence of `## Rule changes` on the word. | The narrow runs. On the real path: a daemon case that sends each word and a batch (W1, W2, W3), and the case of `apps/desktop/test/archive-dialogs.test.ts` that archives with the folder removed in the built app, which opens the menu of the archived line (M1). M2 by the cases of `apps/desktop/test/view-menus.test.ts`. | afc65d055 |

Where the work has to be cut, phase 1 merges first, with #1902 alone.

## Overlap with the release

Read on 2026-12-24: the issues of the work items beside this one. No frame of theirs was filled in then.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1569 (with #956, #967, #987) | `apps/desktop/src/daemon/daemon-word.ts`, if its frame moves the turn of a worktree's commits there. This work changes the refusals of the word in that file, and no turn. | #1902 | The smaller change in that file, which #1569 then takes with its turn's rounds. |
| each that changes a rule | `docs/architecture.md` and its Korean edition, in other paragraphs | either | Two paragraphs apart merge by git. |

#1301 changes the Changes tab's drawing, #1910 the edited file and the file tree of the window, #1903 the base's turn in the pull request's subjects, and #1707 three test cases. None of them is expected to share a source or test file with this work. #1910 and this work both speak of a folder that goes and comes back, #1910 in the window and this one in the daemon's record.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol. This pull request carries no version move. The screenshot run is owed, since the work changes a file under `apps/desktop/src/renderer/`, and the work item commits no shot, since no captured view draws the menu it changes (`frame/grounding.md` F12).

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | Both issues report what the window shows or offers wrongly of a work item without its folder, and neither asks for a new act. | `skills/commit-pr-convention/SKILL.md` |
