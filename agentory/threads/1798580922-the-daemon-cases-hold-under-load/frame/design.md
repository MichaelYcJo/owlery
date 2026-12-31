# Design: 1798580922-the-daemon-cases-hold-under-load

The tree as read at `42d690a27` for *Scope* items 1 to 4, and at `4c0d95140` for item 5.

## Scope

Six issues (#2061, #1670, #1644, #1009, #342, #2206) and the release run's list of files that failed under load name failures that passed when run again. `frame/grounding.md` *Facts* says what produces each. The work changes what produces a failure where that stands in the repository, and adds no wait time, retry or limit.

In:

1. **The listing of the test files that read given paths reads each module once** (#1009). `apps/desktop/scripts/tests-reading.mjs` has vitest transform the suite's modules once for each of its five projects, and one start took 39 s of processor time (F3). It reads the import graph itself through `apps/desktop/scripts/import-closure.mjs`, with the types of a TypeScript module dropped first, and asks vitest only for the projects, their files and their setup files. What it prints for a path stays what it is, but for a test file that reached the path by an import of types alone, which no run loads and which goes from the list (S1, S2).
2. **A change of `scripts/suite-reads.mjs` runs the files that read its maps, and not the suite.** `apps/desktop/test/own-repository.ts`, which the setup of every test file loads, no longer names the maps in an import the listing follows. Its refusals stay (S3, S4). A new test file, `apps/desktop/test/reader-rows.test.ts`, holds the maps against the calls of `ownPath` and `ownFile` that write their place and give their own file as the reader. A module that computes either stands among the readers of `scripts/suite-reads.mjs` in `PATH_READERS`, so a change of the maps runs it and its own calls refuse a dropped row, and the same file fails where such a module is missing there (S5). The file reads every module under `apps/desktop/test` as text, so `WALK_READERS` joins that folder to it and the listing names it for a change of any of them. A path the change removed is reached from each module that still imports it, and one a row of the maps still names lists what a change of the maps lists.
3. **The daemon keeps the memory of a heavy command shorter than five seconds** (#1670). `apps/desktop/src/daemon/heavy-runs.ts` drops a first reading that finds nothing and reads again only after five seconds. In a run's first seconds it reads six times more, after pauses that double from 100 ms, whether or not one has found the process, since the first that finds it mostly finds the shell alone (S6, S7). A memory under 1 GB is said in MB, so none reads as 0 GB. The four callers of the reading gain it with no change of their own.
4. **Cases that read before the sign of what they read wait for that sign, and one that held an order nobody made makes the order.** Each is a fault of the case (`frame/grounding.md` F7 to F12):
   - a. `daemon-accounts.test.ts` waits for the list that first holds an account (#1644). `daemon-made-accounts.test.ts` stays as it is: it reads after the message that the sign-in ended, which the daemon sends after those lists, and a wait there would hide the two sent in the wrong order. A read that asserts that no list holds it stays as it is.
   - b. A poll of `git worktree list` while the daemon makes or removes a worktree takes a list git could not give as no reading: the polls of `daemon-ready-worktree.test.ts`, `ready-worktree.test.ts` and `ready-worktree-ports.test.ts`.
   - c. `daemon-record-reads-pane.test.ts` holds its session at work until the case has read it, in place of 100 ms.
   - d. `apps/desktop/test/remove-folder.ts` also names a path that stood before the removal and was written during it, and says so where the late path went again, in place of an empty list.
   - e. `chain-gate.test.ts`'s case on a child left running compares the record's line on that child, so that a failure shows the line.
   - f. `daemon-route-commit-panes.test.ts` ends the pane's work only after the first try of the batch's answer has ended, and then holds the order (#2061).
   - g. A case that runs a git that writes the index, such as `git add`, `git rm` or `git commit`, after it waited for a commit of the daemon's in git's log, waits for the end of that commit: two places in `daemon-unruled-questions.test.ts`, two in `daemon-word-own-routing.test.ts` and one in `daemon-late-reversals.test.ts`, whose count of the reads that a commit's end starts waits for that end too. A read of git's status needs no such wait after a commit of `commitPaths`, which stages its paths first.
   - h. `finding-step-merge.test.ts`'s case of a refused commit has the daemon read GitHub once the refused try has ended and no other is due.
   - i. Each case that reads a session or a pane at work keeps it at work until it has read it, in place of a timer in the stand-in, but for those that `gaps.md` *Not done* names with why; and three cases of `daemon-panes-agent-state.test.ts` show that their pane still runs, so that they cannot pass over one that ended by itself; and the case of a git hook that ignores SIGTERM reads the signals sent and the wait between them, in place of the time that passed.
5. **Three files that failed once in a loaded gate stand on what they wait for, and three faults that no case read any more fail a case again** (#2206). Each of the three is a fault of its case, and the app does what it should (F16 to F20).
   - a. **The search for a commit whose id sorts before or after another's runs in the case's own process.** A module of its own, `apps/desktop/test/commit-ids.ts`, takes the newest commit of a branch, tries texts until the id sorts as asked, and writes the one commit it found. The number of gits it starts does not grow with the tries. The commit keeps its tree, its parents, its author and its dates. The four files that amend a commit in a loop take it: `merged-rounds.test.ts`, `chain-command-shared-commits.test.ts`, `chain-test-runner.test.ts` and `pr-check-shared-commits.test.ts` (S9). In `merged-rounds.test.ts` the case "owes no round for a later part small by count or of the records alone" becomes a case for each of its two parts, so the file's longest case takes about half its time.
   - b. **A case that starts a daemon over a chain stored as running waits for what that daemon's own start of the chain comes to, and not for the word `stopped`.** The store reads such a chain as stopped, with "The daemon ended while …", until the daemon starts it again. Three cases take that reading for the result: `chain-run-files-live.test.ts` "keeps the names and the reads before the session where the daemon ends while the session runs", `chain-stage-questions.test.ts` "get their ruling, and the next build its draft", and `daemon-merge-pass.test.ts` "takes back no merge a person started under way". Each waits for its own result: the refusal, whose sentence opens with "The chain did not start again after the daemon's end.", or the rest on the hold (S10).
   - c. **`port-claims.test.ts`'s case of two makings at one moment (P1) reads the order of the two choices and no port of the machine.** It is for `apps/desktop/src/daemon/port-claims.ts` asking for one block at a time: two choices at once would each probe the same ports, meet the other's listen and leave a free block out. The case gives a probe of its own that notes each port asked and refuses one that is under a probe already. A second case says that the claims ask the machine where they are given no probe, over a block that holds a port the case itself listens on (S11). What a listen on the machine answers stays with `worktree-ports.test.ts`.
   - d. **`apps/desktop/test/signals-sent.ts` also gives the waits the code asked for before the first signal, and the cases of a commit ended by SIGTERM read them** (S12). Phase 5 took their bounds on the clock away, and the three faults S12 names have failed no case since. The new readings compare what the code asked its timers for, and no clock.
   - e. **The search for further cases of the shape of item 5b is run over the files F20 did not run**, and a case it finds is mended as item 5b mends its three (S13).
   - f. **The cases of `daemon-merge-pass.test.ts` over a chain that hands a merge over, and those of `chain-judgments.test.ts` over a chain a person starts, wait for each of its stages, and so does a case whose own wait for a chain's end, by its stages or its rest, spanned three or more of them** (S14). They gave one wait of 30 s to several of its five or six stages, or of up to thirteen in the second file, and slowed runs beside other work ended two cases of each file there while the chain went on. A broad gate ended one of `daemon-merge-pass-limit.test.ts` the same way. `trail/phases/phase-6.md` names the files the count of each wait's stages gave, and the waits left. One case of `chain-branch-name.test.ts` started a git at each read of its wait, on the daemon's own thread, and reads the daemon's store now. The daemon's counterparts of the built-app waits of #2209 stand beside those, in `apps/desktop/test/chain-stages.ts`. No limit is raised.
   - g. **`worktree-ports.test.ts`'s cases of a port another program listens on take a block that ends at port 65535 at the latest** (S15). From port 65530 up the block they took ran past the last port there is, and the listen of its probe threw. `apps/desktop/src/daemon/worktree-ports.ts` needs no change: the daemon probes the blocks of `PORT_POOL` alone, whose last port is 47999.

Out:

- **A higher limit for any of the three files of #2206.** The limit was not what failed them (F16 to F19).
- **What a person sees in the moment before the daemon starts a cut chain again.** The window lists the chain as stopped for that moment, and a press then is answered in truth (F18). It is a convenience, handed back as a finding.
- **#342.** Its cause is named by a run, and `b5b2fc223` (#2120) mended it (F13). Nothing is built.
- **The two lists of files that timed out on 2026-12-27**, but for `merged-rounds.test.ts`, which item 5a holds. Two whole gates ran at once with one of them outside its slots. #2172 and #2175 ended that, and none of the listed files timed out in the eight whole gates kept since 2026-12-28 (F1, F2).
- **One wait over a whole chain that item 5f does not name**, as in `chain-inspection.test.ts`: the client's own `c.chain(id, state)`, and a case's own wait for something else than the chain's end. `gaps.md` *Not done* and `trail/phases/phase-6.md` name them, and #2221 takes them. The longest of the first kind took 8.4 s of its 30 s at plain speed, and a slow machine can still run one out.
- **Files past their layer's budget**, but for `tests-reading.test.ts`. A budget blocks nothing, and their time is chains, git and stand-ins that their facts need (F14).
- **The child left running of #604**: seen once, and what its line said was not kept (F12). Item 4e makes the next failure say it.
- **What GitHub's runner, macOS or another run of the machine did**: the load of 376, a run of one file that waited for its slot, and a mutation run whose own limit counted that wait. #2172 gave the runs an order.
- **`daemon-late-reversals.test.ts`**: mended by #2016, as the list itself says.
- **Every file of the layer `app`**, which the work item on the built-app cases holds.

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| "or the daemon's run stores a peak from the start's read in every run" (#1670) | A command that ends before any reading found its process | No memory: `apps/desktop/src/daemon/heavy-runs.ts` *watchMemory* "gives the highest, or null where no reading found the process". One reading took 21 ms at the median (F6) | No memory, as today | The process is gone, and nothing on the machine still tells what it held | The system's own account of an ended process, which holds the largest single process and not the sum the daemon keeps | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; no memory is kept there at the base too, and a command that short is no heavy one |
| "The case is red against the defect it guards" (#1009) | A module the suite reaches only through an alias or a plugin that a later change adds to `apps/desktop/vitest.config.mts` | The file that reaches it is listed, since vitest resolves it: F3's comparison | It is not listed. The first broad gate of each work item still runs every file | The configuration holds one alias, whose target the setup rule already lists, and no plugin (F3) | Reading each project's aliases and running its plugins, which is most of what the listing stops doing | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; no such alias or plugin stands, and the first broad gate of each work item runs every file |
| "The case is red against the defect it guards" (#1009) | A module a test file reaches only by a form of import that vitest follows and the listing does not: `import {} from`, `export {} from`, `import source`, a path that opens with `/` from the app's folder, a `file:` address, an import inside `if (false)`, and an extensionless specifier beside both a `.js` and a `.ts` file, which the listing takes for the second | The file that reaches it is listed, since vitest reads the import: the probes of `trail/rounds/round-1.md` | It is not listed. The first broad gate of each work item still runs every file | No module of the suite is reached by one of these forms alone: the comparison of `trail/rounds/round-1.md` | Reading each form as vitest's transform does. The two forms whose modules cannot be read, a computed `import()` and `import.meta.glob`, end the listing with an error that names the file | deferred 2026-12-30, nothing owed: worked at the base and stops: nothing; no module stands behind such a form, and the first broad gate of each work item runs every file |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the same listing | Given the repository or a fixture package, when the listing is asked for a path, then it prints the test files it printed before: those whose static imports, re-exports, `import()` or `require` with a literal reach the path at any depth, and none that reaches it by a type alone | The cases of `apps/desktop/test/tests-reading.test.ts` and `apps/desktop/test/import-closure.test.ts`, the second with a case for an import of types alone and for a value import that only a type uses. Once, in phase 1: for every test file, the modules it reaches by the new reading and by vitest's, compared |
| S2 its cost | Given the owner's Mac, when the listing starts once, then it reads each module once, whatever the number of projects | Phase 1's record: one start before and after with `time`, the load beside each. The probe took 2 s of processor time where the base took 39 s |
| S3 a change of the maps | Given a change of `scripts/suite-reads.mjs` alone, when the listing is asked for it, then it names the test files whose own imports, or whose started scripts' imports, reach the module, or that `PATH_READERS` names as its readers, and no built-app file | A case of `apps/desktop/test/tests-reading.test.ts`, red with the import back in `own-repository.ts` |
| S4 the refusals | Given a case that asks `ownPath` or `ownFile` for a place or as a reader the maps do not name, when it runs in any layer or in the global setup of the built app, then it throws the sentence it throws today | at the base: `apps/desktop/test/repository-gate.test.ts` and `apps/desktop/test/reach-guard.test.ts` hold the sentences, and pass unchanged |
| S5 a dropped row | Given a call of `ownPath` or `ownFile` in a file under `apps/desktop/test` that writes its place and its reader, when the maps hold no row for it, then `reader-rows.test.ts` fails and names the file and the place. Given a module that computes either, when `PATH_READERS` does not name it as a reader of the maps, then the same file fails and names it | That file, red with one row taken out |
| S6 a short heavy command | Given a heavy command that runs for less than five seconds, when the daemon's first reading finds its process with no memory or not at all, then a later reading within the run finds it, and the run is kept and shown with its memory | A case whose first reading finds nothing, red where the next comes only after `LOAD_EVERY_MS`. `apps/desktop/test/ready-setup-run-pty.test.ts` over the machine's own `ps` |
| S7 the reading's cost | Given a run of any length, when it goes on, then the daemon makes at most six readings more in its first seconds and then one every five seconds, whether or not a reading found the process. When it is stopped or ends, then no further reading starts | A case that counts the readings of a run that goes on, one whose process is never found, and one after `stop` |
| S8 the cases of item 4 | Given each case of item 4, when what it read too early comes late or in the other order, then the case waits and holds the same fact as before, and it is still red against the defect it guards | For each, the run of its file, and one run with what produced the failure held on purpose, as each letter of item 4 names it |
| S9 a commit whose id sorts as a case asks | Given a commit whose id is among the first one in 65,536, when a case asks for a commit that sorts before it, then the search ends within the case's time and starts as many gits as for any other id, and the commit found holds the tree, the parents, the author and the dates of the one it takes the place of. The same holds for one that sorts after an id among the last | Cases of the module of item 5a against fixed ids that open `0000` and `ffff`. With the loop of `git commit --amend` in its place they run past the case limit. The cases of the four files hold what they held |
| S10 a daemon over a cut chain | Given a chain stored as running, when the next daemon starts it again late, then each of the three cases of item 5b reads that start's own result and holds the same fact | Each case in a copy of the tree whose daemon waits 2 s before it starts a cut chain again, where each was red (F20). Each is still red against its own fault: the names of a cut stage's files dropped at the store's load, the hold not read by the next daemon, and a person's merge taken back |
| S11 two choices of a block at once | Given two makings that choose at one moment, when each block is probed, then no port is asked while it is under a probe, and the two get the two lowest blocks. Given no probe, then the claims ask the machine: the only block of a pool that holds a port the case listens on is not given | Two cases of `port-claims.test.ts`. The first is red in each run where `apps/desktop/src/daemon/port-claims.ts` no longer waits for the choice before. The second is red where the default probe of `apps/desktop/src/daemon/worktree-ports.ts` refuses no port |
| S12 three faults of a commit's end | Given a commit that never ends, when git's limit is asked for three times as long, when the end comes 3 s after the caller's signal, or when the daemon's close waits six times as long for the commit, then a case fails, on a machine of any speed | `worktree-stands.test.ts` and `daemon-word.test.ts`, each fault put in by hand: the timer that ran out last before the first signal is no longer than the limit the case gives; SIGTERM is sent by the time the call that fires the caller's signal returns; the timer of the close that ran out last before its signal is the wait the case gives it (F21) |
| S13 no fourth case of the shape | Given the files the words of F20 select, when that start is held for 2 s, then no case fails | The phase's record: the search of F20 over the files it did not run, each red read, with the files whose daemon held such a start |
| S14 a chain of several stages on a slow machine | Given a chain that takes longer than 30 s in all and less than that for each stage, when a case of item 5f waits for it, then the case passes. Given a stage that does not come, then the case fails and names that stage | The cases in a copy of the tree whose daemon waits 4 to 9 s before each turn of a chain, red as they were and green as they are; and one whose daemon does not go on after a stage, where the failure names the stage. A slowed run of the files |
| S15 a port at the end of the range | Given that the system gives the case a port from 65530 up, when the case probes the block that holds it, then no port past 65535 is probed, and the block is skipped | The cases with port 65533 given in place of the system's, red as they were and green as they are, and red where the probe refuses nothing |

## User flow

The work changes no flow a person follows: S6 fills a number the Machine dialog and a run's record already have a place for.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/scripts/import-closure.mjs` follows, from a module's text with its types dropped, each static import and re-export, each `import()` and each `require` whose specifier is a literal, relative or absolute. It follows no bare specifier, no computed `require` and nothing under `node_modules`, passes over a computed `import()` marked `/* @vite-ignore */`, and throws for any other and for an `import.meta.glob`. For a specifier that resolves to no file it gives each path asked for | Phase 2, whose load of the maps is one the closure does not follow; `apps/desktop/scripts/tests-reading.mjs` |
| H2 | `node apps/desktop/scripts/tests-reading.mjs <path>...` keeps its arguments, its output of one path a line from the repository's top, sorted, its line on the error stream for a path that names nothing, and its exit code; `testsReading` keeps its parameters and gives the same array | The daemon before a build and a fix pass, crafters, `scripts/gate-course.mjs`, the job `reading` |
| H3 | A heavy run's peak memory is null only where the run ended before a reading found its process, no process was started, every reading failed, or the connection of a pane's runner closed before it said how its command ended | The daemon's file of heavy runs, the turn socket, the Machine dialog |
| H4 | `removeFolder` throws, where a writer came late, an error that names each path that came into the folder during the removal and each path written during it, and says that none stands where the writer's file went again | A person or an agent who reads a failed run |

## Rule changes

| Rule | Document |
|---|---|
| The listing reads the imports of each module itself, once, with its types dropped, and takes only the projects and their files from vitest | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item* |
| A change of the maps of `scripts/suite-reads.mjs` lists the files that read the maps, a case holds each literal call of `ownPath` and `ownFile` against them, and a module of the suite that computes the place or the reader stands among the readers of `scripts/suite-reads.mjs` in `PATH_READERS`, so its own call runs at a change of the maps. That case is listed for a change of any module of the suite too | `docs/testing.md` and `docs/testing.ko.md`, the heading *The runs of a work item* |
| A commit that git's log shows is no sign that the commit has ended: a case that runs a git that writes the index after it waits for the daemon's sign that the commit ended | `docs/testing.md` and `docs/testing.ko.md`, the heading *Waits* |
| The error of a folder's removal names also each path written during the removal | `docs/testing.md` and `docs/testing.ko.md`, the heading *Waits* |
| The first lists of a daemon give a chain the store holds as running as stopped, with "The daemon ended while …", until that daemon starts it again: a case over such a chain waits for what the start came to, and not for the state `stopped` | `docs/testing.md` and `docs/testing.ko.md`, the heading *Waits* |
| The rule that a wait on a course of several stages waits for each stage names the waits for a case that reads a daemon's lists too | `docs/testing.md` and `docs/testing.ko.md`, the heading *Waits* |

## Statements of a rewritten fact

### R1 What reads the import graph of the listing

*Scope* item 1.

```
git grep -nEi "vitest's.{0,40}graph|vitest가 실행의 모듈|vitest가 읽는|Vitest's Node API|loads vitest" -- docs scripts apps/desktop CLAUDE.md
```

| Statement | The build |
|---|---|
| `apps/desktop/scripts/tests-reading.mjs`, "every test file whose imports reach a given path, as vitest's own graph" | `rewritten` |
| `apps/desktop/scripts/tests-reading.mjs`, "Vitest's Node API reads the graph by transforming each module" | `rewritten` |
| `apps/desktop/scripts/tests-reading.mjs`, "and vitest's graph of a file's imports holds none of them" | `rewritten` |
| `apps/desktop/scripts/tests-reading.mjs`, "those vitest's graph lists for the paths" | `rewritten` |
| `docs/testing.md` *The runs of a work item*, "The listing names each test file whose imports reach a path, as vitest's own graph" | `rewritten` |
| `docs/testing.ko.md`, the same paragraph under the same heading | `rewritten` |
| `scripts/gate-course.mjs`, "Loaded where it is asked for: it loads vitest" | `stands`, since the listing still loads vitest for the projects |

### R2 When a heavy command's memory is read

*Scope* item 3.

```
git grep -nE 'every `?everyMs|every 5 s after|once every 5 s|memory is read' -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/heavy-runs.ts`, "Reads the resident memory of the process and its descendants at once and every `everyMs` after" | `rewritten` |
| `apps/desktop/test/ready-setup-run-pty.test.ts`, "The memory is read at the command's start and every 5 s after" | `rewritten` |
| `apps/desktop/src/daemon/daemon-machine.ts`, "the process its memory is read by" | `stands`, since it speaks of a pane's process |
| `apps/desktop/src/daemon/disk-hold.ts`, "`read` is what the daemon does at each of the reads" | `stands`, since it speaks of the disk |
| `apps/desktop/test/daemon-release-close.test.ts`, "close, every `everyMs`, with a client" | `stands`, since it speaks of a release's close |
| `apps/desktop/test/daemon-release-close.test.ts`, "run folder runs the close, every `everyMs`" | `stands`, for the same reason |
| `apps/desktop/test/editor-measurement.ts`, "before its memory is read again" | `stands`, since it speaks of the window's renderer |

### R3 What the error of a removal names

*Scope* item 4d and H4.

```
git grep -nE 'did not stand before it|and did not before it|names what came late|paths came into it|그전에는 없던|지우기 전에' -- docs/testing.md docs/testing.ko.md apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/test/remove-folder.ts`, "that names what came late" | `rewritten` |
| `apps/desktop/test/remove-folder.ts`, "and did not before it, and leaves what stands" | `rewritten` |
| `apps/desktop/test/remove-folder.ts`, "was not removed: a process the case did not wait for wrote into it" | `rewritten` |
| `apps/desktop/test/remove-folder.test.ts`, "was not removed: a process the case did not wait for wrote into it" | `rewritten` where the words change, and a case for a path written during the removal joins it |
| `docs/testing.md` *Waits*, "A case removes a folder once every process that writes in it has ended" | `rewritten` |
| `docs/testing.ko.md`, the same paragraph under the same heading | `rewritten` |
| `apps/desktop/test/built-app.ts`, "naming each path that came into it or was written meanwhile", which the search does not find | `stands`, since phase 5 rewrote it |

### R4 What the cases of a commit's end read of a wait

*Scope* item 5d.

```
git grep -nE 'no SIGKILL is waited|no kill was waited|longest wait asked|longest timer set|waits for no SIGKILL|within the wait and the grace|with the grace, and no later|with the grace and no later' -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/test/signals-sent.ts`, "So a case that says that no kill was waited for reads that none was sent" | `rewritten`, with what the waits before the first signal say |
| `apps/desktop/test/signals-sent.ts`, "`longestWait` gives the longest timer set between the first of the signals and the last" | `stands`, since that reading stays as it is |
| `apps/desktop/test/daemon-word.test.ts`, the title "the close resolves within the wait and the grace" | `stands`, since S12 has the case hold it again |
| `apps/desktop/test/daemon-word.test.ts`, "SIGTERM ends the program, so the close waits for no SIGKILL" | `rewritten`, with the wait the close asked for |
| `apps/desktop/test/daemon-word.test.ts`, "which the daemon's limit asked for: SIGTERM ends the program, so no SIGKILL is waited for" | `stands`, since the case goes on reading the signals alone |
| `apps/desktop/test/worktree-stands.test.ts`, "SIGTERM ends this hook, so no SIGKILL is waited for" | `rewritten`, with the limit asked for |
| `apps/desktop/test/worktree-stands.test.ts`, "The end is asked for as the signal fires, and SIGTERM ends the hook, so no SIGKILL is waited for" | `rewritten`, since the case reads the signal before it waits for the commit |
| `apps/desktop/test/worktree-stands.test.ts`, "The kill is asked for with the grace, and no later" and "which is asked for with the grace and no later" | `stands`, since each speaks of the wait between the two signals |

### R5 What the case of two makings stands on

*Scope* item 5c.

```
git grep -nEi 'real probe' -- docs apps/desktop
```

| Statement | The build |
|---|---|
| `apps/desktop/test/port-claims.test.ts`, "two choices at once, over the real probe" and "The probe's case listens on the loopback and wildcard addresses of this machine" | `rewritten` |
| `apps/desktop/test/port-claims.test.ts`, the title "since the real probe of one never meets the probe of the other (P1)" | `rewritten` |
| `apps/desktop/test/worktree-ports.test.ts`, "The real probe reads the block that holds the port" | `stands`, since it speaks of that file's own case |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| In #2183: the listing's use of vitest's graph of a run's modules | `apps/desktop/scripts/tests-reading.mjs` | `apps/desktop/scripts/import-closure.mjs` reads the graph, which the listing already followed for the places of the maps |
| In #2183: the import of the maps in the setup of every test file | `apps/desktop/test/own-repository.ts` | The same module loads them at run time |
| In phase 6: the loops that amend a commit until its id sorts as the case asks | `apps/desktop/test/merged-rounds.test.ts`, `apps/desktop/test/chain-command-shared-commits.test.ts`, `apps/desktop/test/chain-test-runner.test.ts`, `apps/desktop/test/pr-check-shared-commits.test.ts` | `apps/desktop/test/commit-ids.ts` |
| In phase 6: the two readings of the machine's free ports in P1 | `apps/desktop/test/port-claims.test.ts` | They go. The probe the case gives shows the order, which the readings passed over in one run of three (F19) |

## What the daemon could do beyond the issue

1. The daemon runs the listing before each build and each fix pass. Phase 1 takes about 35 s off each of those stages in this repository, and nothing more is built for it.
2. The daemon could tell a stage which test failed on one tree and passed on the same tree in the next run, with the number of branches it did so on. A fix pass would then not be spent on such a case. It takes a form of the check's record that a repository's runner writes, since only this repository's runner keeps one.
3. The daemon could run its own list of a repository's worktrees again where another removal broke the first, so a person never reads git's words on it (`frame/grounding.md` F9).
4. The lists could say that Owlery is about to start a cut chain again, in place of "stopped" for the moment before it does (F18). A person who opens the window right after Owlery came back would then see no start on offer that is refused a moment later.

Framed 2026-12-30 by framer, before the build.
