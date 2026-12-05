# Review round 6: 1796454509-a-work-item-has-no-diff-view

```iadd
target: 6548a21b, fixes 9a32be23..6548a21b
```

This is the verifying round after round 5's fix pass. Its range `9a32be23..6548a21b` holds round 5's record `4d6e94ac`, the orchestrator's fold `eefb2d80` (a row of `frame/plan.md` *Judgments of the run*), the fix `4bbb94fe`, its cases `ae356e95`, `5e279e4e`, `a0ff0908` and `9200b9c5`, the texts `762c2d99`, `3824e41d` and `469a441d`, and the close blocks `6548a21b`. The range holds no merge of the base. The round read the fix diff whole (`git diff 9a32be23..6548a21b -- apps/desktop`), `apps/desktop/src/daemon/turn-bounds.ts` and `apps/desktop/src/daemon/worktree-snapshot.ts` whole at the target, the daemon's close and the daemon process's stop that call into them (`apps/desktop/src/daemon/daemon.ts:785-830`, `apps/desktop/src/daemon/main.ts:61-77`), the app's stop of the daemon (`apps/desktop/src/main/daemon-client.ts:139-162`), the four other places of the daemon that spawn a process group and signal it (`apps/desktop/src/daemon/gate.ts:150-215`, `apps/desktop/src/daemon/github.ts:130-160`, `apps/desktop/src/daemon/source-reads.ts:225-290`, `apps/desktop/src/daemon/worktree-bases.ts:103-118`), and the records a later step acts on, each to its end at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md`.

Carried from rounds 1 to 5 as coordinates, not re-established: where each subject of the work lives (*Scope* items 2 to 10), the reading of H1 to H4 and of the code the range does not touch, the merge resolutions rounds 2 to 4 read, round 4's reading that `endSessions` bounds the archive's wait on the panes at 3 s, and round 5's reading of `heldGit`. Round 1's finding 7 stands deferred to the framer's fold, which `a9c78de0` made, and is not written up again. Re-derived here: the three closes of round 5, the new code of the range on every axis, H5, `## Rule changes` and `changelog.md` against the code, the new cases' runs and cost, and the notice of the files the work grew.

The chains, by `apps/desktop/role-bundle/agents/orchestrator.md:322-336`, where a chain runs back only through a `reopens:` or a `recurs:` line and a `regression:` line joins none. Round 4's finding 1 and round 5's finding 1 (`recurs: round-4#1`) make a chain of two. Round 5's finding 2 carries `regression: round-4#1` alone, so it starts a chain of its own, of one. No finding of this round stands at a chain's third finding. Finding 1 below stands in `TurnBounds.bounded`, which no earlier finding's `location:` named, so it carries no `recurs:` line and joins no chain. Finding 2 is located in the work item's records alone, so it counts toward neither signal. Finding 3 carries `recurs: round-5#2`, so it is the second finding of round 5's finding 2's chain. The row of `frame/plan.md:93` reads round 5's finding 2 as a second finding of round 4's chain. Under that reading finding 3 would be a third, and under the definition above it is not; the orchestrator weighs which. The row's reading changed nothing round 5's pass did, which took all three findings either way.

## Findings

### 1. A snapshot waiting in its worktree's queue reads its deadline on the wall clock while its timer runs on another clock, so a step of the wall clock fails it without a git and says that Owlery ended a git it never started

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/turn-bounds.ts:181`, `apps/desktop/src/daemon/turn-bounds.ts:191-192`, `apps/desktop/test/turn-bounds.test.ts:220`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` in `apps/desktop` of a `git clone --no-local` at `6548a21b`, whose first case printed `{"probe":"clock","snapshotCalls":1,"timerMsAdvanced":0,"wallMsStepped":60000,"read":"Owlery could not take the snapshot of the worktree when the turn ended, so it cannot read the turn: Git did not write the snapshot within 30 s, so Owlery ended it."}`; read `apps/desktop/src/daemon/turn-bounds.ts:179-199`, the default `toFake` of vitest 4.1.12 (`node_modules/.pnpm/vitest@4.1.12_*/node_modules/vitest/dist/chunks/test.DNmyFkvJ.js:3299`)
regression: round-5#1
```

Why it matters: the unit is `TurnBounds.bounded` (`turn-bounds.ts:179-199`), which the fix `4bbb94fe` changed. H5 says each snapshot "is bounded at 30 s from the moment it is asked for" and that one "whose 30 s ran out in the queue fails without starting a git". The fix counts those 30 s on two clocks. The timer that aborts the snapshot is a `setTimeout`, which counts on Node's monotonic clock. The check made when the queue reaches the snapshot reads `Date.now()`, the wall clock (`turn-bounds.ts:181`, `turn-bounds.ts:192`). The defect came from reading the queue's half of the bound on the wall clock.

The wall clock steps where the system sets the time: a correction from the network's time service, a person changing the time, and, likely, a Mac waking from sleep, where the wall clock has moved on and a monotonic clock may not have. That last one was not run here, since it rests on whether libuv's timers count the time a Mac sleeps. The probe held a turn's start snapshot, queued its end snapshot behind it, stepped the wall clock 60 s forward with no timer time gone, and let the start snapshot come out. The end snapshot then failed at once and never called git, and the turn read as "Git did not write the snapshot within 30 s, so Owlery ended it." The person is told that a git ran 30 s and was ended, and the last turn of acceptance row 6 can no longer be read, though no git ran at all.

The clock check exists for the case where the queue reaches a snapshot in the same timer tick as its own deadline (`turn-bounds.ts:191`). The case at `turn-bounds.test.ts:220` holds it, since three snapshots asked at once share one deadline. A monotonic clock keeps that and drops the wall clock's steps. `performance.now()` reads the clock libuv's timers read, and vitest 4.1.12 fakes `performance` by default, so the case at `turn-bounds.test.ts:220` keeps its meaning.

```ts
// apps/desktop/src/daemon/turn-bounds.ts, in `bounded`.
// Precondition: Node's timers and `performance.now()` both read libuv's monotonic clock, which a step of the wall clock does not move; vitest's fake timers fake both by default.
    const deadline = performance.now() + boundMs;
// ...
      // The clock is read beside the signal, since the queue may reach the snapshot at its deadline before its timer has run. It is the timers' own clock, so a step of the wall clock fails no snapshot.
      if (ended.signal.aborted || performance.now() >= deadline) return { failed: snapshotOverSays(boundMs) };
```

The case the fix pass owes stands beside `turn-bounds.test.ts:220`: on fake timers, a start snapshot held, an end snapshot queued behind it, `vi.setSystemTime(Date.now() + 60_000)`, which moves the wall clock alone, the start snapshot let out, and the snapshot stand-in read as called twice. It fails against the code at the target, as the probe shows.

### 2. The rule texts of both editions and the changelog say the daemon's close waits at most 30 seconds after the last snapshot asked for, while the close also waits for each git the bound ended to exit

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/design.md:126`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/design.md:131`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/changelog.md:16`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` in `apps/desktop` of a `git clone --no-local` at `6548a21b`, whose second case printed `{"probe":"close","boundMs":500,"writtenAt":505,"closedAt":2518,"idsAfterClose":[false,false]}`; executed `git grep -n -E "daemon's close, lasts|데몬의 종료도|or quit longer" 6548a21b -- agentory/threads/1796454509-a-work-item-has-no-diff-view docs apps/desktop/src`, which printed `changelog.md:16`, `frame/design.md:126` and `frame/design.md:131`; read `apps/desktop/src/daemon/turn-bounds.ts:152-158`, `apps/desktop/src/daemon/worktree-snapshot.ts:71-90`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/design.md:109`
regression: round-5#3
```

Why it matters: the unit is the three sentences the fix `4bbb94fe` rewrote to close round 5's finding 3. The settle writes each `to` of `## Rule changes` into `docs/architecture.md` and `docs/architecture.ko.md`, and the changelog goes to the person. H5 states the close as the code has it: every wait ends within 30 s of the last snapshot asked for, and "the daemon's close also waits for each git the bound ended to exit" (`frame/design.md:109`). `TurnBounds.close` waits for the queues and then for each git in `gits` (`turn-bounds.ts:153-158`). A git whose group outlives SIGTERM is sent SIGKILL 2 s later (`worktree-snapshot.ts:71-78`). The three sentences drop that wait:

- "So no wait on a worktree's snapshots, a prompt's, a read's, an archive's or the daemon's close, lasts longer than 30 seconds after the last snapshot asked for." (`frame/design.md:126`)
- "그래서 프롬프트도, 읽기도, 보관도, 데몬의 종료도 마지막으로 요청된 스냅숏으로부터 30초보다 오래 기다리지 않습니다." (`frame/design.md:131`)
- "so a stuck git holds no archive, read, prompt or quit longer than 30 seconds after the last snapshot asked for." (`changelog.md:16`)

The probe ran a real `TurnBounds` over `snapshotWorktree`, with a bound of 500 ms, on a repository whose clean filter ignores SIGTERM. `written` came out at 505 ms and the close at 2,518 ms, 2 s past the bound. A git that no signal ends, such as one waiting on a file system that does not answer, holds the close for as long as it waits, which H5 accepts. A reader of the policy document who sets a wait on the daemon's quit from the 30 seconds, or a person told that a quit waits no longer than that, acts on a bound the close does not keep.

The `git grep` is a sample of the statements, since a sentence that says it in other words escapes it. It also reaches no code comment: the comment of `SNAPSHOT_BOUND_MS` says "every wait on a worktree's snapshots" (`turn-bounds.ts:29-32`) and names no close, so it stays true. The row of `frame/plan.md:93` says the same of the close before the fix added the wait on `gits`. It records the orchestrator's judgment on its date, and no reader acts on it, so the snippet leaves it.

```text
frame/design.md:126, in the `to`, replacing "So no wait on a worktree's snapshots, a prompt's, a read's, an archive's or the daemon's close, lasts longer than 30 seconds after the last snapshot asked for.":
So no wait on a worktree's snapshots, a prompt's, a read's or an archive's, lasts longer than 30 seconds after the last snapshot asked for, and the daemon's close waits that long and then for each git it ended to exit, sending whatever of git's process group outlived SIGTERM a SIGKILL 2 seconds later.

frame/design.md:131, in the `to`, replacing "그래서 프롬프트도, 읽기도, 보관도, 데몬의 종료도 마지막으로 요청된 스냅숏으로부터 30초보다 오래 기다리지 않습니다.":
그래서 프롬프트도, 읽기도, 보관도 마지막으로 요청된 스냅숏으로부터 30초보다 오래 기다리지 않습니다. 데몬의 종료는 그만큼 기다린 다음, 데몬이 끝낸 git이 모두 끝나기를 더 기다리고, git의 프로세스 그룹에서 SIGTERM 뒤에도 남은 것에는 2초 뒤에 SIGKILL을 보냅니다.

changelog.md:16, replacing "so a stuck git holds no archive, read, prompt or quit longer than 30 seconds after the last snapshot asked for.":
so a stuck git holds no archive, read or prompt longer than 30 seconds after the last snapshot asked for, and a quit waits besides for each git Owlery ended to exit, which a SIGKILL 2 seconds after the SIGTERM ends.
```

### 3. A git that a signal ended with nothing on its error stream is refused with "git rev-parse ended with null", since the replacement of `execFile` dropped the signal's name

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-snapshot.ts:69`, `apps/desktop/src/daemon/worktree-snapshot.ts:82-90`, `apps/desktop/test/worktree-snapshot.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round6_signal.test.ts` in `apps/desktop` of a `git clone --no-local` at `6548a21b`, which printed `{"probe":"signal","out":{"KILL":"git rev-parse ended with null","SEGV":"git rev-parse ended with null"}}`; read `apps/desktop/src/daemon/worktree-snapshot.ts:37-92`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/trail/rounds/round-5.md:182-186`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/trail/rounds/round-5.md:197`
regression: round-5#2
recurs: round-5#2
```

Why it matters: the unit is `run` of `apps/desktop/src/daemon/worktree-snapshot.ts:37-92`, the function round 5's finding 2 named, which the fix `4bbb94fe` rewrote from `execFile` to `spawn`. H2 says a turn whose snapshot git could not write is refused "with a sentence that ... gives git's words", and acceptance row 9 says the source gives "git's words". The fix replaced the mechanism by which `run` reached its failure's words, and its `answer:` lists nothing that `execFile` handled (`round-5.md:197`). The defect came from that missing list.

The round listed what the replaced call handled, from the call and from what `execFile` gives: the output decoded as UTF-8, which `setEncoding` keeps (`worktree-snapshot.ts:51-52`); a bound of 1 MiB on each stream, past which `execFile` ended git and failed, which the fix drops, and which only turns into a success a snapshot whose `git add --all` printed that much; an input pipe, now `ignore`, which no git of the snapshot reads; the abort's SIGTERM and its words "The operation was aborted", which the fix keeps and widens to git's group; a git that could not start, kept through `error`; a git that exited with a code, kept as its error stream or "git … ended with" the code; and a git that a signal ended, whose signal the fix drops. `exit` and `close` take the exit code alone (`worktree-snapshot.ts:82-90`), the code is null when a signal ended git, and `String(code)` writes "null" (`worktree-snapshot.ts:69`). Round 5's paste-ready `run` wrote `String(code ?? signal)` (`round-5.md:182-186`), and the build left the signal out.

The probe put a stand-in `git` first on `PATH` that ends itself with SIGKILL, then with SIGSEGV, and called `snapshotWorktree`. Each refused with "git rev-parse ended with null". A person reading the last turn then sees "Owlery could not take the snapshot of the worktree when the turn started, so it cannot read the turn: git rev-parse ended with null", which names no cause. A git that crashes, or that something on the machine ends, prints nothing on its error stream as a rule, so this is the sentence such a failure always gets.

```ts
// apps/desktop/src/daemon/worktree-snapshot.ts, in `run`; no precondition beyond Node's `exit` and `close`, which give the signal where the code is null.
    let by: NodeJS.Signals | null = null;
// ...
      else reject(new Error(stderr.trim() || `git ${args[0] ?? ""} ended with ${String(code ?? by)}`));
// ...
    child.on("exit", (exitCode, exitSignal) => {
      exited = true;
      code = exitCode;
      by = exitSignal;
      if (killed) settle();
    });
    child.on("close", (exitCode, exitSignal) => {
      code ??= exitCode;
      by ??= exitSignal;
      settle();
    });
```

The case the fix pass owes stands in `apps/desktop/test/worktree-snapshot.test.ts`: a stand-in `git` first on `PATH` that ends itself with a signal, and the refusal read whole as "git rev-parse ended with SIGSEGV". It pins the sentence the person reads, as contract rule 14 asks. The `answer:` of its close names each item of the list above with the case that holds it or why it goes.

## Confirmations

```iadd
confirms: round-5#1
```
What holds: each snapshot's bound now counts from its ask. `bounded` reads a deadline and starts its timer at the call (`turn-bounds.ts:180-189`). A snapshot whose bound ran out in the queue comes out failed and starts no git, read by the signal and by the clock (`turn-bounds.ts:190-192`). `write` hands `bounded` the worktree's queue (`turn-bounds.ts:202-205`), and a read of a running turn an empty one (`turn-bounds.ts:147`). Each git started is kept in `gits` until it ends, and `close` waits for the queues and then for each git (`turn-bounds.ts:90`, `turn-bounds.ts:153-158`). So the tail of a worktree's queue comes out by its own deadline, and every snapshot before it by an earlier one, which is the request-time form of `frame/plan.md:93` and H5 (read). The close's proving files, run once at the target, passed 30 cases, among them the case "counts each snapshot's bound from when it was asked for …" (executed). The finding carried `recurs: round-4#1`, so the fix owed each path into and out of `written`. The `answer:` names the new case and the waits it ends, and no list of the paths. The round made the list from the unit's code at the target and found a case for each. A worktree with no queue resolves at once, which the archive cases of the real path pass through. A tail written in time is held by "writes the end snapshot of the turn an archive cuts …". A tail git refused is held by "refuses a turn whose start or end snapshot failed …". A tail ended at its bound with its git running is held by the case at `turn-bounds.test.ts:179` and by the archive case at the bound. A tail failed in the queue is held by the case at `turn-bounds.test.ts:220`. A git that outlives its abort, which holds the close, is held by the same case's `stubborn` part. Each passed in the run above (executed). The `answer:` names one mutant that survived, the removal of `void git.then(() => this.gits.delete(git))`, with grounds that no caller observes it. Those grounds hold as equivalence: `close` awaits settled promises to the same result, and what differs is one settled promise kept for each snapshot of the daemon's life. The red runs and the other mutants are read as the builder's claims and were not run here. The fix leaves finding 1 above in the same method.

```iadd
confirms: round-5#2
```
What holds: `run` spawns git with `detached: true`, so git leads a process group of its own, and at the abort it sends the group SIGTERM, then SIGKILL `SNAPSHOT_END_GRACE_MS` later (`worktree-snapshot.ts:44`, `worktree-snapshot.ts:53-79`). It starts no git where the signal aborted already (`worktree-snapshot.ts:39-42`). The class the finding named, a clean filter, a long-running filter and an fsmonitor hook, each has its case, and so do a group that ignores SIGTERM, a process out of git's group that holds a pipe, and an abort before the start. All passed at the target, and `pgrep -fl "hanging-filter|sleep 600|setsid"` then listed nothing (executed). The fix replaced a mechanism, and its `answer:` lists nothing the replaced `execFile` handled; finding 3 above is that list and the one item the fix dropped wrongly. The red run and the mutants the `answer:` names are read as the builder's claims and were not run here.

```iadd
confirms: round-5#3
```
What holds: the Korean `to` (`frame/design.md:131`) now states the bound as the English one does: 30 s from the ask, the queue's wait counted, a snapshot run out in the queue starting no git, and a git still running at 30 s ended with what stays in its process group. `git grep -n -E "30 seconds|30초|30 s"` over `frame/design.md` and `changelog.md` names lines 109, 126 and 131 and line 16, each stating the time from the ask (executed). What the fix wrote of the close in both editions is finding 2 above.

What matched, `detached` against the daemon's stdio, exit and shutdown: the four other subjects of the daemon that run a command spawn it the same way, as a group leader signalled by its negative id (`gate.ts:159`, `github.ts:135`, `source-reads.ts:238`, `worktree-bases.ts:103`), so the snapshot's git now follows the daemon's convention. Git's input is `ignore` and its two outputs are pipes the daemon reads, so the daemon's own streams are not handed on. The app stops the daemon by its own id alone (`daemon-client.ts:155`), and nothing signals the daemon's group, so a git that leaves it changes no stop. A daemon that is killed leaves its snapshot's git running as an orphan, as `execFile` did. At a normal stop `main.ts:74` awaits the daemon's close, which awaits `TurnBounds.close` (`daemon.ts:795`, `daemon.ts:833`), and that awaits each git the bound ended (read).

What matched, the SIGKILL that comes after the group ended: the timer of `end` is never cleared, so 2 s after an abort `run` signals `-pid` whether or not the group still has a process. The repository's other group kills skip the signal once their leader exited, and `gate.ts:151-153` gives the reason: the id may then name another's processes. While any process of the group lives, the system gives its id to no other process or group, so the SIGKILL reaches only what it should. Once the group is empty, the id names another's group only if the system has reused it within those 2 s. On macOS ids are handed out in order up to about 100,000 before they wrap, so no finding. The open timer keeps the daemon's process alive at most 2 s and never past `process.exit` at `main.ts:76`. At a stop, a process of the group that outlived SIGTERM and holds none of git's pipes is not killed if the daemon exits first. That case needs a filter that both ignores SIGTERM and lets go of the pipes, and it was not run (read).

What matched, the new cases' cost and flakiness: `worktree-snapshot.test.ts` took about 4.6 s, of which the two cases that wait for the SIGKILL took 2,105 ms and 2,082 ms, and `turn-bounds.test.ts`'s new case runs on fake timers in 1 ms. No case sleeps a fixed time: each waits through `until`, which polls every 20 ms for 5 s at most. The bounds asserted are 2,000 ms against 83 ms measured for SIGTERM, and 1,900 to 4,000 ms around the grace, at a 1-minute load near 2.9 (executed). The cleanups run in reverse, so the kill of the filter's processes runs before the removal of the folder that holds their ids (`worktree-snapshot.test.ts:15-17`, read). Each new case holds a fact its group's other cases do not: an item of the class, SIGTERM against SIGKILL, a process out of the group, or no git at an early abort.

What matched, the records the range changed: `frame/plan.md:93` names the orchestrator's choice of the request-time form, with its grounds. H5 (`frame/design.md:109`) matches the code, including the close's wait on `gits`. `gaps.md` is unchanged by the range and keeps the broad gate's row. No record of the range calls the suite passed, so the suite's label stays honest. The fix pass changes no path of the `screenshots` entry of `Check inputs`.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the daemon's root alone. The range changes one comment line of it, the doc of `snapshotBoundMs`, and its count stays 968 against 946 at the merge base.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` still holds the panes alone; this work's 30 lines over the merge base (849 against 819) hand the turns a pane's prompt, its turn's end and its exit, and the range did not change the file.

One subject: `apps/desktop/src/renderer/index.html` still holds the window's page alone, its markup and its style with no logic; this work's share stays 50 lines over the merge base (1603 against 1553), and the range did not change the file.

When findings 1 to 3 are closed and a round reads the closes, the next steps are the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real Claude Code pane waits at its prompt for the start snapshot, and whether its last turn then holds a committed and an uncommitted file | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q1, #916 | The owner |
| Whether each prompt's wait for the start snapshot is acceptable | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q2, #916 | The owner |
| The typecheck, the whole suite and the broad gate at the target, and the typecheck of the snippets of findings 1 and 3 | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:7` | The orchestrator |
| Whether libuv's timers on macOS count the time the Mac sleeps, which decides whether a wake from sleep is one of finding 1's steps of the wall clock | `apps/desktop/src/daemon/turn-bounds.ts:192` | The fix pass of finding 1 |
| Whether a `UserPromptSubmit` can reach the daemon after its pane's process exited, which round 4 left and round 5's fix pass said the orchestrator files | `apps/desktop/src/daemon/daemon-panes.ts:369-393` | The orchestrator, to probe it or file it |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the worktree, with `origin/release/v0.5.0` at `6aa1bcf0` | Exited 0 and named `apps/desktop/src/daemon/daemon-panes.ts` (849 lines, 819 at the merge base), `apps/desktop/src/daemon/daemon.ts` (968, 946) and `apps/desktop/src/renderer/index.html` (1603, 1553) |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/turn-bounds.test.ts test/worktree-snapshot.test.ts --reporter=verbose` in `apps/desktop` of a `git clone --no-local` at `6548a21b` under the round's scratch folder, its `node_modules` linked to the worktree's, at a 1-minute load of 2.44 | 2 files, 30 cases passed, exit 0, in 9.24 s; then `pgrep -fl "hanging-filter\|sleep 600\|setsid"` listed nothing, exit 1 |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` in the same clone, at a 1-minute load of 2.90: a `TurnBounds` on fake timers whose end snapshot waits behind a held start snapshot while the wall clock steps 60 s; then a real `TurnBounds` over `snapshotWorktree`, bound 500 ms, on a repository whose clean filter ignores SIGTERM | Printed `{"probe":"clock","snapshotCalls":1,…,"read":"Owlery could not take the snapshot of the worktree when the turn ended, so it cannot read the turn: Git did not write the snapshot within 30 s, so Owlery ended it."}` and `{"probe":"close","boundMs":500,"writtenAt":505,"closedAt":2518,"idsAfterClose":[false,false]}`; 2 cases passed, exit 0; `pgrep -fl "trapped-filter\|sleep 600"` then listed nothing |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round6_signal.test.ts` in the same clone: `snapshotWorktree` with a stand-in `git` first on `PATH` that ends itself with SIGKILL, then with SIGSEGV | Printed `{"probe":"signal","out":{"KILL":"git rev-parse ended with null","SEGV":"git rev-parse ended with null"}}`; 1 case passed, exit 0 |
