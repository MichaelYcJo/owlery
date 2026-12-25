# Phase 3: 1798157577-parallel-work-does-not-fill-the-disk

## What this phase found

**How the usage hold of #1969 stands beside this one.** That hold is the chain's: it is read before a stage's session is asked for, so a chain at its usage limit rests and has no session in the queue. A timer at the reset, a changed limit, the daemon's start or "Start now" ends it. "Start now" is kept in memory alone and is lost where the daemon ends. The stage then asks for its session, and there the disk holds it. A ruling is a stage like any other for both holds. The frame's words for a headless session, D6, D7 and D9 were corrected for this, and D10 was added.

**The person's own start** (D10). "Start now" ends the usage hold alone. The disk's hold has no such button: the person's way past it is to free space or to lower the number, 0 among them. H2 and D4 gave no other way, and the case of D10 holds it.

**Choices the frame left to the build**, for the proofer.

- *How often the disk is read.* Every 15 seconds while a session waits and the disk holds it, and at no other time by a timer. A read is one `statfs`. The queue also reads it before each start. The scratch folders an earlier daemon left are looked for at each of the timer's reads.
- *When the window is told a changed figure.* Where the free space moved by a tenth of a gigabyte, the place the foot shows. The figure is rounded down, so it never reads as the number itself.
- *The foot's sentence*: "Waiting for disk space: 8.2 GB of the worktrees' disk is free, and 10 GB is kept free. Free some space, or lower "Disk kept free" in the Machine dialog, and the stage starts with no other press."
- *The dialog's row* gained "While less of the worktrees' disk is free, a chain's next stage that runs a session waits." The broad gate and the pull request are stages that run none, and they do not wait.
- *A heavy command and a held session of one work item.* The line says the disk, since that wait may need the person.

**Gaps of the frame filled**, for the proofer.

- *A daemon with no window.* It exited after a minute where the only session was one that waited and belonged to no chain, as a release's judgment, and the session was lost. A session that waits now keeps the daemon, as `apps/desktop/src/main/daemon-client.ts#runsNothing` already read it.
- *A session asked for just after space was freed* would have started before those that waited. The queue starts those first.
- *A read that throws* holds nothing back, as D7 has it for one that gives none, and writes one line to the daemon's log.

**D1 to D4 on the real path.** The bound, 10 minutes, was written before the run. The built app ran on a folder of its own data with the machine's real reading and a stand-in for the CLI. A first run failed before the hold, since the probe read the daemon's file before the daemon wrote it. The second passed:

- *D4*: with the number at 100000 and 453.4 GB free, the proofer's stage waited, and still waited after 32 seconds. The line said "Waiting for disk space", the foot named both figures, and the dialog listed the stage under "Waiting for disk space". At 0 it started within a tenth of a second.
- *D3*: a file of 4 GB brought the free space under a number of 451. With the file removed the stage started by itself after 13 seconds.

**The screenshot run** passed once, 202 shots. The views opened were the Machine dialog's top in light and its lower part in dark. The row stands whole there, with an earlier wording of its sentence on the wait: "a stage that has not started waits". No shot shows a held stage, since the run's scene has free space. The built-app case in `apps/desktop/test/machine-dialog.test.ts` reads those words in the line, at the foot and in the dialog.

**The searches for what this phase changed.** The facts are that the queue waits for the cap alone, and that 10 GB is fixed.

```
git grep -n -i -E 'place under the cap|wait for a place|waits for the cap on agents|over the cap on agents|상한을 넘는 headless' -- . ':(exclude)agentory/threads'
git grep -n -i -E 'waits? for the machine|waiting for the machine|컴퓨터를 기다' -- . ':(exclude)agentory/threads'
git grep -l -E 'KEEP_FREE_BYTES' -- . ':(exclude)agentory/threads'
```

What the first leaves standing:

- `apps/desktop/src/renderer/view/ready-worktree.ts`: the cap on worktrees, not on agents.
- `apps/desktop/test/chain-handover-pane.test.ts`, `apps/desktop/test/chain-handover.test.ts`, `apps/desktop/test/daemon-machine-queue.test.ts` and `apps/desktop/test/screenshots-release.ts`: cases and a scene where the cap alone holds the session.
- `docs/architecture.md` and `docs/architecture.ko.md`: the rule of the cap, beside which the rule of the disk now stands, and in the English one a frame that waits, which takes no place.

The second prints the wait for the machine, which still names every wait of the queue, and the wait for the suite's slots. The third prints nothing.

**Mutants.** Each line gives the mutated file, put in here, and the totals its run printed last.

```
agentic mutate apps/desktop/src/daemon/disk-hold.ts: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (310.3s)
agentic mutate apps/desktop/src/daemon/daemon-machine.ts: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (435.3s)
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (282.0s)
agentic mutate apps/desktop/src/daemon/daemon-clients.ts: red: the cases failed against the mutation (exit 1) (23.0s)
agentic mutate apps/desktop/src/renderer/view/machine.ts: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.7s)
agentic mutate apps/desktop/src/shared/machine.ts: red: the cases failed against the mutation (exit 1) (2.8s)
```

One case of the first line's run failed by itself in some runs and was corrected after. Each of the four was red by other cases too, and the fourth was run again after it, red.

The two that survived take out the ask of the queue after a window's read of the machine, and the start of the timer after a changed limit. `apps/desktop/src/daemon/daemon-clients.ts#broadcastInbox` asks the same at every change of the lists, and by the reading of the code such a change came in the case's time. No case tells either line apart from that. They serve a daemon whose lists do not change.
