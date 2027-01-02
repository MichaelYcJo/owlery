# Review round 10: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: 9711bdbe4ccaee084a75e6c096f1395582d0d545, fixes c3c63fd95..9711bdbe4ccaee084a75e6c096f1395582d0d545
```

A verifying round over the two repairs the inspector named. Round 9 left no finding, so no close of it is answered here.

## Findings

None.

## Confirmations

```aicd
confirms: round-8#3
```
What holds now, and did not when round 9 confirmed it. Round 9 read five passes of the mended file and did not put the old count back. Before 7519795bd the worktree was set by the first look at the stage. Where the session had asked the model by then, its first command was built with a path relative to the worktree, and its shell named the run's folder nowhere. An orphaned `/bin/sh` shows no environment, so `suite-ends.mjs#runProcesses` did not find it, and the old count passed by luck.

`role-session-left.ts#buildApart` now hands the worktree over before it writes the line that has the daemon start the session, so no request can come before it, on any machine. With the old count put back, the case "looks on after a session that ended at once" failed in four runs of four, each with `stillRan` 2. A reading of the processes that took longer than the shell's 2 seconds could still let the old count pass. It cannot fail the mended one.

What matched: what the run finds and ends. `runProcesses` finds the daemon and the session by the folder in their environment. It finds a shell whose session has gone by its arguments, which now hold the folder's path, and it finds what each of these started by descent. What it cannot find is a program of macOS's own that lost its parent and names no folder, such as the `sleep 1` of a command, which ends by itself within that second. H5 and the run of row 9 stand: the relative path led to the same marks, and both count a command by its mark and its shell's id.

What matched: the sentences on who is told. `docs/architecture.md`, its Korean edition, *Scope* item 3, S9 and the changelog say one thing, and the code does it. A press the process heard is answered after 15 seconds by `held-daemon.ts#outlived`, and the end alone comes after ten and a half minutes, so that person was told. A press it did not hear is answered with the offer, which says nothing of an agent that goes on, so after "Cancel" nobody is told before that end. The daemon's log says it in each case. The two other additions to `gaps.md` are true: an earlier version's process ends alone within the app's 15 seconds, and no run covered a session in a pane.

What matched: the three places left standing, the dialog's first paragraph, its row in `docs/design.md` and the "Cancel" node of `user-flow.md`. They tell what follows once the disk answers again: the process stops by itself and the sessions end. That holds but where a second call holds the same stop and the Mac then gives no list for ten and a half minutes. That state is rarer than the one of round 8, the base ended the process alone in it too and told nobody, and `gaps.md` names it. So it is a limit and no finding.

What matched: the seam the fix diff touches, the order of the worktree and the session's start, which the break above holds.

Cases that drive another program:

- `apps/desktop/test/role-session-left.test.ts`, by the changed helper `role-session-left.ts#buildApart` alone: the start of the session stands on the worktree made and named, shown reached by the wait for `workItemCreated`; the kill and the reads stand where round 9 has them.

## Nits

| What differs | Location |
|---|---|
| "No window follows the process then", of a stop after "Cancel". A window whose start had already found that process held, and named it, does follow it, and says after the end that an agent can go on (`daemon-look.ts#daemonLook`). "A window that was connected to it does not follow it then" says what holds | `agentory/threads/1798715303-the-machine-figures-and-ends-hold/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the built-app files | `gaps.md` *Not verified*, rows 6 and 7 | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/role-session-left.test.ts -t "looks on after"`, four times, the break: a command counts as ended once its last mark stands, though its shell runs | failed four times of four, `stillRan` 2 and not 0 |
