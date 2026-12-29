# Review round 1: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: dab044561 against origin/release/next
```

This is a finding round over phase 1. The reads of phases 2 and 3 are a later pull request, and their absence is no finding here. `<clone>` is a clone of the target in the round's scratch folder, `<clone2>` and `<clone3>` are copies of it, and `<run>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of the clone named.

## Findings

### 1. The case of a creation taken back at the commit of its records hangs another git, so nothing holds S6 there

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-stop-reads.test.ts:77`
evidence: executed `<run> test/test_tmp_reads.test.ts` and `<run> test/test_tmp_adds.test.ts` in `<clone>`, probes that write the arguments of the git that hung
```

Why it matters: `names("add")` matches ` add ` anywhere in git's arguments, so the stand-in hangs `git worktree add --quiet --detach <folder> refs/heads/main`, the first git of the creation. In four runs of four the git that hung was that one. S6 speaks of a creation "whose git hangs after its worktree was made", and the title says "at the commit of its records". At that moment no branch stands and no record is written, so the undo of `apps/desktop/src/daemon/daemon-creation.ts:67` never runs in the case. The case would stay green with that undo broken.

With the stand-in moved to the record's own `git add`, the case fails as it is written: the branch `owlery/start-from-an-issue` stays, in three runs of three. Its two waits are 100 ms each, so the end of the reads meets the undo's own `git rev-list` or `git for-each-ref`. With the real waits of 3 and 2 seconds the same hang leaves one worktree, `main` and no work item, so the code keeps the promise and only the case has to change. The hung git is ended by the close's first signal, so the case needs no end of the reads.

```ts
    // The undo's own gits run once the close has ended the hung one, so the end of the reads comes later than they take.
    const made = await picking(true, { ...SHORT, readsWaitMs: STATE_MS, runDir });
    // The record's own `git add`, and not the `git worktree add` that made the worktree before it.
    const that = gitThat(cleanups, made.base, `case " $* " in *" worktree "*) false ;; *" add "*) true ;; *) false ;; esac`, "hang");
```

`STATE_MS` comes from `./waits`.

```aicd
verdict: fixed 3f66bbafd
answer: the stand-in hangs the records' own `git add`, the end of the reads comes later than the undo's gits, and nothing of the creation stands.
```

### 2. A copy whose `cp` starts just after the reads were ended is never ended, holds the stop to its cut and goes on after it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-setup.ts:61`
evidence: executed `<run> test/test_tmp_reads.test.ts` in `<clone>`, a probe that ends the reads once the staging folder stands and before its `cp` runs
```

Why it matters: `cloned` adds a listener to `ended` and never looks whether `ended` has fired. A signal that fired calls no listener added after it. The loop looks at `ended.aborted` before each path (`apps/desktop/src/daemon/worktree-setup.ts:336`), and then the real path, the leftovers, the folders, the staging folder and its `.gitignore` are awaited before the `cp` starts. When the reads end between the two, that `cp` gets no signal. In six runs of six the copy had not ended 5 seconds later, its `cp` ran on and its staging folder stood.

The kill at the bound does not reach it either, since `kill` is the same signal that has already fired (`apps/desktop/src/daemon/worktree-setup.ts:310`). So where that path is a large folder, the stop runs to its ten seconds, the process is cut before the creation is stored, and the `cp` goes on writing into a worktree no work item lists. S7 promises that the copying ends and that the work item is stored. `unlessEnded`, a few lines below, makes this look already.

```ts
    // The end can have come while the staging folder was made, and a signal that fired calls no listener added after it.
    if (ended.aborted) end();
    else ended.addEventListener("abort", end, { once: true });
```

A case beside S7's in `apps/desktop/test/stop-reads.test.ts` holds it: wait until a folder that opens with `.owlery-copy-` stands in the worktree, call `endReads()` in the same turn of the loop, and expect `copyIncluded` to give the path with `COPY_ENDED`.

```aicd
verdict: fixed 3f66bbafd
answer: a clone that starts once the reads are over is ended at once; a case of `stop-reads.test.ts` ends them at the start of the clone and is red without the change.
```

### 3. Three new cases end by a time shorter than the suite's bound, so a loaded machine can fail them

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/stop-reads.test.ts:47`, `apps/desktop/test/daemon-stop-reads.test.ts:146`, `apps/desktop/test/stop-limit.test.ts:95`
evidence: executed `<run> test/daemon-stop-reads.test.ts test/stop-reads.test.ts` in `<clone2>`, with `sleep 2` before each git the stand-in of `test/hanging-hook.ts#gitThat` passes on; read `apps/desktop/test/stop-limit.test.ts:91`
```

Why it matters: release 0.23.0 is about cases that fail under load, and the suite's bound for a state is 30 seconds (`apps/desktop/scripts/state-bound.mjs:17`).

- `apps/desktop/test/stop-reads.test.ts:47` asks that a `git rev-parse` that starts after the reads were ended answers. It has `LATE_GIT_MS`, 2 seconds. With the slowed stand-in it was ended and the case failed.
- `apps/desktop/test/daemon-stop-reads.test.ts:146` asks that the settle put its records back. The gits that do so start after the reads were ended, so each has the same 2 seconds. With the slowed stand-in the record's file did not stand and the case failed.
- `apps/desktop/test/stop-limit.test.ts:95` reads the clock after `removed()` and asks for 299 of the 300 ms that the code counts from inside `removed()`. A pause of the process between the two statements makes the measured time shorter. This one is read and was not seen to fail.

`apps/desktop/test/daemon-stop-reads.test.ts:74` failed in the same run on the same 2 seconds, in the taking back of the worktree. With finding 1's text its undo has the whole limit. The second creation case failed there only because all the gits of a creation at 2 seconds each pass 30 seconds, which is the probe's doing.

In `apps/desktop/src/daemon/under-way.ts`, with `bounded-git.ts` reading `lateGitMs()` at its two uses of `LATE_GIT_MS`:

```ts
let lateGitFor = LATE_GIT_MS;

/** How long, in milliseconds, a git that starts after the reads were ended may run: `LATE_GIT_MS`, or what a case set. */
export const lateGitMs = (): number => lateGitFor;

/** Sets that time for a case whose git may be slow, and back where none is given. */
export function setLateGit(ms = LATE_GIT_MS): void {
  lateGitFor = ms;
}
```

In `stop-reads.test.ts`, `setLateGit()` joins `setGitLimit()` in the `afterEach`, and `setLateGit(STATE_MS)` stands before the `rev-parse`, after the read that is to be ended at 2 seconds. In the settle's case, after `await hangs(that)`:

```ts
    setLateGit(STATE_MS);
    cleanups.push(() => setLateGit());
```

In `stop-limit.test.ts`:

```ts
    const deleted = performance.now();
    removed();
    await over;
```

```aicd
verdict: fixed 3f66bbafd
answer: a case gives a git that has to answer the suite's bound by a mock of `LATE_GIT_MS`, so no source changes for a test; `stop-limit.test.ts` reads its clock before the removal ends.
```

### 4. No case holds that the bound spares the removal of a settle's worktree, nor that it kills a fetch

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/github.ts:230`, `apps/desktop/src/daemon/worktree-bases.ts:129`
evidence: executed `<run> test/stop-limit.test.ts test/stop-reads.test.ts test/daemon-stop-reads.test.ts test/daemon-stop-hangs.test.ts test/worktree-bases.test.ts test/worktree-setup.test.ts test/worktree-setup-end.test.ts test/release-settle-worktree.test.ts test/pull-request.test.ts test/timer-bounds.test.ts` in `<clone2>`, with both breaks in, a probe and no proof
```

Why it matters: `runProcess` runs the `git worktree remove` of a release's settle (`apps/desktop/src/daemon/release-settle-worktree.ts:46`), and `deletes` is what keeps the bound from cutting it. H1 (d) promises that, since a removal cut in its middle leaves a folder no git command removes. With `deletes: () => false` there, no case failed. The build's cases hold the same fact for the git of `bounded-git.ts` alone. With the fetch's `kill` made to do nothing, no case failed either, so a fetch deaf to SIGTERM could be left at work and nobody would see it.

The one case that failed in that run failed on another break, the name of a `gh` that is never taken off the list.

```ts
  it("spares the removal of a settle's worktree at the stop's bound (S10)", async () => {
    const { repo, base } = repository();
    const at = join(base, "settling");
    git(repo, "worktree", "add", "--quiet", at);
    const held = heldGit(base, '[ "$1" = worktree ] && [ "$2" = remove ]');
    const removing = runProcess("git", ["worktree", "remove", at], { cwd: repo, env: { PATH: process.env.PATH ?? "" }, limitMs: 600_000 });
    await until(() => (held.waiting() ? true : undefined), "the held removal");
    endReads();
    killUnderWay();
    expect(sinceDeletion()).toBe(0);
    held.release();
    expect(await removing).toMatchObject({ code: 0, signal: null });
    expect(existsSync(at)).toBe(false);
  });
```

For the fetch, a case beside "starts one fetch for two who ask for a branch at once" of `apps/desktop/test/worktree-bases.test.ts`, whose transport ignores SIGTERM: it calls `killUnderWay()` once the transport runs, and waits until git is gone.

```aicd
verdict: fixed 3f66bbafd
location: `apps/desktop/test/stop-reads.test.ts`, `apps/desktop/test/worktree-bases.test.ts`
answer: a case for the removal of a settle's worktree and one for a fetch killed at the bound, each red with its line taken out.
```

### 5. A folder that does not answer the daemon itself still keeps the process, and the reason the frame gives for leaving the case out does not hold

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/stop-limit.ts:84`, `apps/desktop/src/main/daemon-client.ts:235`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md:28`
evidence: executed `<run> test/test_tmp_thread.test.ts` in `<clone>`, the built daemon with a git that holds its thread in place of the system; executed `ELECTRON_RUN_AS_NODE=1 <electron> test_tmp_worker.cjs <pipe>`
```

Why it matters: this is the row of *Cases left out* that reads `open`, so the round decides on it. The issue names the case by its harm, "as on a network folder that is gone", and the harm comes in it: the app's stop sent no signal and was over after 1.0 s, a signal 13 s before had not ended the process, and the next start said that the process does not answer and to end it with "Force Quit". The harm the issue describes is a bar of the plugin's `skills/implement/frame-reading.md` *Each case left out is decided before the build*, so the orchestrator cannot defer the row by itself. The severity is `should`, since the issue's *Done when* names a git read that hangs, and here the daemon's own call hangs.

The row says that nothing inside a process can end it while its thread stands in the system. That is not so. A second thread of the process ran its timer and killed the process while the main one stood in the open of a pipe nobody writes to (exit 137). So the half of the case in which the stop has begun before the call hangs can be bounded here, at the cost of one thread for the length of a stop. In `stop-limit.ts`, where `uses.watch` is given by `main.ts` alone, since the thread kills the process it runs in:

```ts
/** How much longer than the stop's own look, in milliseconds, the second thread waits, so it ends the process only where a call holds the first. */
const HELD_MS = 1000;

const WATCH = 'const { parentPort, workerData } = require("node:worker_threads"); let timer; const set = (ms) => { clearTimeout(timer); timer = setTimeout(() => process.kill(process.pid, "SIGKILL"), ms); }; parentPort.on("message", set); set(workerData);';

/** Starts the second thread, and gives the call that moves its time. */
export function watchHeld(ms: number): (ms: number) => void {
  const watch = new Worker(WATCH, { eval: true, workerData: ms + HELD_MS });
  watch.unref();
  return (next) => watch.postMessage(next + HELD_MS);
}
```

`stopWithin` starts it with `limitMs` before `look()`, and `look` hands it `waits` each time it sets its timer, so a git that deletes puts it off as well. This text was not run as a whole.

The other half stays: a daemon that already hangs when the person quits answers nobody, and `stopDaemon` then signals nothing. That half is #2173's. This pull request does not close #2156, so the row can also go whole to #2173, where the owner's answer or that issue's own build settles it. In either case the row's cell on why it is left out has to change.

```aicd
verdict: fixed 8e9806d45
answer: the case is built in the second pull request: the stop that began first by a second thread in phase 2, the daemon held already in phase 4 with #2173. The row, the plan and `gaps.md` say so.
```

### 6. The changelog's title and one of its sentences say more than the build holds

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md:1`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md:6`
evidence: executed `<run> test/test_tmp_thread.test.ts` in `<clone>`, a settle's plan whose git hangs; executed the slowed run of finding 3
```

Why it matters: a person reads the title alone in the release's note. It says without a limit that the background process ends "also while git hangs", and where the git of a settle's plan hangs it does not end: the body says so under *What to know*. The other sentence says that a settle's records are put back "unless git hangs there too". A git that only takes longer than two seconds there is ended as well, as on a slow network folder, and the records then stay taken out.

```md
# Changelog: Owlery's background process ends when you quit or restart it, also while git hangs in most of what you press
```

```md
Records that a settle had taken out and not yet committed are put back, unless git hangs there too or takes longer than two seconds.
```

```aicd
verdict: fixed 8e9806d45
answer: both sentences as the round wrote them; the two nits are done with them.
```

## Confirmations

What matched: whether the change does what the issue asks, in the cases of phase 1. A push whose `git check-ignore` hangs, stopped by the app and by a signal, a daemon no person asked to end, and the next daemon on the folder were run at the target (`apps/desktop/test/daemon-stop-hangs.test.ts:108`, `apps/desktop/test/daemon-stop-reads.test.ts:58`). A commit, a save, a press that opens a pull request, a creation, a settle, an archive, a delete and a merge were read from their act to `apps/desktop/src/daemon/daemon.ts:419`. A git of a settle's plan or of a release's close is phase 3's.

What matched: whether what worked before still works. The writes keep their 3 seconds and their end (`apps/desktop/src/daemon/daemon.ts:478`). At the cut, a store is whole, since it is written beside and renamed in one turn of the thread. An archive's half-written store is removed by the next daemon, a restore keeps its marker, a chain's stage is started again, and a merge asked of GitHub is ended by its own signal as before. An idle exit has no act under way, and the end of the six hours takes the same path as a signal.

What matched: whether the tests protect the change, except in finding 1 and finding 4. The build's breaks were read as claims. This round broke the seams none of them names: the fetch of `apps/desktop/src/daemon/worktree-bases.ts`, the two uses of the list in `apps/desktop/src/daemon/github.ts`, and the two waits of the copying of `apps/desktop/src/daemon/worktree-setup.ts`. A `gh` never taken off the list turned the third case of `apps/desktop/test/daemon-stop-hangs.test.ts` red. The two waits of the copying, for Node's own copy and for the removal of its half, turned nothing red. Each only lets the stop run to its cut, so no finding stands on them.

What matched: each candidate of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`. The command printed no line.

Cases that drive another program:

- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the daemon before the stop's limit": the push at 100 stands on the daemon's first lists, shown reached by the wait at 98; the stop at 113 stands on the hung `git check-ignore`, shown reached by the wait at 101; the reads at 115 to 119 stand on the process being gone, shown reached by `stopDaemon` at 113; the second push at 126 stands on the next daemon's lists, shown reached by the wait at 125; the read of the remote at 127 stands on the push, shown reached by its answer at 126
- `apps/desktop/test/daemon-stop-hangs.test.ts` "leaves the folder to an app that opens": the signal at 134 stands on the hung git, shown reached by the wait at 101; the start at 138 stands on the stop having begun, shown reached by the wait at 136; the reads at 140 to 143 stand on the first daemon's end, shown reached by the next one's start at 138
- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the process at the stop's limit": the archive at 160 stands on the plan, shown reached by its answer at 159; the stop at 164 stands on the archive's hung read, shown reached by the wait at 161; the reads at 165 and 166 stand on the process being gone, shown reached by `stopDaemon` at 164; the read at 171 stands on the store's removal, shown reached by the wait at 170
- `apps/desktop/test/stop-reads.test.ts` "is ended with the sentence that says why": the end at 43 stands on the hung git, shown reached by the wait at 42; the `rev-parse` at 47 has 2 seconds, which is finding 3
- `apps/desktop/test/stop-reads.test.ts` "goes on where it removes a worktree": the end and the kill at 61 and 62 stand on the held removal, shown reached by the wait at 60; the signal at 75 stands on the making, shown reached by the wait at 74; the end and the kill at 77 and 78 stand on the taking back, shown reached by the wait at 76
- `apps/desktop/test/stop-reads.test.ts` "ends a snapshot with the abort's words": the end at 94 stands on the hung `git write-tree`, shown reached by the wait at 93
- `apps/desktop/test/stop-reads.test.ts` "ends the copying of a new worktree's files": the end at 119 stands on the hung clone, shown reached by the wait at 118
- `apps/desktop/test/stop-reads.test.ts` "leaves a call of gh to its own limit": the end and the kill at 134 and 136 stand on the hung `gh`, shown reached by the wait at 133
- `apps/desktop/test/stop-reads.test.ts` "is gone soon after its stop's steps ended": the read at 154 stands on the process's end, shown reached by its `close` at 152
- `apps/desktop/test/daemon-stop-reads.test.ts` "ends as one whose git failed": the client's leaving at 65 stands on the hung git, shown reached by the wait at 64; the clock's move at 67 stands on the daemon having seen the client go, shown reached by the wait at 66; the close at 70 stands on the daemon's own request, shown reached by the wait at 68
- `apps/desktop/test/daemon-stop-reads.test.ts` "takes a creation from an issue back": the close at 80 stands on the hung git, shown reached by the wait at 79, and that git is another than the title names, which is finding 1
- `apps/desktop/test/daemon-stop-reads.test.ts` "keeps the work item of a creation": the close at 93 stands on the hung `git log`, shown reached by the wait at 92
- `apps/desktop/test/daemon-stop-reads.test.ts` "stores the work item of a creation that still copies": the close at 115 stands on the hung copy, shown reached by the wait at 114
- `apps/desktop/test/daemon-stop-reads.test.ts` "commits nothing of a settle": the close at 145 stands on the hung `git rm`, shown reached by the wait at 143; the read of the file at 146 stands on gits that have 2 seconds each, which is finding 3
- `apps/desktop/test/daemon-stop-reads.test.ts` "holds the close until git ended": the close at 159 stands on the held removal, shown reached by the wait at 157; the pause at 161 measures time on purpose; the reads from 165 on stand on the close's end, which is awaited at 164
- none in `apps/desktop/test/stop-limit.test.ts`: calls the functions with values and starts no process; `apps/desktop/test/hanging-read-process.ts`: the process one case of `stop-reads.test.ts` starts, which holds no case

One subject: `apps/desktop/src/daemon/github.ts` holds one subject, the runs of `gh` and git that speak to GitHub and to a remote, and the six added lines name such a run as under way where it is started.

## Nits

| What differs | Location |
|---|---|
| The sentence says that the process's timers stand still while the Mac sleeps, so that the bound counts time awake. Node's timers count the sleep: `process.hrtime` read 193,395 s where the Mac had been up for 193,385 s, 158,569 s of them awake. So a Mac that sleeps during a stop wakes past the bound, and the stop is cut at once. A stop of a healthy commit whose processes stood still for 12 s was cut at 12.3 s and committed nothing. The base also ends that commit, by its 3 seconds | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/grounding.md:59` |
| The flow says that the background process ends within ten seconds where git hangs in something the person pressed. It does not where that press reads what a settle would remove, until the second part | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/user-flow.md:13` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target, which no phase ran. Its label `unverified` is honest: the row of `gaps.md` names the broad run | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/gaps.md:6` | the orchestrator, by the broad run |
| A folder on a real network drive that is gone. The round held the daemon's thread by a git in its place, as the frame's grounding did, and whether macOS lets SIGKILL end a process that stands in such a call was not run | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md:28` | the work item of #2173 |
| S17, an app of an earlier build beside this daemon: read, not run | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md:54` | the orchestrator, by the read of `phase-1.md` |

## Probes

| Command | Result |
|---|---|
| `<run> test/stop-limit.test.ts test/stop-reads.test.ts` in `<clone>` | 15 passed |
| `<run> test/test_tmp_reads.test.ts` and `<run> test/test_tmp_adds.test.ts` in `<clone>`: which git finding 1's case hangs | `git worktree add` in 4 runs of 4. With the stand-in at the record's own `git add`: undone whole with the real waits, the branch left with the case's waits in 3 runs of 3 |
| The same first file: the reads ended once a copy's staging folder stood | the copy not ended after 5 s in 6 runs of 6, its `cp` still running |
| `<run>` of the ten files finding 4 names in `<clone2>`, six breaks at once | `Tests  1 failed \| 108 passed (109)`; the one that failed read `with gh, git remote still under way` |
| `<run> test/daemon-stop-reads.test.ts test/stop-reads.test.ts` in `<clone2>`, each git of `gitThat` slowed by 2 s | `Tests  4 failed \| 8 passed (12)`, as finding 3 says |
| `<run> test/test_tmp_sleep.test.ts` in `<clone>`: a save whose hook takes 1.5 s, stopped, with every process stood still for 0 s and for 12 s | 0 s: committed. 12 s: cut 12.3 s after the stop began, not committed, no `index.lock` left, and the next commit went through |
| Case left out, a call that holds the thread: `<run> test/test_tmp_thread.test.ts` in `<clone>`, a settle's plan whose `git tag` hangs | the app's stop resolved after 1.0 s with the process alive and no signal sent; 13 s after a SIGTERM the process was alive; the next start, given 5 s, named the process to end with "Force Quit" |
| Case left out, a git that deletes: `<run> test/test_tmp_rows.test.ts` in `<clone>` | the app said after 15.1 s that the process did not stop; the process was gone 0.1 s after git ended, the folder was gone, and the next daemon listed the work item |
| Case left out, a daemon of the build before: `<run> test/daemon-stop-hangs.test.ts` in `<clone2>`, with `apps/desktop/src/daemon` at `7c587eea7` and the target's `src/main` | 3 failed: `stopDaemon` said after 15 s that the process did not stop |
| S10, "as today": `<run> test/daemon-stop-reads.test.ts -t S10` | `at the base:` 1 passed, `at the target:` 1 passed, in the run of the ten files |
| S11, "as today": `<run> test/chain-stage-cut.test.ts` | `at the base:` 8 passed, `at the target:` 8 passed |
| `ELECTRON_RUN_AS_NODE=1 <electron> test_tmp_worker.cjs <pipe>`: a second thread's timer while the main thread opens a pipe nobody writes to | the process was killed after 1.5 s, exit 137 |
| The fixes of findings 1 to 4 in `<clone3>`: `<run> test/daemon-stop-reads.test.ts test/stop-reads.test.ts test/stop-limit.test.ts test/test_tmp_reads.test.ts` | 23 passed, the case of the settle's worktree among them, and the probe's copy ended with no `cp` left. A case for the fetch was not written |
| The same fixes, `<run> test/daemon-stop-reads.test.ts test/stop-reads.test.ts` in `<clone3>` with each git of `gitThat` slowed by 2 s | `Tests  2 failed \| 11 passed (13)`: the `rev-parse` and the settle's case passed. The two creation cases ran out of the 30 s wait for the git that hangs, since a creation's gits before it take 2 s each |
