# Review round 2: 1798318088-the-background-work-stays-while-a-check-runs

```aicd
target: 49fa097c134b9b7325008ae4cb66ffbf8db2936d, fixes 8f8231e366ec51dbe9cebdba8a4b8b5b8257d6e9..49fa097c134b9b7325008ae4cb66ffbf8db2936d
```

This is the verifying round of phases 1 and 3. Its range holds the fix pass, whose first commit is `5d16680cb`, and the merge of the base with #2151 and #2152, of which the round read the resolution. The probe files `test_tmp_push.test.ts`, `test_tmp_checks.test.ts` and `test_tmp_real.test.ts` stand in the round's scratch folder and not in the branch.

## Findings

### 1. A person pushes to an open pull request, quits, and the background process ends while the checks of that push run

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-clients.ts:586`, `apps/desktop/src/daemon/daemon-hand-git.ts:142`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md:44`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md:82`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_push.test.ts` at the target, `grep -rn "\.sent(" apps/desktop/src/daemon`; read `apps/desktop/src/daemon/daemon-pull-request.ts:440`, `apps/desktop/src/daemon/watch-waits.ts:50`
recurs: round-1#2
```

Why it matters: a person fixes something in a work item whose pull request is open, presses the push of the Changes tab and quits. GitHub starts the checks. The background process ends a minute later, and nobody is told that a check failed. The same happens after a `git push` in a terminal.

The watch reads a pull request at rest every five minutes, and the idle wait is one minute. `ClientsSubject.idled` judges what the last read stored, which is from before the push. Two places tell the waits of a sent head, the chain's stage and the press that opens a pull request. The person's own push is Owlery's too, and it tells neither the waits nor the watch.

In the probe the stored pull request read `passed`. A `pushWorkItem` was answered with `pushed`, GitHub then listed `build` as running, and the client left. The daemon asked to exit with `idle` after 990 ms, at an idle wait of 1 s, with no read since the push. A push by git outside Owlery gave the same after 987 ms.

This breaks the first *Done when* item of #2049. It also breaks the row `checks` of H1, "whose head Owlery sent with no read of the watch answered since", and the sentence of `docs/architecture.md:34` and `docs/architecture.ko.md:34` that a pull request whose head Owlery just sent counts as one whose check runs. The defect stood at round 1, which did not find it. Round 1's finding 2 stands in the same method, `ClientsSubject.idled`, for another cause.

The fix below covers both ways of pushing. The daemon reads each followed pull request once more before it ends with nothing left to do, a minute after the last thing it was at work on, when GitHub lists the checks of a push. It costs one read for each followed pull request at each such end. In a clone with the fix, both probes stayed through the 6 s they were watched, and every case of `daemon-stay-acts.test.ts` and `daemon-notices-run.test.ts` passed. One case of `daemon-stay.test.ts` counts reads and is to count one more, "reads the pull request once more where the clock passed the limit between two reads", which read 5 where it expects 4.

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts, beside `watched`
/** Whether the watch follows a pull request, which the daemon reads once more before it ends by itself (`daemon-clients.ts#ClientsSubject.idled`). */
followsAny(): boolean {
  return this.watched().length > 0;
}

// apps/desktop/src/daemon/daemon-clients.ts, `ClientsUses.pullRequest`
pullRequest: Pick<PullRequestSubject, "followsAny" | "scheduleWatch" | "waits">;

// apps/desktop/src/daemon/daemon-clients.ts, in `idled`, in place of `if (owed === "reads") {`
// What the watch last stored can be five minutes old, and a head pushed since has checks nobody read.
if (owed === "reads" || (owed.ends === "idle" && !readAgain && this.pullRequest.followsAny())) {

// apps/desktop/test/daemon-stay.test.ts, a case for a push by the person's press and one for git outside Owlery:
// the stored checks read passed, with `prRestPollMs: NO_READ`; push a commit; GitHub lists `build` as running; the client leaves;
// no exit within NO_EXIT; `build` fails; expect the exit `idle` and the notice FAILED.

// frame/design.md, H1's row `checks`, and in the same words the rule of docs/architecture.md:34 and docs/architecture.ko.md:34:
// "Before the daemon ends with nothing left to wait for, it reads each followed pull request once more, since a head pushed after the last read has checks no read has found."
// frame/design.md, S2: add "a head the person pushed, by Owlery's press or by git outside it, is found by the read before the end".
```

```aicd
verdict: fixed 980632fc7
answer: The record's fix without its two further conditions, that a pull request is followed and that the end is the idle one: a mutant of each stood, since with nothing followed the read ends at once and an end at the limit comes only after its own read. Each followed pull request is read once more before an idle end, which finds a head pushed in the Changes tab or by git outside Owlery. The read cannot repeat: the judgment right after it is made with `readAgain`, which asks for no other, so a read that left no wait ends the daemon in the same idle wait, whether it found nothing or GitHub did not answer. The case for it counts one read and one idle wait in both. With no network the end comes later by one failed `gh`: `gh pr view` with the network denied ended in 0.15 s. Where the network hangs, a call of `gh` ends at its limit of one minute, the followed pull requests are read side by side, and the wait for the read ends at ten minutes. Where a push is found and GitHub lists no check of it, the daemon ends too, by a case of its own. `design.md` S2, H1, H2, the *Out* row on the reads and the first rule change, and both editions of `docs/architecture.md`, say so; they no longer say "Owlery sent" of a head that only the stage or the press that opens a pull request tells to the watch. Cases that drive another program: `apps/desktop/test/daemon-stay.test.ts` "finds a head the person pushed by %s": the push stands on the end of the wait for the check that passed, shown reached by the watch's own waits; what GitHub lists after it stands on git's end or the daemon's answer `pushed`; the failure stands on the read that found the check, shown reached by the stored checks; the exit and the notice stand on the daemon's request to exit, shown reached by its wait; "ends right after the read before the end, made once, where it %s" and "ends where GitHub lists no check of a head the person pushed": what `gh` answers stands on the end of the same wait, shown reached by the watch's own waits, and the reads counted stand on the daemon's request to exit, shown reached by its wait; "reads the pull request once more where the clock passed the limit": the count alone changed.
location: `apps/desktop/src/daemon/daemon-clients.ts`, `apps/desktop/src/daemon/watch-waits.ts`, `apps/desktop/test/daemon-stay.test.ts`
```

### 2. The policy on pull requests still says that the watch keeps no process and reads at rest at most every five minutes

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:576`, `docs/architecture.ko.md:576`
evidence: executed `git grep -n -o -E "[^.]*(no process and no hold|at most once each 30 seconds|at most once each 5 minutes)[^.]*\." 49fa097c1 -- docs apps/desktop/src`; read `docs/architecture.md:34`, `apps/desktop/src/daemon/watch-waits.ts:38`, `apps/desktop/src/daemon/daemon-pull-request.ts:440`
regression: round-1#1
```

Why it matters: a later work item is framed from this policy, and it now holds two answers. The unit is `WatchWaits.soon`, which `505f439b8` added. The frame's row `checks` of H1 has the one more read come "as soon as one while a check runs", the fix built that, and the rule that states how often the watch reads was not changed with it.

`docs/architecture.md:576` says that the daemon reads a pull request "at most once each 30 seconds while its checks run or GitHub's head is not the commit the daemon pushed, and at most once each 5 minutes otherwise". The read after the last check ended comes 30 s later, and past the six hours the daemon reads again each minute. The sentence before it says that the daemon "keeps no agent, no process and no hold on the Mac for it". Since phase 1 a pull request of which a check runs keeps the daemon's process, as `docs/architecture.md:34` says. The Korean edition holds the same two sentences. The search is on the words of the sentences, so it is a sample. `docs/architecture.md:681` speaks of an archived work item's pull request and stays true.

```text
docs/architecture.md:576, the end of the sentence that opens "The daemon then reads each open pull request":
and keeps no agent and no hold on the Mac for it. A check of it that runs keeps the daemon itself for a time ([Overall layout](#overall-layout)).

docs/architecture.md:576, the sentence that opens "It reads one at most once each 30 seconds":
It reads one at most once each 30 seconds while a check of it runs, once more after the last one ended, and while GitHub's head is not the commit the daemon pushed, and at most once each 5 minutes otherwise. A client's hello, the person's refresh and the daemon's last reads before it ends by itself read each one at once.

docs/architecture.ko.md:576, the same two:
그 일로 에이전트도 Mac을 깨워 두는 잠금도 두지 않습니다. PR의 검사가 도는 동안에는 데몬 자신이 얼마간 남습니다([전체 구성](#전체-구성)).
PR 하나는 검사가 하나라도 도는 동안과 마지막 검사가 끝난 뒤 한 번 더, 그리고 GitHub의 head가 데몬이 올린 커밋이 아닌 동안에는 많아야 30초에 한 번, 그 밖에는 많아야 5분에 한 번 읽습니다. 클라이언트의 인사와 사람의 새로 고침, 데몬이 스스로 끝나기 전의 마지막 읽기는 PR마다 곧바로 읽습니다.
```

```aicd
verdict: fixed 104aa17b6
answer: The two sentences in both editions, read against `PullRequestSubject.waitAfter` and `WatchWaits.soon`. The record's text for the times left out a read at a head that is new to the watch and a merge Owlery asked whose end no read has said, both read again after 30 s, so the rule names them, and it says that a read GitHub did not answer is made again after five minutes. The search prints two lines now, the look of an unfollowed branch and the archived work item's read, which stand; the second also names the daemon's last read, which makes that one due too. The comments on the two times in `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/daemon/daemon.ts` said the old rule and are corrected. Both nits are taken: the row `checks` says "or waits to, for a runner or for a person's approval", and the changelog names a check that waits for an approval. The changelog's limit on a push of a step that then failed is gone, since the read before the end finds that head too. The changelog and `user-flow.md` also said that the process ends a minute after the last agent with no look before it, and say it now.
location: `docs/architecture.md`, `docs/architecture.ko.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a check that runs beside one that failed keeps the daemon (`apps/desktop/src/daemon/watch-waits.ts:17`). Round 1's probe, run again, saw no exit within 15 s with `lint` failed and `build` running, and the failure of `build` was told. The one more read was seen to find a job that GitHub lists only after the one it needs had ended.

```aicd
confirms: round-1#2
```
What holds: a last read that GitHub does not answer is made again (`apps/desktop/src/daemon/stay.ts:48`). On the built daemon of the target, with an idle wait of 1 s, the network came back after 3.5 s and the daemon ended with `idle`. With no network it ended after 6.3 s with `wait limit`.

```aicd
confirms: round-1#3
```
What holds: both dialogs say what can be cut (`apps/desktop/src/renderer/view/removal.ts:243`, `:249`). The sentence is true with nothing under way, since it says "If", with a creation under way, which is gone afterwards, and with a commit, a merge or a published draft, which can have ended or not, so "check it afterwards" is the right act. With sessions listed, the first sentence speaks of them and this one of everything else.

```aicd
confirms: round-1#4
```
What holds: C11, S17, H2, the row `act` and the judgment of 2026-12-28 read as the build does. The search prints S17 alone, which now names the field.

```aicd
confirms: round-1#5
```
What holds: with the two reads of the hello swapped, the case added in `apps/desktop/test/daemon-prerequisites.test.ts` failed with "expected true to be undefined".

What matched: the new shape holds against H2 and the issue, but for finding 1. `checksRun` reads the list, which holds a running check in every state but the one with 50 failed ones. `soon` and `WatchWaits.read` decide by one function, `ended`, so the time of the next read and the wait cannot part.

What matched: the daemon still ends. Only `LAST_READS` reads in a row are made past the limit, each at most ten minutes, and a read that took its ten minutes is the last. The count begins again only where two idle waits passed on the system's clock between two reads, an idle wait apart. That takes a sleep, so a Mac that is awake and offline ends the daemon about five minutes after the first of those reads. A closed laptop with no network can hold the process longer than six hours and some minutes, asleep but for its short wakes, as H2 says.

What matched: the merge by hand lost nothing. `waits.sent` stands in `apps/desktop/src/daemon/daemon-pull-request-stage.ts:151` after the store and before the stage's end, handed in through the stage's uses, and in `apps/desktop/src/daemon/daemon-open-pull-request.ts:219`. A bring-up's merge of the base is pushed by that same stage, so it is told too. A word by word comparison of `daemon-pull-request.ts` with the base's shows this work's changes and new line ends in one comment, and no word lost.

What matched: the stay beside what #2016 added.

- The hold `unread` after an hour of failed reads is a sentence of the merge and no wait. A failed read keeps the list, so a check that ran keeps the daemon to the six hours, and a pull request at rest keeps none.
- A merge in GitHub's queue lists no running check of the head, so it keeps no daemon. That is the row `merge`, which phase 2 builds, and the changelog says so.
- A run GitHub starts only after an approval lists no check and keeps no daemon. A job that waits for an environment's approval is listed and not completed, so it reads `pending` and keeps the daemon for up to six hours, as does a commit status that waits for a person. H2 holds, since the bound is what ends a wait that never ends. The row `checks` says "a check runs" and does not name this state, which is a row of *Nits*. Staying is of use there: once somebody approves on GitHub, the check runs, and its failure is told.

What matched: the calls to GitHub. One read of a pull request is one `gh pr view`, which GitHub counted as one of the 5,000 GraphQL points an hour of the login. Ten open pull requests with a check that runs in each make 1,200 such reads an hour, about a quarter of the limit, with a window or without. Where a head carries the commit status `inspection` as passed, a read makes one REST call more, 1,200 of the 5,000 REST calls an hour. Where two checks share a name, and where the base names a check that runs the suite, it can make one GraphQL call more for each, so 3,600 points at the most. The fix makes this no higher than ten pull requests with only running checks were before it. New is that one with a failed check beside a running one costs 120 reads an hour and not 12.

What matched: the fixes touch seams, and their cases hold them: the reads in a row, the count begun again, the unsettled build and the one more read each have a case that fails without them, by the close blocks' word and by reading.

Cases that drive another program:

- `apps/desktop/test/daemon-stay.test.ts` "stays while a check still runs beside one that failed" and "reads the checks once more soon after the last of them ended": each change of what GitHub lists stands on the read before it, shown reached by the count of the stand-in's reads or by the stored checks; the reads of the exits and the notices stand on the daemon's request to exit, shown reached by its wait
- `apps/desktop/test/daemon-stay.test.ts` "stays after %s sent a head to the pull request, until two reads of it find no check": the count of the reads stands on the exit, shown reached by its wait
- `apps/desktop/test/daemon-stay.test.ts` "reads again where GitHub does not answer the last read" and "ends at the limit once GitHub answered none of the last reads": the answer and the clock change on two reads that failed, shown reached by the count of the stand-in's reads and by `lastRead`; the exits stand on the daemon's request, shown reached by its wait
- `apps/desktop/test/daemon-prerequisites.test.ts` "answers a hello with no change under way while a build only waits": the hello stands on the end of the queue of changes and of the hold's turn, shown reached by the waits for both; "keeps a daemon with no client and nothing at work while a build waits": the merge stands on two reads that failed, shown reached by their count
- `apps/desktop/test/daemon-pull-request.test.ts`, the case with the one more read: what follows stands on the end of the wait, shown reached by the wait for no wait left
- none in `apps/desktop/test/stay.test.ts` and `apps/desktop/test/view-removal.test.ts`: values alone; `apps/desktop/test/prerequisites-turn.test.ts`: the hold's own class over git and a stand-in the case awaits

The two commands' lines, each judged. `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed two:

One subject: `apps/desktop/test/daemon-prerequisites.test.ts` holds the cases of the hold of builds as a daemon runs it, and what was added is of that hold.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` holds the cases of the watch, and gained one wait and its comment.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed eight, each `paired`, and every case stands:

- `acts.test.ts:64` with `:76`: a change is said and a read is not, so each fails where the other passes.
- `stay.test.ts:37` with cases of other constants: it alone holds the six hours.
- `view-removal.test.ts:249` with `:257`, printed for the bodies and for the titles: one is the restart's dialog, the other the complete quit's, and each has words of its own.
- `stay.test.ts:16` with `chain-start-refusal.test.ts:130`, `cut-files-merge.test.ts:208`, `left-steps.test.ts:180` and `left-steps.test.ts:285`: the four share the title `%s` of a table and no fact.

## Nits

| What differs | Location |
|---|---|
| The row says that a check runs, and the build counts one that waits to run too: for a runner, or for a person's approval on GitHub. "of which a check runs or waits to, for a runner or for a person's approval" says it | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md:82` |
| The list of limits names a build that only the person can free, and not a check that waits for a person's approval on GitHub, which keeps the process for the six hours too | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md` *What to know* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite, the lint and the typecheck pass at this tree | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md` *Not verified* | the orchestrator's broad run |
| How the two dialogs look with the longer sentence, since the round opened no window | `apps/desktop/src/renderer/view/removal.ts:243` | the orchestrator's screenshot run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_push.test.ts`, a push by the person's press, then a quit, idle wait 1 s | exit `idle` after 990 ms, no read since the push, the stored head the old one |
| the same file, a push by git outside Owlery | exit `idle` after 987 ms, no read since the push |
| the same file with finding 1's fix | no exit within 6 s, the stored head the pushed one |
| `node scripts/test-in-electron.mjs test/daemon-stay.test.ts test/daemon-stay-acts.test.ts test/daemon-notices-run.test.ts` with finding 1's fix | one case red, on the count of reads, 5 for 4; the rest passed |
| `node scripts/test-in-electron.mjs test/test_tmp_checks.test.ts`, round 1's probe | one failed and one running: no exit within 15 s; the second failure told; a job listed after the one it needs: no exit within 15 s |
| `PROBE=wake,wakeback node scripts/test-in-electron.mjs test/test_tmp_real.test.ts` on the built daemon | no network: ended after 6.3 s with `wait limit`; network back after 3.5 s: ended after 6.3 s with `idle` |
| `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts -t "answers a hello with no change"` with the hello's two reads swapped | red, "expected true to be undefined" |
| `gh pr view` with the watch's fields on two pull requests, `GH_DEBUG=api` | one GraphQL request each; the login's used points went from 111 to 112 between the two |
