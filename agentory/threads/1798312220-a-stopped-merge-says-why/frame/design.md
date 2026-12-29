# Design: 1798312220-a-stopped-merge-says-why

The tree as read at `060c452a2`.

A person can give Owlery the merge of a work item's pull request, or of a release. This work calls that a delegated merge. A hold is a reason Owlery does not make that merge now. Today four holds put the work item under "Needs you" and raise one notification. Every other hold is a sentence under the pull request, or nothing at all, and a release's hold stands in one dialog.

## Scope

In:

1. **Each hold of a work item's delegated merge says whether the person ends it.** A hold is the person's where no stage, later read, run on GitHub or act of Owlery ends it, or where the reads that judge the merge have failed for an hour (H7). H1 lists each such hold with its value and its words (S1 to S5, S21). The list is taken from every place the watch answers without a merge (`frame/grounding.md` F2), and not from the issue's examples. The mark is set where the hold is judged. A hold that takes more than the values of one read is judged in a module of its own, `apps/desktop/src/daemon/merge-holds.ts`: the pull request's head beside the branch's, a check GitHub does not list, a workflow run that waits for an approval, and whether a hold ended on this Mac while the reads fail. What ends a refusal of the chain's start for the merge of the base is a value the refusal carries from where it is decided, in the table *What refuses the merge of the base* below. A commit that Owlery owes the work item, that the merge waits for and that was refused is their hold too (`commit` of H1): Owlery tries it again, and only the person puts right what refuses it. It is one hold for the person's change of the route, their mark of a step, their reversal of a heavy decision and the branch's new name. A review that requests changes keeps its own words on the line, and is told where no notification of the review was (S20). How long the reads of a merge have failed is a new subject, `apps/desktop/src/daemon/read-failures.ts`, which a work item's merge and a release's close both take (H7).
2. **No delegated merge waits with nothing said** (#996; S6 to S9). H2 gives the sentences. The waits the daemon knows as it makes its lists are composed there, in a module of its own, `apps/desktop/src/daemon/merge-waits.ts`.
3. **A pull request GitHub's merge queue let go is the person's** (S10, S11). The read is a new subject, `apps/desktop/src/daemon/merge-queue.ts`, and both a work item's merge and a release's merges take it.
4. **A release's close says where it stopped for the person** (H3; S12 to S14, S22). Which stop is the person's is a new subject shared with the window, `apps/desktop/src/shared/release-stops.ts`, with its words and its notification.
5. **A release that stops is told once, with a window and without one, and the click opens its dialog** (H4 to H6; S15 to S19, S22).
6. The rules of `## Rule changes` in both editions, `user-flow.md`, and each row of `## Statements of a rewritten fact` that reads `rewritten`.

Out, with why:

- **When Owlery merges.** Every condition of a merge stays as it is, and so does when it asks again.
- **A hold that ends without the person.** It keeps its sentence and no more: a check that runs, the base's tip that Owlery merges in, a release that closes, a reversal or a step's mark that waits for Owlery's commit, while no try of that commit was refused, another work item ahead in the base's turn, and a merge whose end no read has given, until those reads have failed for an hour.
- **A check that failed, a review that requests changes, a lapsed inspection and a stopped chain** of a work item. Each has its own row of the line and its own notification today, but for the review of S20.
- **A merge the person kept**, a work item's or a release's. Nothing was given to Owlery there.
- **A work item whose routing says Owlery merges while the person never chose it.** Nothing was given to Owlery there either, and its sentence stands as today.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "A delegated merge held for a reason only the person can end waits for them" | An open pull request whose head never held a cleared inspection, with no chain running and no session at work | The sentence that no inspection is cleared at the head, and a line that reads finished | A pane's session or a chain still ends it, so it is not the person's alone, and a pane that ends a turn between two rounds would raise the notification each time. The direct route, which takes no inspection, is #2064's | A value of H1, a rule for when a pane is between two stages, and the direct route's own answer | deferred 2026-12-27, #2064: a pane or a chain still ends it, and the route that takes no inspection is that issue's |
| "A release whose merge stops tells the person once" | A close that has not begun, so it holds back no merge into its branch, and waits for a work item to merge or for another person's pull request into that branch, or has no work item left that is not archived | The sentence in the dialog "Open a release", as today | No merge of the release has stopped there. Each work item says its own hold, which this work makes whole, and once the close has begun the other two are the stop `held` of H3 | A bound after which such a wait counts as standing | deferred 2026-12-27, nothing owed: no merge of the release has stopped there |
| "with a window and, once #1266 stands, without one" | A hold that begins after the daemon ended, which it does about a minute after the last agent where no window is connected, or, since #2049's first part, once no check of a work item's pull request runs and no build waits for its work, and in about six hours after its last work at the latest | Nothing until the daemon starts again. It then tells nobody of what its first whole read finds, and the line waits | #2049 of this release's milestone holds the daemon's life | #2049's work | deferred 2026-12-27, #2049: it holds the daemon's life where work waits |
| "A delegated merge held for a reason only the person can end waits for them" | A workflow run of the head with the status `waiting`, as a job of an environment that needs a reviewer | The sentence that the workflow is waiting, and a line that waits for nobody, as before this work | GitHub gives a run that waits out a timer the same status, and that one ends by itself, so the status alone would call the person for it | A read of the run's pending deployments, which names the reviewers, at each read while such a run stands | deferred 2026-12-28, #2006: the status does not tell a reviewer's wait from a timer's |

## User scenarios & acceptance *(mandatory)*

"The person is told once" means one notification with the line's words, by the window where one is connected and by the daemon otherwise, as today for the four holds that have it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 each hold that is the person's | Given a delegated merge held for the reason of one row of H1, when the watch reads the pull request, then the line stands under "Needs you" with that row's words, the view shows the hold's sentence under the pull request, and the person is told once | one case for each row of H1, at the lightest layer that shows it: the judgment from values, and a daemon over real git where the reason stands in git |
| S2 before the inspection cleared | Given a draft, another base, a base with no way to merge or a base Owlery does not follow, and no inspection cleared at the head, when the watch reads it, then the sentence stands and the line keeps the state it has without the hold | cases of the judgment |
| S3 a hold told already | Given a hold told once, when a push moves the head under a hold H1 marks as standing, a check runs for a while, or the daemon starts again, also where it finds the hold only once its own reads or tries came to it, then the person is not told again; and at another reason, or at another head for the other holds, they are | cases of `apps/desktop/src/shared/merge-left.ts` over runs of lists, one for each hold of H1 over a daemon that starts again, and a daemon over real git for each commit that is refused |
| S4 the hold ends | Given a hold of H1, when the person ends it, then the next read of the watch takes the line out of "Needs you", and a merge that nothing else holds is asked. A step marked done ends its hold in the lists the daemon sends next | cases of the daemon, one for a draft made ready and one for a step |
| S5 a head that differs for a moment | Given that Owlery has just pushed, and a read of GitHub still names an older commit of the branch, then no wait for the person is set | a case of `merge-holds.ts` over real git |
| S6 a chain runs | Given an open pull request with a delegated merge, when its chain runs, then the view says under the pull request that Owlery's merge waits for the chain, from the lists the daemon sends as the chain starts until those it sends as the chain ends | a case of the daemon's lists |
| S7 a commit the merge waits for | Given the same, when the person's change of the route waits for its commit and still gives Owlery the merge, then the view says so, and that Owlery makes that commit. Where the last try of the commit was refused, the line stands under "Needs you" with the words of `commit` in H1, the view says why the commit was not made, and the person is told once for the route they chose, over a daemon that starts again and whatever the reason's words, and again only once they chose another. The same stands where the refused commit is of a step they marked taken, of a heavy decision they reversed, or of the branch's new name, told once for each. Where the worktree's folder or the branch is gone, that hold stands in place of the wait. The commit ends the hold | cases of the daemon's lists, of the lists' sentence from values, and of the notification |
| S8 the branch or its records are gone | Given a branch that is gone, or a head whose commit holds no one directory of the work item, then the view names which, and what the person can do. For a branch the work item's own sentence gives that (`apps/desktop/src/daemon/renamed-branch.ts#branchGoneSays`), and the pull request's says that Owlery judges the merge once the branch stands again. Neither is the person's while something of the work item runs that can bring the branch back. A branch renamed outside Owlery is followed (#1937), also where the reads of GitHub fail, and its head waits for an inspection and not for its records. Where the commit of the new name was refused, S7 says so | cases of a daemon over real git |
| S9 a read that did not come through | Given that git failed while the merge was judged, that something was under way in the worktree, or that the head moved in the turn, then the view says so and that Owlery reads it again, and that alone does not make the line wait for the person before S21's hour. A hold of H1 that the last read to come through set stays set, but for one that ended since, as this read or this Mac shows | cases of a daemon over real git |
| S10 the queue holds it | Given that GitHub took Owlery's merge, when a later read finds the pull request open and in a merge queue, or set to merge by itself, or that read of the queue fails, then the sentence and the line stay as today and no second merge is asked. At the base: the sentence that GitHub took the merge stands, with no wait for the person, for as long as the pull request is open at that head and those checks | cases of the watch with the answers of `frame/grounding.md` F6 |
| S11 the queue let it go | Given the same, when a later read finds the pull request open and neither in a queue nor set to merge by itself, then the work item waits for the person, told once, and Owlery asks no second merge at that head and those checks. "Merge" in the view asks at once, as today | the same |
| S12 a release that stops | Given a release whose merge the person gave Owlery, when its close stops for a reason of H3, then the dialog's sentence is the one of today and the release carries the mark of H3 | one case for each row of H3 |
| S13 a release that waits | Given the same release, when its close waits for a check that runs, a settler at work, a proposal of its number or work still to merge, then it carries no mark. Work still to merge hides no other stop: the release's pull request closed without a merge or a tag that waits, which are read before that work, nor any stop of a close that goes on without the work its hold keeps back. A read that failed for less than H7's hour sets none and takes none away | cases beside S12's |
| S14 the release's stop ends | Given a marked release, when a read finds the reason gone, then the mark goes with it, and a release that closed holds none | a case of the close |
| S15 told once with a window | Given a connected window, when a release is newly marked, then one notification names the release and its repository and says H3's words. None comes for the same mark at a later read, after the mark went and came back, or while that repository's dialog "Open a release" is open in a focused window | cases of `release-stops.ts` and of `apps/desktop/src/shared/notices.ts` |
| S16 told once without one | Given no window, the same, by the daemon. A window that connects later is not told what the daemon told, and raises what waited | cases of the daemon's notices |
| S17 the click | Given that notification, when the person clicks it, then Owlery comes forward with the dialog "Open a release" of that repository. Where the release or its repository is listed no more, the window alone comes forward | a case of the built app, and one of the target from values |
| S18 many at once | Given more notifications than go apart, then a release's stands alone and is counted with the others, as a notification of no single work item is today | a case of the daemon's notices |
| S19 builds of two ages | Given a window or a store of an earlier build beside this daemon, or this window beside an earlier daemon, then a value, a field or a target one side does not know is left out, nothing fails, and the rest is told as that build tells it | cases with an unknown value, a missing field and a store of an earlier build |
| S20 a bot requests changes | Given a delegated merge held by a review that requests changes, whose writer the pull request's events hold as a bot, when the watch first reads it, then the person is told once with the line's words of today. A person's review is told as writing, as today, and not twice | cases of the notifications from values |
| S21 a merge that cannot be read | Given a work item whose merge the person gave Owlery and whose inspection reads cleared as the row `unread` of H1 says, when the reads that judge the merge have failed for H7's hour, whatever failed in each, such as a `gh` that is signed out, a git that fails or a key `Test runner` that does not read, then the line stands under "Needs you" with the words of `unread` in H1, the view says how long and gives the call's own words, and the person is told once. A read that fails later keeps the hold and tells nobody again. The first read that comes through takes it away and is judged as any other, and another hour of failures after it is told again. A hold the person ended while the reads fail gives way to the hour. Where the reads fail after Owlery asked GitHub for the merge, the view says that it does not know whether GitHub made it, or, where the pull request itself was read, that its last read found it still open. A read that comes through before the hour begins the count anew. A Mac that slept through the hour has counted one failed read. A daemon that starts again keeps a hold that stood and counts anew where none did | cases of `read-failures.ts` from values and a clock, and of a daemon whose stand-in for `gh` fails, with the waits its options shorten |
| S22 a close that cannot be read | Given a release whose merge the person gave Owlery, whose work items that are not archived all read merged in the store, one at least, when the reads of its close have failed for H7's hour, then the release carries the mark `unread` of H3, with the dialog's sentence of the failed read as today, and is told once. It ends, stays and counts as S21 says. The work items the release's hold keeps back are left out of that reading, and none is read once the release's pull request has merged. While other work is still to merge no such hour is told | the same, over the close |

## User flow

The work changes what a person meets after giving Owlery a merge. They learn that the merge stopped from the line and one notification, and for a release a click takes them to its dialog. The work owes `user-flow.md`, drawn before the inspection.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `PullRequest.personHold` of `apps/desktop/src/shared/protocol-github.ts` takes the values of the table *The person's holds* below beside today's four. The daemon keeps in memory the head and the checks at which no run waited for an approval, so a merge that waits for a running check does not ask for the runs at each read. A value a reader does not know reads as no such hold, in the store and in the window. | Phases 2 and 3, the window, the daemon's notices |
| H2 | `PullRequest.held` holds a sentence for each open pull request of a work item whose merge the person gave Owlery, wherever Owlery does not merge it. A read of GitHub that failed says so in its own field, as today, and a read the daemon's end cut stores nothing. The sentence says what holds the merge and what ends it. While the work item's chain runs, or its route's change waits for its commit, the lists carry that wait's sentence in place of the stored one and leave `personHold` out, and the store keeps both. Two states of that change differ. Where the stored hold is `folder` or `branch`, no commit is tried and the lists carry that hold. Where the last try was refused (`WorkItem.routeOwed` waits for a `retry`), they carry `personHold` `commit` with the reason. The store holds that reason with the change it refused (`RouteChange.refused` of `apps/desktop/src/daemon/repositories.ts`), so the first lists of a daemon that starts carry it, and never as the pull request's hold. A refused commit of a mark, a reversal or the branch's new name (`WorkItem.wordOwed`) goes into the lists the same way (`apps/desktop/src/daemon/merge-waits.ts#RefusedCommit`), in place of a stored hold that is not the person's, and its reason is kept in memory: a daemon that starts says that the commit waits until its first try. The last hold found is stored with the work item (`StoredWorkItem.mergeTold` of `apps/desktop/src/daemon/repositories.ts`), which is what keeps a daemon that starts from telling any hold of H1 again. It is stored as its notice goes or as a window is sent it, and as it is found where it raises no notice. | The person, phase 3 |
| H3 | `ReleaseClose` of `apps/desktop/src/shared/protocol-release.ts` gains the optional `stops: { is, at }`. `is` is a value of the table *A release's stops* below. `at` is a text that tells one stop of a kind from another: the head of the pull request, the tip the settle judged, which a stop `held` of the settle's own pull request has too, as has one of a release with no work item left, the number of another pull request open into the branch, the one opened first where several are, the merge commit, or for `unread` the time of the first counted failure of H7. The value is given where the stop is judged and is never read from the sentence. #2017 stores `ReleaseClose.heldForPerson` beside the sentence where only a person's act ends the wait, and a stop never stands without that mark. The mark stands without a stop where the close waits for work to merge or for the person's word on its number, and, before the close has begun or once the person stopped it by closing the settle's pull request, for an open pull request into the branch or where no work item is left. The close has begun once it holds back the merges into its branch (`ReleaseClose.holdsSince`) or its own pull request stands, and has not once the person's close of the settle's pull request stopped it (`ReleaseClose.liftedBy` `settle`), also while the release's own pull request is open. While that hold keeps back work that goes on once it lifts, a release with no other work left has no stop. Each write of the close's sentence sets it or leaves it out. It stands only where `releaseMergeOf` reads the merge as Owlery's. A store whose field does not read has none, and the rest of its close reads as today. | Phase 5, the window |
| H4 | A notification's target may read `release/<id>`, `<id>` being the release's id in decimal, beside today's targets. It opens the dialog "Open a release" of that release's repository. | The window, the app's main process |
| H5 | The message `ready` gains the optional `releaseStopsTold: { releaseId, stop }[]`, `stop` being the text that tells two stops apart, built from `is` and `at`. An absent field reads as none. | The window |
| H6 | The lists the comparison of notifications reads gain the optional `releases`, and what a caller keeps of them holds each release's id, repository, number and `stops`. | Phase 5's two callers, the window and the daemon |
| H7 | A merge's reads have failed for an hour once thirteen failed reads of it were counted in a row. A read fails where `gh` or git failed or gave an answer that does not read, so the merge was not judged. A failed read is counted where it comes at least `PR_REST_POLL_MS`, five minutes, after the last counted one, so thirteen of them span twelve such waits. A read that judged the merge, whatever it answered, clears the count. A worktree that is busy, a chain that runs and a read of the queue that fails neither count nor clear. The count is kept in memory alone, for each work item and each release. The time of the first counted failure tells one such hour from another: a work item's stands in the optional `PullRequest.unreadSince`, in milliseconds, beside `personHold` `unread` and only there, and a release's in `at` of H3. | Phase 4, the window, the daemon's notices |

**The person's holds.** "Cleared" says that the value is set only while the inspection is cleared at the branch's head. "Standing" says that a push does not tell the person again. The others tell again at another head, as today.

| Value | The hold | Cleared | Standing | The line's words |
|---|---|---|---|---|
| `call`, `base`, `read` | as today | | | as today |
| `record` | as today; or the head holds no one directory that names the branch, on a pull request Owlery has sent a cleared inspection with, unless what it lacks is a new name of the branch, which Owlery commits itself; or the routing at the head gives the merge to another party than the person chose | the third | | as today |
| `step` | a step left for the person holds the merge, no heavy decision is unread and no record is to be put right. A step that only files an issue or keeps a finding in the list holds nothing, and one marked done waits for Owlery's commit. A step left after the person took the one they were told of is another reason | yes | yes | A step left for you holds the merge |
| `into` | the pull request merges into another base than the person chose, or the work item stores none, or the base is one the person merges themselves | yes | yes | Owlery does not merge into the pull request's base |
| `draft` | the pull request is a draft | yes | yes | The pull request is a draft, so its merge waits for you |
| `local` | the head lacks the tip of a base that is a branch of this clone or that the clone holds no branch of, or git names no remote to tell the base by | yes | yes | Owlery cannot follow the pull request's base on GitHub |
| `method` | the repository and the base's rules allow no merge method between them | yes | yes | GitHub allows no merge method on the base |
| `folder` | the worktree's folder is gone | | yes | The work item's worktree is gone, so the merge is yours |
| `branch` | the clone holds no branch of the work item's name, once a rename was looked for, nothing of the work item runs, and its chain does not stand stopped | | yes | The work item's branch is gone, so the merge is yours |
| `head` | the pull request's head is not the branch's, nothing of the work item runs, its chain does not stand stopped, and either Owlery never sent the branch's head or the branch does not hold GitHub's. A commit the clone does not have is one the branch does not hold | yes | | The pull request is not at the branch's commit |
| `several` | GitHub lists more than one open pull request of the branch, so Owlery does not write the inspection into the body | yes | yes | The branch has more than one open pull request |
| `body` | Owlery owes the pull request's body the inspection cleared at its head, and refuses to write there for what only the person ends: a marker line of its sections that was removed or doubled, a link to a screenshot that the body lacks, or a branch GitHub lists no open pull request of. Nothing of the work item runs and its chain does not stand stopped. A try that fails before it meets the body leaves it standing | yes | yes | Owlery cannot write the inspection into the pull request's body |
| `start` | the head lacks the base's tip, and the chain's start that would merge the base in is refused for what only the person ends (the table below), at two reads at least `PR_REST_POLL_MS` apart, or at one where the daemon starts again on this hold. The work item's chain does not stand stopped. A chain that starts ends the hold, and the next one is told again | yes | yes | Bringing the branch up to its base waits for you |
| `check` | the check `inspection`, or the check named in `Test runner`, ended without judging; the two bases name different checks; a workflow failed that no failed check of the list shows; GitHub waits for a person's approval of a workflow run of the head, which it gives as `action_required`, whatever the other checks say, until a read of the runs finds none that waits; or a check the merge needs is not listed at two reads of one head at least `PR_REST_POLL_MS` apart, with no workflow run of that head still to end | yes | | A check the merge needs waits for you |
| `queue` | GitHub took the merge and holds the pull request in no queue (S11) | yes | | GitHub's merge queue let the pull request go |
| `commit` | the last try of a commit Owlery owes the work item was refused, by git, as by a hook, or by Owlery, as while a merge is under way in the worktree. The commit is of the person's change of the route, of the branch's new name, or of a step they marked taken or a heavy decision they reversed that the last judgment of the merge counted. The wait for the chain goes before it, and so do `folder` and `branch` for a change of the route and every hold of the person's for the others. A refusal of another commit is another hold, as of another route the person chose, and another reason for the same one is not, since a hook's words can differ at each try | for a mark and a reversal, which are judged only then | yes | A commit the merge waits for was refused |
| `unread` | the reads that judge the merge have failed for the hour of H7. A hold of this table, or a review that requests changes, that the last read to come through left standing, and that has not ended since, keeps its place, since the line then waits already | as the daemon last read it, or, where it read none since its start, where the head is the one Owlery last sent with the body | tells again only after a read came through | For an hour Owlery could not read what the merge needs |

**Where this meets #2017's `heldForPerson`.** #2017 stores `PullRequest.heldForPerson` beside `held` where only a person's act ends a hold, and a build that waits for the work item reads it (`apps/desktop/src/shared/line-state.ts#withLineStates`). `personHold` says which hold it is, for the work item's own line and the notification. The two are given by one judgment: where a hold of this table is the person's, the judgment names the value, and the mark follows from it. So a value of this table never stands without the mark, but for `call`, `base`, `read` and `record`, which #2017 left without it because the value alone says so. The mark stands without a value where this table gives none: before the inspection is cleared, for a merge the person never gave Owlery, for a failed check, which has its own row of the line, for a release's close that waits for the person, which phases 4 and 5 tell, for what a cut stage left, which the next read finds as a decision or a step, for a refused start of the bring-up before `start` stands or while the chain stands stopped, and for a bring-up tried before at the same head and base, whose chain has its own row of the line where it stopped.

**What refuses the merge of the base.** The read of the watch that finds the merge held on the base's tip starts the work item's chain, and the start can be refused. The person ends a refusal where no stage, later read or act of Owlery does, though a session they set to work may do it for them. Each read tries the start again, so the merge goes on by itself once the refusal ended.

| What refuses the start | What ends it |
|---|---|
| the chain already runs, a session of the work item works, or its pull request merged | itself |
| an agent that a pane's session started has not ended, or a pane runs a stage | itself. One that was left there ends as the person closes the pane, but nothing tells it from one at work, and the line reads "Working". For an agent it does so only in the newest pane, which is the one the line reads: beside a newer pane the line can say "Cleared", and the pull request alone names the agent. A call for each stage at work would cost the person more than that wait |
| an open question of the work item, its batch or its request | itself, as the merge goes. The line asks for the answer in a row of its own |
| a merge of the base that Owlery began stands under way | itself while the chain rests on its usage limit, whose next start takes it back, and otherwise the person |
| a merge of the base that Owlery could not take back, or a repository a stage planted in the worktree | the person. The chain stands stopped over it, which is its own call |
| a merge, a rebase, a cherry-pick, a revert or an application of patches under way in the worktree, or another branch checked out there | the person. They may be in the middle of it, which the second read is for |
| a change no commit holds outside the work item's directory, or a record of it that no commit holds | the person, the same |
| the branch no longer holds the commit it was cut at, holds no commit after it, holds a commit of another work item, or no such commit is recorded | the person |
| no records, records in the earlier form, two directories that name the branch, or no command under `Broad gate` | the person |
| a direct route with no directory of records, or a work item with no branch | the person. The holds before this one say it first |
| an adapter that cannot launch a role | the person |
| git, a file or the store gave no answer | a later read. It counts as a failed read, so an hour of them is told as `unread` |

The person who writes a file in that worktree has it loose for as long as they write it. A call at the first read would come in the middle of their own work, for a wait they are about to end. A call that waits for the second read costs at most the rest wait more on a merge that has stood still since. So `start` takes the rule of the row `check` for a check GitHub does not list.

A build that waits reads as it did before this work. A hold with the mark leaves the build with the person, and the build reads the work item's line as it stands without that hold. So at a draft both lines stand under "Needs you", as they do where a chain stopped, and at an unread heavy decision the work item's line alone does, as before.

`PR_REST_POLL_MS` is the watch's own rest wait, five minutes. GitHub bounds it from outside: a workflow run is listed once GitHub takes the event, and a check another service posts can come later than that. The person is then told once of a check that comes after all.

The hour of `unread` is the shortest that outlasts what passes by itself without a person: GitHub gives a login's calls anew within the hour, so a spent rate is no such wait (`frame/grounding.md` F14). A longer outage of GitHub's, or an hour awake with no network, costs one notification for each work item whose cleared merge waits, and it says what is true.

**A release's stops.** The notification is titled with the release's number and its repository's name.

| Value | The close, or its settle, stopped because | The notification's words |
|---|---|---|
| `merge` | GitHub did not make the merge Owlery asked for, or its queue let the pull request go | GitHub did not merge the pull request |
| `changes` | a review requests changes on the pull request | A review requests changes |
| `check` | a check or a workflow of the pull request failed or ended without judging, or a check the merge needs is not listed, as in the row `check` above | A check stops the merge |
| `held` | the pull request is a draft, merges into another base, has no merge method allowed, was closed without a merge, lacks commits of the base of which git cannot tell that they change nothing, or is a settle's pull request that Owlery does not merge because a settler wrote into it or its head is not Owlery's settle; or, once the close has begun, another pull request is open into the branch, whose number is then the stop's `at`, or no work item of the release is left that is not archived | The pull request waits for you |
| `settle` | the records or the version files wait for something no settle of Owlery's brings: the setting is off, a directory is one the settle keeps, a file does not read or cannot be moved, a branch of the settle's name stands at another commit, the settler's judgment ended with no answer, or the person's git signs commits and could not sign the settle's | The settle waits for you |
| `tag` | the release's tag stands on another commit, or the person's git signs tags and could not sign it | The release's tag waits for you |
| `unread` | the reads of the close have failed for the hour of H7 (S22). A stop that stood keeps its place. A read that ended at a write git or GitHub refused is one of them, so the words say no more than that the close did not go on | For an hour Owlery could not go on with the release's close |

## What the daemon could do beyond the issue

None of these is in the work.

- **Offer the act beside the sentence**: make a draft ready, give the merge back to the person, push the branch. The daemon knows which act ends each hold. It costs a press, a refusal and a case for each.
- **Put a pull request the queue let go back into the queue** a bounded number of times. It costs a rule for which reasons pass by themselves, which GitHub gives as a word.
- **Say how long a merge has waited**, on the line and in the summary. It costs a stored time for each hold and one row of a view.
- **Give a release a line in the inbox**, so its stop stands beside the work. It costs a new kind of line and its place in every order of the inbox.

## Rule changes

| Rule | Document |
|---|---|
| A line waits for the person where a merge they gave Owlery is held for a reason that no stage, later read, run on GitHub or act of Owlery ends, or because Owlery could not read what the merge needs for an hour, and says which. This stands in place of the list of reasons, and a step left for the person that holds such a merge is one of them. | `docs/product.md` and `docs/product.ko.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널* |
| Wherever Owlery does not make a merge the person gave it, the pull request says what holds it and what ends the hold. | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges*, *순서는 코드가, 판단은 orchestrator가*, in the rule that opens "After a cleared inspection the daemon pushes" |
| Where GitHub took a merge and a later read finds the pull request open, in no queue and not set to merge by itself, the merge is the person's, and Owlery asks none again by itself until the head or the checks change. | The same rule of the same documents |
| A release whose merge the person gave Owlery tells them once where its close stops for them, or could not go on for an hour, whether or not a window is connected. | The same section of the same documents, in the rule that opens "Once every work item of a release" |
| A click on a notification opens Owlery at what it tells of. | `docs/architecture.md` and `docs/architecture.ko.md`, *Screen framework: Electron*, *화면 프레임워크: Electron* |

## Statements of a rewritten fact

### R1 which holds of a delegated merge are the person's, and that a step is none of them

*Scope* item 1, H1 and the first row of `## Rule changes` change it.

```
git grep -n -E 'personHold|PersonHold' -- apps/desktop/src
git grep -n -i -E 'change no state|changes no state|상태를 바꾸지 않' -- docs apps
git grep -n -i -E 'left to the person,|left to them|몫으로 남' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* "it waits where a merge the person delegated is left to the person, because" | `rewritten` |
| `docs/product.md`, the same heading, "A decision made without asking, a heavy decision, a question carried to the person and a step left" with the sentence after it, "One case differs" | `rewritten` |
| `docs/product.ko.md` *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널* "사람이 맡긴 머지가 사람의 몫으로 남으면 기다리고" and "묻지 않고 내린 결정, 무거운 결정" with "한 가지는 다릅니다" | `rewritten` |
| `apps/desktop/src/shared/protocol-github.ts` "Which hold of a delegated merge the person ends" | `rewritten` |
| `apps/desktop/src/daemon/chain/pull-request.ts` "What `mergeOwed` answers" and "person before the merge (`says.ts#recordHoldOf`), and the answer says in" | `rewritten` |
| `apps/desktop/src/daemon/chain/says.ts` "Why Owlery holds a merge the person delegated on the work item's record" | `rewritten` |
| `apps/desktop/src/daemon/pull-request-watch.ts` "What a read of the watch does with `mergeOwed`'s answer" | `rewritten` |
| `apps/desktop/src/daemon/base-bring-up.ts` "What a merge held on the base's tip owes" | `rewritten`, since #2017 had it say that a hold with `heldForPerson` is one the line does not say, which a local base's now is not |
| `apps/desktop/src/daemon/daemon-pull-request.ts` "it is still open, the hold that says so, with `personHold` where the call" and "`read` in `personHold` where a heavy decision" | `rewritten` |
| `apps/desktop/src/shared/merge-left.ts` "Which refusal left the work item's merge to the person" and "The notifications for the merges left to the person" | `rewritten` |
| `apps/desktop/src/shared/line-state.ts` "17. `waiting`, on the merge the person delegated" | stands, since it reads the field and names no value |
| `apps/desktop/src/renderer/view/decisions.ts` "No step and no decision changes the line's state or its group by itself" | `rewritten` |
| `apps/desktop/test/line-state.test.ts` "changes no state for a decision made without asking" | stands, since its work item holds no merge |
| `apps/desktop/src/shared/protocol-github.ts` "Whether only a person's act ends what keeps Owlery from the merge" and `apps/desktop/src/shared/line-state.ts` "keeps Owlery from that merge (`PullRequest.heldForPerson`)" | `rewritten`, since a hold with that mark now moves the work item's own line too |

The cases of `apps/desktop/test` that pin a hold with no `personHold` follow H1. The one that pins the step is `apps/desktop/test/heavy-reads-merge.test.ts`, "carries no wait for the person where a step alone holds it".

### R2 that some waits of a delegated merge are said nowhere

*Scope* item 2 and H2 change it.

```
git grep -n -i -E 'with nothing said, |says nothing, and any other hold|nothing was asked' -- apps/desktop/src/daemon apps/desktop/test
git grep -n -E 'Where the merge is not owed or does not go through|머지할 때가 아니거나' -- docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-pull-request.ts` "that waits (`mergeWaits`) says nothing", "and holds none where nothing was asked of Owlery, something is under way", "Where the routing at the head names another party" and "Whether a delegated merge waits for the next read, with nothing said" | `rewritten` |
| `apps/desktop/src/daemon/chain/pull-request.ts` "delegates no merge or the pull request is not open, nothing was asked of" | stands, since that judgment still answers so, and the watch says the sentence where the person's choice differs |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "Where the merge is not owed or does not go through, the pull request carries the sentence that says why" and its sentence in `docs/architecture.ko.md` | `rewritten` with the second row of `## Rule changes` |

### R3 what Owlery knows after GitHub took a merge

*Scope* item 3 changes it.

```
git grep -n -E 'GitHub took|queue merges it later|no wait for the person' -- apps/desktop/src apps/desktop/test docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/merge-end.ts` "The hold of a pull request that a read after the call reads open" and "GitHub took Owlery's merge and holds the pull request open" | stands, since it is what the read right after the call says |
| `apps/desktop/src/daemon/merge-end.ts` "The last call of each merge of a release's close" and `apps/desktop/src/daemon/release-merge.ts` "One that GitHub took a merge of at the same head and checks" | `rewritten` |
| `apps/desktop/test/watch-merge-end.test.ts`, `apps/desktop/test/release-merge.test.ts` and `apps/desktop/test/daemon-release-settle.test.ts`, the cases of a merge GitHub took | `rewritten` where a later read is made, with the queue's answer given |

### R4 what a click opens, and what a comparison and a `ready` carry

H4, H5 and H6 change it.

```
git grep -n -i -E 'A click opens Owlery at the work item|request/<id>|question screen at a request|the window alone' -- docs apps/desktop/src
git grep -n -E 'mergesLeftTold|wayBacksTold' -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Screen framework: Electron* "A click opens Owlery at the work item" and its sentence in `docs/architecture.ko.md` *화면 프레임워크: Electron* | `rewritten` |
| `apps/desktop/src/shared/notices.ts` the head of the file, "What a click on a notice opens" and "What a click opens as a notice carries it" | `rewritten` |
| `apps/desktop/src/shared/protocol.ts` "`notices` holds what happened while no window was connected" | `rewritten` |
| `apps/desktop/src/daemon/daemon-notices.ts` the head of the file and "What the `ready` of a window that connects carries" | `rewritten` |
| `apps/desktop/src/renderer/view/notice-opens.ts` "What a click on a notice opens beside bringing the window forward" | `rewritten` |
| `apps/desktop/src/main/notice-click.ts` "What a click on the notification with this identifier opens" | stands, since it reads every target through the one reader |

## Removes

- nothing
  why: The work marks holds that stand and adds no gate, check or CI step. The list of reasons in `docs/product.md` gives way to one rule, which R1 names.

Framed 2026-12-27 by framer, before the build.
