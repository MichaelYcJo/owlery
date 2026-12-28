# Design: a frame not built reads as it is (#590)

The tree as read at `ca4edf28fe1295f2a34b4252144af12f339d660e`.

Words used below. The **approval line** is the row of four places, framer, crafter, proofer and inspector, that a work item's view and preview draw. **The chain's reading of a build** is whether the tree of the branch's head differs, outside the work item's directory, from the state the head last shared with its base. The daemon's order of steps stands on it, and `WorkItem.built` carries it to the window. The base **holds** a commit where that commit is the base branch's tip or one of its ancestors.

## Scope

What still stands of the issue, checked at the commit above:

| The issue says | At the commit read |
|---|---|
| The daemon could send the chain's own reading to the window | Done by #2056 for #927. `WorkItem.built` and `WorkItem.buildOwed` carry it, and the offers of a start and of a pull request read them |
| The window counts commits, so the line and the chain differ | Stands for the crafter's place of the approval line, the one place left that reads a build from a count of commits |
| The base's commits are in the same count | Stands. The number goes too high at each merge of the base |
| "a base that took the branch by a merge commit" | Open. The chain's reading alone gives no build there, so a window that read it alone would say "Not started" of merged work (`frame/grounding.md` F3) |

In:

1. **The crafter's place starts by the chain's reading of a build** (S1 to S8). It stands in `apps/desktop/src/renderer/view/approval-line.ts`, which answers for how far each role came.
2. **The number beside it counts the branch's own work** (S2, S4 to S6, S9), as H1 states it, in `apps/desktop/src/daemon/branch-since-base.ts`, which answers for what a branch holds since its base.
3. **A build whose plan has a phase left does not read finished** (S10), in the file of item 1.
4. **What the daemon has not read is said as not read** (S11 to S13), in the file of item 1.
5. **The framer's place says "Framed" of a frame the branch's head holds** (S14, S15), as H2 states it. The daemon's read of the branch gives it, beside the other facts of the head.
6. The documents of `## Rule changes` in both editions, and each row of `## Statements of a rewritten fact` that reads `rewritten`.

Every place that reads whether a frame, a phase or a build is finished is listed in `frame/grounding.md` F1, with what becomes of each.

Out, with why:

- **The chain's order.** No step the chain owes changes. `built`, `buildOwed` and the offers that read them keep their meaning.
- **The other counts of commits**: the inbox's new commits, the badge, the summary, a view's facts and the foot of the commits' list. They count news of the branch, and none says that a build stands.
- **The rounds and the gate the approval line reads from the worktree.** They are the proofer's and the inspector's places. The verdict it reads is the branch head's, since #2054.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "a case holds a base that took the branch by a merge commit" | The base took the branch by hand with a fast-forward, and no commit of code there names the work item in a routing trailer; or by a squash or a rebase that the branch then merged back. Neither a stored merged pull request nor a round, a gate's run or a verdict says so | The place says "Not started". Before this work it showed a number there | After the fast-forward, git gives the same answer for a branch without a commit of its own that was brought up to its base (`frame/grounding.md` F3), and with no trailer nothing tells whose a commit is. The commits of Owlery's own crafters carry none, nor do those of a session on a route without records, whose trailer names no work item. After the squash or the rebase the base holds other commits than the branch's, so git gives the same answer as for code that was taken back, and the message git writes for a squash quotes the commits' trailers without being one. The chain reads no build in all of them. With a record or a stored pull request the place is right (S5, S6) | A stored reading of the last head that held a build, kept over the daemon's end; or a routing trailer on every commit of a crafter's, for the fast-forward | deferred 2026-12-27, #2013: that work has Owlery learn of a pull request merged by hand, after which S5 and S6 hold. A merge made by hand with no pull request stays with #2006 |
| "a case holds a base that took the branch by a merge commit" | The base was fast-forwarded to the branch by hand, or the merged branch was brought up to its base, no commit of code there names the work item in a routing trailer, and a commit of records then follows on the branch, whatever else is known | The place says "Not started". Before that commit it says "Built" where one of S5's four is known (S6). Before this work it showed a number there | The base holds the head no more, and with no trailer no commit can be told as the branch's own, so one of C2's three is left | A stored reading of the last head that held a build, kept over the daemon's end | deferred 2026-12-28, #2006: that issue holds this case, with the base whose merge names the branch as its first parent |
| "after the branch takes a merge of its base, the crafter's place also counts the base's commits" | The base branch is gone, so its name names no commit | What the branch merged from the base counts as a build and in the number, as `docs/architecture.md` *Code runs the order, the orchestrator judges* states of the chain | No ref says any more which commits were the base's | A stored commit of the base's last tip | deferred 2026-12-27, #2006: it takes a base deleted while its work item goes on, and the chain reads the same |
| "so the line says Not started exactly where the chain would still owe a build" | The routing names the session as the builder, and its plan has a phase whose Status cell is empty | The place says how many commits stand and reads finished | The chain reads a plan's phases only for a named crafter, and owes a round there. A session's plan can leave its cells empty for good | A rule of who fills the cells of a plan the session builds | rejected 2026-12-27: the chain reads no phase there either, and the place follows the chain |
| "a branch that holds only records and a merge of its base reads Not started" | The branch holds only records and a merge of another work item's branch that its base does not hold | The place counts that work as a build, as the chain does | One reading. The view says under the approval line which commit the branch took | A reading of the taken commits' trailers in the chain's order too | rejected 2026-12-27: the chain counts that work as a build, and one reading is what the issue asks for |

## User scenarios & acceptance *(mandatory)*

"The place" is the crafter's place of the approval line. "Not started" stands for "Your session" where the routing names the session as the builder, as the window words it today.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 records and a merge of the base | Given a branch that holds commits of its records alone and then a merge of its moved base. Then the place says "Not started", and the inspection sheet's tab gains nothing from it | a case of the layer `app` that makes the commits and the merge in a worktree and reads the drawn line, red on today's code; a case of the layer `daemon` |
| S2 a build across a merge of the base | Given two commits of code with a merge of the base between them. Then the place says "2 commits", before and after that merge and after a later one | a case with a real git, red on today's code; the case of S1 goes on to one commit of code and reads "1 commit" |
| S3 code taken back | Given a commit of code and its revert, and no round, gate's run, verdict or merged pull request. Then the place says "Not started" | a case of the words, and one with a real git, both red on today's code |
| S4 the base took the branch by a merge commit | Given S2's branch, merged into the base with a merge commit, with and without commits of the base after it, and no record of a round. Then the place says "2 commits". It says so too once a commit of records follows on the branch, as on a direct route where the person marks the last step taken | a case with a real git, and cases of the layer `daemon`: one started after the merge, so nothing read before it helps, and one over a direct route |
| S5 the base took it by a squash | Given a branch whose work the base took by a squash. Then the place says how many commits of its own it holds, and goes on saying it after the branch merges the base back, where a round, a gate's run, a verdict or a merged pull request is known | a case with a real git, and cases of the words for each of the four |
| S6 the base's own line holds the head | Given a base fast-forwarded to the branch, or a merged branch brought up to its base, with one of S5's four known. Then the place says "Built", since no count can be told. Given commits there whose routing trailer names the work item. Then the place says how many of them change more than the records, whatever else is known, and goes on saying it once a commit of records follows | cases with a real git, one of the words, and one of the layer `daemon` |
| S7 a branch brought up to its base | Given a branch with no commit of its own, fast-forwarded to its moved base. Then the place says "Not started" | a case with a real git, red on today's code |
| S8 work with no commit to count | Given a build that stands in a merge commit alone, as where a merge of the base was committed with a file of its own. Then the place says "Built" | a case with a real git |
| S9 the base moves | Given a head that stays while the base takes it by a merge commit. Then the number stays as it was, also once the branch goes on after it | a case of the layer `daemon` |
| S10 a phase left | Given a routing that names the crafter, no round record, a build, and a plan at the head with an open phase or one that does not read, and nothing of the crafter's running, failed or asked. Then the place keeps its number, takes the mark of a work item asleep in place of the mark of a finished one, and its mark's words end with "not finished". Where no number can be told its note is "Not finished". Once every phase is closed, or a round is recorded, or the pull request merged, it reads finished | cases of the words, red on today's code |
| S11 git could not say | Given a head whose build git could not read, and no count. Then the place says "Not read", is no button, and the log says why. The reading is tried again when the head moves or the base does. Until then "Not read" stands. Today the place shows the count of every commit, the records' among them | cases of the words, red on today's code, and the case of the layer `daemon` that has git refuse |
| S12 an archived work item after the daemon started again | Given an archived work item, whose branch the daemon does not read. Then the place says "Built" where one of S5's four is known, and "Not read" otherwise. Today it says "Not started" | a case of the words, red on today's code, and one of the layer `daemon` that archives, starts again and reads the lists |
| S13 before the first read | Given a daemon that started and has not read the branch yet. Then S12's words stand until it has, and no count of one head stands beside the facts of another | a case of the words; `apps/desktop/test/daemon-reads-build-commits.test.ts` holds the second half |
| S14 a frame no commit holds | Given a `frame/design.md` in the worktree that the head does not hold, on a branch the daemon has read. Then the framer's place does not say "Framed". Once a commit holds it, it does | a case of the layer `daemon`, red on today's code |
| S15 a frame of an archived work item, and before the first read | Given an archived work item, or a branch the daemon has not read yet. Then "Framed" stands where the work item's records hold the frame | a case of the layer `daemon`; `apps/desktop/test/daemon-archived-record.test.ts` holds the archived one |
| S16 builds of two ages | Given a daemon that sends no `built`. Then the place reads the count it sends, or the count of every commit where it sends none, and says "Not read" where it sends neither. Given a window of an earlier build beside this daemon. Then it reads H1 and H2 in the fields it reads today, and passes over H3 | cases of the words with the fields absent |

## User flow

The work changes no flow a user follows. The approval line says something truer at states it draws today, and no control is added, moved or taken away.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `WorkItem.buildCommits` counts the commits of the branch's own after `baseCommit` that change a path outside the work item's directory. A merge is none of them, and neither is a commit that changes no path. Where the daemon found no directory of the work item, every path counts. A commit is the branch's own where the base does not hold it, or did not before the merge commit by which it took the branch, also where the branch then went on. Where a commit of the branch's own line stands on the base branch's first-parent line, as after a fast-forward either way, it and those before it count where a routing trailer names the work item, and no other does, since nothing else there tells the branch's commits from the base's. Where the base branch is gone or none is recorded, every commit after `baseCommit` is the branch's own. It is null where git could not say, which the log says, and absent as today. It is read at the head with `built`, and again at each read of `built` | the window; windows of an earlier build |
| H2 | `WorkItem.recorded.framed` says whether the commit the daemon last read as the branch's head holds `frame/design.md` in the work item's directory. For an archived work item, and until the daemon has read the branch, it says what it says today: whether the work item's records hold the file. Where git fails at that read it keeps today's reading too, and the log says why | the window; windows of an earlier build |
| H3 | `WorkItem.buildTaken` says whether the base took a commit that H1 counts, by a merge commit or on its own first-parent line, also where the branch then went on. It is false where that count is 0 or null, and absent where H1 is | the window |

## What the daemon could do beyond the issue

None of these is in the work.

- **Say which phase the build came to**, as "Phase 2 of 3" on the crafter's place while nothing runs. The daemon reads the plan at the head already. It costs one field, the words and their cases.
- **Read an archived work item's branch once**, when the archived screen is opened, so its place shows a number and not "Built" or "Not read". It costs one listing of the refs for each repository and the reads of one head for each archived work item.
- **Leave the base's commits out of the inbox's count of new commits.** A merge of a base that moved by 40 commits reads as 41 new ones. It costs a second count beside `newCommits`, in the look the daemon keeps too.

## Rule changes

| Rule | Document |
|---|---|
| The crafter's place has started where the chain reads a build on the branch, or where the records or the base show work that was reviewed or merged. Its number counts the branch's own commits outside the records, and without a number it says "Built". | `docs/design.md` and `docs/design.ko.md`, *Components and their states*, *부분과 그 상태*, in the row "The approval line" |
| While the plan a named crafter builds to has a phase left, no review round is recorded and no pull request merged, the crafter's place does not read finished. | The same documents, heading and row |
| A place whose build Owlery has not read says "Not read", and never "Not started". | The same documents, heading and row |
| The approval line says "Framed" of a frame that the branch's head holds, and reads the build as the chain's order does. | `docs/product.md` and `docs/product.ko.md`, *The inspection*, *검수*, in the item "An approval line per work item" |

## Statements of a rewritten fact

### R1 what the crafter's place counts, and when it has started

*Scope* items 1 to 4, H1 and the first three rows of `## Rule changes`.

```
git grep -n -E "records' alone|buildCommits|buildCommitCount|recordsAlone|records-commits|기록만의 커밋" -- ':!agentory/threads'
```

| Statement | The build |
|---|---|
| `docs/design.md` *Components and their states*, "The crafter's place counts the commits of the branch after its base" and the two sentences after it, with the row's list of notes and its sentence on which places take the mark of a work item asleep | rewritten |
| `docs/design.ko.md` *부분과 그 상태*, "crafter의 자리는 브랜치가 기준 커밋 뒤에 가진 커밋 가운데", with the same two sentences of that row | rewritten |
| `docs/roadmap.md` *Releases and the tracker*, "The approval line's crafter place counts only the commits that are not the records' alone (#632)" | stands: it says what release 0.3.2 shipped |
| `apps/desktop/measurements/daemon-git.md`, "That `log` reads the paths of every commit after the base" | stands: a measurement of 2026-12-02 |
| `apps/desktop/src/shared/protocol-work-item.ts`, the comment of `buildCommits`, "How many of the commits `newCommits` counts are not the records' alone" | rewritten |
| `apps/desktop/src/renderer/view/approval-line.ts`, "for the crafter by the branch's commits that are not the records' alone" and the reading under it | rewritten |
| `apps/desktop/src/daemon/branch-since-base.ts`, the head's "how many of its commits are not the records' alone", and the comment and the body of the count | rewritten |
| `apps/desktop/src/daemon/records-commits.ts`, the whole file | removed: the first row of `## Removes` |
| `apps/desktop/src/daemon/commit-reads.ts`, "its words would stand where a commit opens (`branch-since-base.ts#buildCommits`)" | rewritten: the citation names a call that goes |
| `apps/desktop/src/daemon/daemon-reads.ts`, "how many of its commits are not the records' alone" and "How many of the commits a head of the work item's branch holds after its base commit are not the records' alone" | rewritten |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "How many of the commits at `head` are not the records' alone" and the lists that carry the field | rewritten: the comment. The field's name stands |
| `apps/desktop/src/daemon/daemon.ts`, "how many of its commits are not the records' alone" | rewritten |
| `apps/desktop/src/daemon/daemon-creation.ts`, the reading a creation writes, with a count of 0 | stands: a new branch holds no commit |
| `apps/desktop/test/records-commits.test.ts`, the whole file | removed: the second row of `## Removes` |
| `apps/desktop/test/branch-since-base.test.ts`, the group on the count | rewritten: a merge and an empty commit count no more. The cases of git's words and of signed commits stand |
| `apps/desktop/test/daemon-reads-build-commits.test.ts`, its head, the exact arguments of the `log`, and the count of a worktree without a records root | rewritten |
| `apps/desktop/test/daemon-branch-facts.test.ts`, "newCommits: 7, buildCommits: 4" and the counts beside it | rewritten where the counted commits hold a merge |
| `apps/desktop/test/daemon-new-inspection.test.ts`, "The count of commits holds the merge and the base's own, whatever stands on the branch." and `[ODD_BASE, 2, 2]` | rewritten |
| `apps/desktop/test/view-approval-line.test.ts`, "reads the crafter's place by the count of the build's commits", and "A count of commits the daemon has not read leaves the crafter's place not started." | rewritten |
| `apps/desktop/test/screenshots-views.ts`, "which counts the branch's commits that are not the records' alone", and the note "2 commits" of the view of the work item that took another's commit | rewritten: the note is "1 commit" |
| `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-inbox.test.ts`, `apps/desktop/test/daemon-reads-branches-pane.test.ts`, `apps/desktop/test/daemon-reads-branches.test.ts`, `apps/desktop/test/daemon-repositories.test.ts` and `apps/desktop/test/daemon-run.ts`, the field among a work item's fields | stands: the field keeps its name, and each count there is of a branch with no merge. The comments that say "not the records' alone" are rewritten |
| `apps/desktop/test/new-inspection.test.ts` and `apps/desktop/test/pull-request-offer.test.ts`, a count beside `built` | stands: the offers read `built` |
| `apps/desktop/test/submodule-pointers.test.ts`, the count of a commit that moves a submodule's pointer | stands: the count is the same |
| `apps/desktop/test/view-facts.test.ts`, `apps/desktop/test/view-line.test.ts` and `apps/desktop/test/view-summary.test.ts`, a count beside `newCommits` | stands: those places read `newCommits` |

### R2 where the approval line reads the frame

*Scope* item 5, H2 and the last row of `## Rule changes`.

```
git grep -n -E 'recorded\.framed|recorded: \{ framed|give the frame|설계가 있는지' -- ':!agentory/threads'
git grep -n -F 'Whether `frame/design.md` stands' -- apps docs
```

| Statement | The build |
|---|---|
| `docs/product.md` *The inspection*, "The records give the frame, the commits of the branch, the rounds recorded" | rewritten |
| `docs/product.ko.md` *검수*, "기록에서는 설계가 있는지, 브랜치의 커밋" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, the settle's sentence that holds the same words | stands: it speaks of the records a settle removes |
| `apps/desktop/src/shared/protocol-chain.ts`, "What a work item's records say of its chain, as the daemon last read them in its worktree, committed or not", and "Whether `frame/design.md` stands in the work item's directory, as a plain file." | rewritten for the frame |
| `apps/desktop/src/renderer/view/approval-line.ts`, the framer's reading | stands: it reads the field, whose source changes |
| `apps/desktop/src/renderer/view/inspection.ts`, the frame among what gives a view the inspection sheet's tab | stands: a frame the head holds gives the tab |
| `apps/desktop/test/daemon-archived-record.test.ts` and `apps/desktop/test/daemon-branch-record.test.ts`, "recorded: { framed: true, rounds: 1 }" | stands: an archived work item, and one read at its branch's commit |
| `apps/desktop/test/approval-line.test.ts`, `apps/desktop/test/branch-record.test.ts`, `apps/desktop/test/inspection-apart.test.ts` and `apps/desktop/test/view-questions.test.ts`, the field in what a case gives or reads | stands: no case there tells a frame in the worktree from one at the head |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The rule that sorts a commit by the paths it changed, a second reading of "outside the records" beside the walk that a round's confirmation uses | `apps/desktop/src/daemon/records-commits.ts#recordsAlone`, `apps/desktop/src/daemon/records-commits.ts#buildCommitCount` | `apps/desktop/src/daemon/commit-reads.ts` holds a walk of a branch's own commits outside a folder, which leaves out merges and what the base holds |
| Its tests: a path under a sibling folder whose name opens the same, a moved file in and out, a path with a line break or a quote, a commit with no path, a folder given with a closing slash | `apps/desktop/test/records-commits.test.ts` | The group on the count in `apps/desktop/test/branch-since-base.test.ts` holds each of them with a real git, a commit with no path now as none. A folder with a closing slash is given by no caller |

Framed 2026-12-27 by framer, before the build.
