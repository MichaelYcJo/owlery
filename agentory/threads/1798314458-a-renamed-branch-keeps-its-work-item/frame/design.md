# Design: 1798314458-a-renamed-branch-keeps-its-work-item

The tree as read at `060c452a2`.

## Scope

In:

1. **The daemon follows a rename of a work item's branch that git's own log tells of** (S1 to S6, S12). Where the stored branch is gone, the daemon looks for the line git writes at a rename, in the log of the worktree's `HEAD` and in the logs of the local branches, and takes the name the branch has by then. What became of a gone branch is a new subject with a module of its own, `apps/desktop/src/daemon/renamed-branch.ts`. It reads and judges, and changes nothing.
2. **The work item's records take the new name with it** (S1, S7, S8). The row `Branch` of the work item's `routing.md` is written and committed as after a rename in the window, by `apps/desktop/src/daemon/renamed-routing.ts` and `apps/desktop/src/daemon/daemon-word.ts`. The act that joins the look, the row and the store is a second new subject, `apps/desktop/src/daemon/daemon-branch-follow.ts`, since a read of the branches and the watch of the pull requests both ask for it. It runs in the queue of the repository's changes, as a rename in the window does.
3. **A new name that another directory of the worktree's records already bears is not taken** (S8), for a rename in the window too, since `apps/desktop/src/daemon/renamed-routing.ts` judges both.
4. **A merge given to Owlery is judged after the look** (S9). The watch of the pull requests runs with no window connected, and the read of the branches does not.
5. **The window says so where a gone branch cannot be followed** (S10, S11), in the work item's preview and view, by H1. The words stand in `apps/desktop/src/daemon/renamed-branch.ts`, and the window draws them where `apps/desktop/src/renderer/view/decisions.ts` and `apps/desktop/src/renderer/shared.ts` draw the sentence of a branch git did not finish making.
6. The rules of `## Rule changes` in both editions, and `user-flow.md`.

Out, with why:

- **The branch's name on GitHub.** `git branch -m` renames nothing there, and the upstream moves with the branch (`frame/grounding.md` F5). Owlery takes an upstream of another name only where the branch there holds the work item's own `routing.md`, or where it is a name the branch bore before, this clone pushed the branch there while it bore that name, and the remote's branch still holds that push. Under that rule it goes on following the pull request and pushing to it (`frame/plan.md` *Judgments of the run*, 2026-12-28).
- **The refusals that say a branch is gone at a press**, such as those of "Merge", a push and a resume. They stay true until the next read of the branches, which then follows the rename.
- **A press that binds a work item to a branch the person names.** S10's sentence gives the way that needs none.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "leaves its work item on the old name" | Before the daemon read the rename, somebody made another branch of the old name | The work item reads that other branch, as today. A commit Owlery owes in the worktree waits, since the worktree is not on it | The stored name stands, so nothing is gone to look for, and the look would have to be made for every work item at every read | A read of each worktree's `HEAD` at every pass, and a rule that tells this case from a worktree a person switched to another branch | deferred 2026-12-27, #2006: it takes a second branch of the old name within the seconds before a read, and nothing of the work is lost |
| "what it asks git of that branch names a branch that is gone" | The renamed branch is the base of another work item, or the base a person chose for the repository | The other work item keeps the old name of its base and is read against the commit it started from, as today after a rename in the window or in a terminal | A base's name is also the name its pull request is opened against on GitHub, where the old name can still stand | A rule for which of the two names a pull request, a push and a bring-up take, in each reader of the stored base, and a write of the stored base, which has none today | deferred 2026-12-27, #2082: the stored base has no writer today, and a rename in the window leaves the same |
| "is listed under the new name" | The head of the renamed branch holds a cleared inspection | The work item is followed, and the commit of the new name in `routing.md` lapses the inspection, as that commit does after a rename in the window. The view names the file and offers a new inspection | `routing.md` is no closing record, and the check on GitHub reads the same rule from code of its own | A change of the rule of what may follow a cleared commit, in the daemon and in the check, for a commit that changes the row `Branch` alone | deferred 2026-12-27, #2006: the work item is followed as the issue asks, and a rename in the window lapses the inspection the same way |
| "is listed under the new name" | The branch was renamed while an archive had the worktree's folder removed | The restore makes the branch of the old name again at the archived commit, and says before the press that the branch is gone. The renamed branch stands beside it | A restore puts back what its store holds, and the store holds the name | A look at the plan of a restore, and a rule for a store whose branch moved on under another name | deferred 2026-12-27, #2006: the restore says before the press that the branch is gone, and the renamed branch stands with the work |

## User scenarios & acceptance *(mandatory)*

"Followed" means that the work item is listed under the new name, with the counts, the commits, the records and the pull request it had, and that a delete and a merge of it take the new name. On the remote the branch keeps the name it has there, and a push goes on to it under the rule *Scope* gives, while one open pull request stands on it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a rename in the worktree | Given a work item whose branch the worktree stands on and whose `routing.md` names it, when a person runs `git branch -m <new>` there, then the read of the branches that finds the old name gone has the work item followed, `routing.md` names the new branch, and one commit of that file alone holds it once nothing of the work item runs. Whether Owlery made the branch stays as it was, so a delete still removes one Owlery made | a case of the layer `daemon`, red on today's code, with real git and no stand-in |
| S2 a rename from elsewhere | Given the same, when the rename is run in another folder of the repository, or while the worktree stands on another branch or its folder is gone, then the rename is found the same way. With the folder gone it is followed where the daemon read a head of the branch since it started, which the new branch then has to hold (S6). Where neither a commit of the branch is known nor its folder stands, as after a restart, it is followed only where the candidate's own `routing.md` stands in this work item's directory and names the old branch, since the records then say whose branch it is. Without records the sentence names the candidates and none is taken. What the records allow is S7's and S8's | cases of the layer `process` over real git |
| S3 several renames | Given a branch renamed more than once before a read, then the work item takes the last name. Where the last rename gave the old name back, nothing changes | the same |
| S4 while no daemon ran | Given a rename made while Owlery was not running, or a daemon that ended between git's rename of a rename in the window and the store's write, when the daemon starts and a client connects, then the work item is followed | cases of the layer `daemon` |
| S5 a chain that runs | Given a running chain, when its branch is renamed, then the chain ends as today, and the work item is followed at a read after it rests. A stopped chain keeps its sentence and its way on | a case of the layer `daemon` |
| S6 what is no rename of this branch | A copy of a branch, a branch made beside it, a line of git's log older than the work item, and a name another work item of the repository holds, archived or not, take no work item with them. Neither does another branch that bore the name before: a candidate holds the last commit known of the work item's branch, the head the daemon last read or, where it is later, the one the log of the worktree's `HEAD` tells of. It holds it in its history or in its own log, so that an amend, a rebase or a reset before the rename changes nothing. Where neither commit is known, S2 says what is taken. Where the logs name more than one branch the gone one became, the one the worktree stands on is taken, and otherwise none is | cases of the layer `process` |
| S7 the row is already there | Given a worktree whose `routing.md` names the new branch already, as where the person wrote it or the daemon ended before the store's write, then the work item is followed, the row is not written again, and it is committed as in S1 | a case of the layer `daemon` |
| S8 records that cannot take the name | Given a rename whose name the work item's `routing.md` cannot take, for a reason a rename in the window is refused for or because another directory of the worktree's records names the new branch, or a rebase, a merge, a cherry-pick, a revert or a `git am` under way in the worktree, then nothing is written and nothing is stored, and the work item is followed at a read after the reason has gone. A rename in the window is refused where another directory names the new branch, with the branch as it stood | cases of `apps/desktop/test/renamed-routing.test.ts`, and one of the layer `daemon` |
| S9 a delegated merge | Given a merge the person gave Owlery, an open pull request and no window, when the branch was renamed, then the watch has the work item followed and judges the merge by the new name, and the person is not told that the branch is gone | a case of the layer `daemon` with the suite's stand-in for `gh` |
| S10 no rename is found | Given a branch that is gone and logs that tell of no rename of it, as after `git switch -c <new>` and `git branch -D <old>`, or where git keeps no log, then from the second read in a row that finds it gone the preview and the view say that the branch is gone, that git's log tells of no rename, and that `git branch -m <old>`, run in the worktree on the branch that holds the work, has Owlery read the work item again. After that command the sentence goes and the work item reads as before | a case of the layer `daemon` that runs the command the sentence gives, and one of the view from values |
| S11 a rename that waits | Given S8's or S6's rename that no work item took, then the sentence names the old name and the new one, or each candidate, why Owlery has not taken it, and what lets it through. It stands from the second read in a row and goes once the work item is followed | cases of the sentence from values, and one of the layer `daemon` |
| S12 no sentence and no cost where none is due | No sentence stands for an archived work item, for one whose pull request reads merged, while its chain runs, or where git could not be read, which the log says. A read starts no process of this work for a work item whose branch stands. After a second look that found no line, git is not asked again until the branch stood again or the daemon started again | cases over the processes a read starts |
| S13 the person's git configuration | Given signed commits and `log.showSignature` in the person's configuration, then the look reads the same lines | a case of the layer `process` |
| S14 builds of two ages | A daemon of an earlier build sends no H1, and the window then says nothing. An earlier window beside this daemon lists the new name and no sentence. Nothing stored changes its form | the cases that stand on the fields of a work item, with H1 among them |

## User flow

A person who renames a work item's branch in a terminal finds the work item under the new name, or reads in its view why not and what to do. The work changes that flow and owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `branchGone?: string \| null` of `WorkItem` in `apps/desktop/src/shared/protocol-work-item.ts`: the daemon's whole sentence of S10 or S11, closed with a period, or null where none is due. The daemon stores none, a look keeps none, and an absent field reads as null | the window, and a window of another build |
| H2 | What the follow leaves for a work item whose branch is gone, kept in the daemon's memory by the work item's id: that no rename was found; or the names the branch may have by now, one or more, with why it was not taken, as a clause with no period and no branch name of its own at its start; and how many reads in a row found the branch gone. It is dropped once the branch stands or the work item is followed, archived or deleted | phase 2, which makes H1 of it |

## What the daemon could do beyond the issue

None of these is in the work.

- **Ask with a press where no log tells of a rename**: "It is the same work", which binds the work item to the branch the worktree stands on. It costs a message, its refusals and a dialog.
- **Say that a worktree stands on another branch than its work item's**, before a commit lands there. It costs one read of `HEAD` for each worktree and a sentence.
- **Keep a cleared inspection over a commit that changes the row `Branch` alone.** It costs one rule in two readers, the daemon and the check on GitHub, with their cases.
- **Carry a renamed branch to the work items that start from it.** The second row of *Cases left out* gives its cost.

## Rule changes

| Rule | Document |
|---|---|
| A work item whose branch a person renames outside Owlery goes on under the new name where git's own log tells of the rename, and otherwise its view says that the branch is gone and what brings the work item back | `docs/product.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, and its place in `docs/product.ko.md` |
| The daemon takes a rename for a work item from the line git logs for it and from nothing else, writes the name into the records before it stores it, and takes none the records cannot take | `docs/architecture.md`, *Records are committed to the repository*, and its place in `docs/architecture.ko.md` |
| A rename of a work item's branch is refused also where another directory of the worktree's records names the new branch: an addition to the rule that opens "A rename of a work item's branch is refused" | the same two |
| The sentence of a gone branch stands in the preview and the view, whole, wrapped and selectable, in `--state-failed`, where the sentence of a branch git did not finish making stands | `docs/design.md`, the row "A row of a list of records", and its place in `docs/design.ko.md` |

## Statements of a rewritten fact

### R1 What becomes of a work item whose branch is gone

*Scope* item 1 changes it.

```
git grep -n -E "a rename can give the work item|takes the old name away before|gone takes what was read|brings the branch back|branch is being renamed" -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-reads.ts`, "A branch that is gone takes what was read of it with it." | rewritten |
| `apps/desktop/src/daemon/daemon-reads.ts`, "brings the branch back." | stands: a read at which git failed follows nothing |
| `apps/desktop/src/daemon/daemon-reads.ts`, "What was asked is kept beside the answer, since a rename can give the work item another branch" | stands: a follow is such a rename |
| `apps/desktop/src/daemon/daemon-reads.ts`, "A rename takes the old name away before the store holds the new one" | stands: it speaks of a rename in the window, whose reads are held off as today |
| `apps/desktop/src/daemon/daemon-reads.ts`, "The work items whose branch is being renamed, by their ids." | stands, for the same reason |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "The work items whose branch is being renamed, by their ids." | stands, for the same reason |
| `apps/desktop/src/daemon/daemon.ts`, "The work items whose branch is being renamed, by their ids." | stands, for the same reason |

### R2 Which directories refuse a branch its new name

*Scope* item 3 changes it.

```
git grep -n -E "two directories name the branch|두 디렉터리가 그 브랜치를" -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/renamed-routing.ts`, "where two directories name the branch, in the worktree, or at the head" | rewritten |
| `docs/architecture.md`, *Records are committed to the repository*, "That holds where the folder is gone or stands on another branch" | rewritten |
| `docs/architecture.ko.md`, the same place, "폴더가 없거나 다른 브랜치에 서 있어서" | rewritten |
| `apps/desktop/test/renamed-routing.test.ts`, "refuses the rename where two directories name the branch, in the worktree or at the head" | stands: the old name's directories are judged as today |
| `apps/desktop/src/daemon/chain-command-here.ts`, "and where two directories name the branch, as the daemon refuses a start" | stands: it speaks of a start |
| `apps/desktop/test/chain-command-own-ends.test.ts`, "lets an `AskUserQuestion` call through where no directory names the branch" | stands: it speaks of a question's hook |
| `apps/desktop/test/record-source.test.ts`, "two directories name the branch" | stands: it speaks of a read of the records |

## Removes

- nothing
  why: the work adds a way on for a state that had none, and a rename in the window keeps its code and its cases.

Framed 2026-12-27 by framer, before the build.
