# Review round 11: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: fc9314fa3e9be0410dd726432262ef00f60cfaf7, fixes 204479eae3bbc1d1e9d01bde0afd53e7e1e6880b..fc9314fa3e9be0410dd726432262ef00f60cfaf7
```

A verifying round over the merge of the base alone, which brings #2255, #2292, #2293 and #2295. The range holds no commit of this work's own beside the merge, and round 10 left no finding, so no close is answered here.

## Findings

None.

## Confirmations

What matched: the resolution by hand, which touches two files. `apps/desktop/test/screenshots.ts` holds the 122 views both sides had, `unseen-signs` of the base and `daemon-unlisted` of this work, each once, and each side's order stands once the other's view is taken out. The comment over the list holds each part either side added and none either side took out. In `apps/desktop/test/screenshot-command.test.ts` the base's 732 shots before the two views and six for each of them give 744. The last shot before the release proposals is the one at 725, `desk-light-daemon-unlisted`, and the proposals begin at 726.

What matched: the six other files both sides changed, `docs/architecture.md` and `docs/design.md` with their Korean editions, `scripts/suite-reads.mjs` and `apps/desktop/test/claude-program.test.ts`. Each side's changed lines stand in the merge as that side had them.

What matched: how the login shell and `claude` are read now (#2293), against the end by force. The daemon starts that shell in a session of its own (`apps/desktop/src/daemon/login-shell.ts#askShell`), so it is still a direct child, and it now leads a group. `apps/desktop/src/daemon/daemon-children.ts#childrenOf` lists it so, and `endChildren` ends it with what its files wait for. At the base before the merge only the shell itself was signalled, so the sentences of this work hold with more behind them. A shell that leads through `/bin/bash` or `/bin/sh` is taken for no git that deletes. One that macOS holds past SIGKILL is no agent, and no sentence here says it is gone.

What matched: the same change against the run of S11. The stand-in login shell of `apps/desktop/test/role-session-left.ts#pointedShell` is named `shell`, which the daemon now takes for no POSIX shell and hands its line through the environment. The stand-in reads neither, prints the same three marked lines, and `claude-in-shell.ts#parseLookup` reads them as before. `role:run:left` finds the person's `claude` through the daemon's own lookup now, so an alias or a function stops that run with a sentence and not with a wrong program. The facts H5 holds were read of the session after the kill, which the lookup does not reach.

What matched: the push from the main checkout (#2292). Its gits, and the ask of the remote before it, start through `github.ts#runProcess`, each a direct child that leads a group with its hook in it, so an end by force lists and ends them as before. What the push adds to git's settings goes by the environment and not by the command line, so `daemon-children.ts#deletesFiles` still tells a `git worktree add` and a `git worktree remove` by their words.

What matched: what Owlery writes into records (#2295). The rule changes how a commit of records names folders. The sentences of this work stand in the window and in the daemon's log, name a process by its id and no folder, and are written by no such commit. `stop-record.ts#cutUnread` reads the log, which that rule leaves alone.

What matched: the rules, the changelog, *Scope* and the rows of `gaps.md` on an agent left at work, against the merged documents. No sentence the base brought says otherwise of a stop, an end by force or a crash.

What matched: the lines `case-candidates.mjs --new origin/release/next` prints, the three of the rounds before. `role-session-stopped.test.ts` line 225 stands `gated`, since it starts the person's own Claude Code. Line 226 stands `unasserted`, since what it prints is its product and `role-session-left.test.ts` holds the helper. `VIEWS` stands `unreached`, since `screenshots.ts` itself reads the list, for the shots it names. No file grew past the guide.

Cases that drive another program: none in `apps/desktop/test/screenshot-command.test.ts`, the one test file the resolution changes.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the built-app files over the merged tree | `gaps.md` *Not verified*, rows 6 and 7 | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/screenshot-command.test.ts` | 22 passed |
| `node scripts/test-in-electron.mjs test/role-session-left.test.ts`, through the new lookup | 5 passed |
| `node scripts/test-in-electron.mjs test/held-daemon-guards.test.ts` | 25 passed |
| A case of the clone alone: `askShell` on a login shell that ignores SIGTERM and SIGHUP and waits for a program its file started, then `childrenOf` and `endChildren` | the shell was the one child listed, leading its group and deleting nothing. It ended by SIGKILL, and the program it waited for was gone |
