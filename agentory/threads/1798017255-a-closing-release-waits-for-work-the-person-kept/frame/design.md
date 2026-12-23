# Design: a closing release waits for work the person kept

The tree as read at `8d525a3ee`.

Words used below. A release **holds** while no merge a person gave Owlery goes into its branch (`docs/architecture.md`, *Code runs the order, the orchestrator judges*). While it holds, its close **leaves out** delegated work: it neither waits for that work nor counts its open pull request. **Delegated** work is work whose stored route gives Owlery the merge. The **tip** is the commit of the release's branch that the read of the close fetched.

## Scope

1. **The cases on what a closing release leaves out stand in a test file of their own**, `apps/desktop/test/daemon-release-left-out.test.ts`, moved out of `apps/desktop/test/daemon-release-settle.test.ts`. That is what #1838 asks. The helpers that both files use move to `apps/desktop/test/release-settle-world.ts`. The cases that begin or lift the hold stay where they are.
2. **A module of its own judges from the records whether a closing release may leave a work item out**: `apps/desktop/src/daemon/release-left-out.ts`, by the rule of H1. The close in `apps/desktop/src/daemon/daemon-release-close.ts` asks it (A1 to A8, A15).
3. **The settle's closed pull request lifts the hold only where the close waits for something that settle would bring**, by H2, in `apps/desktop/src/daemon/release-hold.ts` and in the close (A9 to A13).
4. **A failed read of the newest release tag fails the read of the records**, in `apps/desktop/src/daemon/settle.ts`, and no longer reads as a repository with no tag (A12).
5. **The watch reads the pull request of a work item whose worktree's folder is gone**, in `apps/desktop/src/daemon/daemon-pull-request.ts`, with `gh` run in the repository's folder (A14, A15). The close then reads the state of each work item's pull request from the store alone, and its exception for a merge that only GitHub's list shows goes.
6. **The two editions of the architecture document** say what items 2, 3 and 5 decide, as `## Rule changes` lists.

### Out

- **How a rename writes and commits its routing** (`apps/desktop/src/daemon/daemon-work-items.ts`). A session at work or a hook can still hold that commit off, so the close has to be right without it. *What the daemon could do beyond the issue* names what is left there.
- **When the watch merges a work item.** It reads the routing at the branch's head as today, and merges nothing where the worktree is gone.
- **What begins a hold, and the lifts that do not come from the settle's pull request**: the release's own pull request closed without a merge, and no work item left to close with.
- **A release that an earlier build shipped without such work, and a hold it lifted by a failed read.** Nothing tells such a lift from one a person made, so a stored one stays until the hold begins again.
- **#1706 and #1738.** `frame/plan.md` *Overlap with the release* says what of this work they stand on.

## User scenarios & acceptance *(mandatory)*

In A1 to A8 the release holds, its own pull request is open, its tip is settled, Owlery has its merge, and one delegated work item has a pull request open into the release's branch. "Waits" means that the close merges and tags nothing and names the work item by its present branch. "Ships beside it" means that the release is merged and tagged and that pull request stays open.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 a rename whose commit is refused | Given a committed routing that keeps the merge with the person, when the window renames the branch and a hook refuses the commit of the new name, then the close waits | a daemon case that sends the window's rename to a repository whose `pre-commit` hook exits 1 |
| A2 the same, and the worktree does not show it | Given A1, and then a worktree whose folder is gone, whose routing is deleted, or that stands on another commit, then the close waits | the same case, one row for each |
| A3 the worktree alone keeps the merge | Given a renamed branch whose committed routing gives Owlery the merge, and a routing in the worktree that names the new branch and gives the merge to the person, then the close waits | a daemon case |
| A4 a renamed branch that is Owlery's | Given A1 with each routing giving Owlery the merge, then the release ships beside it | a daemon case |
| A5 work with no routing of its own yet | Given a branch cut from the release's branch, or that has taken it by a merge, whose tree holds other work's routings that keep the merge with the person, and none of its own, then the release ships beside it, as today | a daemon case |
| A6 routings the branch brought itself | Given a branch that no routing names, in the worktree or at its head, whose own commits added a routing under another name that keeps the merge with the person, then the close waits, whoever's that routing is | A2 holds it, since a rename and a branch cut from another's work read alike |
| A7 a read that failed | Given a call of git that fails while the close reads H1, or a branch the store names that is gone, then the close waits, as today | the cases of `apps/desktop/test/daemon-release-settle.test.ts` for it, moved |
| A8 what stands | Given a work item with no branch yet, or whose branch commits a routing in its present name that gives Owlery the merge beside other work's routings, then the release ships beside it; given one whose committed routing in its present name keeps the merge, then the close waits, whatever the worktree shows | the cases that stand, moved |
| A15 a routing nobody committed | Given a worktree whose routing keeps the merge with the person, was never committed, and names another branch than the work item's, as where the window's rename could not rewrite it, then the close waits; given the same where the worktree shows only routings the release holds, then the release ships beside it | rows of `apps/desktop/test/release-left-out.test.ts` |
| A9 a failed read of a work item's routing | Given an `open` release that holds, whose settle's pull request for the tip was closed, at a tip where the close waits for nothing, with a `gaps.md` in the earlier form, and delegated work of no release open into the branch, when git refuses a read of that work's branch, then the hold stands at that read, and the close goes on at the next read git answers | a daemon case with a `git` that refuses the call |
| A10 a failed read of a version file | Given the release of A9 with a settled tip and other work open that nobody gave Owlery, when git refuses the read of a version file or of the key that names them, then the hold stands, and the close leaves the same work out at the next read | a daemon case |
| A11 a failed read of a record at the tip | Given the same, when git cannot read a directory's `decisions.md` or `gaps.md`, then the hold stands | a case of the rule from values, with a directory that has a reason |
| A12 a failed read of the newest release tag | Given the same with an older release's directory at the tip that the newest tag holds, when git refuses the read of the tag, then the read of the close fails with git's words, the hold stands and no settle starts. A repository with no release tag reads as today | a daemon case, and a case of `apps/desktop/test/settle.test.ts` |
| A13 the settle's pull request a person closed | Given a tip where the close waits for a directory a settle removes or for a move of the version, when a person closes that settle's pull request, then the hold is lifted, as today. Given a tip where it waits for neither, then the hold stands, also while the release reads `open` and other work is open into its branch | the cases that stand for the first; a case of the rule from values, and A9 and A10, for the second |
| A14 the worktree is gone and the pull request was closed | Given a work item whose worktree's folder is gone, when its pull request is closed without a merge on GitHub, then the watch stores it closed at its next read, and the close names it as closed without a merge from its next read on. The same holds where the branch is gone too. Work whose pull request merged ends the wait | a daemon case with the worktree gone, and one with the branch gone as well |
| A15 a read that fails there | Given A14 where the repository's folder is gone too, or `gh` fails, then the stored pull request keeps what it held with the sentence of the failure, as today | the watch's cases that stand |

## User flow

The work changes no flow a user follows: the release's row says what it says today, in fewer states where it was wrong.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **Which routings answer for a work item's merge.** In its worktree, and at its branch's head, each read by itself: each routing that names the work item's branch, or, where none there does, each routing in a directory where the commit that head last shared with the tip holds no routing that reads. Where git names several such commits, each routing that one of them lacks. A closing release may leave the work item out only where it has no branch, or where each of these that stands gives Owlery the merge, so also where none stands. Where a call of git fails, where the two commits share no base, or where a `routing.md` of the worktree stands and cannot be read, it may not. A routing that does not read as one (`apps/desktop/src/daemon/routing-declaration.ts`) is none. One state stays outside: the release already holds the work item's directory, as after an earlier pull request of the same branch, the branch is then renamed with its commit refused, and the worktree does not show the routing. The release ships beside that work. | the close; #1706, whose work item is found at its branch's head by the same second sentence |
| H2 | **When the settle's closed pull request lifts the hold.** Only where the tip holds a directory that the close waits for and a settle removes, which is one with no reason beside it, or where the version files owe a move. Not for a directory with a reason, not for a version that is refused, and in no other state of the release. | the close; the person, through the paragraph on the hold in `docs/architecture.md` |

## Rule changes

| Rule | Document |
|---|---|
| Change: work whose merge the person kept in the routing of its worktree or of its branch holds the close, also after a rename whose new name is not committed, and a branch no routing names is judged by the routings its own commits added. The sentence that names the rename as an exception, with this issue's number, goes. | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, the paragraph on the hold, and its place in `docs/architecture.ko.md` |
| Change: the settle's closed pull request lifts the hold only as H2 states, and no failed read ends a hold. The sentence that names one failed read as an exception, with this issue's number, goes. | the same paragraph of both editions |
| Add: the watch reads the pull request of a work item whose worktree's folder is gone from the repository's folder. | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, the paragraph on the pull request that is read again on a timer, and its place in `docs/architecture.ko.md` |

The paragraph's `check:` line in both editions gains `apps/desktop/test/daemon-release-left-out.test.ts`. So does the line of the paragraph that opens "Where a repository's setting", which says that the settle is read without the work left out, since the cases that show it moved too.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the close's reading of the committed routing by the branch's name alone | `apps/desktop/src/daemon/daemon-release-close.ts#readsAsOwlerys` | `apps/desktop/src/daemon/release-left-out.ts`, by H1 |
| the close's reading of a merge from GitHub's list for delegated work | the constant `merged` in `apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.openClose` | *Scope* item 5: the watch stores the merge |
| the cases that begin "leaves out, while the release holds", "merges nothing of a release beside delegated work" and the group "on a closing release whose own pull request is open" | `apps/desktop/test/daemon-release-settle.test.ts` | `apps/desktop/test/daemon-release-left-out.test.ts`, each with what it asserts. The row "GitHub lists its pull request merged" also has the stand-in's view of that pull request read merged, as GitHub's does, and still holds that the wait ends. |
| the pin that an `open` release's settled tip lets the settle's closed pull request lift the hold | `apps/desktop/test/release-hold.test.ts`, the case that begins "lets the settle's closed pull request lift the hold only where" | the same case, rewritten to H2 |

## What the daemon could do beyond the issue

- **Try the commit of a renamed branch's routing again, and say in the window that it waits.** Today a hook's refusal stands in the daemon's log alone and nothing tries again, while a person's word that could not be committed is told and tried again. No open issue holds it, and this work does not take it: the release no longer depends on it. The hand-back holds its text for an issue.
- **Name in a release's row the delegated work that ships in a later release.** The close knows it at each read. The nearest open issue is #1714, on what a closing release's milestone still holds. Not taken.

Framed 2026-12-23 by framer, before the build.
