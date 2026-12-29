# Grounding: a stop ends the daemon while a git read hangs (#2156)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the rule that opens "A daemon that is not at work stays while a check runs" | An act under way puts off the idle exit and not a stop somebody asked for, so the bound begins with the stop. The rule names this defect, and the work rewrites those sentences |
| `docs/architecture.md` *Overall layout*, the rule that opens "The daemon's close leaves no git" | A write has a few seconds to end by itself, the removal of a worktree is not cut, and the stop leaves no git behind. H1 keeps all three, and *Scope* item 2 exists because of the third |
| `docs/architecture.md` *Overall layout*, the rule that opens "Every git the daemon starts that can run a hook" | Ten minutes is the limit of a git where no other rule names one, and git is ended with its process group. *Scope* item 4 takes both for the reads |
| `docs/architecture.md` *Overall layout*, the rule that opens "One app runs on a user data folder" | One daemon holds a run folder at a time, and the hold ends with its process. The stop cannot let go of the folder before the process ends |
| `docs/architecture.md` *What a session survives* | What a daemon that crashed leaves is taken up by the next one. The end at the bound leaves no more than that |
| `docs/testing.md` *Git in the tests*, *Stand-ins* and *Waits* | How the case with a git that hangs is written, what may end a stand-in, and that a case removes a folder only after every process in it has ended |

## Facts

`<s>` is a scratch folder outside the repository. Runs F1, F2 and F4 took a clone of the commit read, built with `node build.mjs`, and started its daemon through the app's own `ensureDaemon` and `stopDaemon` under Electron's Node, on 2026-12-30, on macOS. In all but the runs `pipe` and `shallow`, the first `git` on `PATH` was a script that sleeps where its arguments match a pattern and otherwise calls git.

**F1. What the issue reports is so, with a read that has no limit and with one that has.** `executed`: `ELECTRON_RUN_AS_NODE=1 <electron> test_tmp_hang.cjs <s> <run>`. A push was pressed and a stop came while one git of it hung.

| Run | The git that hung | `stopDaemon` | The next start | The daemon 25 to 30 s after the stop |
|---|---|---|---|---|
| `ignore` | the stand-in's `git check-ignore`, which has no limit | refused after 5 s: "Owlery's background process did not stop. It is process N." `daemon.json` was gone | `ensureDaemon` refused after 10 s: the process does not answer, its number, and to end it with "Force Quit". Each daemon it started logged "another daemon holds the run folder" | alive |
| `log` (the program's argument `status`) | the stand-in's `git log --name-only`, which has a limit of ten minutes | the same | the same | alive |
| `pipe` | the real `git check-ignore`, with `core.excludesFile` a named pipe that nobody writes to | the same | the same | alive |

**F2. A git of a settle that hangs holds the whole daemon.** `executed`, two runs of the same program in which the plan of a settle was asked: `sync`, whose `git tag` the stand-in hung, and `shallow`, whose real `git rev-parse --verify` hung on a named pipe at `.git/shallow`. Both went the same way. The daemon answered no window. `stopDaemon` resolved without a signal, because it signals only a daemon that answered it, and `daemon.json` still stood. `ensureDaemon` refused after 10 s. The daemon was alive 25 s and more after the stop.

**F3. The programs the daemon starts, listed whole.** `executed`: `src/daemon/main.ts` was bundled with esbuild, and every use of `child_process` and `node-pty` left in the bundle was listed with its module. What bounds each was read in its module. The modules stand under `apps/desktop/src/daemon/`.

| What bounds it | Where it is started |
|---|---|
| Nothing, and it reads a folder of a repository | git in `base-gained.ts`, `commit-reads.ts`, `hotfix-prefix.ts`, `records-migration.ts`, `version-files-git.ts`, `settle.ts`, `settle-removal.ts` and `worktree-archive.ts`; `du` in `worktree-archive.ts`; `cp` in `worktree-setup.ts` |
| Nothing, and it holds the daemon's thread | git in `settle.ts` (`execFileSync`) and in `earlier-releases.ts` (`spawnSync`) |
| Nothing, and it reads no folder of a repository | `/bin/ps` in `daemon-chain-start.ts`, `heavy-runs.ts` and `ready-setup-run.ts` |
| A limit, and the close does not end it | the reads of `bounded-git.ts` (ten minutes), the `git worktree remove` of `worktree-loss.ts` and `worktree-making.ts` (ten minutes), and the calls of `github.ts#runProcess` that pass no signal, such as the first read of `hand-push.ts` |
| A limit, and the close ends it | the writes of `bounded-git.ts`, `gh` and the pushes through `github.ts#runProcess`, `source-reads.ts`, the fetch of `worktree-bases.ts`, `machine.ts`, the commands of `gate.ts`, and the sessions and lookups of `adapters/claude.ts` and `claude-accounts.ts` |
| A limit, and the close waits it out | the snapshots of `worktree-snapshot.ts` (30 s), the `ps` of `gate-leftovers.ts` (10 s) |
| Its caller's signal | `record-at-commit.ts` |
| A limit of 2 s, before the daemon listens | `worktree-repository.ts` |
| The close does not wait for it | `keep-awake.ts`, `notifier.ts` and the panes of `pty.ts` |

**F4. What produces the symptom.** The git that hangs stands outside the repository: a file system, a service or a program of the person's machine that does not answer it. That the daemon then does not end stands in the repository. `apps/desktop/src/daemon/daemon.ts` gives the acts that write 3 seconds, and then waits for every act, read, turn and session with no bound, and `apps/desktop/src/daemon/main.ts` ends the process only after that wait. The run folder's lock ends with the process alone. That wait is what the issue asks to change. Read, and shown by F1: the run `log` has a limit on its git and fails the same way.

**F5. `process.exit` does not end a process that a file read holds.** `executed`: `node <s>/test_tmp_exit.js` and the same under the repository's Electron. A read of a named pipe hung, and `process.exit()` and `process.reallyExit()` left the process alive for the 4 s the probe waited. SIGKILL to itself ended it at once.

**F6. Which files make real git hang.** `executed`, in a scratch repository, with a named pipe in place of the file and a wait of 2 s:

| The named pipe | Hangs | Ends |
|---|---|---|
| `core.excludesFile` | `git check-ignore`, `git status` | `git log --name-only` |
| `.git/shallow` | `git tag --list --no-contains`, `git ls-tree`, `git rev-parse --verify` of a commit | |
| a tag's file under `.git/refs/tags` | | `git tag --list`, `git ls-tree`, `git rev-parse` |

The daemon's own code opens neither the ignore file nor `.git/shallow` (`git grep -n shallow -- apps/desktop/src/daemon`, executed, prints a name in a list of `submodule-look.ts` and three comments). S19's case stands on the second row.

**F7. What outside the repository bounds the times of H1.**

- macOS ends what still runs at a logout or a shutdown after a time of its own, whatever the daemon still does. How long it waits for a process like the daemon is `unverified`; no time of H1 stands on it, since a daemon it kills leaves what a crash leaves.
- The process's timers count the time the Mac sleeps. A Mac that sleeps in the middle of a stop wakes past the bound, and the stop is cut then, a commit under way with it. The base ends that commit too, by its 3 seconds.
- A process that waits inside the system for a disk or a volume cannot be ended by any signal until the system answers. A git in that state can outlive its SIGKILL, and the daemon's process ends without it.
- How long a healthy read takes grows with the person's repository. A healthy read that is still at work 5 seconds after a stop is ended as one that hangs.

**F8. A signal is not heard while the thread is held.** `executed`: a process with a handler for SIGTERM ran `execFileSync` of a 5 s sleep. The handler ran after the sleep had ended. So no bound inside the daemon can end it while a git of `settle.ts` started that way hangs, and *Scope* item 5 is owed for the issue's *Done when*.

**F9. The structural assumption of the plan: a refused read lets its act end.** Read: each git of `apps/desktop/src/daemon/bounded-git.ts` that is ended at its limit is answered to its caller as failed, and the limit's cases in `apps/desktop/test/bounded-git.test.ts` hold it. The acts refuse from there with git's sentence, so H1's (b) needs no code in each act. The acts that catch a failed read and go on to a next git are why a git started after (b) has 2 seconds, and why (c) stands behind it.

**F10. Who reads how the daemon ends.** Read: `apps/desktop/src/main/daemon-client.ts` reads the exit code 75 of a daemon that was refused the run folder, and waits for a stopped daemon by its process alone. The stop's line in the log is written at the stop's beginning. So an end by a signal of the process's own changes nothing for the app.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A limit on each read, and no bound on the stop | The run `log` of F1: the read has a limit of ten minutes, and the daemon outlives its stop all the same | It repairs the reads one by one and leaves the wait that produces the symptom |
| A short limit, such as 5 s, on every read, so that the close is short | A read of a large repository that takes longer fails in daily use | It refuses a healthy act to make a stop short. A stop alone may cut it |
| The end of the process at the bound, with no earlier end of the reads | Each act is cut where it stands, the `git` processes go on as orphans in the worktree, and a creation takes nothing back | The rule that the close leaves no git behind would fall for every hang, where most acts can end by their own path |
| The run folder's lock let go when the stop begins, or after a while | The old daemon still writes its store while the next one reads and writes it | Two daemons on one folder is what the lock exists to rule out |
| `daemon.json` kept until the process ends | A window that opens attaches to a daemon that is ending, and the next daemon is still refused | It changes what the app is told and not that the folder is held |
| The app ends the daemon by SIGKILL when it does not stop | An idle exit has no app beside it. A daemon in the middle of removing a worktree is cut, and the git goes on beside the next daemon | It covers one of the ways a stop comes, and cannot tell what may be cut |
| A longer wait in the app alone | The daemon never ends, so every wait is too short | It answers the symptom, and F4 names what produces it |
| The process ended at once at a stop, with no wait for acts | A commit that would have ended in a second is cut | It takes back the 3 seconds the rule gives a write |
| The removal of a worktree cut at the bound too | Git is ended after it removed a part of the folder. No git command removes the rest, since the folder is no worktree any more | The rule that git is not ended while it removes a worktree is kept, and its own limit bounds it |
| A `timeout` on the starts of git that hold the thread | For the length of the timeout the daemon answers nobody and hears no stop (F8) | Panes of other work items stand still for one settle's read |
| A second copy of a settle's reads, one that waits and one that holds the thread, for the command `pnpm run settle` of `apps/desktop` | A rule of the settle changed in one copy and not in the other | The command can wait as the daemon does |
| The bound as a further part of `apps/desktop/src/daemon/daemon.ts` or `apps/desktop/src/daemon/main.ts` | The root that wires the daemon's subjects, or the one that starts the process, decides also what a stop may cut | How long a stop takes is a subject of its own, and a module of its own lets a case read it with values alone |
