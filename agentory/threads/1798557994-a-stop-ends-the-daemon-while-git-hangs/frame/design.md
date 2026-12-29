# Design: a stop ends the daemon while a git read hangs (#2156)

The tree as read at `b2224bfa4`.

The words of this frame. The **stop** is what the daemon's process does from the moment something asks it to end until the process is gone: "Quit Owlery Completely…", "Restart Daemon…", the load that replaces a daemon of another build, a signal, the idle exit and the end of the six hours. An **act** is work the stop finds under way: a person's press, a change Owlery makes, a read, or a turn of the watch. A git that **deletes** is a `git worktree remove`, one Owlery runs to take back a worktree among them, and a `git worktree add` that was ended and takes back what it wrote.

## Scope

In:

1. **The stop ends the process within a bound, whatever still hangs** (H1). A new subject, how long a stop may take and what is done at its end, lives in its own module, `apps/desktop/src/daemon/stop-limit.ts`, and `apps/desktop/src/daemon/main.ts` calls it for every stop. S1 to S4, S9 to S13, S15.
2. **Before that bound, the stop ends the reads that hang, so each act ends by its own path for a git that failed** (H1). `apps/desktop/src/daemon/bounded-git.ts` ends what it started. The snapshots of `apps/desktop/src/daemon/worktree-snapshot.ts` and the copying of `apps/desktop/src/daemon/worktree-setup.ts` end then too. S5 to S8, S14.
3. **The app waits for the daemon's end for longer than the stop may take** (H1). `apps/desktop/src/main/daemon-client.ts`. S1, S16, S17.
4. **Every git the daemon starts for an act has a limit, and is started in `apps/desktop/src/daemon/bounded-git.ts` or in a module that has a limit and an end of its own** (H2). The starts without one are the rows of `frame/grounding.md` F3 that say so: those of `apps/desktop/src/daemon/commit-reads.ts`, `apps/desktop/src/daemon/base-gained.ts`, `apps/desktop/src/daemon/hotfix-prefix.ts`, `apps/desktop/src/daemon/records-migration.ts`, `apps/desktop/src/daemon/version-files-git.ts`, `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/settle-removal.ts`, `apps/desktop/src/daemon/worktree-archive.ts` and `apps/desktop/src/daemon/earlier-releases.ts`. The `du` of `apps/desktop/src/daemon/worktree-archive.ts` takes a limit too, since it reads the same folders. S18.
5. **The reads of a settle no longer hold the daemon's thread.** `apps/desktop/src/daemon/settle.ts` and `apps/desktop/src/daemon/earlier-releases.ts` wait for git as every other read does, for the daemon and for the command `pnpm run settle` of `apps/desktop` alike. S19, S20.
6. The rules of `## Rule changes` in both editions, `user-flow.md`, the release note's entry, and each row of `## Statements of a rewritten fact` that reads `rewritten`.

Out, with why:

- **How long the stop gives a commit, a push and each other act that writes.** It stays 3 seconds, with what each leaves as at the commit read (S4). The issue is about what never ends, and #2049 decided what a person began just before a quit is given.
- **What keeps a daemon that nobody asked to end.** #2049's rule stands: an act under way puts off the idle exit for up to six hours. This work begins where the stop does.
- **`/bin/ps`, `sysctl`, the lookups of Claude Code and the programs of a pane.** They read no folder of a repository, and H1 bounds the stop over them too (`frame/grounding.md` F3).

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| "as on a network folder that is gone" | The system does not answer a call the daemon itself makes on the folder, such as the look whether a worktree stands, so the daemon's thread stands still and runs no timer | The daemon answers no window. "Quit Owlery Completely…" signals nothing and quits the app. The next start says after 10 s which process holds the folder and to end it with "Force Quit". Shown by the run `sync` of `frame/grounding.md` F2, in which a git held the thread in place of the system | The same | It is not left out of the work, only of its first pull request. A second thread of the process runs its timer and ends the process while the first one stands in the system: round 1 ran one that did, against the open of a pipe nobody writes to. That bounds a stop that began before the call hangs. A daemon whose thread is held already when the person quits hears no signal, so the app has to say so and end it, which is what #2173 asks. A git that hangs alone, as on an ignore file, a store it fetches from or a file system monitor that does not answer, does not hold the thread once item 5 is built, and that is the read the issue ran | For the stop that began, a thread started with the stop that ends the process at the bound, put off as the bound is while git deletes. For the daemon that is held already, what #2173's *Done when* names | built, by the second pull request: phase 2 of `frame/plan.md` takes the thread, and phase 4 takes #2173 |
| "the next daemon opens on the run folder" | A git that deletes still runs when the stop comes, as for a delete of a work item with a large folder | The stop waits for it for up to 10 minutes and the app says after 5 s that the process did not stop. `apps/desktop/src/daemon/worktree-loss.ts` runs it with `commitRunner({ limitMs: gitLimitMs() })` and no signal, and `apps/desktop/src/daemon/bounded-git.ts` holds `GIT_LIMIT_MS = 10 * 60_000` | The stop waits for it as before, and the app says so after 15 s. The process ends within 10 minutes and some seconds, and right after git where git ends sooner (S10) | The wait has a bound, and a git ended in the middle of a removal leaves a folder that no git command removes, which `docs/architecture.md` *Overall layout* rules out | The daemon ended while git goes on by itself, and a record from which the next daemon learns that the removal was under way | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; at the base the stop waits up to 10 minutes for such a git, and it does after the work. The issue is about a read that never returns, and this wait ends by itself, so its harm, an end by hand, does not come. A removal cut in its middle leaves a folder no git command removes, which costs a person more than the wait |
| "whatever asks it to end" | The daemon that hangs is of a build before this work, as at the first start after the update | The app says after 5 s that the process did not stop, and a start says after 10 s to end it with "Force Quit" (the run `ignore` of `frame/grounding.md` F1) | The same, the first sentence after 15 s | That daemon runs its own build's code | The app ends the daemon by SIGKILL, which `frame/grounding.md` *Alternatives dropped* weighs | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; both give the earlier build's daemon, which hangs as it did. The merged version cannot bring that state about, and it is gone after the first restart on the new build |

## User scenarios & acceptance *(mandatory)*

"Hangs" means that git neither prints nor ends. "Ends" means that the daemon's process is gone and the lock of its run folder is free. "The bound" is H1's ten seconds.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the issue's case | Given a push whose `git check-ignore` hangs, when the person confirms "Quit Owlery Completely…" or "Restart Daemon…", then the daemon ends within the bound, the app says nothing of a process that did not stop, and the next daemon answers on the run folder | a case of the built daemon with real git whose `core.excludesFile` is a named pipe nobody writes to, through the app's `stopDaemon` and `ensureDaemon` |
| S2 a read that has a limit | Given an act whose git hangs and would be ended at its own limit of ten minutes, when a stop comes, then the daemon ends within the bound | a case of the daemon's close with a git that hangs |
| S3 no person asked | Given a git that hangs, when a signal, the idle exit or the end of the six hours stops the daemon, then it ends within the bound, counted from the stop | the case of S1 with a signal, and a case of the idle exit |
| S4 an act that writes | Given a commit, a save, a push or the press that opens a pull request under way, when a stop comes, then it has 3 seconds to end by itself and is then ended. A commit ended so leaves its files written and not committed. A push ended so can have reached the remote | the cases of `apps/desktop/test/daemon-word.test.ts`, `apps/desktop/test/daemon-hand-git.test.ts` and `apps/desktop/test/daemon-open-pull-request.test.ts` that close a daemon, unchanged; at the base: a commit runs, the daemon closes, 3 seconds pass, and `apps/desktop/src/daemon/daemon.ts` calls `this.ending.abort()` after a wait of `COMMIT_CLOSE_WAIT_MS` |
| S5 a push whose read was cut | Given the push of S1, when the stop ends its read, then nothing was sent, and a press after the next start sends the commits | the case of S1 reads the bare remote |
| S6 a creation whose read was cut | Given a creation whose git hangs after its worktree was made, when the stop ends that read, then the creation ends as one whose git failed at its limit: what it takes back at such a failure it takes back, and a work item it had stored stands | a case of the daemon with a git that hangs in the creation from an issue |
| S7 a creation that copies | Given a creation that copies the paths `.worktreeinclude` names, when the reads end, then the copying ends, no half of a path stands in its place, and the work item is stored with each path not yet copied named as not copied, as a path whose copy failed is | a case with a copy that lasts past the bound |
| S8 an archive | Given an archive that still writes its store when the stop's bound comes, then the work item's folder stands, and the next daemon removes the half-written store and lists the work item as not archived | a case of a daemon killed there stands in the tree for `recoverStores`; this work adds one that ends by the stop |
| S9 a settle's commit | Given a person's settle whose git hangs before the commit, when the stop ends it, then nothing is committed. Where git had taken the records out of the index already, the settle puts them back, and where that git hangs too they stay taken out and not committed, as after a daemon that was killed there | a case of the settle with a git that hangs before the commit |
| S10 a git that deletes | Given a delete whose `git worktree remove` outlasts the bound, when git ends, then the act goes on as today, and the daemon ends 2 seconds after git at the latest | a case with a `git` that ends after the bound |
| S11 a chain | Given a chain that runs, when a stop cuts its step, then the next daemon reads the chain as stopped and starts the cut stage again, as today | at the base: a chain runs, the daemon closes, the next one starts, and `apps/desktop/src/daemon/daemon-chain-start.ts` resumes the cut stage (`resumeCut`); the cases of `apps/desktop/test/chain-stage-cut.test.ts` |
| S12 something else hangs | Given anything else the stop waits for that does not end, such as a file the daemon reads that never answers, when the bound comes, then the process is gone all the same | a case of the process whose read of a named pipe hangs, which `process.exit` alone does not end (`frame/grounding.md` F5) |
| S13 what stays at work | Given the end at the bound, then no git that `apps/desktop/src/daemon/bounded-git.ts` or `apps/desktop/src/daemon/worktree-snapshot.ts` started runs on, and no `gh` either | the cases of S1 and S2 read the processes |
| S14 a healthy act | Given acts whose git answers, when a stop comes, then the daemon ends as soon as they have ended, and no stop lasts longer than at the commit read | the cases that close a daemon, unchanged |
| S15 the log | Given a stop that ended reads or came to its bound, then the daemon's log says in one line what was still under way, by the names of git's commands and with no path, no title and no prompt | a case of the line |
| S16 Owlery opened during the stop | Given an idle exit or a signal whose stop still waits, when the person opens Owlery, then the start waits as today. A stop that only had reads to end leaves the folder within that wait, and the window opens. Where the stop takes its whole bound, the window can say that the background process does not answer and to open Owlery again, and that opens it | a case of `ensureDaemon` beside a stop whose git hangs |
| S17 builds of two ages | Given an app of an earlier build and a daemon of this one, then the app says after 5 s that the process did not stop where the stop takes longer, and the daemon ends within the bound all the same. The other way round is a row of *Cases left out* | read in the build: `stopDaemon` of an earlier build is not changed by this work |
| S18 a read that hangs with no stop | Given a git of item 4 that hangs while Owlery runs, then it is ended at ten minutes, the person's act is refused with the sentence that names the command and the limit, and the next act in that worktree runs. At the commit read that act, and each after it in the worktree, waited until the daemon ended | a case for each module of item 4 with a git that hangs and a limit shortened by the daemon's option |
| S19 a settle's read that hangs | Given the plan of a settle, or the read of a release that closes, whose git hangs, then the panes and every other work item go on, a stop ends the daemon within the bound, and with no stop the read ends as S18 says | a case of the built daemon in a repository whose `.git/shallow` is a named pipe, which real git waits on and the daemon does not read |
| S20 the settle's command | Given `pnpm run settle` in `apps/desktop` with each of its flags, then it prints and exits as at the commit read | the cases of `apps/desktop/test/settle.test.ts` |

## User flow

The work changes what a person meets who quits Owlery completely, restarts the daemon or opens Owlery again while a git hangs: the background process ends within seconds and Owlery opens, where a person had to end a process by hand. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The times of a stop**, each counted on the process's own timers. (a) Up to 3 seconds for the acts under way that write, and then the end of their writes, as at the commit read. (b) 2 seconds after (a), each git that `apps/desktop/src/daemon/bounded-git.ts` started and that still runs, but for a git that deletes, is ended as at its limit: SIGTERM to its group, and SIGKILL 2 seconds later. A git started after that moment has 2 seconds. The snapshots and the copying of a creation end at (b) too. (c) 10 seconds after the stop began, the process ends, whatever it still waits for: the git and the `gh` it can name are sent SIGKILL first, as they are right before a process whose stop ended by itself ends. (d) A git that deletes puts (c) off until it has ended, within its own limit, and for 2 seconds more, in which its act stores what became of it. A call that holds the process's thread puts each of these off until it returns. The app waits 15 seconds for the process to be gone. A change of one of these keeps (c) longer than (a) and (b) with their SIGKILL, and the app's wait longer than (c). `frame/grounding.md` F7 names what outside the repository bounds them. | Phases 2 and 3, `apps/desktop/src/main/daemon-client.ts`, the person through the rules of `docs/architecture.md` |
| H2 | **A git the daemon starts for an act is started through `apps/desktop/src/daemon/bounded-git.ts`**, which gives it a limit, ten minutes where its caller names none, and ends it at a stop by H1. What a caller is told of a git ended so is what it is told of one that failed: no output, no exit code, and as its error the sentence that names the command and the limit or the stop. | Phase 3, and #314's phases that start git |

## What the daemon could do beyond the issue

None of these is in the work.

- **Say in the window that a git has not answered for some time in a worktree, and offer to end it.** A person whose push hangs sees nothing for ten minutes. It costs a field in the lists, a sentence, a button and their cases.
- **Say at the next start what the last stop cut.** It costs a record in the run folder and a row of the summary.
- **Say in the dialog of the stop what it still waits for**, such as a folder being deleted. It costs a message from the stopping daemon to the app, since the window's connection is gone by then.
- **Tell a repository's folder that does not answer from one that does, and stop asking it.** One folder on a network that is gone would then no longer hold up every other repository. It costs each call on a folder moved off the daemon's thread. The first row of *Cases left out* is its case.

## Rule changes

| Rule | Document |
|---|---|
| A stop of the daemon ends its process within ten seconds of its beginning, also where a git or another program hangs. Two things put that off: a git that removes a worktree or takes back one it was making, within its own limit, and a call that holds the daemon's thread, until it returns, as a git of a settle's plan or of a release's close (#2156), or a look at a folder the system does not answer for (#2173). The sentences that say a read with no limit outlives the stop until a person ends the process go. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "A daemon that is not at work stays while a check runs" |
| A stop of the daemon leaves no git or `gh` it can name at work: its close gives the writes a few seconds, then ends the reads that still run, and each act then ends as one whose git failed. What still does not end is cut at the stop's bound, and the next daemon goes on from what stands, as after a crash. What the close does not wait for is killed right before the process ends by itself. A read of git that has no limit yet and hangs is left at work by the stop (#2156). | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "A stop of the daemon leaves no git" |
| Every git the daemon starts for an act ends within a limit, a read that starts no program of the repository among them, and none holds the daemon's thread once the daemon listens. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "Every git the daemon starts that can run a hook" |
| The daemon's close ends a snapshot under way with its reads, since nothing keeps a turn past the daemon's end, and does not wait for the snapshot's 30 seconds. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "A pane's turn is bounded by two snapshots" |
| "Quit Owlery Completely…" waits up to 15 seconds for the daemon's end, which is longer than a stop takes where git removes no worktree and no call holds the daemon's thread. | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout*, *전체 구성*, in the rule that opens "One app runs on a user data folder", and *Agent adapters*, *에이전트 어댑터*, in the rule that opens "A headless run ends at its limit" |

## Statements of a rewritten fact

### R1 how long the close waits, and what it leaves

*Scope* items 1 and 2, H1, and the first, the second and the fourth row of `## Rule changes` change it.

```
git grep -n -E 'leaves no git|waits for it within|waits that long|outlives its stop|does not end it\. A' -- docs apps/desktop/src apps/desktop/test
git grep -n -E '제한 시간 안에서 기다립니다|실행 폴더를 붙듭니다|데몬의 종료는 그만큼 기다린' -- docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout* "The stop then waits for each git under way, and some of git's reads have no limit" and `docs/architecture.ko.md` *전체 구성*, the same rule's sentence that ends with "#2156" | `rewritten` |
| `docs/architecture.md` *Overall layout* "The daemon's close leaves no git or `gh` it started at work" and `docs/architecture.ko.md` *전체 구성* "데몬은 종료할 때 자기가 띄운 git이나" | `rewritten` |
| `docs/architecture.md` *Overall layout* "and the daemon's close waits that long and then for each git it ended to exit" and `docs/architecture.ko.md` *전체 구성* "데몬의 종료는 그만큼 기다린 다음" | `rewritten` |
| `apps/desktop/src/daemon/daemon.ts` "since git may be deleting its files, and the close waits for it within", in the comment that opens "Closes the daemon" | `rewritten` |
| `apps/desktop/src/daemon/daemon.ts` "The reads of a Changes tab under way are waited for", "A person's word whose worktree git is still reading is waited for" and "A read of git under way, of the commits or of one branch" | `rewritten`, where they say that the wait lasts until git has ended by itself |
| `apps/desktop/src/daemon/daemon-diffs.ts` "The reads under way, which the daemon's close waits for", and the same sentence of `apps/desktop/src/daemon/daemon-ledger-export.ts`, `apps/desktop/src/daemon/daemon-line-comments.ts` and `apps/desktop/src/daemon/daemon-workflow-drafts.ts` | `stands`, since the close still waits for them until H1's (b) ends their git, and leaves none at work |
| `apps/desktop/src/daemon/file-reads.ts` "What reads begun together give" | `stands`, since it speaks of an answer to a client and not of the close |
| `apps/desktop/src/daemon/worktree-making.ts` "no hook of the repository, and the daemon's close does not end it" | `stands`: a git that deletes is H1's (d) |
| `apps/desktop/test/chain-start.test.ts` "reads the branch again once the chain rests", `apps/desktop/test/daemon-diffs.test.ts` "waits at its close for a read of a folder" and "waits at its close for a read of the Changes tab", and `apps/desktop/test/daemon-inbox-reads.test.ts` "waits at its close for the read of git under way" | `stands`: each git there ends within the time H1 gives it |

### R2 how long the app waits for the daemon's end

*Scope* item 3, H1 and the last row of `## Rule changes` change it.

```
git grep -n -E 'up to 5 seconds|waits 5 seconds|timeoutMs = 5000|5초 기다리고' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/main/daemon-client.ts` "export async function stopDaemon(runDir: string, timeoutMs = 5000)" | `rewritten` |
| `docs/architecture.md` *Overall layout* "It waits up to 5 seconds for the daemon's end and keeps the lock until then" and `docs/architecture.ko.md` *전체 구성* "앱은 데몬이 끝나기를 길게는 5초 기다리고" | `rewritten` |
| `docs/architecture.md` *Agent adapters* "The app waits 5 seconds for the daemon to be gone" and `docs/architecture.ko.md` *에이전트 어댑터* "앱은 데몬이 사라지기를 5초 기다리고" | `rewritten` |

### R3 which gits have a limit

*Scope* item 4, H2 and the third row of `## Rule changes` change it.

```
git grep -n -E 'that can run a hook, a filter|which can start a program of the person|훅, 필터, 파일 시스템 감시' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Overall layout* "Every git the daemon starts that can run a hook, a filter or a file system monitor" and `docs/architecture.ko.md` *전체 구성* "사람의 저장소에 있는 훅, 필터, 파일 시스템 감시 프로그램을" | `rewritten` |
| `apps/desktop/src/daemon/bounded-git.ts` "The start of a git under a limit, for the gits of the daemon's process which can start a program of the person's repository" | `rewritten` |

### R4 how a settle reads git

*Scope* item 5 and the third row of `## Rule changes` change it.

```
git grep -n -E 'settle\.ts#git|that it awaits|no longer than one of a few|earlierReleases\(|execFileSync\("git"|spawnSync\("git"' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/settle.ts` "Every record, memo and plan is read by one `git cat-file --batch` that it awaits", with its next line "many directories holds the daemon's thread no longer than one of a few" | `rewritten`: no read of it holds the thread |
| `apps/desktop/src/daemon/settle.ts`, the start by `execFileSync` and the two calls of `earlierReleases` | `rewritten` |
| `apps/desktop/src/daemon/earlier-releases.ts`, the start by `spawnSync` and `earlierReleases` | `rewritten` |
| `apps/desktop/src/daemon/git-past-settings.ts` "The starts of git that apply it are", which names `settle.ts#git` | `rewritten` |
| `apps/desktop/src/daemon/settle-removal.ts` "Every `routing.md` is read by one `git cat-file --batch` that it awaits" | `stands` |
| `apps/desktop/src/daemon/worktree-repository.ts`, the start by `execFileSync` | `stands`: it runs before the daemon listens, within 2 seconds for each folder |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The limit of the close that #2049 wrote down as not repaired: the sentences that a hung read keeps the process and its run folder until a person ends it, with their reference to #2156 | `docs/architecture.md`, *Overall layout*, and `docs/architecture.ko.md`, *전체 구성* | H1 takes the limit away. The first row of `## Rule changes` says what holds in its place |
| The two starts of git that hold the daemon's thread | `apps/desktop/src/daemon/settle.ts` and `apps/desktop/src/daemon/earlier-releases.ts`, their starts by `execFileSync` and `spawnSync` | `apps/desktop/src/daemon/bounded-git.ts` starts their git (H2). The cases of `apps/desktop/test/settle.test.ts` and `apps/desktop/test/settle-removal.test.ts` hold what the reads give |

Framed 2026-12-30 by framer, before the build.
