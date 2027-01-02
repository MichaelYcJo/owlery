# Review round 8: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: 6208a009d157b01fcc222f21c84ffaffda71c16b against origin/release/next
```

A finding round over phases 3 and 4, for issue #2227. The diff is the one from the merge base de0ca23b4. Nothing is carried from rounds 1 to 7, which read the merged parts.

## Findings

### 1. A stop that hangs still ends the process alone with an agent possibly at work, and the window tells the person neither that nor what to do

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/main/held-daemon.ts:207`, `apps/desktop/src/daemon/held-stop.ts:138`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/frame/design.md:28`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_held.test.ts test/test_tmp_base.test.ts` (the `## Probes` row on `endHeld`) and `git grep -nF "Owlery's background process did not stop. It is process" -- apps docs`
```

Why it matters: the issue names two ends by force, and the second is `held-stop.ts#endHeld`, "which has no dialog". Its *Done when* asks that a session that goes on is ended, is found again at the next start, or that "the person is told that something may still run and what to do". For this second end none of the three holds. The process is ended alone ten and a half minutes after its stop began, and one line of the daemon's log is the only text that says so.

What the person meets is this. They choose "Quit Owlery Completely…". The dialog says that this ends every running session. After 15 seconds it says "Owlery's background process did not stop. It is process N.", and Owlery does not quit. Each further press waits 15 seconds and says the same, because the stop has begun and `endHeldDaemon` then sends no signal. That lasts up to ten and a half minutes, where the base ended the process after about 13 seconds and quit. Then the process is gone, an agent can go on, and nobody was told.

The state is rare. The list took 90 ms at most at a load of 124 (`frame/grounding.md` F7), and a stop signals its sessions near its beginning, so most have been told to end before a call can hold it. The records name the limit truthfully (`gaps.md` *Not done*, `changelog.md`). It is still no limit that the work can leave by itself. The issue names this end, the wait is worse than at the base, and the frame's row of *Cases left out* reads `open`, so nobody has decided on it.

The code need not find the agent. Telling the person is enough for the *Done when*, and the sentence the person already reads is the place. The fix below was not run. The command above lists the sentence's other copies: `daemon-client.test.ts:369` and `:526`, `daemon-look.test.ts:100` and `:127`, `held-daemon.test.ts:102` and `:111`, `held-daemon-guards.test.ts:201`. Those of `daemon-control.test.ts` are an error of the case's own and can stay. The search is for the sentence's words, so it is a sample. The fix pass also owes the fact to these:

- `docs/architecture.md:42` and `:67`, with the Korean edition: what the app says of a daemon that heard the stop and has not ended.
- `changelog.md`, the bullet on a process that gets stuck while it stops.
- `user-flow.md`, whose branch "Yes, and it stops" has no way out for a process that answered and did not stop.
- `frame/design.md`: the row of *Cases left out*, and the two rows of R2 that keep "every running session" because "the build makes it true".

Two things stay out of this fix. A stop that no window asked for, such as one at a logout, tells nobody. And the sentence is shown before the end, whether or not the list comes later. To tell only where it happened, the next start would read the log's line "with what it had started not read". If the owner would rather leave the case out, that answer closes the finding too.

```ts
/** The rejection of a stop whose daemon heard it and still stands once the wait is over. A stop that a call holds can end the process without what it had started (`../daemon/held-stop.ts`), which no window could say then, so the sentence says it now. */
export const outlived = (pid: number): DaemonStands =>
  new DaemonStands(`Owlery's background process did not stop. It is process ${String(pid)}. It can still stop by itself within eleven minutes. If it does not, or if the Mac is too busy to list the programs the process had started, an agent among them can go on working with no window that shows it. A restart of the Mac ends them all.`, pid);
```

```aicd
verdict: fixed cf0ed4ee8
answer: Told, in the sentence of `held-daemon.ts#outlived`, which the person reads 15 seconds after the first press and after each later one, in the dialog or the status line. The round's text was taken in other words: it also says that the person can try again once the eleven minutes are over. A window that waits for the process no longer takes that back: where the log says that the last stop of the process ended it without what it had started (`stop-record.ts#cutUnread`), its sentence on the ended process says that an agent can go on and that a restart of the Mac ends it. Not told: an Owlery opened later, or whose next daemon has started by then, and a stop that no window asked for; both would take a mechanism of their own and stand in `gaps.md` *Not done*. Documents in 91cd456f6, 8f0ca09fc and 066f53877, in both editions; the row of *Cases left out* is gone and S9 holds the case; the nit on R2 and *Rule changes* is folded there too. Cases: "says of a process that did not stop in time that it ..." and the two of S10 in `daemon-look.test.ts`, 3 failed with the sources as 17d587827 holds them, and "finds that a process was ended without what it had started in the last stop of its id alone" in `stop-record.test.ts`. `agentic mutate`: `stop-record.ts` 3 of 3 red, `daemon-look.ts` 2 of 2 red, none survived. The `evidence:` search, run at 066f53877, still prints `held-daemon.ts:214`, the sentence itself; `daemon-look.test.ts:23`, its one copy in a case; and `daemon-control.test.ts:90`, `:91`, `:116` and `:117`, an error of the case's own. The other cases now compare with `outlived`. Cases that drive another program: none in `apps/desktop/test/daemon-look.test.ts` and `apps/desktop/test/stop-record.test.ts`, which give values; `apps/desktop/test/daemon-client.test.ts`, `apps/desktop/test/held-daemon.test.ts` and `apps/desktop/test/held-daemon-guards.test.ts`: the sentence a case compares with alone changed, and each act and read stands where it stood.
location: `apps/desktop/src/main/held-daemon.ts:213`, `apps/desktop/src/main/daemon-look.ts:36`, `apps/desktop/src/daemon/stop-record.ts:54`, `apps/desktop/test/daemon-look.test.ts`, `apps/desktop/test/stop-record.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md`, `docs/design.ko.md`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/frame/design.md`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/changelog.md`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/user-flow.md`
```

### 2. On a Mac that needs more than two seconds for the list, a stop that hangs asks for ten minutes, never gets it, and ends the process alone

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/held-stop.ts:134`, `apps/desktop/src/daemon/held-stop.ts:145`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_held.test.ts` (the `## Probes` rows on `endHeld`)
```

Why it matters: the press waits 10 seconds for the list (`PS_LIMIT_MS`), and each reading of a held stop waits 2 (`LIST_LIMIT_MS`). Where `/bin/ps` needs 3 seconds, the press succeeds at its first try, and the held stop fails at every one of about 250. The probe gave such a list, and the process was ended alone. This is the state the issue describes, a Mac that gives nothing "within 2 seconds". The change answers it there with a longer wait alone.

`trail/phases/phase-4.md` gives the reason for 2 seconds: the app waits 15 seconds for a stop, which has room for one such reading and not for one of 10. That holds for the first reading. Once it gave nothing, the stop ends within those 15 seconds only by luck, and a longer reading costs nothing. With the fix below the same probe ended what the list named at the second reading, and `test/stop-limit.test.ts` and `test/held-stop.test.ts` passed, 51 cases. No case holds the new limit yet, so the fix pass owes one beside "reads again where a reading gives nothing" in `apps/desktop/test/stop-limit.test.ts`. It also owes the comment on `endHeld`, which names `LIST_LIMIT_MS` for every reading.

```ts
import { PS_LIMIT_MS } from "./process-list";

    let children: DaemonChild[] | null = null;
    // The first reading has the time the app waits for a stop in order (`STOP_WAIT_MS`). Once it gave nothing that wait is over, so each later one has as long as the press has.
    let limitMs = LIST_LIMIT_MS;
    // in the loop, in place of `children = await uses.children(LIST_LIMIT_MS);`
      children = await uses.children(limitMs);
      if (children === null) limitMs = PS_LIMIT_MS;
    // after the loop, in place of `const left = LIST_LIMIT_MS - (since() - asked);`
      const left = limitMs - (since() - asked);
```

```aicd
verdict: fixed 3e83acae4
answer: As the round gives it: the first reading has 2 seconds, and each one after a reading that gave nothing has the 10 of the press, as does the reading after the end, less what the list took. The comment on `endHeld` says so. Case: "gives each reading after one that gave nothing as long as the press of an end by force has, and the one after the end what is left of it" in `stop-limit.test.ts`, failed with the source as 17d587827 holds it. `agentic mutate`: 2 of 2 red, none survived. `trail/phases/phase-4.md` says "A held stop keeps 2 seconds for each reading", which was true of its commit and at HEAD holds for the first reading alone. Cases that drive another program: none in `apps/desktop/test/stop-limit.test.ts`, whose readings the case gives.
location: `apps/desktop/src/daemon/held-stop.ts:136`, `apps/desktop/test/stop-limit.test.ts`
```

### 3. A case of the run's steps fails where a command's shell outlives its last mark, and the run then counts an ended command as still running

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/role-session-left.ts:253`, `apps/desktop/test/role-session-left.test.ts:113`
evidence: executed `node scripts/test-in-electron.mjs test/role-session-left.test.ts -t "looks on after|follows a session|tells a command"` with `; sleep 2` added after the last mark in the clone's `role-session-left.ts#commandOf`
```

Why it matters: `leftAfterKill` takes a command as ended once the file `<n>.ended` stands. The command's shell makes that file before it writes it and ends. The looking then stops, and the next line reads which processes of the run still stand. Nothing waited for the shell to be gone. With the shell 2 seconds slower the case "looks on after a session that ended at once" failed: it expected `stillRan: 0` and read 2. On a slow runner the case fails for the machine's speed. `pnpm run role:run:left` counts by the same line, so its sentence on what still ran can be wrong in the same way.

H5 is not touched. It says that nothing still ran, which this fault cannot produce.

With the fix below and the same delay, all five cases of the file passed. The replaced lines told three states apart, and the fix keeps them: a command that runs, one that ran to its end, and one that was cut short.

```ts
      // A command leaves its last mark before its shell has ended, so the shell's end is the command's, and the mark says which end it was.
      if (ends.has(n) || shell === null || runs(shell)) continue;
      ends.set(n, existsSync(join(worktree, MARKS, `${String(n)}.ended`)) ? { endedMs: now, goneMs: null } : { endedMs: null, goneMs: now });
```

```aicd
verdict: fixed 0425f5387
answer: As the round gives it: a command counts as ended once its shell has ended, and its last mark says which end it was. The stand-in's shell now outlives the command's last mark by 2 seconds in every case of the file (b82f12aad), so the fault shows on any machine: with `role-session-left.ts` as 17d587827 holds it, "looks on after a session that ended at once" failed with `stillRan` 2. What the replaced lines handled, each kept: a command that still runs, held by "follows a session that goes on"; one that ran to its end, held by the same case and by "looks on after"; one that was cut short, held by "tells a command that was ended with its session"; one whose shell ended between the two looks, which the fix decides by the same order, the shell first and the mark after. `agentic mutate` broke each of the first three: 3 of 3 red, none survived. The run on Claude Code itself is owed again, in row 9 of `gaps.md`. Cases that drive another program: `apps/desktop/test/role-session-left.test.ts` "follows a session that goes on": the kill stands on the first command at work, shown reached by the wait for its mark in `role-session-left.ts#buildApart`, and the reads on the model's last answer, shown reached by the wait in `role-session-left.ts#leftAfterKill`; "looks on after a session that ended at once" and "tells a command that was ended with its session": the kill as above, and the reads on the end of the session and of the command's shell, shown reached by the same wait; "leaves no process and no folder where it fails": as the round read it, unchanged.
location: `apps/desktop/test/role-session-left.ts:251`, `apps/desktop/test/role-session-left.test.ts:53`
```

## Confirmations

What matched: whether the change does what the issue asks, for the end a person presses, in these cases. Where no list comes, a start of `/bin/ps` is refused, or it says nothing of the process itself, nothing is signalled and the dialog says so. An empty list and a cut one count as none, since a whole list holds the reading's own line and an exit of 0 (`process-list.ts#wholeList`). A child that leads a group of its own is ended with its group. Where the folder's holder changed, or the process wrote the line of its stop while the list was read, nothing is signalled, and that look and the signal stand in one turn of the event loop. What the press decides by is the list, the hold and the log's line, and the act after it uses the same three.

What matched: an id given out again, and a program started between the list and the signal. A held process cannot collect its ended children, so their ids stay taken until it is killed, and the signals follow within about six seconds. A held process starts nothing. One that comes free in that moment has the earlier SIGTERM waiting. Neither window is wider than at the base. What a child of the process had started in a group of its own is in no list, as at the base and as in a stop in order.

What matched: whether what worked still works, for the press. Where the list comes, the end is as it was. A person whose process hangs and whose Mac never lists its programs reads that nothing was ended, that they can press again, and that a restart of the Mac ends everything. Each part of that sentence is true in the dialog and in the status line. A press can take about 21 seconds before it says so, and the dialog says meanwhile that Owlery waits.

What matched: whether the tests protect the change. One break this round ran, of the seam between a reading that says nothing and the ask for a stop, turned two cases red. The build's claims cover the limits, the refusal, the look at the hold and the reading again.

What matched: the policy documents against the code and against H5. The rules of `docs/architecture.md` *Overall layout* on a daemon that is not at work, on a person who stops the daemon and on a stop that leaves no git, and the rules and the table of *What a session survives*, say one thing in both editions. They say of a session that it "need not" end and "can" go on, name the one state, the version and the date, and do not say more than the one run showed. The row of `docs/design.md` matches the sentence.

What matched: the ways `role:run:left` can end. Each process it starts holds the folder's path, and the cleanup ends them by it before the folder goes. Where the cleanup cannot end one, the run fails and says so, and the folder can then stay until the launcher takes its own folder away. The four cases on a daemon read the session's process, the marks and the folder, and can fail.

What matched: the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`.

- `gated`, `role-session-stopped.test.ts:225`: it stands, since it starts the person's own Claude Code, which no run of the suite may.
- `unasserted`, `role-session-stopped.test.ts:226`: it stands, since it records what a session does and fails where the kill is not reached or a process is left. Its steps are held by `role-session-left.test.ts`.
- `unreached`, `screenshots.ts:13` `VIEWS`: it stands, since the screenshot run reads the list through its own file.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

Cases that drive another program:

- `apps/desktop/test/role-session-left.test.ts` "follows a session that goes on": the kill stands on the first command at work, shown reached by the wait for its mark in `role-session-left.ts#buildApart`; the reads stand on the model's last answer, shown reached by the wait in `role-session-left.ts#leftAfterKill`.
- `apps/desktop/test/role-session-left.test.ts` "looks on after a session that ended at once": the kill as above; the read of what still runs stands on the command's shell having ended, shown reached by nothing: finding 3
- `apps/desktop/test/role-session-left.test.ts` "tells a command that was ended with its session": the kill as above; the reads stand on the end of the session and of the command's shell, shown reached by the wait in `role-session-left.ts#leftAfterKill`.
- `apps/desktop/test/role-session-left.test.ts` "leaves no process and no folder where it fails": the failure stands on the session at work, shown reached by the wait in `role-session-left.ts#buildApart`; the last reads stand on the cleanups, which the case awaits.
- `apps/desktop/test/role-session-stopped.test.ts` "is printed: how long the session stood": the kill and the looking as above, for 180 s on purpose. The three cases of the crash: the cut stands on the third call, the stage's process and its session, shown reached by the wait in `role-session-left.ts#buildApart`.
- `apps/desktop/test/held-daemon-app.test.ts` "is named at "Restart Daemon…"": the press with no list stands on the dialog's offer, shown reached by the wait in `asked`; the reads of the dialog and of both processes stand on the answer, shown reached by the wait for the words of `daemon-error`; the next press stands on the button given back in the same turn as those words.
- `apps/desktop/test/held-daemon-guards.test.ts` the four changed or new cases: the act stands on the stand-in's hold, shown reached by the wait in `held-daemon-process.ts#heldDaemon`; the reads stand on the act's end, which each case awaits.
- none in `apps/desktop/test/stop-limit.test.ts`, `apps/desktop/test/view-removal.test.ts`, `apps/desktop/test/screenshot-command.test.ts`: values and readings the case gives; `apps/desktop/test/claude-program.test.ts`, `apps/desktop/test/claude-look-cases.ts`: a constant moved into a helper; `apps/desktop/test/cut-daemon.ts`: the program a case starts; `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-daemon.ts`: the screenshot run's list and its view, whose second press waits for the offer's head.

## Nits

| What differs | Location |
|---|---|
| The table of R2 and the row of *Rule changes* name one rule of `docs/architecture.md` *Overall layout*. The build rightly rewrote two more, on a daemon that is not at work and on a stop that leaves no git, which `trail/phases/phase-4.md` says | `agentory/threads/1798715303-the-machine-figures-and-ends-hold/frame/design.md` *R2 what an end by force does where the list of programs does not come* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The shots of the dialog, `daemon-silent` and `daemon-unlisted` | `gaps.md` *Not verified*, row 8 | the orchestrator, by the screenshot run |
| The whole suite, the lint and the built-app files | `gaps.md` *Not verified*, rows 6 and 7 | the orchestrator, by the broad run |
| Whether #2227 may close while a session outside a chain's stage can go on unseen after a crash of the background process. The issue's third comment raises it, H5 now shows that it happens, and `gaps.md` *Not done* does not name it | issue #2227 | the orchestrator, by an issue of its own or a row |
| The crash cases of `role:stopped` on Claude Code itself since their helper changed | `gaps.md` *Not done* | the orchestrator, at the next run of that command |

## Probes

`test_tmp_held.test.ts` calls `held-stop.ts#endHeld` with readings of its own and short times. `test_tmp_base.test.ts` is the same file over `held-stop.ts` as de0ca23b4 holds it. Both stood in the round's clone alone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_held.test.ts test/test_tmp_base.test.ts`, no reading gives a list (*Cases left out*, the row on #2227) and the first thread runs again from the third reading on (S9, "as today") | `at the base:` one reading, then the process is killed alone at once. `at the target:` three readings, then none while the first thread runs, and the process is killed alone at the latest time with the line "with what it had started not read" |
| the same, where each list takes 3 s and the reading's limit is 2 s | `at the base:` one reading, killed alone. `at the target:` a reading again and again to the latest time, each with 2 s, then killed alone. With the fix of finding 2: the second reading has 10 s, and what it names is ended |
| `node scripts/test-in-electron.mjs test/stop-limit.test.ts test/held-stop.test.ts` with the fix of finding 2 | 51 passed |
| `node scripts/test-in-electron.mjs test/role-session-left.test.ts -t "looks on after\|follows a session\|tells a command"`, each command's shell 2 s slower to end | "looks on after a session that ended at once" failed, `stillRan` 2 and not 0; the other two passed |
| `node scripts/test-in-electron.mjs test/role-session-left.test.ts` with the same delay and the fix of finding 3 | 5 passed |
| `node scripts/test-in-electron.mjs test/held-daemon-guards.test.ts test/daemon-client.test.ts`, the break: `held-daemon.ts#named` gives a process `/bin/ps` said nothing of as the holder | 2 failed of 54, both in `held-daemon-guards.test.ts`: the ask for a stop that cannot tell the process (line 91), and the case of S8 on another process the file names (line 182) |
