# Review round 1: 1798318088-the-background-work-stays-while-a-check-runs

```aicd
target: 8f8231e366ec51dbe9cebdba8a4b8b5b8257d6e9 against origin/release/next
```

This is the finding round of phases 1 and 3, the first pull request of #2049. Phases 2, 4 and 5 are not built, and nothing here is held against their absence.

The probes ran real daemons from a clone at the target. `<scratch>` is this round's scratch folder, and the probe files `test_tmp_real.test.ts` and `test_tmp_checks.test.ts` stand there and not in the branch.

## Findings

### 1. The background process ends while a check still runs, once another check of the same pull request has failed

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/watch-waits.ts:30`, `apps/desktop/test/daemon-stay.test.ts`, `apps/desktop/test/stay.test.ts:36`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md:82`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_checks.test.ts` at the target; read `apps/desktop/src/daemon/pull-request-checks.ts:157`, `apps/desktop/src/shared/protocol-github.ts:131`
```

Why it matters: a person quits Owlery while a lint check has failed and the tests still run. The background process ends a minute later, though the tests run on. When the tests fail, nobody is told.

`checksOf` (`apps/desktop/src/daemon/pull-request-checks.ts:157`) gives `failed` as soon as one check failed, whatever the others do. `WatchWaits.waits` asks for `pending` alone, so such a pull request is no wait. In the probe the store held `lint` as `failed` and `build` as `pending`, and the daemon asked to exit with the cause `idle` 990 ms after its client left, with an idle wait of 1 s. With the idle wait out of the way, the same daemon told "Check failed: build" when the second check failed, so the end of the daemon is all that keeps the person from hearing of it.

Four sentences promise the stay. The first *Done when* item of #2049 says that a daemon stays "while a pull request it watches has checks that run". S1 of `frame/design.md` ends the stay "When a read finds no check running". `docs/architecture.md:34` and `docs/architecture.ko.md:34` say that the daemon stays while checks run on a pull request it follows. `changelog.md:7` says "the background process stays until they have ended". The row `checks` of H1 is where the frame lost it: it says "whose checks read `pending`", which the store's field does not say of this state. No case holds the state: `apps/desktop/test/stay.test.ts:38` gives `failed` alone, with no list beside it.

The fix below reads the list the store already holds. The daemon keeps 50 checks at most, the failed ones first and then the pending ones, so the fix misses a running check only where 50 or more have failed. In that state the watch reads GitHub every five minutes and not every 30 seconds (`apps/desktop/src/daemon/daemon-pull-request.ts:547`), as it does with the window open today, so the second failure is told up to five minutes late. The fix leaves that as it is.

In a second clone the case below fails at the target, with the exit `idle` where none may come, and passes with the fix.

```ts
// apps/desktop/src/daemon/watch-waits.ts
/** Whether a check of the pull request runs, as the watch last read it: `checks` reads `failed` as soon as one check failed, while others can still run, so the checks it lists are read too. */
function runs(pullRequest: Pick<PullRequest, "checks" | "list"> | null): boolean {
  return pullRequest !== null && (pullRequest.checks === "pending" || pullRequest.list.some(({ state }) => state === "pending"));
}
// the constructor's parameter
constructor(private readonly followed: () => readonly { item: { id: number; pullRequest: Pick<PullRequest, "checks" | "list"> | null } }[]) {}
// waits()
return this.followed().flatMap(({ item }) => (runs(item.pullRequest) || this.sentUnread.has(item.id) ? [{ is: "checks" as const, workItemId: item.id }] : []));

// apps/desktop/test/stay.test.ts: `followed` gives each pull request a `list` too, and one row holds `failed` with a pending check in its list.

// apps/desktop/test/daemon-stay.test.ts
it("stays while a check still runs beside one that failed, and tells the second that fails (S1)", async () => {
  const s = await stood(openWork, {}, [["lint", "FAILURE"], ["build", null]]);
  expect(s.stored()?.checks).toBe("failed");
  await s.leaves(s.c);
  await s.readsOn();
  await pause(NO_EXIT, "no exit while a check runs");
  expect(s.exits).toEqual([]);
  s.lists([["lint", "FAILURE"], ["build", "FAILURE"]]);
  await until(() => (s.exits.length > 0 ? true : undefined), "the daemon's own request to exit");
  expect([s.exits, s.program.said()]).toEqual([["idle"], [[FAILED]]]);
});

// frame/design.md, the row `checks` of *The waits*
// "A work item the watch follows stores an open pull request of which a check runs, also where another of its checks failed already, or whose head Owlery sent with no read of the watch answered since"
```

```aicd
verdict: fixed 505f439b8
answer: Not the round's fix alone. `checksRun` reads the list, so a check that runs counts beside a failed one, one that waits for a runner and one run again are `pending` there, and the watch reads such a pull request every 30 s and not every five minutes. A read that finds nothing running after a check that ran, after a head just sent or at another head owes one more read 30 s later, and the wait stands until it has answered, which takes the job that `needs:` another and a check GitHub does not list yet. `7db9bba1d` dropped the read of the field `checks`, which a mutant showed to add nothing. Left: a running check is missed where 50 or more failed, since the store keeps 50 with the failed ones first. On the built daemon with one check failed and one running, reads came at 0, 30, 60 and 90 s, and the daemon ended a second after the read at 90 s, the last check having failed at 40 s. The changed statement of a read's end made one case of `apps/desktop/test/daemon-pull-request.test.ts` red, and `9d3aefe20` has it wait for the one more read. Mutants that survived: the read of `checks` (dropped) and the guard of a read GitHub did not answer (a case added in `apps/desktop/test/stay.test.ts`, red on it). Cases that drive another program: `apps/desktop/test/daemon-stay.test.ts` "stays while a check still runs beside one that failed": the change of what GitHub lists stands on four further reads, shown reached by the count of the stand-in's reads; "reads the checks once more soon after the last of them ended": each change stands on the read before it, shown reached by the stored pull request; `apps/desktop/test/daemon-pull-request.test.ts` "reads the pull request at a client's hello": the count of the calls stands on the end of the watch's wait, shown reached by the wait for it; none in `apps/desktop/test/stay.test.ts`: values alone
location: `apps/desktop/src/daemon/watch-waits.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/test/daemon-stay.test.ts`, `apps/desktop/test/stay.test.ts`, `apps/desktop/test/daemon-pull-request.test.ts`
```

### 2. A Mac that wakes past the six hours before its network is back ends the background process at once, and the check that failed meanwhile is told to nobody

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/daemon-clients.ts:622`, `apps/desktop/src/daemon/daemon-clients.ts:586`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md:74`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/changelog.md:20`
evidence: executed `PROBE=wake node scripts/test-in-electron.mjs test/test_tmp_real.test.ts` at the target
```

Why it matters: a person quits Owlery in the evening while a check runs, closes the laptop, and opens it the next morning. The six hours have passed. The daemon's timer fires at the wake, which can be before the network is connected again. The last read then gets no answer, the wait stands as it was, and the daemon ends within that second. The check failed hours ago and no notification says so.

In the probe a real daemon with an idle wait of 1 s followed a pull request whose check ran. Its clock moved on by six hours and one minute, and the next `gh pr view` failed once with "error connecting". The daemon ended 1.1 s later with the cause `wait limit`. The stand-in would have answered the following read.

S12 promises "A check that ended meanwhile is told", and `changelog.md:20` says "Owlery looks again at the wake, also where the six hours have passed by then". H2 says "A read GitHub does not answer leaves its wait standing", and ends the daemon where a wait still stands. The frame does not say which of the two holds where the read at the wake gets no answer. How soon a Mac's network is back after a wake was not measured in this round.

```text
The choice the frame leaves open: what the daemon does where the last read of a wait got no answer.

(a) It is no last read. The daemon waits one more idle wait and reads again, and ends at the first last read that every wait answered, or after a small number of such tries, for instance ten, which is about ten minutes. This keeps S12 and stays bounded. A case would fail the read at the limit once and then answer it with a failed check, and expect the notice and the cause `idle`. A second case would fail every read and expect `wait limit`.
(b) It stays as built. Then S12, `changelog.md:20` and the sentence of docs/architecture.md:34 and docs/architecture.ko.md:34 that opens "At their end the daemon reads the pull requests and the builds once more" also say that the daemon ends where GitHub does not answer that one read, as at a wake with no network yet.
```

```aicd
verdict: fixed 505f439b8
answer: Choice (a). A wait says `unsettled` where GitHub did not answer its last read, or the fetch of a build's base failed, and past the six hours the daemon then waits a minute and reads again, six reads in a row at most (`LAST_READS`), and ends at an answer or at the sixth. Reads are counted, not minutes, and the count begins again where two idle waits or more passed on the system's clock since the read before, which is a sleep in between: the power log of this machine shows a closed laptop waking for 2 to 45 s several times an hour, and those wakes would use up the six. A sleep itself was not run. The bound stands in H2, S12, C6 and `## Rule changes`, in both editions of the policy, in `changelog.md` and in `user-flow.md`. The round's wake probe on the built daemon, with an idle wait of 1 s: with the network back after 3.5 s it ended with `idle`, and with none it ended after 6.6 s and 6 reads with `wait limit`. The mutant that survived, a failed fetch of the base counted as an answer, is red on what `7db9bba1d` adds to `apps/desktop/test/prerequisites-turn.test.ts`. Cases that drive another program: `apps/desktop/test/daemon-stay.test.ts` "reads again where GitHub does not answer the last read" and "ends at the limit once GitHub answered none of the last reads": what GitHub answers and the clock change on the reads before them, shown reached by the count of the stand-in's reads and by the daemon's count of its last reads; `apps/desktop/test/daemon-prerequisites.test.ts` "keeps a daemon with no client and nothing at work while a build waits", its third row: the merge stands on two reads GitHub did not answer, shown reached by their count; none in `apps/desktop/test/prerequisites-turn.test.ts`: the hold's own class over git the case runs itself
location: `apps/desktop/src/daemon/stay.ts`, `apps/desktop/src/daemon/daemon-clients.ts`, `apps/desktop/src/daemon/daemon-prerequisites.ts`, `apps/desktop/test/daemon-stay.test.ts`, `apps/desktop/test/daemon-prerequisites.test.ts`, `apps/desktop/test/prerequisites-turn.test.ts`
```

### 3. "Restart Daemon…" says that work items stay as they are while it cuts one that is being made

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/removal.ts:243`, `apps/desktop/src/renderer/view/removal.ts:249`, `apps/desktop/test/view-removal.test.ts:252`, `apps/desktop/test/view-removal.test.ts:260`
evidence: executed `PROBE=cut node scripts/test-in-electron.mjs test/test_tmp_real.test.ts` at the target, `git grep -n "stay as they are" 8f8231e36 -- apps/desktop/src apps/desktop/test docs`; read `apps/desktop/src/renderer/view/connection.ts:19`
```

Why it matters: a person asks for a work item whose setup hook is slow, quits, updates Owlery and opens it. This work now keeps the older background process, so the status line says: "Owlery's background process is from another build. Choose "Restart Daemon…" from the menu to replace it." The person does what it says. The dialog lists no session and says "Work items, their folders and their branches stay as they are." They confirm, and the work item is gone with no word.

In the probe a creation waited in a 20 s hook. The daemon's answer to a second hello held `changing: true`, no session and no headless session, so the dialog has nothing to list. After the signal that "Restart Daemon…" sends, the daemon ended in 3086 ms. The work item was in no store, and no worktree and no branch of it was left.

`changelog.md:27` and `trail/phases/phase-3.md` *Limits* name the fact, but the person reads the dialog and not the changelog. The sentence stood before this work. What the work adds is a state in which the window itself sends the person to that dialog while an act runs. "Quit Owlery Completely…" shows the same sentence. The search printed those two sentences, their two cases, and lines of other subjects.

```ts
// apps/desktop/src/renderer/view/removal.ts, the end of `says` for the restart and for the quit alike,
// and the same text in the two cases of apps/desktop/test/view-removal.test.ts
"Something you pressed that Owlery has not finished yet, such as a work item it is making, can be cut and is then to be pressed again. Every other work item, its folder and its branch stay as they are."
```

```aicd
verdict: fixed 5d16680cb
answer: Both dialogs say "If Owlery is in the middle of something, such as making a work item, that can be stopped before it is done, so check it afterwards. Every other work item, its folder and its branch stay as they are." The round's words had the person press again, which is wrong where GitHub had already published a draft or merged. The window is not told whether an act is under way, so the sentence holds in both states and no read was added. `505f439b8` says it in the policy's rule on the menu in both editions. The search "stay as they are" still prints the two sentences and their two cases, now as "every other", and lines of other subjects. Cases that drive another program: none in `apps/desktop/test/view-removal.test.ts`: values alone
location: `apps/desktop/src/renderer/view/removal.ts`, `apps/desktop/test/view-removal.test.ts`
```

### 4. Rows of the frame that phase 2 builds from say what the build no longer does

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/plan.md:69`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/plan.md:19`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md:59`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md:74`, `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md:86`
evidence: executed `git grep -n -E 'no message and no|nothing new is sent|a turn of the watch; a read' 8f8231e36 -- agentory/threads/1798318088-the-background-work-stays-while-a-check-runs`; read `apps/desktop/src/daemon/daemon-clients.ts:586`, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/daemon/acts.ts`
```

Why it matters: phase 2 is built from H1 and H2, by a crafter that has not seen this build. The row `act` of H1 still counts a turn of the watch and a read of a release's close as waits. A crafter who follows it puts the close's read among the waits of the six hours, and the daemon then ends with "wait limit" or reads everything twice, which is the defect `trail/phases/phase-3.md` *Departures from the frame* describes. The row of *Judgments of the run* at `frame/plan.md:69` says that C11 and S17 do not hold the new field, and both still say that the work adds none.

The build is right in each of these, as *Confirmations* says. The rows are what is to change. The search is on the words of the rows, so it is a sample.

```text
frame/plan.md, C11:
| C11. The stay keeps its state in memory and adds no stored field. A daemon with a change under way says so in its answer to a hello, by the optional field `changing` | A daemon that is cut forgets how long it stayed | chosen: the next daemon reads each wait anew, and builds of two ages need nothing of each other, since the field may be absent (S14, S17) |

frame/plan.md, the row of 2026-12-28 on the replacement, its second cell from "That daemon":
That daemon says so in its answer to a hello, by the field `changing` of C11 and S17, and it is replaced at a later load

frame/design.md, S17:
| S17 builds of two ages | Given a window of an earlier build connected to this daemon, then nothing new is sent to it but the optional field `changing` of the answer to its hello, which it does not read. Given this app beside a daemon an earlier build started, then that daemon ends after its idle wait as it does at the commit read, and is replaced at a load as before, since it sends no `changing` | a case of `apps/desktop/src/main/daemon-client.ts`, and read in the build (`frame/plan.md` C11) |

frame/design.md, H2, after "It judges the waits after those reads have ended":
or after they have had as long as one git of the daemon's may run, ten minutes

frame/design.md, the row `act` of *The waits*, its second cell from the start to "or what a person's press began":
One of these is under way: a turn of the hold of builds; a commit Owlery makes; or what a person's press began
and at the cell's end:
A turn of the watch and a read of a release's close are no waits: the daemon lets one that is under way end before its exit, once for an exit, and then judges the waits again
```

```aicd
verdict: fixed 1a4959dd5
answer: C11, S17, H2, the row `act` and the judgment of 2026-12-28 on the replacement read as the build holds them, and H2, the row `checks`, S1, S2, S12, C6 and the first row of `## Rule changes` hold what findings 1 and 2 changed, so phase 2 builds the waits `merge` and `release` with `unsettled`. The search still prints S17 alone, whose row now names the one new field. Both nits are taken: the empty row of *Judgments of the run* is gone, and S9 names the press that publishes a draft release. The builder wrote these rows on the orchestrator's order and no framer's fold stands behind them.
```

### 5. No case fails where an update stops replacing a background process that only waits for a build

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-prerequisites.test.ts`
evidence: executed `agentic mutate` over `apps/desktop/src/daemon/daemon-clients.ts:266` with four test files, and the case below at the target and with the same break
```

Why it matters: S16 and the changelog promise that an update replaces a background process that only waits. A hello itself has the hold of each waiting build read again, and that read runs in the queue of the repository's changes, which counts as an act. So the daemon reads `changing` before it starts the hello's reads (`apps/desktop/src/daemon/daemon-clients.ts:266`). Where a later edit swaps the two lines, a daemon with one waiting build answers every hello with `changing: true`. The app then never replaces it at a load, and the person sees "from another build" after each update until the build starts.

The code is right today. With the two lines swapped, all 52 cases of `daemon-stay-acts.test.ts`, `daemon-prerequisites.test.ts`, `daemon-stay.test.ts` and `daemon-publish-draft.test.ts` passed. The case below passes at the target and fails with the swap, "expected true to be undefined".

```ts
// apps/desktop/test/daemon-prerequisites.test.ts, before the case "keeps a daemon with no client and nothing at work while a build waits"
it("answers a hello with no change under way while a build only waits, though the hello itself has the hold read again (#2049, S16)", async () => {
  const { adapter } = noted(framesAfterFirst());
  const { c, daemon, handMany, connects, still, turned } = await handing(adapter);
  const [first = 0, second = 0] = await handMany("inspection", "pull-request", [FIRST.number, SECOND.number]);
  await restsOn(c, second, "The build waits for the work it is built after: #7 (First work) has not merged into `main`.");
  await c().until(() => (c().workItem(first)?.pullRequest?.state === "open" ? true : undefined));
  await until(() => (daemon()["chains"].size === 0 ? true : undefined), "the end of both chains' runs");
  await still();
  await until(() => (daemon()["changes"].underWay() === undefined ? true : undefined), "the end of what the daemon's start queued");
  await turned();
  const later = await connects();
  expect((await later.message("ready")).changing).toBeUndefined();
});
```

```aicd
verdict: fixed 505f439b8
answer: The round's case is added with S16 in its title. It passes, and `agentic mutate` with the read of `changing` moved after the hello's reads turned it red. Cases that drive another program: `apps/desktop/test/daemon-prerequisites.test.ts` "answers a hello with no change under way while a build only waits": the hello stands on the end of what the daemon's start queued and of the hold's turn, shown reached by the waits for both
```

## Confirmations

What matched: the daemon never stays for good. The six hours count from `workedAt`, which `checkIdle` alone moves and only where the daemon has stopped being at work (`apps/desktop/src/daemon/daemon-clients.ts:541`). A read of the watch, a wait that ends and a wait that begins do not move it. A repository and a worktree deleted from disk while a check ran kept the daemon to the limit and no longer.

What matched: a build that waits starts with no window once its prerequisite merged, and holds the daemon until its chain is over. The cases of `apps/desktop/test/daemon-prerequisites.test.ts` take both ways, a turn of the hold and the last read at the limit.

What matched: no act is lost by a client that leaves. Three creations were queued behind a 4 s hook and the client's process was ended. All three were stored with their worktrees, and the daemon then ended with `idle`.

What matched: `apps/desktop/src/daemon/acts.ts` counts every press. Each kind of `ClientMessage` was read against its handler. Each kind in `ANSWERS_THE_WINDOW` serves a window alone, and each kind left out of it answers its `requestId` or an `error` on every path, also where the act throws. A second answer or an unknown id ends nothing twice, so the count cannot fall below what is under way, and presses that overlap each hold their own mark.

What matched: a daemon that stays asks GitHub and git for no more than it does with a window. In three minutes with no window the daemon made one `gh pr view` and three git reads for each turn of the watch, a turn every 30 s, and nothing else. In two minutes with a window it made the same number for each turn, and beside them the 3 s read of the branches and one GraphQL call that the window needs.

What matched: the first departure, the field `changing`, holds. Without it an app of another build would replace the daemon under a creation. An older app ignores the field, and a daemon that lacks it is judged as before. The app keeps such a daemon at that load and replaces it at a later one.

What matched: the second departure, the watch's turn and the close's read held apart from the waits, holds. Each is awaited once before an exit, and the waits are judged again after it.

What matched: the third departure, the bound of ten minutes on the last read, holds. Without it a change that never ends would hold the daemon behind the queue of its repository for good.

What matched: the fourth departure, the case of a published draft in place of an opened release, holds. Both presses are held by the same mark, `Acts.pressed`, and an opened release goes on into chains that keep the daemon for another reason.

What matched: the choices left to the build (the names, the cause `wait limit`, the option `now`, the file `watch-waits.ts`) change nothing a person meets.

What matched: no sentence of `changelog.md`, `user-flow.md`, `docs/architecture.md` or `docs/architecture.ko.md` promises a stay for a merge that waits for anything but a running check, or for a release's close. The two editions of the policy say the same.

What matched: the work touches seams, and its cases hold them but for the ones findings 1 and 5 name. The phase records name each break the build made and the run that turned red on it.

Cases that drive another program:

- `apps/desktop/test/daemon-stay-acts.test.ts` "finishes a creation whose hook outlasts many idle waits", "waits a whole idle wait after a change ended", "ends at the limit where an act has no end", "finishes a change of a repository that no press waits for" and "finishes the commit of a person's word": the client's leaving stands on the hook having begun, shown reached by `hook.reached()`; the read of the store, of the worktrees and of the commits stands on the act's end, shown reached by the wait for the daemon's own request to exit
- `apps/desktop/test/daemon-stay-acts.test.ts` "ends only once %s has ended": the client's leaving stands on the remote's half of git being held, shown reached by the wait for the file it writes; the read of the release stands on the end of that read, shown reached by the wait for the exit
- `apps/desktop/test/daemon-publish-draft.test.ts` "is finished by a daemon whose client left while GitHub was still asked": the client's leaving stands on the publish's call of `gh`, shown reached by the wait for one recorded call; the read of the calls stands on the exit, shown reached by its wait
- `apps/desktop/test/daemon-stay.test.ts`, each case: a change of what GitHub lists stands on the read before it, shown reached by the count of the stand-in's reads or by the stored pull request; the read of the exits stands on the daemon's request, shown reached by its wait
- `apps/desktop/test/daemon-client.test.ts` "keeps a daemon of another build that says a change is under way": the load stands on the stand-in daemon listening, shown reached by the port `standingIn` waits for; the read of the signals stands on the load's end, which is awaited
- `apps/desktop/test/daemon-prerequisites.test.ts` "keeps a daemon with no client and nothing at work while a build waits" and "ends at the limit a daemon whose build waits behind a change": the merge stands on the hold's read after the restart, shown reached by the count of the issue's reads and by `turned()`; the read of the chain stands on the build in the store and on the exit, shown reached by their waits
- none in `apps/desktop/test/acts.test.ts`, `apps/desktop/test/change-queue.test.ts`, `apps/desktop/test/stay.test.ts`, `apps/desktop/test/daemon-client-reads.test.ts`, `apps/desktop/test/stop-record.test.ts`: values and promises in the case's own process; `apps/desktop/test/prerequisites-turn.test.ts`: the hold's own class over git the case runs itself; `apps/desktop/test/chain-start.test.ts`: one option of a daemon; `apps/desktop/test/daemon.test.ts`: a comment; `apps/desktop/test/daemon-notices-run.test.ts`: a helper moved to `apps/desktop/test/open-pull-request-world.ts`; `apps/desktop/test/open-pull-request-world.ts`: the answers of the stand-in for `gh`

The two commands' lines, each judged. `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed two:

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the watch of the pull requests alone, and this work put its waits in a file of their own.

One subject: `apps/desktop/test/daemon-prerequisites.test.ts` holds the cases of the hold of builds as a daemon runs it, and the two new cases are of that hold.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed five, each `paired`, and every case stands:

- `apps/desktop/test/acts.test.ts:64` with `:76`: the first holds that a change under way is said, the second that a read under way is not, so each fails where the other passes.
- `apps/desktop/test/stay.test.ts:29` with the cases of other constants: it alone holds the six hours of `STAY_LIMIT_MS`.
- `apps/desktop/test/stay.test.ts:15` with `cut-files-merge.test.ts:207`: the two share the title `%s` of a table and no fact.
- `apps/desktop/test/stay.test.ts:15` with `left-steps.test.ts:180`: the same.
- `apps/desktop/test/stay.test.ts:15` with `left-steps.test.ts:285`: the same.

The table at `apps/desktop/test/acts.test.ts:25` names two kinds no message has, `answerQuestion` and `saveUnsavedEdit`. The case holds what it says for any kind outside the list, so this is no finding.

## Nits

| What differs | Location |
|---|---|
| The first row of the table is empty | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/plan.md` *Judgments of the run* |
| S9 names a case of a press that opens a release, and the build's case is of the press that publishes a draft, as `trail/phases/phase-3.md` says | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/frame/design.md:51` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite, the lint and the typecheck pass at this tree. `gaps.md` labels them unverified, and that label is honest | `agentory/threads/1798318088-the-background-work-stays-while-a-check-runs/gaps.md` *Not verified* | the orchestrator's broad run |
| Whether GitHub ever answers with every listed check ended while a job that needs one of them is not listed yet. Where a read falls there, the daemon ends a minute later, since its next read is five minutes away. In one run of `check` the later jobs were created in the same second as the one they need ended, so the gap is under a second there | `apps/desktop/src/daemon/watch-waits.ts:30` | a run on the real path, if the orchestrator takes one |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_checks.test.ts`, one check failed and one runs, idle wait 1 s | the daemon asked to exit with `idle` after 990 ms while `build` was still `pending` in the store |
| the same file, the second check fails while the daemon is kept by a long idle wait | "Check failed: build" was handed to the program for notifications |
| the same file, a read between the end of the only check and the listing of the next one | the daemon asked to exit with `idle` after 1022 ms, with `passed` in the store |
| `node scripts/test-in-electron.mjs test/daemon-stay.test.ts -t "beside one that failed"`, the case of finding 1 | at the target red, "expected [ 'idle' ] to deeply equal []"; with the fix green |
| `agentic mutate src/daemon/daemon-clients.ts`, `changing` read after `readOutside`, over the four test files finding 5 names | survived: 52 passed. A second break of the same command, a press sent before its client's `ready` handed past the acts, was stopped before it ran, since the machine was taken |
| `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts -t "answers a hello with no change"`, the case of finding 5 | at the target green; with the same swap red |
| `PROBE=wake node scripts/test-in-electron.mjs test/test_tmp_real.test.ts`, the clock six hours and a minute on, one read of `gh` fails | the daemon ended after 1.1 s with `wait limit` |
| `PROBE=kill`, the client's process ended while three creations are queued behind a 4 s hook | all three stored, their worktrees stand, and the daemon ended with `idle` 13.4 s later |
| `PROBE=cut`, SIGTERM while a creation waits in a 20 s hook | `changing: true` before it, the daemon ended after 3086 ms, and nothing of the work item was left |
| `PROBE=hang`, a `git worktree list` that never ends, the clock past six hours | the stop line with `wait limit` was written and `daemon.json` removed, and the process still ran 40 s later |
| `PROBE=gone`, the repository and its worktrees deleted while a check runs | the daemon stayed as last read, and ended at the limit with `wait limit` |
| `PROBE=cost`, the build's own times, three minutes with no window and two with one | with no window 6 `gh pr view` and 18 git reads; with a window 4 and 12 for the watch, and beside them 40 reads of the branches and one GraphQL call |
