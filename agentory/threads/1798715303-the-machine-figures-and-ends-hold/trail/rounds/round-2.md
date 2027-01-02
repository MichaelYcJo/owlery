# Review round 2: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: 3c142cc21, fixes 8e6c040a6..084aad158
```

A verifying round. 3c142cc21 follows the fixes with the closes of round 1 alone. `<clone>` below is the round's clone of the branch.

## Findings

### 1. After a restart of the Mac, Owlery can name another program's process group as the cut stage's, tell the person to end it, and start nothing until it has ended

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-stage-end.ts:42`, `apps/desktop/src/daemon/chain/says.ts:429`, `apps/desktop/src/daemon/daemon-chain-start.ts:610`, `apps/desktop/test/cut-stage-end.test.ts:90`, `docs/architecture.md:121`, `docs/architecture.ko.md:121`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_boot.test.ts` in `<clone>/apps/desktop`, whole and over the fix below
regression: round-1#1
recurs: round-1#1
```

The unit is `cut-stage-end.ts#endCut`, which 7e2cd8991 made out of `daemon-chain-start.ts#ChainStartSubject.endCut`, the method round 1's finding 1 named. The run's judgment in `frame/plan.md` rests on "A group's id is not given out again while the group stands". That is true, and it says nothing of a group that no longer stands: a restart of the Mac ends every group and gives the ids out again. The fix asks whether a group of the stored id stands and never whether it can be the stage's.

Why it matters: a restart of the Mac while a chain works is a plain way for a stage to be cut. The chain is then stored with the id of a process that is gone. Where the id names a program that leads its group, `/bin/ps` gives its start, `endCut` reads it as another's, and the chain goes on. Two cases are left:

- The program that led the other group has ended and others of it go on. `/bin/ps` exits with 1, and `endCut` answers "the process that led it has ended".
- `/bin/ps` is refused, late or ended, so nobody reads the leader's start.

In both the work item says: "A program still runs in process group N, in which the build of phase 1, which the daemon's end cut, ran … End what the stage left, and start the chain again." Nothing of the stage is there. The person lists the group, finds a program they did not connect with Owlery, and is told by Owlery that the stage left it. The chain starts only once that program has ended, so the sentence and the button both lead to ending it. The base started the chain again in the first case, which was right there, left it stopped in the second, as round 1 ran it, and told nobody to end anything in either.

The probe ran both with a group of its own and a stage from an hour before the Mac's last start. Both answered that the stage's group stands.

It is rare. Of 493 groups on the Mac the round ran on, 14 had lost the process that led them, and ids go up to 99,999. It is a `must` for what it asks of the person. A third way needs no reading: a sentence that was stored before a restart is still in the work item after it, and nothing in it says that the restart ended the group.

The fix asks one thing more: a stage that started before the Mac did has nothing left. `os.uptime()` counts the time asleep, and in the clone it gave the start that `sysctl kern.boottime` gives. A minute of slack keeps a clock that is set shortly after the start from reading a stage that still stands as gone. The sentence gains what holds after a restart. The round ran it in the clone: `tsc --noEmit` passed, the probe's two groups were neither told nor signalled, every case of `cut-stage-end.test.ts` passed, and so did the four cases of `chain-handover-cut.test.ts` that name S2 of #402 or S15 of #141, with the new words in the one that pins them.

One way is left open and is no part of this finding: within one run of the Mac the ids wrap, so a group can have taken the id of a stage's group that ended. The daemon would have to be away for the length of a wrap, and that group's leader would have to be gone as well.

```ts
// apps/desktop/src/daemon/cut-stage-end.ts
import { uptime } from "node:os";

// above endCut
/** How much earlier than the Mac's own start a stage's start has to read for the stage to be from before it: the system's clock is set to the time it learns after it starts. */
const BOOT_SLACK_MS = 60_000;

/** Whether a program can stand in the process group of the stage that started at `startedAt`: false too where the Mac started after the stage did, since no process outlives that, so a group under the stage's id is another program's. */
export function stageGroupStands(pid: number, startedAt: number): boolean {
  return startedAt >= Date.now() - uptime() * 1000 - BOOT_SLACK_MS && groupStands(pid);
}

// endCut, its first line
  if (!stageGroupStands(pid, startedAt)) return { signalled: false, stands: null };

// apps/desktop/src/daemon/daemon-chain-start.ts, the import, and in bringUpRefused in place of the line that asks groupStands
import { endCut, stageGroupStands } from "./cut-stage-end";
    const cut = cutStage(item?.chain);
    if (cut?.pid !== undefined && stageGroupStands(cut.pid, cut.startedAt)) return "person";

// apps/desktop/src/daemon/chain/says.ts#cutStandsSays, the end of the sentence; the same words in `stands` of
// apps/desktop/test/chain-handover-cut.test.ts:482
… End what the stage left, and start the chain again. Where the Mac has restarted since, nothing there is the stage's: end nothing, and start the chain again.`;

// apps/desktop/test/cut-stage-end.test.ts, before "is waited for no longer once the daemon closes"; import `uptime` from
// "node:os" and `stageGroupStands`. Seen green over this fix.
  it("holds nothing where the Mac started after the stage did, since a program that stands under its id is another's, and is then neither read, signalled nor told", async () => {
    const { pid, startedAt } = group();
    const asked = psStandsIn(cleanups, () => REFUSED);
    const before = Date.now() - uptime() * 1000 - 3_600_000;
    expect([await endCut(pid, before, SOON), stageGroupStands(pid, before), stageGroupStands(pid, startedAt), asked(), groupStands(pid)]).toEqual([{ signalled: false, stands: null }, false, true, 0, true]);
  });

// docs/architecture.md:121, after "… and a start of the chain works once the group has ended."
//   A stage that started before the Mac last did has nothing left, so a program that has its id by then holds nothing.
// docs/architecture.ko.md:121, after "… 그룹이 끝난 뒤에는 체인을 시작할 수 있습니다."
//   컴퓨터가 다시 켜지기 전에 시작한 단계는 남긴 것이 없으므로, 그 뒤에 그 id를 가진 프로그램은 아무것도 막지 않습니다.
```

```aicd
verdict: fixed e23983bb9
answer: The paste-ready fix was not taken as given, since `Date.now()` less `uptime()` moves with the clock: a clock set forward by more than the minute while a stage lives reads that stage as older than the Mac's start, and a second agent starts beside it. macOS gives a mark of its own start that no clock moves, `kern.bootsessionuuid`. Each stage stores it as `boot` beside its process's id, in the one place a session's id is stored and the one a gate's is, and `cut-stage-end.ts#stageGroupStands` counts a group as the stage's only under the same mark. The Mac's own log names one mark up to its last restart and another after it, which `sysctl` gives now, past a sleep. `endCut` and `bringUpRefused` ask by it. The sentence says what was so when Owlery last looked, and that nothing there is the stage's once the Mac has restarted, so one stored before a restart is true after it, and a press then starts the chain. Limits in `gaps.md` *Not done*: a stage with no mark, which an earlier build started or for which macOS gave none, counts a group as before, and an id can come round within one run of the Mac. `frame/design.md` S2, *Rule changes* and *User flow* say so, and `user-flow.md` holds the flow. Paths into and out of `endCut`, each with its case, in `cut-stage-end.test.ts` where no other file is named: an id at or below 1, "is never asked for"; no group, `chain-handover-cut.test.ts` "starts the chain again by itself"; another mark, "is another program's where the stage stored its id under an earlier start"; no mark stored or none given, "is taken for the stage's where the stage stored no mark"; the leader another's by its start, `chain-handover-cut.test.ts` "signals nothing where ps names a start"; its own, ended by SIGTERM, `chain-handover-cut.test.ts` "ends the cut build stage's process"; by SIGKILL, `chain-handover-cut.test.ts` "sends KILL"; past SIGKILL, "is ended where `/bin/ps` shows it"; the leader ended, and `/bin/ps` refused, `chain-handover-cut.test.ts` "starts nothing beside a cut stage's process group"; a start in another form or none, and a group that ends within the wait, "is left alone and told as standing"; the daemon's close, "is waited for no longer". Breaks by hand, each seen red in a named case: the mark not asked in `endCut`; an unknown mark read as another; the mark not handed on by `endsCutStage`; nor by `bringUpRefused`; not stored with a session's id; nor with a gate's; an empty mark kept by the store; and the mark left on a stage that ended. Cases that drive another program: `chain-handover-cut.test.ts` "starts a chain held over a cut stage's process group on the person's word once the Mac has restarted", the crash stands on the build at work, shown reached by `buildWorks`, the restart on the leader's end, shown reached by `until` on its id, and the press on the branch's read, shown reached by the wait for `inspection`; `chain-handover-cut.test.ts` "ends the cut build stage's process", the crash stands on the build at work, shown reached by `buildWorks`; `chain-gate.test.ts` "ends the command at a client's stopGate", the stop stands on the command at work, shown reached by `pidsIn`; none in `cut-stage-end.test.ts`: a group the case started, which it only asks for; `chain-store.test.ts`: no process
location: `apps/desktop/src/shared/protocol-chain.ts:65`, `apps/desktop/src/daemon/chain/store.ts:141`, `apps/desktop/src/daemon/repositories.ts:307`, `apps/desktop/src/daemon/daemon-chain-stage.ts:368`, `apps/desktop/src/daemon/daemon-gate.ts:451`, `apps/desktop/src/daemon/machine.ts:49`, `apps/desktop/test/chain-gate.test.ts:231`, `apps/desktop/test/chain-store.test.ts:109`, `apps/desktop/test/chain-handover-cut.test.ts:506`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/frame/design.md`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/gaps.md`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: no start stands beside a cut stage's group. Each of the nine calls that start a chain goes through `apps/desktop/src/daemon/daemon-chain-start.ts:373`, which asks `endsCutStage` inside the worktree's turn before it writes or takes back anything, and `resumeCut` asks before it. `endCut` signals only where `/bin/ps` gave a start within the stage's own minute, and never an id at or below 1. What the finding's evidence ran is now held by the two rows of `apps/desktop/test/chain-handover-cut.test.ts:464`, and the round ran both: no start, the sentence in the work item, a refused press, then the group's end and a press that takes the chain to its end. The case at line 504 ran too: a group that has ended lets the chain start by itself though `/bin/ps` is refused. The close's list of what the replaced code handled is whole: the base's `endCut` read, signalled, waited and told the log, and each has its place.

```aicd
confirms: round-1#2
```
What holds: with the environment taken out of the reading in `apps/desktop/src/daemon/gate-leftovers.ts` and the C locale out of `apps/desktop/src/daemon/cut-stage-end.ts:43`, `process-list.test.ts` "reads the processes where the person's locale prints a date in another language" and `chain-handover-cut.test.ts` "sends KILL" both failed.

What matched: the paths of `endCut`. It signals on one reading alone, and between that reading and each signal the group has stood without a gap of more than 50 ms, so its id went to nobody else. A start that is not the stage's lets the chain go on, which holds because an id a group holds goes to no new process. Nothing starts after a wait that the daemon's close cut short: the stage keeps its id, and the next daemon asks again.

What matched: a program the stage left on purpose, such as a server, stands in the group once the agent has ended. The base started the next agent beside it and said nothing. Now the chain waits for the person. The sentence is the chain's own, so the work item's view shows it, and the button's refusal shows it again. `pgrep -lg` was run on a group of the round's own, before and after the group's leader ended: it listed the members each time, and nothing once they had ended. The press after the group's end goes on.

What matched: the wait. A press on a chain whose group still stands answers after 10 s. The button is off meanwhile and nothing says why. For those seconds the press holds the repository's order of changes, so a new work item or an archive there waits, and the worktree's turn, so a save, a commit or a press that opens the pull request in that worktree waits. Each goes on by itself afterwards. Where the reading shows the stage's own process, the wait is up to 20 s, and the base held the repository's order as long at the daemon's start. Read, not measured.

What matched: the ready worktree's setup. `apps/desktop/src/daemon/ready-setup-run.ts` fails only where the setup was cut for another command and its list was not read. A stop and the bound answer as before, and `endGroups` ends what it ended before.

What matched: the two changed sentences of `docs/architecture.md`, the changelog's two new bullets, S2 and the two new rows of `frame/design.md` *Rule changes* say what the code does, but for finding 1.

Cases that drive another program:

- `apps/desktop/test/chain-handover-cut.test.ts` "starts nothing beside a cut stage's process group that still stands": the crash stands on the build at work, shown reached by `buildWorks`; the restart stands on the leader's end, shown reached by the wait on `runs`; the first press stands on the read of the branch, shown reached by the wait for `inspection`; the second on the group's end, shown reached by the wait on `groupStands`.
- `apps/desktop/test/chain-handover-cut.test.ts` "starts the chain again by itself where nothing of the cut stage's process group stands": the restart stands on the group's end, shown reached by the wait on `groupStands`.
- `apps/desktop/test/chain-handover-cut.test.ts` "sends KILL to the cut stage's process group": the crash stands on the build at work, shown reached by `buildWorks`.
- `apps/desktop/test/cut-stage-end.test.ts` "is ended where `/bin/ps` shows it as the stage's own": the last read stands on the group's end, shown reached by `await endCut`.
- `apps/desktop/test/cut-stage-end.test.ts` "is left alone and told as standing": the kill stands on the wait under way, shown reached by the wait on `waited`.
- `apps/desktop/test/ready-setup-run-pty.test.ts` "ends the shell where a command asks": the ask stands on the shell, its job and the job's child at work, shown reached by `numberIn`; the reads stand on the run's end, shown reached by `await run`.
- none in `apps/desktop/test/process-list.test.ts`: a reading the case waits for whole; `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/chain-restart.test.ts`, `apps/desktop/test/ready-setup-run.test.ts`, `apps/desktop/test/ready-keeper.ts`: no process; `apps/desktop/test/role-session.test.ts`, `apps/desktop/test/role-session-cases.ts`: a comment alone.

`case-candidates.mjs --new` printed one line, `gated`, for `apps/desktop/test/role-session.test.ts:500`. The range changed a comment in that case. It stands: it runs a real session by hand, which the suite cannot.

Carried from round 1, not read again: the gate's leftovers, the memory reading and the changelog's bullets on them, which the fixes did not touch.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a server that a real agent leaves stands in the stage's process group or in one of its own, which decides how often a chain is held by one | `apps/desktop/src/daemon/adapters/claude.ts:702` | the orchestrator's run in phase 3, which ends a real session's daemon |
| Whether the flow of a cut chain that is held stands in `user-flow.md`: the change adds an act of the person's, and *User flow* of the frame names S8 alone | `frame/design.md` *User flow* | the orchestrator, before the inspection |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_boot.test.ts` in `<clone>/apps/desktop`: groups the probe started, under the id of a stage from an hour before the Mac's start | its leader ended: "the process that led it has ended", and the sentence that tells the person to end it; leader alive: nothing stands; leader alive and `/bin/ps` refused: stands |
| the same file over finding 1's fix | nothing stands in all three, and each group went on |
| `test/chain-handover-cut.test.ts -t "S2 of #402"`, whole and over finding 1's fix, and `test/cut-stage-end.test.ts` over it | passed |
| `-t "locale prints a date\|sends KILL"` of `test/process-list.test.ts` and `test/chain-handover-cut.test.ts` with the environment taken out of the two readings | both failed |
| `pgrep -lg` on a group of the probe's own | listed its members with the leader alive and after the leader ended; nothing and exit 1 once the group had ended |
| `ps -axo pid=,pgid=` | 493 groups, 14 whose leader had ended |
| `node apps/desktop/scripts/case-candidates.mjs --new 6aff9870e` | one line, `gated`, judged above |
| `node scripts/file-sizes-notice.mjs --grew 6aff9870e` | no file grew past the guide |
