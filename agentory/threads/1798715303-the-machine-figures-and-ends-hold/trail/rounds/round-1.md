# Review round 1: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: 6aff9870e against d609daf30
```

The round reviews phases 1 and 2. Phases 3 to 5 of `frame/plan.md` are not built, and the round reads nothing of them as missing. `<clone>` below is the round's clone of the branch, and `<round>` is the folder it stands in.

## Findings

### 1. Where `/bin/ps` gives no answer, Owlery starts a second agent in a worktree in which the cut one may still write, and only its log says so

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:723`, `apps/desktop/src/daemon/daemon-chain-start.ts:753`, `apps/desktop/test/chain-handover-cut.test.ts:459`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/changelog.md:9`, `docs/architecture.md:121`, `docs/architecture.ko.md:121`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts` in `<clone>/apps/desktop` at the target and with `apps/desktop/src` of d609daf30; executed `git grep -n -F "it can still run" -- apps docs agentory/threads/1798715303-the-machine-figures-and-ends-hold`
```

Why it matters: `docs/architecture.md:121` says why the daemon ends a cut stage's process before it starts the stage again: "since whether a role session ends when its daemon crashes has not been run and one worktree does not hold two agents". Where the process is not read, `endCut` ends nothing and gives `false`, the same answer as for a process that is another's. `resumeCut` then takes the process's id off the stage and starts the chain. In the probe the new build and then the inspector started while the old build's process group still stood, in the same worktree. The old agent goes on for as long as it has work. Its edits, its commits and its git acts mix with the new one's: the new build's commit can take half of the old one's change, and either can overwrite a file the other just wrote. The chain's words name nothing of it. They read "The inspector cleared …", and a person has no cause to open the daemon's log.

What the release before did differs by how the reading failed. The probe ran each at both commits, with a stand-in for `/bin/ps`:

| The reading | At the base | At the target |
|---|---|---|
| macOS refuses the start (`spawn EPERM`) | No second agent. The chain stays stopped with "The daemon ended while the build of phase 1 ran.", and the rejection is handled by nothing | The second agent starts beside the first |
| `/bin/ps` does not end | No second agent within the 25 s the probe watched, since the reading had no limit | The second agent starts after 10 s |
| A signal ends `/bin/ps` | The second agent starts beside the first | The same |

So the change takes the hazard into two cases in which the base did not have it, beside the one in which it did. The first two had to be mended, since the base's ends there are an unhandled rejection and a wait without end. Starting beside the process is the one way of mending them that can lose work. The row S2 of `frame/design.md` *User scenarios & acceptance* asks for this ("each goes on as it does today where the reading failed"), and the case at `chain-handover-cut.test.ts:459` pins it. Neither is a ground: the policy sentence stands above both, and *Scope* item 3 of the same frame refuses the same bargain for the end by force.

It is rare. It takes a daemon that ended without stopping, a stage's process that outlived it, and a `/bin/ps` that is refused, killed or late. It is a `must` for what it costs and because nobody is told.

The smallest rule that holds: where the reading gives no answer, nothing starts while a process group of the stored id stands. `kill` with the signal 0 says that without `/bin/ps`, and `endCut` already asks it. Where no such group stands, the chain starts again as today. Where one stands, the chain stays stopped and its sentence, which the work item's view shows, says why and what the person does. The stage's ledger entry is written as before. The stage keeps its process's id, so `CutSessionRecords.runs` goes on saying that the session was not ended. No wait and no retry is needed: the person's start goes on.

The round built this in `<clone>` and ran it. `tsc --noEmit` passed. With a process that stands the chain stopped with the sentence, for the refusal and for the signal, and no agent started. After that process was ended, the person's start took the chain to its end with both ledger entries. Of `chain-handover-cut.test.ts`, 18 of 19 cases passed; the one that failed is the case that pins the opposite. With a process that had ended and a reading that was refused, the chain started again by itself and reached its end.

```ts
// apps/desktop/src/daemon/daemon-chain-start.ts, in resumeCut, in place of `const ended = await cutEnded(…)`:
      let unread: string | null = null;
      const ended = await cutEnded(cut, async (pid, startedAt) => {
        const end = await this.endCut(pid, startedAt);
        if (typeof end === "boolean") return end;
        unread = end.unread;
        return false;
      });

// … the ledger entry as it stands, then in place of the comment "The stage's process is ended, is another's or was not read, …":
      // One worktree does not hold two agents, so nothing starts beside a process that may be the stage's own. The stage keeps its id and its session, and the person starts the chain.
      if (unread !== null) {
        this.storeRefusal(workItemId, "cut", unread);
        this.broadcastInbox();
        return;
      }
      // The stage's process is ended or is another's, so its id and its session are kept no longer. The write is no stop of the chain, which keeps its request.

// in endCut, whose result becomes Promise<boolean | { unread: string }>; `gone` moves up from below `signal`, unchanged,
// and these lines take the place of the one `console.error(…)`:
    if (!none && printed.trim() === "") {
      // With no group of that id nothing of the stage is left, whatever `ps` would have said.
      if (gone()) return false;
      const why = (error?.message ?? "it printed nothing").trim().replace(/\.+$/u, "");
      console.error(`\`/bin/ps\` did not read process ${String(pid)} of a stage that the daemon's end cut, so Owlery ended nothing of that stage and started nothing beside it: ${why}`);
      return { unread: `Owlery could not read whether process ${String(pid)} is the agent or the check that was at work, and it still runs, so nothing was started beside it (${why}). End that process if it is, then start the chain` };
    }

// The comment above endCut, its last sentences:
//   A process that is not shown to be the stage's own is left alone. It gives
//   whether it signalled the group, or, where `ps` gave no answer and a group
//   of that id stands, why nothing is known of it, which the log says too. A
//   daemon that closes meanwhile waits no longer.

// The comments above resumeCut, and of `cutEnded` and `withoutCutLive` in
// apps/desktop/src/daemon/chain-restart.ts, say when the id is taken off the
// stage: add "a stage whose process was not read and still stands keeps both,
// and its chain does not start".

// apps/desktop/test/chain-handover-cut.test.ts, in place of the case at line 459, three cases:
//   1. refused, and the group stands: no group signalled, no start after the restart, the chain
//      `stopped` with the sentence, the log's line; then the group is ended and the person's start
//      takes the chain to its end.
//   2. refused, and the group has ended (wait for ESRCH, not for any error, since a group whose
//      processes are not reaped yet answers EPERM): the chain starts again.
//   3. the Mac's own `/bin/ps`, and the process has ended: the chain starts again and the log holds
//      no line of it. No case holds the `none` branch of endCut today, and with this fix it
//      decides whether the chain starts.

// docs/architecture.md:121, after "so an id the system gave again after a restart of the machine is never signalled.":
//   Where `ps` gives no answer and a process group of that id still stands, the daemon starts
//   nothing beside it: the chain stays stopped, its sentence names the process, and the person starts it.
// docs/architecture.ko.md:121, after the same sentence:
//   `ps`가 답하지 않고 그 id의 프로세스 그룹이 아직 있으면 데몬은 그 옆에 아무것도 시작하지 않습니다. 체인은 멈춘 채로 있고, 그 문장이 프로세스를 밝히며, 사람이 체인을 시작합니다.

// changelog.md, in place of the last bullet:
//   - **Two other places no longer fail where macOS refuses that list, or wait for it without end.**
//     One is a stage that was cut when Owlery's background process ended. Where Owlery cannot read
//     whether that stage's agent or check still runs, and a program with its number does, Owlery now
//     starts nothing beside it: the work item says so and names the program, and you start the chain.
//     The other is the end of a ready worktree's setup. What Owlery cannot see there can go on
//     running, and the background process's log says so.
```

The search on the sentence's words also printed the line in `docs/architecture.md:101`, which speaks of another process and stands. A search on words is a sample. The fix pass owes the frame's row S2 and phase 1's record nothing in code, and the orchestrator owes S2 a correction, since it asks for what this finding refuses.

```aicd
verdict: fixed 7e2cd8991
answer: `cut-stage-end.ts#endCut` asks the stage's process group first, by the signal 0, and never for an id at or below 1; any answer but ESRCH says that it stands. A group that stands is ended where `/bin/ps` shows its leader as the stage's own. Where the leader has ended, or was not read, nothing is signalled, and the group has the wait of 10 s to end by itself. What stands after that, or after SIGKILL, keeps the chain stopped, with a sentence that names the group, how to list it and what to do. The stage keeps its process id, so each later start asks again. The paste-ready fix was taken wider in three places: it held the chain for an unread `ps` alone, where the run's judgment asks for a leader that has ended too; it held the daemon's own start again alone, and every start is refused now (`beginChain`), since the watch's start for a merge of the base and a request's start have no person behind them either, and `bringUpRefused` tells the watch so before it starts; and the sentence names a group in place of one process. The reviewer's limit 1 is taken in 43d9ace8f: a ready worktree's setup that gave its turn up fails with a sentence, in place of running again, where what it had started was not read. S2 of `frame/design.md` and two rows of its *Rule changes* say so. 084aad158 repairs two cases of 7e2cd8991, which could judge before the daemon had read the branch and before the wait had begun. Handled and gone: `endCut`'s own log line that ended with "it can still run", for the one line of `endsCutStage`. Breaks by hand, each seen red in a named case: the guard on ids at or below 1; EPERM read as gone; no question to the group first; nothing told after SIGKILL; no wait for an unread group; `closed` not read; a start in another form read as another's; another's process signalled; the refusal of `beginChain`; that of `bringUpRefused`; that of `resumeCut`; the sentence and the log line kept back; `endGroups` that says it read; and the setup that runs again anyway. The search of the finding's `evidence:` prints this record, `docs/architecture.md:101`, which speaks of another process, and `docs/architecture.md:721`, the new sentence on the ready setup; each stands. Sentences of `trail/phases/phase-1.md` that HEAD no longer holds: that `endCut` and `endGroups` write one line each and end what they ended before, and the items on `chain-handover-cut.test.ts` "signals nothing and names the process in its log" and `ready-setup-run-pty.test.ts` "ends the shell and settles at its stop", whose cases are replaced. Cases that drive another program: `chain-handover-cut.test.ts` "starts nothing beside a cut stage's process group", the crash stands on the build at work, shown reached by `buildWorks`, the restart on the leader's end, shown reached by `until` on its id, the press on the branch's read, shown reached by the wait for `inspection`, and the second press on the group's end, shown reached by `until` on `groupStands`; `chain-handover-cut.test.ts` "starts the chain again by itself", the restart stands on the group's end, shown reached by `until` on `groupStands`; `cut-stage-end.test.ts` "is left alone and told as standing", the kill stands on the wait under way, shown reached by `until` on the second question of `closed`; `ready-setup-run-pty.test.ts` "ends the shell where a command asks", the ask stands on the shell and its job at work, shown reached by `numberIn`; none in `chain-store.test.ts`, `chain-restart.test.ts`, `ready-setup-run.test.ts`
location: `apps/desktop/src/daemon/cut-stage-end.ts:41`, `apps/desktop/src/daemon/chain/says.ts:428`, `apps/desktop/src/daemon/chain/store.ts:173`, `apps/desktop/src/daemon/chain-restart.ts:136`, `apps/desktop/src/daemon/ready-setup-run.ts:34`, `apps/desktop/test/cut-stage-end.test.ts:47`, `apps/desktop/test/ready-setup-run.test.ts:117`, `apps/desktop/test/ready-setup-run-pty.test.ts:123`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/frame/design.md`
```

### 2. No case fails where a reading of `/bin/ps` loses the locale its dates are read in, so on a Mac set to another language a gate's leftovers or a cut stage's agent could stop being ended unseen

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/gate-leftovers.ts:176`, `apps/desktop/src/daemon/daemon-chain-start.ts:750`, `apps/desktop/test/process-list.test.ts:85`, `apps/desktop/test/chain-handover-cut.test.ts:428`
evidence: executed `node scripts/test-in-electron.mjs test/gate-leftovers.test.ts test/leftover-ends.test.ts test/held-daemon-guards.test.ts -t …` in `<clone>/apps/desktop` with the environment taken out of the call at `gate-leftovers.ts:176`; executed `git grep -nE "LC_TIME|readerEnvironment|LC_ALL|ko_KR" -- test`; executed the two cases below, whole and broken
```

Why it matters: the code is right today, and what is missing is the case. The change moved each caller's environment into an option of `runPs`, so whether a reading runs in the locale its dates are read in now stands on one word at each of three calls. With that word taken out of `gate-leftovers.ts:176`, every case of the reading of the machine's processes passed. The search shows why: no case of the readings sets a locale, and `readerEnvironment` is tested as a function alone. Under `en_US` `/bin/ps` prints a date as under `C`, so the suite sees nothing. Under `ko_KR` it prints `2027년 1월 1일`, and the round's case then read "`/bin/ps` printed no line that reads as a process": a gate would end nothing it left. With the word taken out of `daemon-chain-start.ts:750`, a cut stage's process went on beside the new one. The third call, `held-daemon.ts:102`, is held: three cases failed without it.

```ts
// apps/desktop/test/process-list.test.ts, in "a reader of the processes …" or a describe of its own; `vi` is imported from vitest.
// Seen green on the code as it is, and red with `{ env: readerEnvironment(process.env) }` taken out of gate-leftovers.ts.
  it("reads the processes where the person's locale prints a date in another language", async () => {
    vi.stubEnv("LC_ALL", "ko_KR.UTF-8");
    cleanups.push(() => void vi.unstubAllEnvs());
    for (const environments of [false, true]) expect(await readProcesses(environments)).toEqual({ processes: expect.any(Array) });
  });

// apps/desktop/test/chain-handover-cut.test.ts, "sends KILL to the cut stage's process group where it outlives TERM past the wait",
// right before `const c = await restart(…)`. Seen green on the code as it is, and red with the `env` taken out of endCut's reading.
    // The daemon reads the process's start whatever language the person's Mac prints a date in.
    vi.stubEnv("LC_ALL", "ko_KR.UTF-8");
    cleanups.push(() => void vi.unstubAllEnvs());
```

```aicd
verdict: fixed 4ba909d8c
answer: The case and the two lines stand as given. The case is in `process-list.test.ts` "reads the processes where the person's locale prints a date in another language", in 4ba909d8c. The two lines are in `chain-handover-cut.test.ts` "sends KILL to the cut stage's process group where it outlives TERM past the wait", in 7e2cd8991, since that commit changed the same file. The reading of a cut stage's start moved to `cut-stage-end.ts`. Breaks by hand: with the environment taken out of the call in `gate-leftovers.ts`, the first case failed; with the C locale taken out of the call in `cut-stage-end.ts`, the second failed. The third call, in `src/main/held-daemon.ts`, needed none, as the finding says. Cases that drive another program: `chain-handover-cut.test.ts` "sends KILL", the crash stands on the build at work, shown reached by `buildWorks`; none in `process-list.test.ts`
location: `apps/desktop/src/daemon/cut-stage-end.ts:43`
```

## Confirmations

What matched: the change does what the two issues ask. #402's cases are a refused start in the gate, in the readings of its leftovers and memory, and in each other caller: `apps/desktop/src/daemon/process-list.ts:37` never rejects, the case under `/usr/bin/sandbox-exec` runs a gate to its record, and `git grep '/bin/ps' -- apps/desktop/src` finds one place that starts the program. #2226's cases are processes that share memory, that come and go, that run with root's rights, and many small ones. The round's probe read a figure in each. What a reading costs is measured in `trail/phases/phase-2.md`, and the round's own figures stand under `## Probes`.

What matched: what worked before still works, but for finding 1. Each caller that signals still needs a positive reading: `couldHaveWritten` and `cutStageRuns` give false on an empty text, `childrenOf` gives null where the list lacks the line of its own `ps`, and `endGroups` falls back to the shell's own group. The runs' file and the turn socket were read both ways between builds: a line with no `peakFootprint` reads as null, and an older build finds `peakMemory` null.

What matched: the tests protect the change, in the refused, the cut and the late reading, in each answer of `footprint` that gives no figure, and at each of the four callers that hand the figure on. The build's breaks of these seams stand in the two phase records, and the round read each against the code. Two places hold no case: the branch of a process that has ended in `endCut`, which finding 1's cases take in, and the environment of two readings, which is finding 2.

Cases that drive another program:

- `apps/desktop/test/chain-command-gate-leftovers.test.ts` "are not ended, and the record says that they were not read": the reads of the record and of the process left, at lines 113 and 114, stand on the end of the command in the sandbox, shown reached by its callback at line 110.
- `apps/desktop/test/chain-gate.test.ts` "runs a broad gate that failed while the machine was over its load once more": the file that lets the first run end stands on its mark and a reading's end, shown reached by the wait on both at line 310; the read of the runs' file stands on the chain at rest, shown reached by the wait for `rested`.
- `apps/desktop/test/chain-handover-cut.test.ts` "signals nothing and names the process in its log": the crash stands on the build at work, shown reached by `buildWorks` at line 463; the reads at lines 470 and 471 stand on the chain's end, shown reached by the wait at line 469.
- `apps/desktop/test/command-memory.test.ts` "counts a block that four of its processes share once": the first reading stands on the four processes holding the block, shown reached by the wait for their marks at line 53; the read of the figure stands on a reading's end, shown reached by the wait at line 57.
- `apps/desktop/test/command-memory.test.ts` "is not read where the program does not end in its time": the read stands on the stand-in's end, shown reached by the wait at line 70. The 300 ms are the case's fact, and the case passes also where the stand-in had printed nothing by then.
- `apps/desktop/test/command-memory.test.ts` "goes to the daemon with the end of a pane's broad gate": the file that lets the gate end stands on a reading's end, shown reached by the wait at line 84; the read of what was kept stands on the gate's end, shown reached by `await gate`.
- `apps/desktop/test/heavy-run.test.ts` "keeps one line for the run in the run folder's file": the file that lets the command end stands on a reading's end, shown reached by the wait on `readings`; the reads of the file stand on the command's end and on the daemon's answer, shown reached by `await holding.end`, the wait for the second run and `await older.end`.
- `apps/desktop/test/ready-setup-run-pty.test.ts` "runs the command in the login shell": the ask that ends the first start stands on a reading's end, shown reached by the wait at line 86; the read of the runs' file stands on the run's end, shown reached by `await run`.
- `apps/desktop/test/ready-setup-run-pty.test.ts` "ends the shell and the job it leads once the command runs past its bound": the reads stand on the run's end, shown reached by `await run` and the wait after it.
- `apps/desktop/test/ready-setup-run-pty.test.ts` "ends the shell and settles at its stop": the stop stands on the shell, its job and the job's child at work, shown reached by `numberIn`; the reads stand on the run's end, shown reached by `await run`.
- `apps/desktop/test/process-list.test.ts` "ends at its limit with nothing of what it had printed": the read stands on the stand-in's end, shown reached by the wait at the case's end.
- none in `apps/desktop/test/ps-stand-in.ts`: a stand-in and a listener; `apps/desktop/test/leftover-ends.test.ts`, `apps/desktop/test/held-daemon-guards.test.ts`, `apps/desktop/test/scratch-folders.test.ts`: a reading the case waits for whole; `apps/desktop/test/gate-leftovers.test.ts`, `apps/desktop/test/heavy-run-memory.test.ts`: no process; `apps/desktop/test/daemon-machine.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/screenshots-app.ts`: a file the case writes before it asks; `apps/desktop/test/heavy-run-command.test.ts`, `apps/desktop/test/heavy-run-killed.test.ts`, `apps/desktop/test/machine-turns.test.ts`, `apps/desktop/test/ready-setup-run.test.ts`: a field's name.

One subject: `apps/desktop/test/chain-gate.test.ts` its cases all hold the broad gate of a work item's chain, and the change adds a reader and an import to one of them.

`node apps/desktop/scripts/case-candidates.mjs --new d609daf30` printed no line, so there is none to judge.

What the build chose where the frame left it open holds: 10 s for a reading whose caller names no time, the settling at the limit without waiting for the program's end, the refusal of a sum macOS marks as perhaps wrong, the end of a reading at `stop`, and the cap on what a reading counts as having taken. The line to the log for `endCut` alone does not, which is finding 1.

The changelog was read against the code, bullet by bullet. A person reads in its first bullet that the figure "can also be higher than before". The limits it names are true: a process with root's rights was not counted in the probe, and the others were. Its last bullet leaves out what finding 1 names.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the first pull request's body tells of what it does not hold: `agentic pr-body` copies `## Removes` and *Operational impact*, which name `OWLERY_GATE_WAITS` and the dialog's clause of phases 4 and 5 | `frame/plan.md` *Operational impact*, `frame/design.md` *Removes* | the orchestrator, before it opens that pull request |
| The screenshots of the Machine dialog, by the caller's word its own run | `gaps.md` row 3 | the orchestrator |
| Whether a real Claude Code session goes on after its daemon alone is killed, which decides how often finding 1 is met | `frame/design.md` S11 | the orchestrator's run in phase 3 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts` in `<clone>/apps/desktop`: a build cut by a crash whose process goes on, and a next daemon whose `/bin/ps` is refused, ended by a signal, or hangs | `at the base:` refused: chain stopped, no start, an unhandled `spawn EPERM`; signal: a build and an inspector started while the old group stood; hangs: no start in 25 s. `at the target:` a build started while the old group stood in all three, and the log's line alone names it |
| the same file and `test/chain-handover-cut.test.ts` over finding 1's fix | refused and signal: chain stopped with the sentence, no start; after the old process was ended the person's start reached the end; 18 of 19 cases of the second file passed, the one at line 459 failed as it pins the opposite |
| the same file, the process ended before the refused reading, over finding 1's fix | the chain started again by itself and reached its end |
| `-t` runs of `test/gate-leftovers.test.ts`, `test/leftover-ends.test.ts` and `test/held-daemon-guards.test.ts` with the environment taken out of the calls at `gate-leftovers.ts:176` and `held-daemon.ts:102` | `held-daemon.ts`: three cases failed, "takes no process of another user for the one that wrote the file" first. `gate-leftovers.ts`: none failed |
| a case that reads the processes under `LC_ALL=ko_KR.UTF-8`, over `gate-leftovers.ts` whole and with that break | whole: passed; broken: failed, "printed no line that reads as a process" |
| `node scripts/test-in-electron.mjs test/chain-handover-cut.test.ts -t "sends KILL"` under `LC_ALL=ko_KR.UTF-8`, whole and with the environment taken out of `endCut` | whole: passed; broken: failed, the cut process's group still stood |
| `node <round>/test_tmp_footprint.mjs` at a load of 17 to 21, each process started and ended by the probe | A shell with `/usr/bin/top`, which runs with root's rights: exit 0, a figure, and `top` not in it. One process of 1 GB in some 30,000 regions: eight readings of 78 to 221 ms; its longest stand still was 40 ms without and 91 ms with them. 60 readings killed part way: it ran on after each, longest stand still 111 ms. A shell with 200 sleeping children: 894 and 739 ms, 165 MB. Processes that came and went: 24 of 25 readings gave a figure and one was marked by macOS and dropped |
| `node scripts/file-sizes-notice.mjs --grew d609daf30` | one line, `apps/desktop/test/chain-gate.test.ts`: 844 lines, 842 before |
| `node apps/desktop/scripts/case-candidates.mjs --new d609daf30` | no line, exit 0 |
