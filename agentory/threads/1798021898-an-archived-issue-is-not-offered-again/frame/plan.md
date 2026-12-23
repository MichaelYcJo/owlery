# Implementation Plan: an archived work item's issue is not offered again

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The archive writes the issue into the store's manifest (H1) | A manifest that names the wrong issue would hide an issue that has no work item. It is taken from the same file the row counts by while the folder stands. | chosen, because the store lives as long as the work item can be restored, and nothing a person does to the branch reaches it |
| The issue of an earlier store is read from its kept files and at the archived commit, not at the branch (H2) | An earlier store whose commit is pruned gives none (A8). | chosen, because the commit answers the same after a branch is deleted, renamed or moved, and the kept files hold what no commit does |
| Earlier stores are read before the daemon listens, several at once | A start with very many earlier stores takes longer. | chosen, because no client then sees a list without the issue. F7 of `frame/grounding.md` gives the cost and the launcher's 10 s that bound it |
| While a store stands, its issue answers, and the folder's path is not read for it | A folder a person makes at that path, or one a cut removal left in part, would answer for the archived work item. | chosen, because the store is the record of a removed work item, and one source keeps the row and the refusal in agreement |
| A module of its own, `apps/desktop/src/daemon/archived-issue.ts`, for H2 | None found. | chosen, because it is one judgment on one kind of input |
| `apps/desktop/src/daemon/release-left-out.ts` is not used, and the build does not wait for #1837 | None found. | chosen, on F10 of `frame/grounding.md` |
| How many earlier stores are read at once | Too many git processes, or a start in series. | left to the build: no person and no program reads the number, and any count past one that is bounded holds A5 |
| How the store's issue reaches the lists' record and the release's reads | The lists' record is first read before the stores are known (F4 of `frame/grounding.md`). | left to the build: no other person, program or phase reads the units between them, and A1 holds the result on both sides |
| Whether an earlier store that gives no issue is logged, and in which words | A line at each start. | left to the build: nobody acts on it |
| Each further comment that states the old fact | A comment stays false. | left to the build: the proofer stands on it, and reads it in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | An issue whose work item was archived with its folder removed is not offered for a second hand-over, also after a restart, with the branch gone, and for an archive an earlier build made. *Scope* items 1 to 4; H1 and H2; every item of `## Rule changes`. | The narrow runs. On the real path: a daemon case that archives a release's work item with its folder removed over the client's own messages, starts the daemon again on the same run folder, hands the lists it is sent to the row's function and sends the press (A1, A2, A5), with git real and GitHub alone a stand-in, since no case may reach it. A10 to A12 by daemon cases, A3, A4 and A6 to A8 by cases on a store. `git grep -n '#1706' -- docs/architecture.md docs/architecture.ko.md` prints nothing. | 33dcb7c3e |

One phase is one crafter's spawn: a small module, a field of the manifest, the readers in two files, two paragraphs in two editions, and the cases. It is one pull request, and no part of it is of use merged alone.

## Overlap with the release

Read on 2026-12-23: the issue, the frame and the changed files of each work item, on its branch. #1861 changes a pane's terminal, and #1542 the window and other paragraphs of the documents, and neither meets this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1837 | `docs/architecture.md` and its edition, in other paragraphs of the same section. This work uses none of its code (`frame/grounding.md` F10). | #1837 | It is ahead in review, and the merge of the base is of text alone. The build waits for nothing. |
| #281 (with #283) | `apps/desktop/src/daemon/daemon-releases.ts`, where it changes the notice of an unread file; `apps/desktop/test/daemon-releases.test.ts`, if this build adds a case there; and *State lives in three places* of both editions, in other paragraphs. | #281 | It was built before this frame, and its diff is the larger. No line is shared. |
| #1842 (with #1859, #1857) | `apps/desktop/src/shared/protocol-work-item.ts`, where it adds a field and this work changes a comment; the wiring module `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, if this build passes the store's issue there; `docs/architecture.md` and its edition, in other sections. Its dialog is the one of a repository's settle, and not the release's. | #1842 | It was built further before this frame. Its read of an archived work item on the timer is of decisions, and takes no issue. |
| #1738 | `docs/architecture.md` and its edition, in other paragraphs. | either | No source file is shared. |

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol. The manifest of an archive that removes a folder gains one field, which an earlier build passes over. The first start after the update reads the issue of each work item archived before it, and so does each later start, until the work item is restored or deleted.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | Which prefix the pull request's title takes: `fix:`. | The issue reports a row that offers a hand-over for an issue that has a work item, and a press that makes a second one. | `skills/commit-pr-convention/SKILL.md` |
| 2026-12-23 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | Read at the commit that adds the frame. The three *Done when* items are held by A1 with A2 and A5, by A1's case, and by the third and the seventh item of `## Rule changes`. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-23 | Is the screenshot run taken for the comment that changes in `protocol-work-item.ts`? No. | A comment draws nothing, and the frame changes no code of the window. | `CLAUDE.md` *Work items across sessions and machines*, on a heavy check |
