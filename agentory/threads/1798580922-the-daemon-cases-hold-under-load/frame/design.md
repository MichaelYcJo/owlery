# Design: 1798580922-the-daemon-cases-hold-under-load

The tree as read at `42d690a27`.

## Scope

Five issues (#2061, #1670, #1644, #1009, #342) and the release run's list of files that failed under load name failures that passed when run again. `frame/grounding.md` *Facts* says what produces each. The work changes what produces a failure where that stands in the repository, and adds no wait time, retry or limit.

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

Out:

- **#342.** Its cause is named by a run, and `b5b2fc223` (#2120) mended it (F13). Nothing is built.
- **The two lists of files that timed out on 2026-12-27.** Two whole gates ran at once with one of them outside its slots. #2172 and #2175 ended that, and none of the listed files timed out in the eight whole gates kept since 2026-12-28 (F1, F2).
- **One wait over a whole chain**, as in `chain-judgments.test.ts`, `chain-inspection.test.ts` and `chain-branch-name.test.ts`. The longest took 13.2 s of its 30 s in those gates (F2).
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

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| In #2183: the listing's use of vitest's graph of a run's modules | `apps/desktop/scripts/tests-reading.mjs` | `apps/desktop/scripts/import-closure.mjs` reads the graph, which the listing already followed for the places of the maps |
| In #2183: the import of the maps in the setup of every test file | `apps/desktop/test/own-repository.ts` | The same module loads them at run time |

## What the daemon could do beyond the issue

1. The daemon runs the listing before each build and each fix pass. Phase 1 takes about 35 s off each of those stages in this repository, and nothing more is built for it.
2. The daemon could tell a stage which test failed on one tree and passed on the same tree in the next run, with the number of branches it did so on. A fix pass would then not be spent on such a case. It takes a form of the check's record that a repository's runner writes, since only this repository's runner keeps one.
3. The daemon could run its own list of a repository's worktrees again where another removal broke the first, so a person never reads git's words on it (`frame/grounding.md` F9).

Framed 2026-12-30 by framer, before the build.
