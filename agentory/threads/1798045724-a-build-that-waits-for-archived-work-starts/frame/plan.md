# Implementation Plan: a build that waits for archived work starts once that work merged

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| An archived work item's pull request is read while a resting chain waits for it, and only then | A chain that has not reached its build waits for nothing, so the merge is read only once it rests. | chosen, because the wait is what makes the read worth its call, and F3 of `frame/grounding.md` shows that each wait is known when it begins and ends |
| Where an issue has more than one work item, each archived one without a merged pull request is waited for | One more read at each rest wait. | chosen, because the build passes on whichever of them merges |
| The read is a module of its own that writes nothing to GitHub (*Scope* item 2) | None found. | chosen, on F5 and F8 of `frame/grounding.md` |
| The next read comes after the rest wait, whatever the checks say, and at once where a window connects or a person has the lists read again | A build starts up to that wait after the merge, as it does today for a work item that is not archived and whose checks have settled. | chosen, because only the merge matters here, and the wait that stands is kept |
| The look takes in a waited-for work item with no open pull request stored (M4) | One list of the repository's open pull requests at each rest wait while the branch is pushed and none is open. | chosen, because the look already makes that call for a work item that is not archived, at most once for a repository in that wait |
| A branch name another work item of the repository holds answers no look for the archived one | A person who gave two work items one branch on purpose gets the answer of today. | chosen, on F7 of `frame/grounding.md` |
| How the watch and the look are told of the waits | A wait that begins and arranges no turn of the watch is read late. | left to the build: no other person, program or phase reads the call, and M1 and M2 hold the result |
| The words of M6's clause and of the log line of M7 | None found. | left to the build: M6 fixes what the sentence names, and no program reads either |
| Which calls of `gh` the archived read makes, among those that only read | A call more at each rest wait. | left to the build: nobody reads the calls, and M5 names what is not asked |
| What leaves `apps/desktop/src/daemon/daemon-pull-request.ts` if the calls of *Scope* item 2 bring it past its limit | A move that changes behaviour. | left to the build: a move changes nothing a person, a program or a phase reads, and the cases that stand hold it |
| Each further comment that states an old fact | A comment stays false. | left to the build: the proofer stands on it, and reads it in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

The build starts once #1892 and #1894 have merged into the release branch, and merges that branch first. It takes neither work item's branch.

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the wait, the watch or the look among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A build that waits for an archived work item starts once that work item's pull request merged and the base holds the merge, and an archived work item nobody waits for costs no read of GitHub (#1884). *Scope* items 1 to 6, and the items of `## Rule changes`. | The narrow runs. On the real path, with the daemon, the run folder and git real and GitHub alone a stand-in, since no case may reach it: a case in `apps/desktop/test/daemon-prerequisites.test.ts`, which the rule's `check:` line names, that archives the first work item with its folder removed while its pull request is stored open, starts the daemon again, has the stand-in for `gh` read the merge, and waits for the build to start (M1, M2). It reads the stand-in's calls before the wait begins and after it ends, which holds the second *Done when* item (M3), and that none of them writes (M5). M4 by a daemon case and rows of `apps/desktop/test/pull-request-find.test.ts`. M6 by rows of `apps/desktop/test/prerequisite-hold.test.ts`. M7, M9 and M10 by `apps/desktop/test/archived-pull-request.test.ts`, the new module's own file. No case is added to `apps/desktop/test/daemon-pull-request.test.ts`, which has no room (`frame/grounding.md` F8). | 5ded5101f |

## Overlap with the release

Read on 2026-12-24: each work item's issue, and its branch's or worktree's change against the release branch.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1894 | `apps/desktop/src/daemon/daemon-pull-request.ts`. It has the watch's merge read tell the bring-up of a base what it found, also where the worktree's folder is gone. `docs/architecture.md` and its edition, in another paragraph. | #1894 | The build takes that merge read as it stands and reaches it for no archived work item, so an archived one takes and holds no base's turn. |
| #1892 (with #1510) | `apps/desktop/src/daemon/daemon-pull-request.ts`, in the stage, the shared store and the construction of its new module, `apps/desktop/src/daemon/pull-request-watch.ts`, in the comment on whom the watch follows, and `docs/architecture.md` with its edition, in other paragraphs. | #1892 | The build takes `apps/desktop/src/daemon/merged-meanwhile.ts` unchanged, with its refusal of an archived work item, constructs its own module beside it, and adds to the comments as #1892 left them. Its review was open when read, so the build counts the lines of `apps/desktop/src/daemon/daemon-pull-request.ts` again. |
| #1878 with #1877 | `apps/desktop/src/daemon/daemon-prerequisites.ts`, where it changes one comment on the issue the lists carry, `apps/desktop/src/daemon/daemon-wiring-pull-request.ts` if this work wires a part there, and `docs/architecture.md` with its edition, in other paragraphs. | #1878 with #1877 | They merged as `94078d63a`, which the branch holds. Neither stands on the other: the wait finds an archived work item's issue at the commit read already (`frame/grounding.md` F4). |
| #1875 | `docs/architecture.md` and its edition, in other paragraphs. | whichever is cleared first | It changes how a merge of the base is taken back, which this work does not touch. |

#1876, #1855 and #1271 change a pane's input, the window's lists and the start of a daemon and an app. They share only `docs/architecture.md` and its edition with this work, in other paragraphs.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol or of what the run folder holds. A daemon of an earlier build reads the store as before. This pull request carries no version move.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | #1884 reports a build that never starts though what it waits for merged, and asks for no new act. | `skills/commit-pr-convention/SKILL.md` |
