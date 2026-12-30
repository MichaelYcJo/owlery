# Review round 2: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: fa82a20c1, fixes 6a1703b20..fa82a20c1
```

The range answers round 1's finding and takes the second fault round 1 found outside its diff: a pane's start the system refuses, which ended the daemon.

## Findings

### 1. No record of the branch shows the runs the frame gives for a refused start

```aicd
severity: should
kind: promise not shown
location: `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/trail/phases/phase-1.md:45`, `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/design.md:42`
evidence: executed `git diff --stat 6a1703b20..fa82a20c1 -- agentory` and `git grep -n -i -e refuse -e 'spawn-helper' -e "helper cannot" fa82a20c1 -- agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read`
```

Why it matters: S1 of `frame/design.md` now gives the refused start two proofs: its two cases red without the fix, and both presses in the built app while node-pty's helper cannot be run. No record of the branch holds either result. The range leaves `phase-1.md` as it was, and the close block of round 1 states the two breaks of the size alone. `gaps.md` holds no row that owes the run. A reader who judges S1 from the branch finds a promise with no run behind it. The runs were taken: the round read the builder's kept output of each. So what is missing is their account, at the end of `phase-1.md`, before its line `Cases that drive another program:`.

```markdown
**The start the system refuses, taken after round 1.** The two cases, against the code before the change, with the two titles filtered by their words "the system refuses":

- `agentic red --from 6a1703b20 --tests "node scripts/test-in-electron.mjs test/daemon-panes-sessions.test.ts test/daemon-creation-panes.test.ts -t 'the system refuses'" src/daemon/pty.ts src/daemon/daemon-panes.ts src/daemon/daemon-creation.ts`: red with the paths as `6a1703b20` holds them, green at `937919663`. The start was never answered, and its throw was uncaught. The creation was answered with the error `posix_spawnp failed.`

On the real path, a built-app case of the scratch folder made node-pty's helper not executable while it pressed "+ Shell" and then Create, beside a shell that ran:

- The status line said "The system started no process (posix_spawnp failed). Too many processes or terminals may be open. Close some, and try again.", and the strip kept its one tab.
- Create opened the new work item's view with one ended tab, which showed the same sentence.
- With the helper executable again, "+ Shell" opened a second tab there. The daemon's process was the same at both ends, and the page had not loaded anew.
```

```aicd
verdict: fixed 9ac9afe2d
answer: The paragraph stands in `trail/phases/phase-1.md` before its line on the cases that drive another program. It touches the records alone, so the inspector reads it.
```

## Confirmations

```aicd
confirms: round-1#1
```

What holds: the case of round 1's record stands at `apps/desktop/test/daemon-panes-sessions.test.ts:214`, word for word. It fails where the size does not reach the program, as round 1 saw with a resize that did nothing, and as the builder's two breaks of `pty.ts` show. The fix replaced no mechanism and answers no race.

What matched: a refused start leaves nothing half made. `PanesSubject.startSession` lists the pane only after its spawn, so a refusal leaves no session, no watch and no client that receives it, and uses up one number of a pane. The answer goes to the request, and the pane that runs is not touched. The account's folder has been given the names it lacked, which the next launch would do as well. The wider `try` also answers a launch that fails before the spawn.

What matched: a creation whose first pane is refused leaves a whole work item. The store, the ports, the approval, the issue's record and the branch's read all stand before the pane, and the setup starts before it and ends by itself. The answer and the lists follow, and the route left to the orchestrator is now judged, which the base skipped as it threw. No chain waits for the pane, since it is not alive and works on nothing, and it holds back no archive. No prompt is meant for a creation's pane: the message carries none. The ended pane has no hooks, no wait for a first event and no record, so the next daemon does not list it, as it lists no pane whose agent never named a conversation. A size and typed text sent to it do nothing. It can be renamed and closed. A change of its account and a resume are refused, and the window offers neither. "+ Claude Code" and "+ Shell" stand beside it, so the person can try again.

What matched: the class is whole for a pane's program. `git grep -nE 'startSession\(|startFirst\(|startSetup\(|relaunch\(|TerminalSession\.spawn' -- apps/desktop/src/daemon` lists each way to a spawn. The start and the creation are the two this range changed. A setup's pane is recorded as failed with why, at a creation, a hand-over, a restore and a run again. A bring-in, a sign-in and the add of an account answer with the error, and the add drops the folder it made. A change of account and a resume leave the pane ended with why in it, and answer with the error. The setup of a ready worktree ends as failed with why.

What matched: the chain's role sessions meet the same refusal, and it ends no daemon. `apps/desktop/src/daemon/adapters/claude.ts:686` starts them with Node's own spawn, whose error the adapter waits for, and `daemon-role-sessions.ts` then lists the session as failed. The stage fails and the chain stops with its reason, which ends in words such as "spawn /path/claude EAGAIN". Each other call of `spawn(` in the daemon's own folder listens for the error too.

What matched: the sentence of `apps/desktop/src/daemon/pty.ts:83` is true at each cause. node-pty gives the same words for a process limit, a terminal limit, a helper that cannot be run and a command line too long. The sentence says that no process started, which holds for each of them, and that too many may be open, which claims nothing. At a cause that is no limit its advice does not help, and it does not say so. The hand-back names that limit.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `unasserted`, for "gives a running session's program the size a client sends". The case stands: its last wait fails with the sentence of a timeout where the size does not come, and it was seen red so.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` The file still holds a pane's life in the daemon alone, and the 16 lines it grew by are the start of a creation's first pane.

Cases that drive another program:

- `apps/desktop/test/daemon-panes-sessions.test.ts` "gives a running session's program the size": the resize at line 223 stands on the shell's trap being set, shown reached by the wait for "ready" at line 222, which the shell prints after it sets the trap; the read of the size at line 224 stands on the program's answer to it, shown reached by the wait on the same line
- `apps/desktop/test/daemon-panes-sessions.test.ts` "answers a start whose process the system refuses": the input at line 238 stands on the first shell being alive with its terminal open, shown reached by its answer at line 233 and the read of the lists at line 237, and the terminal keeps the line until the shell reads it; the read of its answer stands on the shell, shown reached by the wait at line 239
- `apps/desktop/test/daemon-creation-panes.test.ts` "creates the work item whole where the system refuses": the attach at line 78 stands on the pane being listed, shown reached by the wait at line 76, and no process of the pane runs
- none in `apps/desktop/test/daemon-run.ts`: the refused command and the sentence its cases share

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified` | `gaps.md` | the orchestrator, by the broad gate |

## Probes

The first two ran in a clone at the target, the last on the builder's kept output.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_refused_first.test.ts`: two creations with a setup, the first pane refused in both and the setup's pane refused in the second, then a size, typed text, a change of account, a resume and a name sent to the refused pane | Both answered `workItemCreated` with an ended pane and a block of ports. The first setup ran and succeeded beside it, and the second read "The setup pane could not start: The system started no process …". The change of account was refused with "The pane runs under no account.", the resume with "The pane's agent named no conversation, so there is none to resume.", and the name was taken |
| `sh -c "ulimit -u 1; exec <electron as Node> test_tmp_limit.cjs"`: the process limit set for the probe's own process, then a start as a role session makes it and one as a pane makes it | `spawn /usr/bin/true EAGAIN` as an `error` event, and `posix_spawnp failed.` thrown |
| The builder's kept output of the red run, of the two breaks of the size and of the built-app run, read with its picture | Both new cases red at `6a1703b20`, both breaks red, and the results finding 1 gives |
