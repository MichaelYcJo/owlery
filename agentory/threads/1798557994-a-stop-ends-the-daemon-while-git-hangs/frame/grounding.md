# Grounding: a stop ends the daemon while a git read hangs (#2156), and a daemon that does not answer is named and ended from the window (#2173)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the rule that opens "A daemon that is not at work stays while a check runs" | An act under way puts off the idle exit and not a stop somebody asked for, so the bound begins with the stop. The rule names this defect, and the work rewrites those sentences |
| `docs/architecture.md` *Overall layout*, the rule that opens "The daemon's close leaves no git" | A write has a few seconds to end by itself, the removal of a worktree is not cut, and the stop leaves no git behind. H1 keeps all three, and *Scope* item 2 exists because of the third |
| `docs/architecture.md` *Overall layout*, the rule that opens "Every git the daemon starts that can run a hook" | Ten minutes is the limit of a git where no other rule names one, and git is ended with its process group. *Scope* item 4 takes both for the reads |
| `docs/architecture.md` *Overall layout*, the rule that opens "One app runs on a user data folder" | One daemon holds a run folder at a time, and the hold ends with its process. The stop cannot let go of the folder before the process ends |
| `docs/architecture.md` *What a session survives* | What a daemon that crashed leaves is taken up by the next one. The end at the bound leaves no more than that |
| `docs/architecture.md` *Overall layout*, the rule that opens "A person stops the daemon from the app's menu" | The app signals the process that `daemon.json` names, after it answered. #2173 asks for the daemon that does not answer, so the rule gains H5's second way to know the process. The rule that the app stops no daemon but its own run folder's stands |
| `docs/architecture.md` *Overall layout*, the rule that opens "One daemon holds a run folder" | The system frees the lock however the process ends. H5 stands on it: who holds the lock is a daemon of this folder |
| `docs/architecture.md` *Memory design* | A feature costs nothing while nobody uses it. The second thread of H3 stands during a stop alone |
| `docs/architecture.md` *Overall layout*, the rule that opens "A session's process lives as long as the daemon", and *What a session survives* | Whether an agent's session ends when the daemon is killed has not been run, and the next daemon ends the process of a stage that was cut. H4 ends the sessions with the daemon, so a complete quit leaves none at work |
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

**F7. What outside the repository bounds the times of H1, H3, H4 and H5.**

- macOS ends what still runs at a logout or a shutdown after a time of its own, whatever the daemon still does. How long it waits for a process like the daemon is `unverified`; no time of H1 stands on it, since a daemon it kills leaves what a crash leaves.
- The process's timers count the time the Mac sleeps. A Mac that sleeps in the middle of a stop wakes past the bound, and the stop is cut then, a commit under way with it. The base ends that commit too, by its 3 seconds.
- A process that waits inside the system for a network folder of NFS hears no SIGTERM, and SIGKILL ended it within 3 seconds while the folder still did not answer (F12). What a disk that fails or a folder of another kind of network does then is `unverified`: nobody has such a volume that may be taken away, and a person who has one answers it. H5 waits 5 seconds for the end and S32 holds for a process that stays.
- `/bin/ps` reads each process of the machine, so its time grows with them and with the load. It took 48 to 54 ms in F14. H4 gives it 2 seconds.
- The app's hello waits 1 second for a daemon, and a Mac under load can keep a free daemon from answering for that long. H5's 5 seconds after the signal stand behind it.
- How long a healthy read takes grows with the person's repository. A healthy read that is still at work 5 seconds after a stop is ended as one that hangs.

**F8. A signal is not heard while the thread is held.** `executed`: a process with a handler for SIGTERM ran `execFileSync` of a 5 s sleep. The handler ran after the sleep had ended. So no timer and no handler of the daemon's own thread can end it while a git of `settle.ts` started that way hangs, and *Scope* item 5 is owed for the issue's *Done when*. H3's thread bounds a stop that began before, and hears no signal either.

**F9. The structural assumption of the plan: a refused read lets its act end.** Read: each git of `apps/desktop/src/daemon/bounded-git.ts` that is ended at its limit is answered to its caller as failed, and the limit's cases in `apps/desktop/test/bounded-git.test.ts` hold it. The acts refuse from there with git's sentence, so H1's (b) needs no code in each act. The acts that catch a failed read and go on to a next git are why a git started after (b) has 2 seconds, and why (c) stands behind it.

**F10. Who reads how the daemon ends.** Read: `apps/desktop/src/main/daemon-client.ts` reads the exit code 75 of a daemon that was refused the run folder, and waits for a stopped daemon by its process alone. The stop's line in the log is written at the stop's beginning. So an end by a signal of the process's own changes nothing for the app.

Runs F11 to F14 were made on 2026-12-30 on macOS 26.6. Where they started a daemon, a clone at `8be89fd8c` was built with `node build.mjs dist`, and its daemon ran under Electron's Node on a run folder of the probe's own.

**F11. The stop's timer does not run between the gits of a settle that hang one after another.** `executed`: `<electron> test_tmp_drive.cjs <s> <clone>/apps/desktop/dist/daemon.js <how> <seconds>`, with a stand-in `git` that waits that many seconds and then calls the real one, while the plan of a settle or its commit was asked through the daemon's socket. The commit reads the plan again first.

| Run | Each git waits | The stop begins | What came of it |
|---|---|---|---|
| `d1` | 3 s | while the first awaited gits run | The stop ended them after 5 s. The act went no further, and the process was gone 5.0 s after the stop began |
| `d2` | 2 s | the same | The awaited gits ended before the stop ended the reads, and the act went on to the gits that hold the thread. 11 of them ran one after another. No timer ran between them: the app gave up after 15.0 s, and the process was gone after 28.6 s. Its log says "was cut 28.5 s after it began" |
| `d3` | 2 s | right before the gits that hold the thread | The same: gone after 26.1 s |
| `d4` | 1 s | after the thread was held | The daemon did not answer the hello, and `stopDaemon` ended after 1.0 s with no signal sent and the process alive. A SIGTERM sent then was heard 11.6 s after the stop was asked for, once the last of those gits had ended, and the process was gone after 16.0 s |

So the time of a stop is the sum of the gits of one turn, and grows with each. In `d4` the signal waited and was heard as soon as the thread came free, which is what H5's (c) and S28 stand on.

**F12. A folder that the system does not answer for holds the daemon, no plain signal is heard, and SIGKILL ends it.** `executed`: a read-only NFS server of the probe's own on the Mac's own address, mounted with `/sbin/mount_nfs` on a folder of the scratch, that stops answering for some seconds. No SMB folder and no disk was tried.

| Run | What was held | SIGTERM | SIGKILL |
|---|---|---|---|
| `look` | A process in `fs.existsSync` of a path there. It stood in the state `U` of `ps` | not heard while the server was silent | gone within 0.3 s in one run and within 3 s in the others, with the server still silent |
| `git` | `git status` and `/usr/bin/stat` there | `stat` gone within 3 s | gone within 3 s |
| `spawn` | A start of a program with that folder as its working folder | held the thread until the server answered, 2.6 s | |
| `v1` | The built daemon with a work item whose worktree stands there. The system still knew the folder's state, so the daemon heard the stop and was held inside it | `daemon.json` was gone, and the app gave up after 3 s, the wait this run gave it. The process stood | gone within 0.5 s |
| `v2`, `v3` | The same daemon, with the system asking the server each time. The daemon was held 1.5 s after the folder went silent | `stopDaemon` ended after 1.0 s as if done, with `daemon.json` standing. A SIGTERM after it was not heard within 1 s | gone within 0.5 s |
| the next start of `v2`, `v3` | The daemon that started while the folder was still silent took the lock and was held | `ensureDaemon`, given 5 s, refused with "the daemon did not start; see" the log. `daemon.lock` named the new process and `daemon.json` the one that was killed | |

A process held in that look came free when the folder was disconnected with `umount -f` while the server was still silent. The look gave that nothing stands there, and the process went on. S33 stands on it.

A named pipe in the place of an archive's `manifest.json` in the run folder holds a daemon at its start in the same way, with no volume: `ensureDaemon` refused, no `daemon.json` stood, `daemon.lock` named the process, another process that asked for the lock was refused with `EAGAIN`, `stopDaemon` ended at once, and SIGTERM ended the daemon, which had set no handler for it yet.

**F13. A second thread ends the process in each hold, and costs nothing at rest where it starts with the stop.** `executed`, under Electron's Node.

- Started right before the first thread was held, `new Worker` returned after 2 to 8 ms and the thread ran 15 to 45 ms later. It wrote its line to the process's output and ended the process by SIGKILL at the time it was told, while the first thread stood in the open of a named pipe, in a run of gits that hold the thread, or in a look at the silent folder of F12. The exit code is that of SIGKILL, 137.
- With the thread standing, `process.exit(7)` ended the process at once with 7, and the stop's look at file requests under way (`process.getActiveResourcesInfo`) names nothing of the thread.
- `/usr/bin/footprint`, three runs each: a process without a second thread took 13 MB, with one 21 MB, and with one of small memory limits 20 MB. So a thread that always stands costs each daemon about 8 MB, and one that starts with the stop costs it for the seconds of the stop.

**F14. The second thread reads what the process has started from `/bin/ps`, whatever holds the first.** `executed`: `<electron> test_tmp_children.cjs pipe | git | volume`, three holds of the first thread. Each time the second thread's `/bin/ps` answered after 48 to 54 ms and named the process's own children: a program that leads a group of its own with a child in it, a stand-in `git worktree remove`, and, in the hold `git`, the git that held the thread, which leads no group. The first group and the holding git were gone after it, and the `git worktree remove` ran on.

**F15. What #314's first pull request changes for the limits, read on 2026-12-30 on its branch, before it opened.** It is not in the tree this frame reads. Each start of git first reads which hooks to turn off, in a new module `apps/desktop/src/daemon/git-hooks.ts`: files of the folder, and one `git config`. The starts of `base-gained.ts`, `commit-reads.ts`, `hotfix-prefix.ts`, `records-migration.ts`, `version-files-git.ts`, `settle-removal.ts` and `worktree-archive.ts`, and the awaited one of `settle.ts`, go through `bounded-git.ts`, which gives them the ten minutes and the end at a stop. The limit reaches the `git config` and not the files: a file that never answers keeps the act waiting with no end, since only a signal gives that wait up. The reading for what Owlery takes back has no limit at all. `record-at-commit.ts` ends at its caller's signal, and `renamed-routing.ts` gives it three signals that never come. `du` is as F3 has it. The starts of `settle.ts` and `earlier-releases.ts` that hold the thread now read the hooks on the thread too, before each git.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A limit on each read, and no bound on the stop | The run `log` of F1: the read has a limit of ten minutes, and the daemon outlives its stop all the same | It repairs the reads one by one and leaves the wait that produces the symptom |
| A short limit, such as 5 s, on every read, so that the close is short | A read of a large repository that takes longer fails in daily use | It refuses a healthy act to make a stop short. A stop alone may cut it |
| The end of the process at the bound, with no earlier end of the reads | Each act is cut where it stands, the `git` processes go on as orphans in the worktree, and a creation takes nothing back | The rule that the close leaves no git behind would fall for every hang, where most acts can end by their own path |
| The run folder's lock let go when the stop begins, or after a while | The old daemon still writes its store while the next one reads and writes it | Two daemons on one folder is what the lock exists to rule out |
| `daemon.json` kept until the process ends | A window that opens attaches to a daemon that is ending, and the next daemon is still refused | It changes what the app is told and not that the folder is held |
| The app ends the daemon by SIGKILL by itself when it does not stop or does not answer | An idle exit has no app beside it. A daemon in the middle of removing a worktree is cut, and the git goes on beside the next daemon. A daemon that is only busy loses its sessions | It covers one of the ways a stop comes, and cannot tell what may be cut. H5 ends a daemon so at the person's press alone, once it did not hear the signal |
| A second thread that stands for as long as the daemon runs and ends the process when the first gives no sign of life | A busy thread, or a Mac that woke from sleep, looks held, and running sessions are cut with nobody asked | It costs every daemon about 8 MB (F13), and it decides alone what H5 leaves to the person |
| A helper process, started with the stop or with the daemon, that kills the daemon at the bound | The daemon ends in time, the system gives its number to another program, and the helper ends that one | A thread ends with its process and cannot outlive it |
| The first thread tells the second what is under way at each change | A git that starts while the first thread is held is missing from the list, and one that ended stands on it, so a removal that is over puts the end off without need | `/bin/ps` shows both (F14) |
| The second thread's code as a part of `apps/desktop/src/daemon/stop-limit.ts`, and H5 as a part of `apps/desktop/src/main/daemon-client.ts` | One module answers for what a thread that runs may do and for what holds where it does not | Each is a subject of its own, and its cases need a process or an app that the other's do not |
| The signal sent to the process that `daemon.json` names, where it does not answer | After a crash the number is another program's (S31), or the file names a daemon that was killed while the held one is another (F12, `v2`) | The lock names the daemon that stands now |
| The person asked before the signal is sent | A daemon that was busy for two seconds asks the person a question they had just answered | The person confirmed the stop, and a stop in order is what the signal asks for |
| "Force Quit" in Activity Monitor kept as the way out | The person leaves Owlery, looks a number up among the processes, and leaves the agents that ran | #2173 asks for a way from the window |
| Each look of a daemon's start taken off the thread, so that a silent folder holds no start | The start waits for the look, or lists a work item it has not looked at, in each module that looks | It is the first row of *Cases left out* of `frame/design.md`, which names what it takes |
| A longer wait in the app alone | The daemon never ends, so every wait is too short | It answers the symptom, and F4 names what produces it |
| The process ended at once at a stop, with no wait for acts | A commit that would have ended in a second is cut | It takes back the 3 seconds the rule gives a write |
| The removal of a worktree cut at the bound too | Git is ended after it removed a part of the folder. No git command removes the rest, since the folder is no worktree any more | The rule that git is not ended while it removes a worktree is kept, and its own limit bounds it |
| A `timeout` on the starts of git that hold the thread | For the length of the timeout the daemon answers nobody and hears no stop (F8) | Panes of other work items stand still for one settle's read |
| A second copy of a settle's reads, one that waits and one that holds the thread, for the command `pnpm run settle` of `apps/desktop` | A rule of the settle changed in one copy and not in the other | The command can wait as the daemon does |
| The bound as a further part of `apps/desktop/src/daemon/daemon.ts` or `apps/desktop/src/daemon/main.ts` | The root that wires the daemon's subjects, or the one that starts the process, decides also what a stop may cut | How long a stop takes is a subject of its own, and a module of its own lets a case read it with values alone |
