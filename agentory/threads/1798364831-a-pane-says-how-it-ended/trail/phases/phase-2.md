# Phase 2: 1798364831-a-pane-says-how-it-ended

## What this phase found

**What a later phase stands on.** `apps/desktop/src/shared/pane-at-work.ts#paneAtWork` takes a pane as the lists carry it and answers whether it is at work. `SessionInfo.agentWorks` is added where the daemon makes the lists, `apps/desktop/src/daemon/daemon-clients.ts#sessionList`, and stands on no `Session` in the daemon, so a reader in the daemon asks `PaneAgents`. A helper's own calls still move a pane's state until phase 3, so a line can read Working with the time of a helper's call.

**Gap filled, read by the proofer: what a notification says where the pane's process ends beside a helper.** S3 has "Finished" told once, when the pane stops being at work, and a process's end is one way it stops. That end cut the helper, so "Finished" would be false of the work. `apps/desktop/src/shared/notices.ts#notificationFor` tells nothing where the process's end is all that changed. Judged against S12, which calls that work cut.

**Gap filled, read by the proofer: how a pane's record keeps that a helper was cut.** The exit drops the pane's helpers before the record is written, so `Session.cutBeside` of `apps/desktop/src/daemon/daemon-panes.ts` holds what the set answered at the exit. A pane listed again from its record takes the record's own answer there. Without that, a name or a colour given to such a pane's tab wrote the record again as one with nothing cut, which the code did before this phase for a cut turn too.

**Taken from the rows `left to the build`.** The line a resume prints is `[the work under way when the pane's process ended was cut]`, and its constant is `CUT_WORK_LINE`, so `apps/desktop/test/daemon-resume.test.ts`, which R5 gives as `stands`, names the constant anew. A helper that starts or ends while the session's own turn runs sends no list.

**The frame's S2 is put right.** It said that a pane is at work until the turn after the helper's end has ended. As #2050 merged, a turn that the person interrupts or that an API error ends gives no list of what still runs, so only a turn the session finishes ends the work of a helper whose end no event told.

**`notificationFor` takes the pane as the lists before held it,** in place of its state, since the state alone does not say that a finish was told. Its cases pass the pane.

**The runs.** `<launcher>` is `node scripts/test-in-electron.mjs`, run in `apps/desktop`, and `<out>` a folder of the phase's scratch directory. They passed over the files of the layers `logic`, `process`, `daemon` and `pty` that name a unit or a field this phase changed or that send a pane an event: `<launcher> $(cat <list>)`, 46 files passed, 1033 cases passed. `<list>` was made by `git grep -lF` for those names over `apps/desktop/test/*.test.ts`. A second run held the other files of the panes, of their settings and accounts, and the tree-wide files such as `test/citations.test.ts` and `test/file-sizes.test.ts`: 15 files passed and 3 skipped, 132 cases passed. The three skipped are `test/pane-first-start.test.ts`, `test/pane-memory.test.ts` and `test/pane-status-line.test.ts`, whose cases all skip themselves in a plain run. `pnpm run typecheck` and `node scripts/documents-check.mjs` passed too. No built-app file ran in this phase.

**A departure from the *Verified by* cell,** as in phase 1: `node apps/desktop/scripts/tests-reading.mjs` prints most of the suite for the changed paths, and the rest of it is left to the broad gate.

**The new cases of a real program passed with that program slowed by 2 seconds,** the stand-in shell of `apps/desktop/test/daemon-resume-cases.ts` and the pane's command in `apps/desktop/test/daemon-pane-agents.test.ts` sleeping 2 s first. The change was taken out again.

**Each new case was seen red by a break of what it holds.** The first call breaks `apps/desktop/src/shared/pane-at-work.ts#paneAtWork`, the second the row of `apps/desktop/src/shared/line-state.ts#lineState` and its time, the third `apps/desktop/src/shared/notices.ts#notificationFor`, the fourth `apps/desktop/src/daemon/last-look.ts`, and the fifth the call of the shared reading in `apps/desktop/src/daemon/pane-agents.ts#PaneAgents.paneWorks`:

```
agentic mutate src/shared/pane-at-work.ts --timeout 1500 --replace 'return alive && (' 'return (' --replace '|| agentWorks === true' '' --replace 'state === "working" ||' '' --tests "<launcher> test/pane-at-work.test.ts --bail 1" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (9.7s)
```

```
agentic mutate src/shared/line-state.ts --timeout 1500 --replace 'if (pane && paneAtWork(pane)) return' 'if (pane?.state === "working") return' --replace 'pane.state === "working" ? paneSince : null' 'paneSince' --tests "<launcher> test/line-state.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.7s)
```

```
agentic mutate src/shared/notices.ts --timeout 1500 --replace '&& !paneAtWork(session)' '' --replace '(!session.alive && previous.state === session.state)' 'false' --replace '!session.alive && previous.state === session.state' '!session.alive' --replace 'if (previous && (tellsOf(previous) === tells ||' 'if (previous && (false ||' --tests "<launcher> test/view-notifications.test.ts --bail 1" --out <out>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (9.1s)
```

```
agentic mutate src/daemon/last-look.ts --timeout 1500 --replace '...(agentWorks === undefined ? {} : { agentWorks }),' '' --replace '(session.agentWorks === undefined || session.agentWorks === true)' 'true' --replace '(session.agentWorks === undefined || session.agentWorks === true)' 'session.agentWorks === true' --tests "<launcher> test/last-look.test.ts --bail 1" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (9.5s)
```

```
agentic mutate src/daemon/pane-agents.ts --timeout 1500 --replace 'agentWorks: this.works(id)' 'agentWorks: false' --tests "<launcher> test/pane-agents.test.ts test/keep-awake-wants.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (4.2s)
```

The next calls break the daemon's seams: the lists of `apps/desktop/src/daemon/daemon-clients.ts#sessionList`, what the exit and the restore keep of a cut helper and what the set is told and drops in `apps/desktop/src/daemon/daemon-panes.ts`, and the record and the printed line in `apps/desktop/src/daemon/daemon-resume.ts`:

```
agentic mutate src/daemon/daemon-clients.ts --timeout 6000 --replace 'this.paneAgents.works(session.info.id) ? { agentWorks' 'false ? { agentWorks' --tests "<launcher> test/daemon-pane-agents.test.ts -t '#2076'" --out <out>
red: the cases failed against the mutation (exit 1) (1135.2s)
```

```
agentic mutate src/daemon/daemon-panes.ts --timeout 6000 --replace 'session.cutBeside = this.paneAgents.works(id);' '' --replace 'cutBeside: record.working,' 'cutBeside: false,' --replace 'if (told !== undefined) this.paneAgents.told(paneId, told);' '' --replace '      this.paneAgents.forget(id);<line break>' '' --tests "<launcher> test/daemon-resume.test.ts test/daemon-pane-agents.test.ts -t '#2076'" --out <out>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (1967.7s)
```

```
agentic mutate src/daemon/daemon-resume.ts --timeout 6000 --replace 'info.alive ? this.uses.paneAgents.paneWorks(info) :' 'info.alive ? info.state === "working" :' --replace '|| session.cutBeside' '' --replace 'record?.working === true ? CUT_WORK_LINE : null' 'null' --tests "<launcher> test/daemon-resume.test.ts -t '#2076'" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (2188.4s)
```

Cases that drive another program:

- `apps/desktop/test/daemon-pane-agents.test.ts` "is taken again where no event tells of the agent's end": the starts of the chain stand on the pane's events, which the case tells the daemon itself, shown reached by the wait for the pane's state; the read of the lists after it stands on the end of the agent, shown reached by the start's answer "done", sent after those lists; the end of the pane's program stands on its running, shown reached by the wait for its `exit`
- `apps/desktop/test/daemon-pane-agents.test.ts` "say from the end of the session's turn that its agent works": each read of the lists stands on the events told, shown reached by the waits for a pane that finished, with the agent and without it
- `apps/desktop/test/daemon-pane-agents.test.ts` "go out at the start and at the end of an agent": each read stands on the agent's start and its end, shown reached by the waits for the lists that carry each
- `apps/desktop/test/daemon-resume.test.ts` "offers a pane whose process ended beside an agent": each signal stands on the stand-in shell running with its trap set, shown reached by the wait for the launch it writes after the trap; the reads of the offer and the record stand on the pane's end, shown reached by the wait for a list that holds it ended; the read of the first output stands on the resume, shown reached by its answer; the second end stands on the pane listed at work's end, shown reached by the wait for it alive and finished
- `apps/desktop/test/daemon-resume.test.ts` "offers after its daemon a pane beside whose finished session an agent worked": the daemon's close stands on the shell running, shown reached by the wait for its launch; the read of the next daemon's list stands on its `ready`, shown reached by `resuming`, which waits for it; the read of the named tab stands on the name, shown reached by the wait for it
- none in `apps/desktop/test/pane-at-work.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/view-notifications.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/last-look.test.ts`: they call the modules with values; `apps/desktop/test/chain-handover-pane.test.ts`: the words of one title and one comment changed
