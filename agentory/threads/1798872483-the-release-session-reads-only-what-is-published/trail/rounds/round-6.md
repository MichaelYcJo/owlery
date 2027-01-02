# Review round 6: 1798872483-the-release-session-reads-only-what-is-published

```aicd
target: 4606f704f, fixes 76782bf78..4606f704f
```

## Findings

None.

## Confirmations

Round 5 left no finding to answer. This round judges the merge of the base.

What matched: the import lines of `apps/desktop/test/claude-program.test.ts`. They name `execFileSync` and `readFileSync`, which this work's case uses, and no longer `spawnSync` and `dirname`, which #2227 took out of the file with what used them. In both editions of `docs/architecture.md` each sentence is one parent's, and none is lost or back. Each line of checks stands whole.

What matched: a judgment's session under #2227's end by force. `daemon-children.ts#childrenOf` finds what the background process started by its parent's id and asks nothing of the folder it works in, so a repository of its own changes nothing there. In a run, a daemon held its thread for good while one judgment's session worked and the repository of a second was still being fetched. The list named the session and the git that fetched, and `endHeldDaemon` ended both with the daemon, and the program the session had started too. The session ignored the hangup and the SIGTERM, and the SIGKILL a second later ended it.

What matched: a judgment's making is cut and not waited for, since its git is no `git worktree add` or `remove`. That is right: a cut one leaves a plain folder, which the next start removes, and nothing in the person's clone.

What matched: the folders. Both stood after the end by force, since the process that removes them was gone. The system had freed their locks with it, and the next daemon to start removed both, the half-made one among them. The stop that #2227's second thread ends goes by the same list and the same end (read).

What matched: what #2227 writes into the documents on a stop and on a crash is true of a judgment's session as well.

Cases that drive another program: none in `apps/desktop/test/claude-program.test.ts`, whose import lines alone the merge settled.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| #2227 itself, beyond where it meets this work | its own work item | its own rounds and inspection |
| The person's own Claude Code ended so in a judgment. The run had a program stand in for it, started by the adapter as Claude Code is | `apps/desktop/src/daemon/daemon-children.ts` | nobody in this run |
| The whole suite, the lint and the typecheck at the merge, labelled `unverified` | `gaps.md` rows 1 and 4 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_force.test.ts` in `<clone>/apps/desktop`: a daemon in a process of its own, two judgments of a repository in `[WIP] app`, the thread held, `endHeldDaemon`, then a second daemon on the same folders | ended in 2.1 s: daemon, session, its program and the fetching git. Two folders before the second daemon's start, none after |
| `node scripts/test-in-electron.mjs test/claude-program.test.ts test/held-daemon.test.ts` | exit 0 |
| `agentic rules --check` and `node scripts/documents-check.mjs` at the target | 840 check lines hold, none named as not read; the documents pass |
| A comparison of each sentence and line of the files both parents changed with those of the parents | the one import line is the merge's own; nothing is lost or back |
