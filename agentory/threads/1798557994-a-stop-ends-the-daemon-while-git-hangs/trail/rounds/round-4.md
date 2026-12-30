# Review round 4: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: 4ea2aed69, fixes 9bef3935c..37582dfe8
```

The round answers round 3's four findings and reads phase 3 for the first time: `5c14becd1`, `ed11932e4` and `9b87b388f`, with the frame, the closing memo, the release note and `user-flow.md` as the target holds them. The base `f52412a1f` is merged in. `<run>` below is `node scripts/test-in-electron.mjs` in `apps/desktop`. `<clone>` is a clone at the target, and `<broken>`, `<wide>` and `<mended>` are copies of it: one with the breaks named in *Probes*, one with the check of the parent taken out of the listing, and one with finding 1's repair. `<electron>` is the installed Electron, run as Node, and `<probe>` the round's folder of probes.

Carried from the rounds before and not read again: where each start of a git and of a `gh` stands, and what the close of the daemon waits for. Phase 3's record, the changelog and the frame's changed rows came on the screen in one message with the last of the code. The statement of the cases was made from the cases.

## Findings

### 1. A stop whose git never ends has no latest time any more, so the background process stands until a person ends it by hand

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/held-stop.ts:112`, `apps/desktop/test/stop-limit.test.ts:215`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md:91`
evidence: executed `RUN=long-target LATEST=14000 REMOVE_S=40 <electron> <probe>/new.js` and `RUN=long-round3 LATEST=14000 REMOVE_S=40 <electron> <probe>/old.js`, and with the repair `RUN=long LATEST=14000 REMOVE_S=25 <electron> <probe>/mended.js`
regression: round-3#1
recurs: round-3#1
```

Why it matters: the unit is `endHeld` in `apps/desktop/src/daemon/held-stop.ts`. The frame gave the second thread a latest time of 10 minutes and 30 seconds whatever git deletes. The fix of round 3's first finding asks before each step whether the first thread runs, and that question stands before the one on the latest time. So the latest time counts only for a first thread that a call holds, and the defect comes from the fix. The close's list of what the replaced comparison handled names the latest time for a held thread alone.

A first thread that runs waits for a git that deletes for as long as that git stands (`apps/desktop/src/daemon/under-way.ts#sinceDeletion`). It takes a git as gone at its exit alone, also after the SIGKILL of git's own limit (`apps/desktop/src/daemon/bounded-git.ts#begin`). A git that waits inside the system for a disk that fails or a network folder can stay past SIGKILL. `frame/grounding.md` F7 calls that unverified for every volume but the one it tried. Both threads then wait for good: the first for git, the second for the first. At round 3's target the second thread ended the process at the latest time.

A person meets it where they delete or archive a work item on such a disk and then quit or restart. The background process stays, holds the run folder, and Owlery does not open again until they end the process in Activity Monitor, which is the harm of #2156. The release note says that the process stays "at most about ten minutes" (`changelog.md:9`), and the frame's row of a git that deletes says that the wait "has a bound" (`frame/design.md`, *Cases left out*).

Run with the real `stopWithin`, `startHeldStop` and `commitRunner`, a removal that lasts 40 seconds and a latest time of 14 seconds in place of 10 minutes and 30: round 3's target ended the process after 15.4 seconds, and this target after 43, once the removal had ended. The case at `stop-limit.test.ts:215` pins the wait past the latest time.

The repair has the second thread wait for a first that runs no longer than to the latest time, and says in the log which of the two it was. With it the process of the same probe, over a removal of 25 seconds, ended after 15.2 seconds with "since a git that removes or makes a worktree did not end", and the act after a removal of 10.6 seconds was stored and the exit code 7 kept, as round 3's first finding asks:

```diff
--- a/apps/desktop/src/daemon/held-stop.ts
+++ b/apps/desktop/src/daemon/held-stop.ts
@@ -40,7 +40,7 @@ export interface HeldTimes {
   stillMs: number;
   /** How long after a git that deletes was last seen the process is ended, where a call holds the first thread. */
   deletedWaitMs: number;
-  /** How long after the stop began a process whose first thread a call holds is ended whatever git deletes. */
+  /** How long after the stop began the process is ended whatever git deletes and whether its first thread runs. */
   latestMs: number;
   /** How often a git that deletes is looked for again. */
   lookMs: number;
@@ -109,9 +109,12 @@ export async function endHeld({ beganMs, times, shared }: HeldStop, uses: HeldUs
   const since = (): number => now() - beganMs;
   const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
   /** How long until the first thread, where it does not run meanwhile, has not run for `stillMs`. */
-  const runs = (): number => Atomics.load(shared, 1) + times.stillMs - since();
+  const still = (): number => Atomics.load(shared, 1) + times.stillMs - since();
+  /** The same, and no longer than to `latestMs`: a git that no signal ends would have a first thread that runs wait for good. */
+  const runs = (): number => Math.min(still(), times.latestMs - since());
   const deletes = (children: readonly DaemonChild[] | null): boolean => children?.some((child) => child.deletes) === true;
   let ended: string[] | null = null;
+  let held = true;
   try {
     await wait(times.endMs - since());
     let [asked, seen] = [0, null as number | null];
@@ -130,6 +133,7 @@ export async function endHeld({ beganMs, times, shared }: HeldStop, uses: HeldUs
       if (seen === null || since() - seen >= times.deletedWaitMs || since() >= times.latestMs) break;
       await wait(times.lookMs);
     }
+    held = still() <= 0;
     Atomics.store(shared, 0, 1);
     if (children !== null) {
       const left = LIST_LIMIT_MS - (since() - asked);
@@ -137,7 +141,7 @@ export async function endHeld({ beganMs, times, shared }: HeldStop, uses: HeldUs
     }
   } finally {
     try {
-      uses.log(heldStopLine(process.pid, new Date(), { afterMs: since(), ended }));
+      uses.log(heldStopLine(process.pid, new Date(), { afterMs: since(), ended, held }));
     } finally {
       uses.kill();
     }
--- a/apps/desktop/src/daemon/stop-record.ts
+++ b/apps/desktop/src/daemon/stop-record.ts
@@ -50,9 +50,9 @@ export function stopLimitLine(pid: number, at: Date, { stopped, cut }: { stopped
  * which hold no argument and no path. `ended` is null where `/bin/ps` did not
  * give what the process had started.
  */
-export function heldStopLine(pid: number, at: Date, { afterMs, ended }: { afterMs: number; ended: readonly string[] | null }): string {
+export function heldStopLine(pid: number, at: Date, { afterMs, ended, held = true }: { afterMs: number; ended: readonly string[] | null; held?: boolean }): string {
   const also = ended === null ? " with what it had started not read," : ended.length === 0 ? "" : ` and ended ${ended.join(", ")},`;
-  return `the stop of owlery daemon ${String(pid)} was cut ${(afterMs / 1000).toFixed(1)} s after it began, since a call held the daemon's thread,${also} at ${at.toISOString()}`;
+  return `the stop of owlery daemon ${String(pid)} was cut ${(afterMs / 1000).toFixed(1)} s after it began, since ${held ? "a call held the daemon's thread" : "a git that removes or makes a worktree did not end"},${also} at ${at.toISOString()}`;
 }
 
 /** The line of a stop whose second thread did not start, with the name of why. */
--- a/apps/desktop/test/stop-limit.test.ts
+++ b/apps/desktop/test/stop-limit.test.ts
@@ -212,9 +212,16 @@ describe("the second thread of a stop", () => {
     expect([did.includes("ends 2 3"), did.at(-1)]).toEqual([true, "kill"]);
   });
 
-  it("leaves the process to its first thread for as long as that one runs, also past the latest time, and where it runs again after a reading (S10)", async () => {
+  it("ends the process at the latest time also where its first thread runs, as while a git that no signal ends still deletes, and says so (S23)", async () => {
     const began = performance.now();
-    const did = await endOver([[READS]], { runsMs: 300, latestMs: 100, runsAt: 1 });
+    const did = await endOver([[REMOVES]], { runsMs: 60_000, latestMs: 200 });
+    expect(performance.now() - began).toBeLessThan(30_000);
+    expect(did).toEqual(["reads", "ends 2", "reads, taken", "since a git that removes or makes a worktree did not end, and ended git, gh,", "kill"]);
+  });
+
+  it("leaves the process to its first thread for as long as that one runs, and where it runs again after a reading (S10)", async () => {
+    const began = performance.now();
+    const did = await endOver([[READS]], { runsMs: 300, runsAt: 1 });
     expect(performance.now() - began).toBeGreaterThan(320);
     expect(did).toEqual(["reads", "reads", "ends 3", "reads, taken", "since a call held the daemon's thread, and ended git, gh,", "kill"]);
   });
```

With it, in H3 of `frame/design.md`, "and, where the first thread is held, at the latest until 10 minutes and 30 seconds after the stop began" becomes "and at the latest until 10 minutes and 30 seconds after the stop began, whether the first thread runs or not", and "for as long after as that note is less than a second old" gains "up to that latest time". The head of `held-stop.ts` says at "so the second waits for as long as it does": "so the second waits for as long as it does, up to `HELD_TIMES.latestMs`". The changelog's sentence then holds.

```aicd
verdict: fixed 0050e805e
answer: `endHeld` leaves the process to a first thread that runs no longer than to `HELD_TIMES.latestMs`, as the record's repair has it. Its line in the log differs from the record's: at that time a first thread that runs waits for a git that removes or makes a worktree, or for the act after one, so the line says "since the removal or the making of a worktree was not over", which is true of both. The whole unit, by its paths, with the case that holds each. Entered before 11 seconds: it reads and ends nothing, and the first thread ends the process at its steps' end or at 10 seconds, or 2 seconds after a git that deletes (`stop-limit.test.ts` "reads and ends nothing before its own time", "waits past the limit for a git that deletes", and `held-stop.test.ts` "keeps its exit code"). From 11 seconds to the latest time, with the first thread running: that thread ends the process, with a git that deletes or with none (`stop-limit.test.ts` "leaves the process to its first thread", once for each, which also holds a thread that runs again after a reading; `held-stop.test.ts` "stores what became of a worktree's removal"). In the same time with that thread held and no git that deletes: the second ends the process at once (`stop-limit.test.ts` "reads what the process had started once more", `held-stop.test.ts` "ends the process with what it had started"). Held, with a git that deletes: 3 seconds after that git was last seen (`stop-limit.test.ts` "waits while a reading holds a git that deletes", `held-stop.test.ts` "waits for a git that removes a worktree"). At the latest time, running, with such a git or with none: the second thread (`stop-limit.test.ts` "ends the process at the latest time also where its first thread still runs", once for each; `held-stop.test.ts` "is ended at the latest time where the git it waits for never ends"). At the latest time, held, with such a git: the second thread (`stop-limit.test.ts` "ends the process at its latest time whatever git deletes then"); held with none, it has ended the process before. The ways out beside these: a list that was not read ends the process alone ("kills the process alone where the reading gives nothing"), an error in between still kills it ("kills the process where"), and a first thread that wakes during the end leaves it to the second (`held-stop.test.ts` "leaves the end to the second thread where"). Six mutants of the unit, one for each of its waits, looks and marks, were red. Cases that drive another program: `apps/desktop/test/held-stop.test.ts` "is ended at the latest time where the git it waits for never ends": the read of the log stands on the process's end, awaited in the line before; `none in` `apps/desktop/test/stop-limit.test.ts`: notes, readings and ends the case gives. The file of the change beside the finding, `apps/desktop/src/daemon/settle-removal.ts` at 6c2a4ecea, answers no finding: `apps/desktop/test/settle-removal.test.ts` "is refused, with nothing removed, where the person": the reads stand on the refusal, awaited in the line before, and what the person does in it is done by the plan's last git before that git ends
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: a stop whose thread runs is left to that thread, so what became of a removal that ended late is stored. The probe of that finding, with its own times and a removal that ended 11.0 seconds after the stop began, took the branch away, stored the result and ended with 7 and no line. The note is written by a timer of the first thread alone (`apps/desktop/src/daemon/held-stop.ts:73`), and the second thread reads it before and after each listing, so it waits until a second has passed with no turn of the first. What the fix lost is finding 1.

What can still be ended: a daemon that stands past 11 seconds for the act of a removal and whose thread then runs no timer for more than a second. The probe held the thread by a loop of 2.5 seconds right after the removal: the process was killed at 13.0 seconds, and the act's next git never ran. The person loses what became of that one removal: a branch that stays, or a result the next daemon reads from what stands. Nothing the daemon does there takes a second by itself. A git over a large repository runs with the thread free, a collection of garbage takes a fraction, and the stores it writes are small. After a sleep of the Mac both threads wake together, the note is old, and the listing takes some tens of milliseconds, in which the first thread's timer notes that it runs, so the second look after the listing leaves the process to it (read). A deletion cannot begin while the second thread lists, since the first starts none in that time, or it runs and the second look finds that. Between the second look and the mark stands no wait, and from the mark on a first thread that wakes starts at most what the second list takes, or a git that deletes, which is left alone. The note's timer stops with the process alone: the last steps of an end by itself take no second.

```aicd
confirms: round-3#2
```
What holds: with the comparison of the parent taken out, "holds its own children alone, without the reading's" failed with the process itself, what started it and its child's child in the list, and it ends nothing by the list. `endChildren` refuses a list with a process of another parent before its first signal and passes over such a second list. A case holds both (`apps/desktop/test/held-stop.test.ts:175`).

```aicd
confirms: round-3#3
```
What holds: an interactive zsh in a terminal of node-pty with a `sleep` in the background, ended by `endChildren` at the target, wrote its history and left no `sleep`, as at a pane's own end. Each program of the list is sent SIGHUP before SIGTERM (`apps/desktop/src/daemon/daemon-children.ts:107`).

```aicd
confirms: round-3#4
```
What holds: the case of the shared limit has 3 seconds for the starts beside its stand-in. With the stand-in 2 seconds slower, 7 of the 8, it passed in the run of `<broken>` (`apps/desktop/test/read-limits.test.ts`). It can still fail for the fault it is there for, by its own numbers: a limit for each start alone lets the second git of an act end by itself after 6.5 seconds and note that it was late.

What matched: whether a read that hit its limit, printed nothing or was ended can make a settle remove or commit, or a release merge or tag. Read, over each reader. Every git of `apps/desktop/src/daemon/settle.ts` and `apps/desktop/src/daemon/earlier-releases.ts` starts by `gitPrinted`, which takes an exit of 0 alone, and of 1 where the reader asks for none, as for `git merge-base`. The one batch and each read of a record alone fail as a whole where the limit or the stop ended git, and otherwise name the directory as unread, which keeps it from a removal and holds a close. `apps/desktop/src/daemon/records-place.ts#git` throws for a git with no exit code, so a plan never says "no records root" or "no branch" of a git that hung. A settle's commit reads its plan again and compares the stamp before the first `git rm`. A close takes the error as a read that failed, before it opens, merges or tags. A version file that was not read is a refusal, and a routing that was not read has the close wait for the work.

What matched: what can run between the reads now that the thread is free. Read. Each reader names one commit by its id, so a branch that moves changes no answer of it. A tag that goes in the middle fails the next git, and one that comes is not among the names already read. A second settle, a press on a kept row, a creation and a delete of the same repository wait in one queue, and the closes of releases follow one another. Where the repository's folder is taken away the next git fails. Where Owlery's own entry of it is removed, the close keeps no sentence on a release that is gone, and the next read finds no repository. A stop ends the git under way, and the next one has two seconds, so the read fails and nothing is written. A commit of the person's in the middle of a settle's commit is the one order that loses something. The base gives the same there, run at both, so it stands in this round's hand-back and is no finding.

What matched: what a person reads while such a git hangs, and for how long. A settle's dialog says that it reads the records, and can be closed. After ten minutes it names the git command and the limit. A release's row keeps its last sentence for those ten minutes, then says the same and that it is read again, and each later read says it anew. The person at the window therefore knows after ten minutes, and the close goes on within two minutes of the folder answering again. The thirteen failed reads, about two and a half hours, decide only when the close counts as the person's to look at, which tells one who is away and lets the process end. That count is the one of every failed read of a merge (`apps/desktop/src/daemon/read-failures.ts`, #2016), and a second count for a hanging git alone would tell nobody at the window anything sooner. The judgment is that it stays.

What matched: `pnpm run settle` and its end. The script runs the bundle in its own process (`apps/desktop/scripts/settle.mjs`), so the signal of Ctrl-C reaches it. It kills the git under way, which only reads, and then ends by that signal. No turn stands between the two, so no further git starts. The case at `apps/desktop/test/settle.test.ts:121` holds both halves.

What matched: whether the texts say what the code does. Read, in both editions: the changed sentences of `docs/architecture.md` and `docs/architecture.ko.md` hold and say one thing, the one that no git holds the thread once the daemon listens among them, since `apps/desktop/src/daemon/worktree-repository.ts#repositoryOfSync` runs as the stores are read at the start. H3, H4 and S21 as folded are true of the code, but for the latest time of finding 1. The changelog holds, but for "at most about ten minutes" in the case of finding 1. `user-flow.md` holds.

What matched: whether the tests protect the change. Broken in this round: the `none` of a `git merge-base` taken at any failure in place of the exit code 1 turned `apps/desktop/test/settle-removal.test.ts` "throws git's words where git cannot list" red. The timer of the note taken out turned `apps/desktop/test/held-stop.test.ts` "stores what became of a worktree's removal" red with SIGKILL in place of 7, and the SIGHUP taken out turned "is sent a hangup before the end" of the same file red. The build's record holds a break of each other seam: `ended` left out of the error, an ended batch and an ended read taken as a failed one, a limit that gives nothing, and both halves of the command's end.

What matched: each line of the two commands. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `gated`, for `apps/desktop/test/daemon-files-starts.test.ts:126`: the case stands, since the mark it reads is one macOS alone gives a file. `node scripts/file-sizes-notice.mjs --grew origin/release/next` prints the two files of the lines below.

One subject: `apps/desktop/test/daemon-release-close.test.ts` holds the daemon's close of a release and nothing else, and the case it gained is one of that close.

One subject: `apps/desktop/test/settle.test.ts` holds the settle's reader and its command, and the case it gained is one of that command's.

Cases that drive another program:

- `apps/desktop/test/held-stop.test.ts` "stores what became of a worktree's removal": the reads of the log and of the file at 143 stand on the process's end, awaited at 142
- `apps/desktop/test/held-stop.test.ts` "holds its own children alone": the list at 168 stands on both programs, shown reached by the wait at 167
- `apps/desktop/test/held-stop.test.ts` "is ended with what starts in the second after the signals": the refusal at 181 stands on both programs, shown reached by the wait at 180; the second list at 183 stands on the later program, shown reached by the wait in it; the read at 187 stands on the end of both others, shown reached by the wait at 186
- `apps/desktop/test/held-stop.test.ts` "is sent a hangup before the end": the signals at 197 stand on the program's traps, shown reached by the wait at 196; the read at 199 stands on its end, shown reached by the wait at 198
- `apps/desktop/test/read-limits.test.ts` "counts against the limit of a fetch": the reads after the three acts stand on their ends, awaited together, and the reading's end within the limit has 3 seconds beside it
- `apps/desktop/test/read-limits.test.ts` "is named to the daemon's stop too": the names and the end stand on the measure that hangs, shown reached by the wait before them; the reads after stand on the plan's end, awaited
- `apps/desktop/test/daemon-read-limits.test.ts` "refuses a settle's plan and its commit": the read that neither refusal came yet stands on the other repository's answer, awaited in the line before; the reads of the repository stand on both refusals, awaited, and the last on the settle's answer, awaited
- `apps/desktop/test/daemon-release-close.test.ts` "opens, merges and tags nothing on a read": the ask at 443 stands on the git that hangs, shown reached by the wait at 442; the read at 445 on that ask's answer, awaited at 444; the reads at 447 and 448 on the refusal, awaited at 446; the close at 450 on the file taken away at 449
- `apps/desktop/test/daemon-stop-hangs.test.ts` "whose real git waits for good on a file": the pane's input at 194 and the plan at 196 stand on the plan's git that hangs, shown reached by the wait at 191; the stop at 199 stands on both answers, awaited at 195 and 197; the reads at 200 and 202 stand on the daemon's end, awaited at 199
- `apps/desktop/test/daemon-stop-hangs.test.ts` "whose gits each take seconds": the plan at 226 stands on the push that hangs, awaited at 222; the stop at 230 stands on the plan's first git, shown reached by the wait at 228; the reads at 232 to 235 stand on the daemon's end, awaited at 230
- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the process where the stop's own first step holds": the signal at 249 stands on the push that hangs, awaited at 243, and on the pipe the command at 247 made; the reads at 252 and 253 stand on the daemon's end, shown reached by the wait at 250
- `apps/desktop/test/settle.test.ts` "run by the package's script, ends the git": the signal at 128 stands on the git that hangs, shown reached by the wait at 127; the reads stand on the script's end and the git's, awaited at 129 and 130
- `apps/desktop/test/settle-removal.test.ts` "reads nothing out of a git that came to its limit": each read stands on the refusal of the act before it, awaited at 254
- none in `apps/desktop/test/stop-limit.test.ts`: notes, readings and ends a case gives itself; `apps/desktop/test/held-stop-process.ts`: the process of `held-stop.test.ts`; `apps/desktop/test/git-hooks.test.ts`: readings the case awaits

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a git stays past SIGKILL on a disk that fails or a network folder of another kind than the one tried. Finding 1 rests on the wait that has no end there, which the probe gave by a git that lasts | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/grounding.md` F7 | a person who has such a volume, as F7 says |
| Each row of *Cases left out* that needs a volume that does not answer, and a daemon of an earlier build | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md`, *Cases left out* | the orchestrator, with phase 4 |
| The whole suite over phases 2 and 3 | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/gaps.md` | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `RUN=target REMOVE_S=10.6 <electron> <probe>/new.js`, round 3's first finding again: a removal that ended after 11.0 s, a git of 1 s after it | that git ended with 0, the act stored after 12.0 s, exit 7, no line |
| `RUN=busy BUSY=2500 REMOVE_S=10.6 <electron> <probe>/new.js`, the same with the thread held by a loop of 2.5 s after the removal | killed after 13.0 s, exit 137, "since a call held the daemon's thread" |
| `RUN=long-round3 LATEST=14000 REMOVE_S=40 <electron> <probe>/old.js` and `RUN=long-target LATEST=14000 REMOVE_S=40 <electron> <probe>/new.js`, a removal of 40 s and a latest time of 14 s | at round 3's target: killed after 15.4 s. At this target: the process stood until the removal had ended, 43 s |
| `RUN=long LATEST=14000 REMOVE_S=25 <electron> <probe>/mended.js` and `RUN=normal REMOVE_S=10.6 <electron> <probe>/mended.js`, with finding 1's repair | killed after 15.2 s with the new line; the act stored after 11.8 s, exit 7, no line |
| `HOW=close <electron> <probe>/pane.js` and `HOW=held <electron> <probe>/pane.js`, round 3's third finding again | both times the history file stood and no `sleep` ran on |
| `RUN=base <electron> <probe>/race-base.js` and `RUN=target <electron> <probe>/race-new.js`, a commit of the person's that adds an open question to a directory while the settle's commit reads the records | `at the base:` committed, the directory with the question removed. `at the target:` the same |
| `<run> test/held-stop.test.ts test/stop-limit.test.ts test/settle.test.ts test/settle-removal.test.ts test/read-limits.test.ts` in `<broken>`: `none` at any failure of `git merge-base`, no timer of the note, no SIGHUP, and the shared limit's stand-in 2 s slower | 3 failed, 110 passed: one case red for each of the three breaks, and the slower stand-in's case passed |
| `<run> test/held-stop.test.ts -t "holds its own children alone"` in `<wide>`, the listing without its comparison of the parent; neither the whole file nor a mutant was run there | the case red: the list held the process, what started it and its child's child |
| `<run> test/held-stop.test.ts test/stop-limit.test.ts` in `<mended>`, with an earlier form of finding 1's repair, whose wait did not end at the latest time | 41 passed, 1 failed: the new case, which found that wait. The finding holds the form after it. No run of the suite has read that form, since the machine's line was long |
| `<electron> <probe>/latest.js`, `endHeld` of the repair's last form with the times and stand-ins of `stop-limit.test.ts#endOver`: a thread that runs past the latest time under a git that deletes, one that runs and is held after, one held past the latest time, one held | each as the case expects it, the first after 207 ms with a latest time of 200 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` and `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the lines named in *Confirmations* |
