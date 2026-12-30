# Review round 3: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: f10a00b90 against origin/release/next
```

The round reads phase 2 alone, `git diff origin/release/next...f10a00b90` with the base at `43a972a84`. `<run>` below is `node scripts/test-in-electron.mjs` in `apps/desktop`. `<clone>` is a clone at the target, and `<broken>`, `<wide>` and `<mended>` are copies of it: one with the breaks named in *Probes*, one with the check of the parent taken out of the listing, and one with the four repairs below. `<electron>` is the installed Electron, run as Node, and `<probe>` the round's folder of probes.

Carried from rounds 1 and 2 and not read again: where each start of a git and of a `gh` stands, and what the close of the daemon waits for. The record of the build and the release note were open before the round had read every case, since they came in one message with the code. The statement of the cases below was made from the cases.

## Findings

### 1. The second thread ends a daemon whose thread runs, where a removal of a folder has just ended

```aicd
severity: must
kind: handover mismatch
location: `apps/desktop/src/daemon/held-stop.ts:101`, `apps/desktop/src/daemon/held-stop.ts:8`, `apps/desktop/src/daemon/stop-limit.ts:84`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md:91`
evidence: executed `RUN=with-second <electron> <probe>/test_tmp_deleted.js`, and the same with `RUN=first-alone`, and with the repair as `<probe>/test_tmp_mended.js`
```

Why it matters: H1 (d) and S10 give the act of a git that deletes 2 seconds after that git has ended, to store what became of it. The first thread keeps to that, so it stands until 13 seconds after the stop began where the removal ended at 11. The second thread looks at 11 seconds, finds no such git any more, and takes the daemon for one whose thread a call holds. It then ends what the act has started and kills the process. That comes for every removal that ends in the two seconds before that look, as for a delete or an archive of a work item with a large folder and a quit during it.

The probe runs the real `stopWithin`, `startHeldStop` and `commitRunner` with their own times. Its step removes a worktree with a stand-in that ends after 10.6 seconds and then takes the branch away, which lasts one second:

- Without the second thread, as at the base, the branch was taken away, the act stored its result, and the process ended with its own code 7.
- At the target the git that takes the branch away was ended by a signal, and the act was given `code: null` with no reason. The process was killed after 12.1 seconds, and the log says "was cut 12.1 s after it began, since a call held the daemon's thread, and ended bash". No call held it.

The next daemon goes on from what stands, so the loss is small: a branch that stays, a result that is not stored, and a line of the log that is false. It breaks S10, S24 and the sentence of H3 that the process "still stands only where the first thread did not run its timers", which the head of `held-stop.ts` repeats.

The first thread knows how long it waits, and the memory the two share can hold it. The second thread still asks for nothing and waits for no answer: where the first is held later, the time it left passes all the same. The same probe with this repair took the branch away, stored the result and ended with 7.

```diff
--- a/apps/desktop/src/daemon/held-stop.ts
+++ b/apps/desktop/src/daemon/held-stop.ts
@@ -40,11 +40,11 @@ export interface HeldTimes {
 /** The thread's own times. The latest one stands past the limit of a git that deletes (`bounded-git.ts#GIT_LIMIT_MS`) that started while the stop still ran, so such a git ends at its own limit where the first thread runs. */
 export const HELD_TIMES: HeldTimes = { endMs: STOP_LIMIT_MS + PAST_MS, deletedWaitMs: DELETED_WAIT_MS + PAST_MS, latestMs: GIT_LIMIT_MS + 30_000, lookMs: 500 };
 
-/** What the thread is told: when the stop began, on the clock every thread of the process shares (`now`), and its times. `taken` is memory both threads read, whose one number is 1 once the second thread has begun the end. */
+/** What the thread is told: when the stop began, on the clock every thread of the process shares (`now`), and its times. `shared` is memory both threads read: its first number is 1 once the second thread has begun the end, and its second how long after the stop began, in milliseconds, the first thread itself puts its limit off for a git that deletes, 0 where it does not. */
 export interface HeldStop {
   beganMs: number;
   times: HeldTimes;
-  taken: Int32Array<SharedArrayBuffer>;
+  shared: Int32Array<SharedArrayBuffer>;
 }
 
 /** The time, in milliseconds, on the one clock of the process: that of `performance` begins anew in each thread. */
@@ -58,8 +58,8 @@ const now = (): number => Number(process.hrtime.bigint() / 1_000n) / 1000;
  * second thread has begun the end, so nothing the daemon would do then comes
  * before the process is killed.
  */
-export function startHeldStop(script: string, log: (line: string) => void, times: HeldTimes = HELD_TIMES): () => void {
-  const told: HeldStop = { beganMs: now(), times, taken: new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT)) };
+export function startHeldStop(script: string, log: (line: string) => void, times: HeldTimes = HELD_TIMES): HeldThread {
+  const told: HeldStop = { beganMs: now(), times, shared: new Int32Array(new SharedArrayBuffer(2 * Int32Array.BYTES_PER_ELEMENT)) };
   const unstarted = (error: unknown): void => log(heldUnstartedLine(process.pid, new Date(), (error as NodeJS.ErrnoException).code ?? "an error with no code"));
   try {
     const thread = new Worker(script, { workerData: told });
@@ -67,7 +67,13 @@ export function startHeldStop(script: string, log: (line: string) => void, times
   } catch (error) {
     unstarted(error);
   }
-  return () => void Atomics.wait(told.taken, 0, 1);
+  return { unlessTaken: () => void Atomics.wait(told.shared, 0, 1), waits: (ms) => void Atomics.store(told.shared, 1, Math.ceil(now() - told.beganMs + ms)) };
+}
+
+/** What the first thread calls of the second: `unlessTaken` right before it ends the process, and `waits` with how long, in milliseconds, it puts its limit off from now for a git that deletes. */
+export interface HeldThread {
+  unlessTaken: () => void;
+  waits: (ms: number) => void;
 }
 
 /** What the thread's end does with the process, and what a case gives in its place. */
@@ -92,13 +98,15 @@ const OF_PROCESS: HeldUses = {
  * `LIST_LIMIT_MS` together. Where the first gives nothing in it, the process
  * alone is ended.
  */
-export async function endHeld({ beganMs, times, taken }: HeldStop, uses: HeldUses = OF_PROCESS): Promise<void> {
+export async function endHeld({ beganMs, times, shared }: HeldStop, uses: HeldUses = OF_PROCESS): Promise<void> {
   const since = (): number => now() - beganMs;
   const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
   const deletes = (children: readonly DaemonChild[] | null): boolean => children?.some((child) => child.deletes) === true;
   let ended: string[] | null = null;
   try {
     await wait(times.endMs - since());
+    // The first thread can wait on past its limit for the act of a git that has just ended, which no reading names.
+    for (let left = 0; (left = Math.min(Atomics.load(shared, 1) + PAST_MS, times.latestMs) - since()) > 0; ) await wait(left);
     let asked = since();
     let children = await uses.children(LIST_LIMIT_MS);
     if (deletes(children)) {
@@ -111,7 +119,7 @@ export async function endHeld({ beganMs, times, taken }: HeldStop, uses: HeldUse
         if (children === null || deletes(children)) seen = asked;
       }
     }
-    Atomics.store(taken, 0, 1);
+    Atomics.store(shared, 0, 1);
     if (children !== null) {
       const left = LIST_LIMIT_MS - (since() - asked);
       ended = await uses.end(children, () => uses.children(left));
--- a/apps/desktop/src/daemon/stop-limit.ts
+++ b/apps/desktop/src/daemon/stop-limit.ts
@@ -15,6 +15,7 @@
 // which do not run while a call holds that thread, as a look at a folder the
 // system does not answer for. A second thread, which the stop starts before
 // its first step, ends the process then (`held-stop.ts`).
+import type { HeldThread } from "./held-stop";
 import { stopLimitLine } from "./stop-record";
 import { killUnderWay, namesUnderWay, sinceDeletion, stoppedNames } from "./under-way";
 
@@ -50,7 +51,7 @@ export interface StopUses {
   /** Whether a file request is under way that `exit` would wait for. */
   filesAtWork?: () => boolean;
   /** Starts the thread that ends the process where a call holds this one (`held-stop.ts#startHeldStop`), before the first step, and gives what is called right before this thread ends the process, which leaves the end to that thread where it has begun it. Without it nothing does. */
-  held?: () => () => void;
+  held?: () => HeldThread;
   limitMs?: number;
   deletedWaitMs?: number;
 }
@@ -71,7 +72,7 @@ export interface StopUses {
 export async function stopWithin(steps: () => Promise<void>, code: number, uses: StopUses): Promise<void> {
   const { log, exit = (with_) => process.exit(with_), kill = () => process.kill(process.pid, "SIGKILL"), filesAtWork = threadsAtWork, limitMs = STOP_LIMIT_MS, deletedWaitMs = DELETED_WAIT_MS } = uses;
   const began = performance.now();
-  const unlessTaken = uses.held?.();
+  const held = uses.held?.();
   const tells = (cutAfterMs: number | null): void => {
     const stopped = stoppedNames();
     if (stopped.length > 0 || cutAfterMs !== null) log(stopLimitLine(process.pid, new Date(), { stopped, cut: cutAfterMs === null ? null : { afterMs: cutAfterMs, still: namesUnderWay() } }));
@@ -81,9 +82,11 @@ export async function stopWithin(steps: () => Promise<void>, code: number, uses:
     const deleted = sinceDeletion();
     const waits = Math.max(began + limitMs - performance.now(), deleted === null ? 0 : deletedWaitMs - deleted);
     // A git that deletes can start before the wait is over or run on past it, so the look is taken again then.
-    if (waits > 0) timer = setTimeout(look, waits);
-    else {
-      unlessTaken?.();
+    if (waits > 0) {
+      if (performance.now() - began >= limitMs) held?.waits(waits);
+      timer = setTimeout(look, waits);
+    } else {
+      held?.unlessTaken();
       tells(performance.now() - began);
       killUnderWay();
       kill();
@@ -100,7 +103,7 @@ export async function stopWithin(steps: () => Promise<void>, code: number, uses:
   clearTimeout(timer);
   const until = Math.min(performance.now() + FILES_WAIT_MS, began + limitMs);
   while (filesAtWork() && performance.now() < until) await new Promise((resolve) => setTimeout(resolve, LOOK_MS));
-  unlessTaken?.();
+  held?.unlessTaken();
   // Last, in the turn the process ends in: what starts during the wait above is killed too, and nothing starts after.
   killUnderWay();
   tells(null);
```

With it, in the head of `held-stop.ts` and in H3 of `frame/design.md`:

```text
At `HELD_TIMES.endMs`, past the stop's own limit, the process still stands only where the first thread did not run its timers, where a git deletes a worktree's files, or where the first thread waits for the act of such a git that has just ended. It leaves that time in memory both threads read, and the second one waits a second past it.
```

`apps/desktop/test/stop-limit.test.ts` gives `held` an object in place of the function at its two places and `endHeld` the name `shared`, and takes this case, with `waitsMs` as an option of `endOver` that sets `shared[1]`:

```ts
  it("leaves the end to the first thread for as long as that one waits for the act of a git that has just ended (S10)", async () => {
    const began = performance.now();
    await endOver([[READS]], { waitsMs: 300 });
    expect(performance.now() - began).toBeGreaterThan(300);
  });
```

```aicd
verdict: fixed 37582dfe8
answer: The second thread now asks whether the first thread runs, and not whether a wait of it is known. A timer of the first thread writes into memory both share, every 200 ms, how long after the stop's beginning it last ran. From 11 seconds on the second thread ends the process only where that note is a second old at least, and it looks again after its reading of the children, so a first thread that runs again by then is left to itself. The record's repair told the time of one wait; this one holds each way in which the first thread stands past its limit while it runs: a git that deletes, the 2 seconds after it, a second deletion after the first, and a timer that comes late on a loaded machine. Phase 3 adds no other: a git of a settle's plan or of a release's close no longer holds the thread, and the removal of a settle's worktree is a git that deletes. So the line "since a call held the daemon's thread" is written only where that thread had not run for a second. A held thread's `latestMs` and the wait for a git that deletes stand as they did. Replaced was the comparison that took the time alone for a held thread; what it handled is kept: a held thread with no deletion (`held-stop.test.ts` "ends the process with what it had started"), with a deletion ("waits for a git that removes a worktree", `stop-limit.test.ts` "waits while a reading holds a git that deletes"), past the latest time ("ends the process at its latest time"), and a thread that wakes as its program ends ("leaves the end to the second thread where"). New cases: `stop-limit.test.ts` "leaves the process to its first thread for as long as that one runs", and in a real process `held-stop.test.ts` "stores what became of a worktree's removal", whose branch removal goes on 1.5 seconds past the second thread's end; with the note taken out it failed with SIGKILL in place of the exit code 7. Mutants: six of `held-stop.ts`, five red, and the sixth, `stillMs` at 0, red since `stop-limit.test.ts` holds it past three notes. H3 of `frame/design.md` still says that the process stands past its limit only where the first thread did not run its timers; the words for it are in the hand-back. Cases that drive another program: `apps/desktop/test/held-stop.test.ts` "stores what became of a worktree's removal": the reads of the log and of the file stand on the process's end, awaited in the line before; `none in` `apps/desktop/test/stop-limit.test.ts`: notes, readings and ends the case gives; `none in` `apps/desktop/test/held-stop-process.ts`: the process the case runs
```

### 2. No case notices where the listing holds every process of the machine in place of the daemon's own

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/held-stop.test.ts:153`, `apps/desktop/src/daemon/daemon-children.ts:73`
evidence: executed `<run> test/test_tmp_children.test.ts` in `<wide>`, the case "holds its own children alone, without the reading's" in a file of its own, with `Number(ppid) !== parent ||` taken out of `daemon-children.ts`
```

Why it matters: that one comparison is all that keeps the second thread, and the app's press of phase 4, from ending the person's other programs, their other daemon and its agents. With it taken out the listing held 562 processes, and the case that carries "its own children alone" in its title passed. It keeps only the row of its own program before it compares, so nothing reads what else stands in the list.

The other cases of the file end whatever the list holds. A person or an agent that breaks this line and runs the whole file, or `agentic mutate` with it, ends every program of their account on that machine. So the case that watches the line has to end nothing it did not start, which this one keeps, and the break belongs in a run of this case alone.

The case with these lines failed in `<wide>` with the numbers of this process, of what started it and of its child's child, and passed in `<mended>`:

```ts
    const [below, later] = [sleeping(base, "below"), sleeping(base, "later")];
    const first = sleeping(base, "first", `'${below.file}' &`);
    // `starts` as it stands
    const one = starts(first);
    await until(() => first.pid() && below.pid(), "the first program and the one it started");
    const listed = await childrenOf(process.pid);
    expect(listed!.filter(({ pid }) => pid === one)).toEqual([{ pid: one, leads: false, name: "sleep", deletes: false }]);
    // Neither this process, nor what started it, nor what its own child started.
    expect(listed!.map(({ pid }) => pid).filter((pid) => [process.pid, process.ppid, below.pid()].includes(pid))).toEqual([]);
```

```aicd
verdict: fixed 230f7eb39
answer: The case "holds its own children alone, without the reading's" starts a program that starts another, holds that the list has neither this process, nor what started it, nor the other program, and ends nothing by the list. `endChildren` takes the parent's id now and refuses a list that holds a process of another parent, and passes over such a list of its second reading, so a listing that lost its comparison ends no program of a stranger; the process alone is killed then. The case "is ended with what starts in the second after the signals" holds both. Seen red, with the comparison taken out in a copy of the sources that one file of one listing case read: the list held more than 700 programs. No run of that break ended anything, and none was `agentic mutate`. The refusal and the passing over, each taken out, turned the second case red. Cases that drive another program: `apps/desktop/test/held-stop.test.ts` "holds its own children alone": the list stands on both programs that run, shown reached by the `until` before it; "is ended with what starts in the second after the signals": the refusal stands on both programs, shown reached by the `until` before it, the later program on its own `until`, and the read of the stranger on the end of both others, shown reached by the last `until`; `none in` `apps/desktop/test/stop-limit.test.ts`: lists the case gives
```

### 3. The end of the second thread takes a pane's shell its history, and leaves the shell's background programs at work

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-children.ts:98`
evidence: executed `HOW=close <electron> <probe>/test_tmp_pane.js`, the same with `HOW=held`, and `<probe>/test_tmp_pane_hup.js`, each with an interactive zsh in a terminal of node-pty and a history file of its own
```

Why it matters: an interactive shell ignores SIGTERM, so `endChildren` ends it by SIGKILL a second later. A stop in order sends it the hangup (`apps/desktop/src/daemon/pty.ts:163`), at which zsh writes its history and ends the jobs it holds. In the probe a `sleep` started with `&` was gone after the stop in order, and the shell's lines stood in its history file. After `endChildren` the `sleep` ran on with no parent, and there was no history file. A person loses the lines they typed, and a server they started in the pane goes on and holds its port. `docs/architecture.md:109` says that the daemon's end ends every process that takes the hangup of its terminal.

How one comes to it in this phase: the call has to hold the thread between the stop's beginning and the close's signal to the panes, which is some milliseconds. After that signal the shells have had their hangup. In phase 4 the app kills the daemon before it ends the list, so the terminal's end sends the hangup first, and the one second of grace is what the shell has. The repair is one line and holds for both.

With the hangup sent first, the same probe left no `sleep`, and the history stood:

```ts
  // A shell of a pane ignores SIGTERM. At the hangup it writes its history and ends the jobs it holds, as at a stop in order.
  for (const child of ended) signals(child, "SIGHUP");
  for (const child of ended) signals(child, "SIGTERM");
```

`CHILDREN_GRACE_MS`, the comment of `endChildren` and H4 of `frame/design.md` then say "SIGHUP and SIGTERM". A case beside "holds its own children alone" starts a program that notes a hangup, `trap 'echo > '<file>'; exit 0' HUP; trap '' TERM`, gives it to `endChildren` and reads the file.

```aicd
verdict: fixed b23c10005
answer: `endChildren` sends SIGHUP to each process of the list before SIGTERM. The case "is sent a hangup before the end" gives it a program that ignores SIGTERM and notes a hangup, and failed with the SIGHUP taken out. An interactive zsh in a terminal was not run again: the round's probe holds it. Cases that drive another program: `apps/desktop/test/held-stop.test.ts` "is sent a hangup before the end": the signals stand on the program's traps, shown reached by the `until` before `endChildren`, and the read of the file on the program's end, shown reached by the `until` before it
```

### 4. The case of the shared limit fails where the machine takes one second longer than the stand-ins

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/read-limits.test.ts:66`
evidence: executed `<run> test/read-limits.test.ts test/daemon-read-limits.test.ts test/daemon-files.test.ts` in `<broken>`, with `readingS` at 4.2 in place of 3 and `sleep 2` before each git the stand-in of `test/hanging-hook.ts#gitThat` passes on
```

Why it matters: the reading takes 3 of the 4 seconds, so what the starts of the two stand-ins, their shells and the real `git config` take has to stay under one second, for three acts at once. Where it does not, the reading itself comes to the limit and the act is told so, or the fetch finds no branch, and the case fails with nothing wrong. Release 0.23.0 is about such cases, and round 1's third finding was of the same kind. With 1.2 seconds more the case failed. The other cases of the two files passed with 2 seconds before each git.

The git after the reading has to last longer than what is left and shorter than the whole limit. These numbers leave 3 seconds for the machine, and the case takes 8. It passed in `<mended>`, and with the three subtractions taken out it failed with the marks of all three acts:

```ts
    const [limitMs, readingS, wouldS] = [8000, 5, 6.5];
```

```ts
    expect(said).toEqual(["origin did not answer in 8 seconds", "git did not answer in 8 seconds and was ended", "git ls-tree did not end in 8 seconds and was ended"]);
```

```aicd
verdict: fixed 1529c3bc4
answer: The case has a limit of 8 seconds with a reading of 5, so the machine has 3 seconds for the starts beside it, as the finding gives it. Its run with every program slowed passed. The same commit repairs a second case of the file, "is named to the daemon's stop too": it held that the size of the file left out was known when the reads were ended, and failed once in phase 3's run on a loaded machine, where that measure still ran. It holds now that the plan says no size of the whole. Cases that drive another program: `apps/desktop/test/read-limits.test.ts` "counts against the limit of a fetch": the reads after the three acts stand on their ends, awaited together; "is named to the daemon's stop too": the names and the end stand on the measure that hangs, shown reached by the `until` before them, and the reads after on the plan's end, awaited
```

## Confirmations

What matched: whether the end can reach a process that is not the daemon's. Read, in each case the words of the issue and the code cover. A row counts only where `/bin/ps` gives the daemon's number as its parent (`apps/desktop/src/daemon/daemon-children.ts:73`), so a daemon the suite started beside the person's, a program that went over to another parent, and a daemon started in a pane, which leads a group of its own, are none. A group is signalled only where its number is that of a listed child. A program a daemon's thread did not ask the end of keeps its number while the thread is held, and node-pty asks for a pane's own on another thread; between the list and the last signal stand at most three seconds, in which macOS would have to give out all its numbers to give one again. A line feed in a command line stands as `\012` in what `/bin/ps` prints, whatever the locale (executed), so no command line can be read as a row. A reading that is cut or fails ends nothing but the daemon (`apps/desktop/src/daemon/held-stop.ts:115`).

What matched: whether each order of a stop ends the process. Read, and run where *Probes* says so. A stop that ends by itself keeps its code and ends the thread, also while that one still starts. A second signal finds `stopping` set. A thread that cannot start, or throws, leaves one line, and the stop goes on by its own limit. A thread that throws later kills the process, since the kill stands in a `finally`. A first thread that wakes before the mark ends the process by its limit, and one that wakes after it stands still in `Atomics.wait` until the kill. The lock of the run folder goes with the process, and the sockets and `daemon.json` stand as after a crash, which the next start meets. The order this does not hold in is finding 1.

What matched: whether a git that deletes or makes a worktree is ended in the middle. It is not, by either thread, in a git found by its name or in a shell that runs a script of the name. Past 10 minutes and 30 seconds the process ends and that git goes on. The release note says "at most about ten minutes".

What matched: whether a read at its limit can pass for a record that is not there. `madeRecord` takes a read that throws with its signal not fired for a commit git no longer holds (`apps/desktop/src/daemon/archived-record.ts:118`), so the new limit could have read so. Each of its reads has a signal of 5 seconds (`apps/desktop/src/daemon/start-reads.ts:18`), which comes long before the ten minutes, and it runs before the daemon hears a stop. Each other caller refuses, or keeps what it had and asks again: a rename (`apps/desktop/src/daemon/renamed-routing.ts:109`), the follow of a renamed branch (`apps/desktop/src/daemon/renamed-routing.ts:267`), the hold of a build (`apps/desktop/src/daemon/daemon-prerequisites.ts:494`) and a merge. The size of an archive that was not measured reads "size not read" and not 0.

What matched: whether what worked still works beside the new limits. A git of ten minutes holds a slow act on a large repository as before, a fetch and a read of a source now share one time with the reading before them, and the `du` of an archive ends at ten minutes with no size. A case for each stands in `apps/desktop/test/read-limits.test.ts`.

What matched: whether `held-stop.js` is a file of the build everywhere. With it taken out of `DIST_MEMBERS`, 9 cases of `apps/desktop/test/daemon-files.test.ts` failed, among them the copy of a packaged app and the hash that names a build. After an update the older daemon starts the thread from its own copy.

What matched: whether the texts say what the code does. Read, in both editions: each changed sentence of `docs/architecture.md` and `docs/architecture.ko.md` holds and the two say one thing, and each sentence of `changelog.md` holds with the limits it names. The times agree: 11 seconds, 2 for the two looks and 1 between the signals are the fourteen.

What matched: whether the tests protect the change. The seams the diff touches are the start of the thread in `main.ts`, the end in `stop-limit.ts`, the members of a copy, and the callers of the readings' limits. The build's record holds a break of each but the members, which this round broke. What no case protects are findings 1 to 3.

What matched: each line of the two commands of *Review*. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `gated`, for `apps/desktop/test/daemon-files-starts.test.ts:126`: the case stands, since the mark it reads is one macOS alone gives a file, and the diff changes only the files it names.

The two choices of the build that departed from the frame hold: 3 seconds after a git that deletes was last seen, and 10 minutes and 30 seconds at the latest. The frame says both by now.

Cases that drive another program:

- `apps/desktop/test/held-stop.test.ts` "ends the process with what it had started": the stop stands on the three programs that sleep, shown reached by the process's own wait for `after`; the reads at 92 to 95 stand on the process's end, awaited at 91; the reads at 97 and 99 stand on the programs' end, shown reached by the wait at 96
- `apps/desktop/test/held-stop.test.ts` "leaves the end to the second thread where": the stop stands on the deaf program, shown reached by the wait for `after`; the read at 109 stands on the process's end and the program's, awaited at 107 and 108
- `apps/desktop/test/held-stop.test.ts` "waits for a git that removes a worktree": the read at 121 stands on the time of the thread's end passed twice, by the pause at 120, and the git's name stands from its start; the read at 124 stands on the process's end, awaited at 123
- `apps/desktop/test/held-stop.test.ts` "keeps its exit code" and "goes on where the thread cannot start": the reads at 132 and 138 stand on the process's end, awaited at 131 and 137
- `apps/desktop/test/held-stop.test.ts` "holds its own children alone": the list at 152 stands on the first program, shown reached by the wait at 151; the list at 159 stands on the later one, shown reached by the wait at 158
- `apps/desktop/test/read-limits.test.ts` "is over at the git's limit": the reads at 57 to 59 stand on both ends, awaited at 56; the read at 62 stands on the file put back, by the command that ended at 61
- `apps/desktop/test/read-limits.test.ts` "counts against the limit of a fetch": the reads after the three acts stand on their ends, awaited together; that the reading ends within the limit is shown reached by nothing: finding 4
- `apps/desktop/test/read-limits.test.ts` "is named to the daemon's stop, which ends it with the reads" and "is named to the daemon's stop too": the names and the end stand on the program that hangs, shown reached by the `until` before each; the reads after stand on the read's own end, awaited
- `apps/desktop/test/daemon-read-limits.test.ts` "refuses a push whose git hangs": the read at 37 stands on the refusal, awaited at 36, and the one at 40 on the second answer, awaited at 39
- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the process where a git of a settle's plan holds": the plan at 183 stands on the hung push, awaited at 179; the stop at 186 stands on the plan's first git, shown reached by the wait at 184; the reads at 188 to 191 stand on the process gone, awaited at 186 and 189
- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the process at the stop's limit while an archive": the stop at 211 stands on the write that hangs, shown reached by the wait at 210; the reads at 212 and 213 stand on the process gone, awaited at 211; the read at 218 stands on the store's removal, shown reached by the wait at 217
- none in `apps/desktop/test/stop-limit.test.ts`, `apps/desktop/test/branch-rename.test.ts`: steps and readings a case gives itself, and a rename that has ended before the case reads; `apps/desktop/test/held-stop-process.ts`: the process of `held-stop.test.ts`, which waits for the files of its programs before it stops; `apps/desktop/test/daemon-files.test.ts`, `apps/desktop/test/daemon-files-app.test.ts`, `apps/desktop/test/daemon-files-starts.test.ts`, `apps/desktop/test/run-app.test.ts`: one more file in a list each compares

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Each row of *Cases left out* that needs a volume that does not answer, and a daemon of an earlier build. This round mounted no volume and started no earlier build. The frame's runs F12 hold what the system does there | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md`, *Cases left out* | the orchestrator, with phase 4 |
| The package itself, whose check now asks for `held-stop.js` in the copy | `apps/desktop/src/package/package.ts:442` | the workflow `package.yml` at the release's tag |
| The whole suite over phase 2 | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/gaps.md` | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `RUN=first-alone <electron> <probe>/test_tmp_deleted.js` and `RUN=with-second <electron> <probe>/test_tmp_deleted.js`, a removal of 10.6 s and a git of 1 s after it, for "the act goes on as today" of S10 | `at the base:` the end of the stop with no second thread: the git after the removal ended with 0, the act stored, exit 7. `at the target:` that git ended by a signal, killed after 12.1 s, exit 137, with a line that names a held thread |
| `RUN=mended <electron> <probe>/test_tmp_mended.js`, the same with finding 1's repair | the git after the removal ended with 0, the act stored after 11.7 s, exit 7 and no line |
| `HOW=close <electron> <probe>/test_tmp_pane.js`, a pane's own kill | the shell's background `sleep` gone, its history written |
| `HOW=held <electron> <probe>/test_tmp_pane.js`, `endChildren` over the same shell | the `sleep` alive with the parent 1, no history file |
| `HOW=hup <electron> <probe>/test_tmp_pane_hup.js`, SIGHUP before `endChildren` | the `sleep` gone, the history written |
| `<run> test/test_tmp_children.test.ts` in `<wide>` | passed with 562 processes in the list; with finding 2's lines it failed at the new comparison |
| `<run> test/read-limits.test.ts test/daemon-read-limits.test.ts test/daemon-files.test.ts` in `<broken>`, `held-stop.js` out of `DIST_MEMBERS` and the slower stand-ins | 9 cases of `daemon-files.test.ts` failed, and "counts against the limit of a fetch" |
| `<run> test/read-limits.test.ts -t "counts against"` in `<broken>`, with finding 4's numbers and the time of the reading no longer taken from the three limits | failed with the marks of the three acts |
| `<run> test/held-stop.test.ts test/stop-limit.test.ts test/read-limits.test.ts` in `<mended>` | 45 passed, with the four repairs and the cases of findings 1, 2 and 4 |
| `/bin/ps -axww -o pid=,ppid=,pgid=,stat=,command=` over a shell whose command line holds a line feed and Korean, with `LC_ALL=C` and `LANG=ko_KR.UTF-8` | the line feed printed as `\012` in each, one row for each process, 0.04 s for 621 processes |
