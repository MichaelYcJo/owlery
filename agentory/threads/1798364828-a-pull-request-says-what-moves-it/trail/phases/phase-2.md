# Phase 2: 1798364828-a-pull-request-says-what-moves-it

## What this phase found

**What a push of this work can carry.** Only commits after GitHub's head of the pull request and up to the commit that was judged. `apps/desktop/src/daemon/unsent-marks.ts#marksAlone` reads each of them: it has one parent, `decisions.md` of the work item's directory is the one path it changes, and it marks steps taken and does nothing else there. It counts whoever made the commit, so a mark the person wrote by hand goes too. The push names that commit by its id, so a commit that lands later is not in it. A closing record, a mark beside another word, a merge commit, a commit that changes nothing and a commit on GitHub that the branch lacks each stop the push, and the hold `head` tells the person. `apps/desktop/src/daemon/pull-request-send.ts#sendMarks` refuses the push, as the pull request stage does, where a commit of the branch carries an ignored path or a `.env` file the base does not name. It reads the remote's branch right before the push. Where another commit stands there, or no branch, it pushes nothing.

**What each step decides by, and what the step after it decides by.**

| Step | Decides by | The step after it |
|---|---|---|
| The read of the pull request, `daemon-pull-request.ts#PullRequestSubject.mergeRead` | GitHub's head from this read, the branch's head git gives at this read, the record and the routing at that commit | The send takes that commit by its id, and never the branch's name |
| The send, before the push | `gh pr list` after the wait for the worktree's turn, and `git ls-remote` after that list | Nothing is awaited between the last judgment and the push. That judgment, `inTheWay`, reads the chain, the owed changes, the record and a release's hold as the daemon holds them then |
| The next try after a failure | The commit the failure names | A failure at another commit begins the count anew |
| The view's sentence | `PullRequest.marksUnsent`, `personHold` and the two heads of the lists | The view has no press here that pushes |

**Departures from the frame.**

- S7 and H2, read by the proofer: a push that went, whose write of the body failed twice, is held as `body` and not as `head`. The words of `head` say that the pull request is not at the branch's commit, which is untrue once the push went. #2016's `body` says that Owlery cannot write the inspection into the body. The five minutes between the two tries, the one notification and the end of the hold at a write that goes are as H2 has them. The body is written by the act that writes it for a head the person pushed (`apps/desktop/src/daemon/pull-request-follow.ts#PullRequestFollow.follow`).
- H2's five minutes are the watch's rest wait, `PR_REST_POLL_MS`. A daemon that starts again over a hold it stored tries at once, since it holds no time of the last try, and the hold stays the person's while that try fails.

**Gaps of the frame that this phase filled.**

- S18, read by the proofer: "no start of its chain offered" is the head owing the step `reviewed` (`apps/desktop/src/daemon/inspection-state.ts#routeAt`), which is what a route with no inspection ends in. The hold stands before every other hold of the merge but the person's choice, since no other hold ends in a merge of Owlery's there.
- S18: where an inspection the branch holds lapsed, the line says "Inspection lapsed" and not the words of `route`. `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* puts a lapsed inspection before a merge left to the person in the line. The view shows the sentence of `route` under the pull request, and the notification is sent.
- H2 names no words for the sentence under the pull request while a send rests after its first failure. It says why and that Owlery tries again by itself.
- The race of a mark's commit with a read under way: the commit stores `marksUnsent`, and the read stored nothing afterwards, since it took the store for another act's. The body was then written a second time. A read now passes over that field where it asks whether the pull request it read is still the one stored.

**Choices taken from the rows `left to the build`.**

- What left `apps/desktop/src/daemon/daemon-pull-request.ts` is the rewrite of the body for a head Owlery did not send, which stands beside the send in `apps/desktop/src/daemon/pull-request-follow.ts`. Both write one body from one set of reads.
- The failed sends stand in memory, in `apps/desktop/src/daemon/unsent-marks.ts#FailedSends`. The next daemon reads the hold it stored by the commit the sentence opens with.
- The sentences stand in `apps/desktop/src/shared/merge-offer.ts#MARKS_UNSENT_SAYS`, `apps/desktop/src/daemon/unsent-marks.ts#sendFailedSays` and `apps/desktop/src/daemon/chain/pull-request.ts#UNINSPECTED_MERGE_SAYS`. None holds a backtick.

**What was decided beyond that.**

- The marks are pushed with no write of the branch's upstream, as a commit that belongs to a pull request the person or the stage opened already. Judged against `docs/architecture.md` *Code runs the order, the orchestrator judges*, "After a cleared inspection the daemon pushes".
- The push asks the remote for the branch first and is a plain push after that. A branch deleted on the remote between the two comes back under its name. A push that git itself bounds to the commit read is `--force-with-lease`, which the rule "never by force" names as well as its cases do, so the plain push stands.
- A daemon that holds `marksUnsent` and reads another head of the branch makes the read of the pull request due at once (`apps/desktop/src/daemon/daemon-record.ts`), so the view does not go on promising a push of a commit that is no mark.
- Where a read that began before the mark's commit ends after it, what that commit stored of `marksUnsent` stands until the next read (`apps/desktop/src/daemon/daemon-pull-request.ts`), so the view does not ask for a push in between.
- `docs/product.md` and its Korean twin say of an unpushed branch that the reason tells the person to push it. No row of `## Rule changes` names that sentence. It now names the case where Owlery pushes the marks.

**The base this phase stands on.** `release/next` at `eb5d28e4b` was merged by hand before the phase. The typecheck passed on that merge. The test files of phase 1 first ran within the narrow set below, over this phase's build and not over the bare merge.

**The test files that read the change.** From `apps/desktop`, this command and the files phase 1 names gave 132 files, which are the narrow set:

```
git grep -l -E "daemon/(github|left-steps|unsent-marks|pull-request-(send|watch|follow)|daemon-(pull-request|merge-pull-request|word|record|reads)|chain/pull-request)\"|shared/(merge-left|merge-offer)\"|personHold|heldForPerson|marksUnsent|markStepTaken|traced\(|watchedGit|watch-merge-cases|heavy-merge-cases" -- 'test/*.test.ts'
```

At `46fd34aa3` they passed: 132 files, 2212 cases, exit 0. An earlier run of the set found one case of `apps/desktop/test/chain-pull-request-merge.test.ts` that expected the old sentence of a merge given on a judged direct route. It expects S18's now. `a153da163` changed one case of `apps/desktop/test/watch-marks.test.ts` after that run, and the file passed again, 23 cases. The machine was loaded, and 17 files of the earlier run ran past their layer's budget of time, which the launcher reports and does not fail.

**The real path.** The cases of `apps/desktop/test/watch-marks.test.ts` are the runs the plan's cell names for S1, S2, S5, S7 and S8: a daemon, real commits and pushes over a clone and a bare remote, the mark given by the window's message, and `gh` alone a stand-in. Nothing reached GitHub. For S6, S1 ran once more in a clone of this branch with the remote kept. The mark arrived there with the body Owlery wrote, and the merge was asked at that commit 5.2 s after the mark. The check of the inspection read the head that arrived as a pull request ready for review with that body:

```
GITHUB_EVENT_PATH=<out>/ready.json python3 -B <root>/pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/x
exit 0
```

One more commit on that head, which changed a file of the work, is the control. The same command ended with exit 1 there, and said that the inspection lapsed.

**S1's case was seen red at the base.** The case that marks a step, "is committed, sent to the pull request with the body written for it, and merged", ran over the source of this phase's start:

```
agentic red --from f63cede95b4d7eab59bae4e73798c82009926c2e --timeout 7200 --tests "<launcher> test/watch-marks.test.ts -t 'nothing more of the person'" src
agentic red: red (exit 1 with the paths as f63cede95 holds them, exit 0 at HEAD 69049995b; 0 of 1 paths did not stand at f63cede95, and 2 files of HEAD's were taken out; 70.7s): a file HEAD holds under the paths did not stand at f63cede95, so a case that loads one fails at its import whatever the ch
```

The run kept the first 300 characters of that line. The case failed there after 30 s at its wait for the merge, since nothing pushed the mark.

**Each new case was seen red by a break of what it holds.** The runs were taken from `apps/desktop` of clones of this branch. `<launcher>` is `node scripts/test-in-electron.mjs`, and `<out>` a folder of the phase's scratch directory. The first four break the judgment of the merge, the sentences and the store:

```
agentic mutate src/daemon/chain/pull-request.ts --timeout 3600 --replace 'if (!cleared && given.uninspected) return' 'if (given.uninspected) return' --replace 'if (!cleared && given.uninspected) return { owed: false, why: UNINSPECTED_MERGE_SAYS, ...(given.still ? { personHold: "route" as const } : {})' 'if (!cleared && given.uninspected) return { owed: false, why: UNINSPECTED_MERGE_SAYS, ...{ personHold: "route" as const }' --replace '  if (!cleared && given.uninspected) return' '  if (!cleared && given.uninspected && given.chosenBase !== null) return' --replace 'pullRequest.head !== given.head && !given.marks' 'pullRequest.head !== given.head' --replace 'if (given.marks) return own() ?? { owed: "send" };' 'if (given.marks) return { owed: "send" };' --replace 'if (given.marks) return own() ?? { owed: "send" };' '' --tests "<launcher> test/pull-request-owed.test.ts --bail 1" --out <out>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (9.8s)
```

```
agentic mutate src/shared/merge-offer.ts --timeout 3600 --replace 'marksUnsent === true && personHold !== "head"' 'marksUnsent === true' --replace 'marksUnsent === true && personHold !== "head"' 'personHold !== "head"' --replace 'why: branchNotPushedSays(item.branchHead, pullRequest.head) };' 'why: unpushedSays(item.branchHead, pullRequest) };' --replace 'why: unpushedSays(item.branchHead, pullRequest) };' 'why: branchNotPushedSays(item.branchHead, pullRequest.head) };' --tests "<launcher> test/merge-offer.test.ts --bail 1" --out <out>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.8s)
```

```
agentic mutate src/shared/merge-left.ts --timeout 3600 --replace 'so the merge is yours", standing: true },
  unread' 'so the merge is yours", standing: false },
  unread' --tests "<launcher> test/merge-left.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (2.8s)
```

```
agentic mutate src/daemon/github.ts --timeout 3600 --replace '...(marksUnsent === true ? { marksUnsent } : {})' '...(marksUnsent !== undefined ? { marksUnsent } : {})' --replace '...(marksUnsent === true ? { marksUnsent } : {})' '' --tests "<launcher> test/repositories.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.0s)
```

The next four break which commits are marks, the send, what follows a failure, and the wait for the mark's own read:

```
agentic mutate src/daemon/unsent-marks.ts --timeout 7200 --replace 'paths.length === 1 && paths[0] === pathIn(directory, RECORD_FILE) && ' '' --replace ' && (await changeOf(worktree, directory, each)) === "marks"' '' --replace 'if (from === to || !(await holdsCommit(worktree, to, from))) return false;' '' --replace 'return commits.length > 0;' 'return commits.length > 1;' --replace 'const persons = before !== undefined;' 'const persons = false;' --replace 'if (last?.commit === commit) return last;' 'if (last !== undefined) return last;' --replace 'at <= now && ' '' --replace 'now - at < restMs' 'now - at <= restMs' --replace 'at: -Infinity' 'at: 0' --replace 'startsWith(failedOpening(commit)) === true' 'startsWith("Owlery") === true' --tests "<launcher> test/unsent-marks.test.ts --bail 1" --out <out>
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (906.8s)
```

```
agentic mutate src/daemon/pull-request-send.ts --timeout 7200 --replace '  await refuseUnsent(worktree, given.from, head, given.baseBranch);' '' --replace 'if (open === undefined) throw' 'if (open === null) throw' --replace 'as open from the branch ${branch}`);
  if (listed.length > 1) throw' 'as open from the branch ${branch}`);
  if (listed.length > 5) throw' --replace 'if (open.fromFork) throw' 'if (open === null) throw' --replace 'if (there !== at && there !== head) throw' 'if (there === "") throw' --replace '  if (by !== null) return { is: "in-the-way", by };' '' --replace 'await pushCommit(cli, remote, head, branch);
  try' 'await pushCommit(cli, remote, "HEAD", branch);
  try' --replace '    return { is: "unwritten", error };' '    throw error;' --tests "<launcher> test/watch-marks.test.ts test/unsent-marks.test.ts --bail 1" --out <out>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (3597.4s)
```

```
agentic mutate src/daemon/pull-request-follow.ts --timeout 7200 --replace '    if (before !== undefined && FailedSends.rests(before, Date.now(), this.restMs)) return held(before);' '' --replace 'return before?.persons === true ? held(before) : {' 'return {' --replace '...(still ? { personHold: "head" as const } : {})' '...{ personHold: "head" as const }' --replace 'this.follows.set(item.id, { head, at: Date.now(), says, sent: true });' '' --replace 'const { marksUnsent: _marks, ...sent } = read;' 'const sent = read;' --replace 'read: { ...sent, ...after, pushed: head }' 'read: { ...sent, ...after }' --tests "<launcher> test/watch-marks.test.ts test/unsent-marks.test.ts --bail 1" --out <out>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (966.1s)
```

```
agentic mutate src/daemon/daemon-word.ts --timeout 7200 --replace '        .then(() => this.marksCommitted(workItemId))
' '' --tests "<launcher> test/watch-marks.test.ts test/unsent-marks.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (703.6s)
```

The calls of the daemon's read of the pull request left three mutants:

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 7200 --replace 'const marks = unsent && head !== read.pushed;' 'const marks = unsent;' --replace 'return last.owed === "send" ? null : last;' 'return null;' --replace '        if (wait !== null) return { wait };
        const last = mergeOwed(' '        const last = mergeOwed(' --replace 'sent === true || read.checks' 'read.checks' --replace '      if (stored?.marksUnsent === true && stored.url === read.url && stored.head === viewed.head && head !== viewed.head) read = { ...read, marksUnsent: true };' '' --replace '...(given.uninspected ? [] : ["route" as const]), ' '' --replace 'const unread = ({ marksUnsent: _, ...pullRequest }: PullRequest)' 'const unread = (pullRequest: PullRequest)' --replace 'if (unsent && chosen && target.chosenBase === viewed.base) read = { ...read, marksUnsent: true };' '' --replace '    this.pullRequestDue.set(workItemId, Date.now());
    // The send of the lists' '    // The send of the lists' --tests "<launcher> test/watch-marks.test.ts test/unsent-marks.test.ts --bail 1" --out <out>
agentic mutate: 9 mutants, 6 red, 3 SURVIVED, 0 with no verdict (3416.8s)
```

The third and the fourth are seen red since two cases were extended, one by a change of the route that leaves Owlery the merge, and one by the merge that comes soon after the send:

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 7200 --replace '        if (wait !== null) return { wait };
        const last = mergeOwed(' '        const last = mergeOwed(' --replace 'sent === true || read.checks' 'read.checks' --tests "<launcher> test/watch-marks.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2541.7s)
```

The ninth takes out the line of `marksCommitted` that has the next read due at once. The read of the branch's new head has it due too where the lists say that marks wait, so the cases pass without the line. It serves a mark whose commit the daemon reads before it stored that field. A case of `watch-marks.test.ts` holds it since `b078ac28c`: "comes at once where what holds the merge is no hold of the record".

The last two break what stands of the field: past a read that began before the mark, and at a commit after it. The second call survived in an earlier form of the case, where the read the mark had made due was still under way. The case now waits for that read.

```
agentic mutate src/daemon/daemon-pull-request.ts --timeout 7200 --replace '    if (current.marksUnsent === true && before.marksUnsent !== true && sent !== true && read.state === "open" && read.head === current.head) read = { ...read, marksUnsent: true };' '' --tests "<launcher> test/watch-marks.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (127.0s)
```

```
agentic mutate src/daemon/daemon-record.ts --timeout 7200 --replace ' || pullRequest?.marksUnsent === true' '' --tests "<launcher> test/watch-marks.test.ts -t 'no more said to be' --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (56.6s)
```

**The shots.** The screenshot run passed, 3 of 3 cases, with `OWLERY_SCREENSHOT_DIR` at the scratch directory. The six committed shots each differ from the new ones in their bytes. One of each view was opened beside its new one: `direct` in dark, `judged-direct` and `reviewed` in light. The pull request section of `direct`, `judged-direct` and `reviewed` reads the same. In the list at the left, "Chart the export's totals" now stands under "Needs you", which came with the base (#2111), and every colour is drawn a little differently on this machine. No section that this work draws changed, so the committed shots stay.

**The search for each fact the change removed or changed.** From the repository's top:

```
git grep -n -i -E "step taken is a commit the pull request|pushes the commit it read|데몬은 브랜치의 head로 읽은 커밋" -- docs apps/desktop/src apps/desktop/test
git grep -n -i -E "is not the branch's head|not the pull request's head on GitHub" -- docs apps/desktop/src apps/desktop/test
git grep -n "followHead" -- docs apps/desktop
```

- The first prints the rule in both editions of `docs/architecture.md`, rewritten here, and nothing else. The third prints nothing.
- `apps/desktop/src/daemon/chain/pull-request.ts`: the head of the module says which pull request owes no merge, and the hold's sentence now stands for every head but one that marks part.
- `apps/desktop/src/daemon/daemon-merge-pull-request.ts` and `apps/desktop/src/renderer/view/merge-pull-request.ts`: the press of "Merge" is refused at two heads whoever pushes.
- `docs/roadmap.md`: the row of release 0.10.3, a named moment.
- `apps/desktop/test/daemon-merge-pull-request.test.ts`, `apps/desktop/test/inspection-apart.test.ts`, `apps/desktop/test/merge-offer.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/view-merge-pull-request.test.ts` and `apps/desktop/test/watch-merge-persons.test.ts`: each case parts the two heads by a commit that is no mark, or gives no `marksUnsent`, where the old sentence holds.

Cases that drive another program:

- `apps/desktop/test/watch-marks.test.ts` "is committed, sent to the pull request": the mark stands on the step alone holding the merge, shown reached by `heldByStep`; the reads of the pushes, the calls of `gh` and the body stand on the merge having gone, shown reached by `merged`
- `apps/desktop/test/watch-marks.test.ts` "is sent by the first read of a daemon": the reads of the remote and of the chain stand on the push having arrived, shown reached by `until` over the pushes the remote noted
- `apps/desktop/test/watch-marks.test.ts` "waits while another step is left": each mark stands on the hold before it, shown reached by `heldByStep` and by `readAgain`, which waits for the daemon's answer; the reads of the first hold stand on the field of the lists, shown reached by `c.until`; the reads after the second mark stand on the pull request at its commit, shown reached by `c.until`
- `apps/desktop/test/watch-marks.test.ts` "is no more said to be Owlery's to push": the commit stands on the lists saying that Owlery pushes the mark, shown reached by `c.until`, and on the read the mark had made due having ended, shown reached by `readAgain`; the reads stand on the lists saying so no more, shown reached by `c.until`
- `apps/desktop/test/watch-marks.test.ts` "is sent by that read, which stores what it sent": the mark stands on the read waiting at GitHub, shown reached by `until` over the calls of `gh`; the release of that read stands on the field the commit stored, shown reached by `c.until`; the reads stand on the pull request at the mark and on one more read, shown reached by `c.until` and `readAgain`
- `apps/desktop/test/watch-marks.test.ts` "is pushed by nobody but the person": the reads stand on the hold `head` and on one more read, shown reached by `c.until` and `readAgain`
- `apps/desktop/test/watch-marks.test.ts` "calls nobody at the first failure": the reads of the two failures stand on the hold of the person's, shown reached by `c.until`; the read that the next daemon's hold stays stands on the third push the remote refused from it, which the remote's hook counts since `dfc9f8bdb`; the end of the refusal stands on that read, and the last read on the merge, shown reached by `merged`
- `apps/desktop/test/watch-marks.test.ts` "asks nothing of the remote again": the reads asked for stand on the first failure, shown reached by `c.until`; the count of the tries stands on both reads having ended, shown reached by `readAgain`
- `apps/desktop/test/watch-marks.test.ts` "holds the merge as the person's where the body could not be written": the reads and the end of the failure stand on the hold `body`, shown reached by `c.until`; the last read stands on the merge, shown reached by `merged`
- `apps/desktop/test/watch-marks.test.ts` "pushes nothing where the branch carries a `.env` file": the reads stand on the sentence of the failed send, shown reached by `c.until`
- `apps/desktop/test/watch-marks.test.ts` each case of "what moves while Owlery sends (S8 to S10)": what moves stands on the send waiting at its list of pull requests, shown reached by the `until` of `sending`, and the send goes on once the case has moved it, the change of the route and the step through the daemon's own answer or lists; the reads stand on the body, the sentence of the hold, the push, the merge or the chain's end, each shown reached by an `until` of the case, or by `readAgain` where nothing is pushed
- `apps/desktop/test/watch-marks.test.ts` "waits for the person, whose merge it is": the reads and the later commit stand on the hold `route`, shown reached by `c.until`; the last read stands on the daemon's answer, shown reached by `readAgain`
- `apps/desktop/test/chain-pull-request-merge.test.ts` "holds the merge the person chose in the form": the reads of the hold's fields and of the calls of `gh` stand on the hold's sentence, shown reached by `c.until`
- none in `apps/desktop/test/unsent-marks.test.ts`: `git` commands that end before the next line, and functions of the process the case runs in
- none in `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/merge-offer.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/daemon-notices.test.ts`: functions of the process the case runs in
- none in `apps/desktop/test/watch-merge-cases.ts`: the stand-in for `gh` and its helpers, which hold no case
