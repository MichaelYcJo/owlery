# Review round 9: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: 4996377437de467e563be5cff8dd1cb76bdfbe68, fixes 17d587827..4996377437de467e563be5cff8dd1cb76bdfbe68
```

A verifying round over the fixes of round 8.

## Findings

None.

## Confirmations

```aicd
confirms: round-8#1
```
What holds: the person whose press asked for the stop is told, in the dialog or the status line, 15 seconds after each press and before the process is ended alone. `held-daemon.ts#outlived` says that the process can still stop, that an agent can go on with no window that shows it, and that a restart of the Mac ends them all. That meets the issue's *Done when* by its words, "told that something may still run and what to do". Each part is true at 15 seconds and at every later press. The last reading begins at ten and a half minutes and half a second at the latest and has 10 seconds, and the end of what it names takes about one more, so the stop's second thread ends the process before eleven minutes. "Can" covers what no thread ends, such as a process macOS holds, and the next sentence says what to do then.

A later start that says nothing is a limit and no finding. The person who asked was told before. What is left untold is a stop no window asked for: the process's own end with nothing at work, which leaves no agent, and a signal from a terminal. `gaps.md` *Not done* names both. It also names the next case, which is the likelier one in an ordinary window. Where a call holds the process before its stop has closed the windows' connections, the window stays connected. It loads again once the process is gone and starts a new one, so the second sentence does not come there. The first one did.

The second sentence, of `daemon-look.ts#endedSays`, rests on `stop-record.ts#cutUnread`. That takes the last stop of the process's id alone, so an older stop, a line of another process and a line cut before the words that matter warn of nothing. A line with no newline yet counts. Where the stop's own line lies outside the last 64 KB of the log it stays silent, which takes more lines than a held process and a few refused starts write. The log is only appended to. The main process reads it once for each process that ended, after that end, so the line is whole and no window waits on it again and again.

```aicd
confirms: round-8#2
```
What holds: each reading after one that gave nothing has 10 seconds, and the one after the end what is left of them (`held-stop.ts#endHeld`). Round 8's probe, run again, ends what a list of 3 seconds names at the second reading. The first reading keeps 2 seconds, so a stop that gets its list at once ends within the app's 15 seconds as before. One that does not is past them, and the sentence of 15 seconds then stands. The limit of a stop in order is untouched. The new case reads the three limits and fails with the old source, by the build's claim.

```aicd
confirms: round-8#3
```
What holds: a command counts as ended once its shell is gone, and its mark says which end it was. The stand-in's shell now outlives the mark by 2 seconds in every case, so the delay of round 8 is part of the file, and its five cases passed. The states the replaced lines told apart are each held by a case.

What matched: the fix diff against the issue and against what worked. The end at a person's press is unchanged, and `wroteItsStop` reads the log as it did through `held-daemon.ts#logTail`.

What matched: the documents. Both editions of `docs/architecture.md` (the rules on a person who stops the daemon, on the window after a failed start and on a stop that leaves no git) and of `docs/design.md` say what the code does, and say it alike. So do `changelog.md`, S9 and R2 of `frame/design.md` and `user-flow.md`, which now has a way out of a stop that hangs. "For ten and a half minutes at most", in the rule on a daemon that is not at work and in the changelog, counts to the beginning of the last reading, which can take 10 seconds more. No bound stands on that difference.

What matched: the seams the fix diff touches, which are the look and the log's line, and the thread and its reading. The build's breaks of both sides are red, and its cases read a log in a real file through `held-daemon.ts#endedAlone`.

What matched: the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are the three of round 8 and stand for the same reasons: the two of `role-session-stopped.test.ts` start the person's own Claude Code and record what it does, and the screenshot run reads `VIEWS`. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

Cases that drive another program:

- `apps/desktop/test/role-session-left.test.ts` "follows a session that goes on": the kill stands on the first command at work, shown reached by the wait for its mark in `role-session-left.ts#buildApart`; the reads stand on the model's last answer, shown reached by the wait in `role-session-left.ts#leftAfterKill`.
- `apps/desktop/test/role-session-left.test.ts` "looks on after a session that ended at once" and "tells a command that was ended with its session": the kill as above; the reads stand on the end of the session and of the command's shell, shown reached by the wait in `role-session-left.ts#leftAfterKill`.
- none in `apps/desktop/test/daemon-look.test.ts`, `apps/desktop/test/stop-record.test.ts`, `apps/desktop/test/stop-limit.test.ts`: values and readings the case gives; `apps/desktop/test/daemon-client.test.ts`, `apps/desktop/test/held-daemon.test.ts`, `apps/desktop/test/held-daemon-guards.test.ts`: the changed cases hold a stand-in daemon, and only the sentence they compare with changed.

## Nits

| What differs | Location |
|---|---|
| The flow names a node `end`, which Mermaid keeps for itself: in lower case it can keep the whole flowchart from being drawn. The base holds it already. Another name for the node, such as `endIt`, avoids it. Not run: no Mermaid is installed here | `agentory/threads/1798715303-the-machine-figures-and-ends-hold/user-flow.md` *User flow: the machine figures and ends hold* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What Claude Code itself does under the changed count | `gaps.md` *Not verified*, row 9 | the orchestrator, by `role:run:left` |
| The whole suite, the lint and the built-app files | `gaps.md` *Not verified*, rows 6 and 7 | the orchestrator, by the broad run |
| The committed shots of the two dialogs, which the orchestrator opened | `gaps.md` *Not verified*, row 8 | the orchestrator |

## Probes

`test_tmp_held.test.ts` is round 8's probe of `held-stop.ts#endHeld`, with one case more that gives `stop-record.ts#cutUnread` logs of its own. It stood in the round's clone alone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_held.test.ts`, each list taking 3 s | the second reading had 10 s, and what it named was ended with the process |
| the same, with no list at all and the first thread running again from the third reading on | no reading while that thread ran; killed alone at the latest time, with the line that says so |
| the same, `cutUnread` for the process 7 | true for its whole line, for that line with no newline yet, and with a later process's stop after it. False for a line cut before the words, for process 17's line, for an older stop of 7 before a newer one, and for a log whose end lacks the stop's own line |
| `node scripts/test-in-electron.mjs test/role-session-left.test.ts` | 5 passed, the longest 14.2 s |
