# Review round 1: 1798349685-a-pull-request-without-a-work-item-is-tested

```aicd
target: 7fb63c562 against origin/release/next
```

A finding round of phase 1 (#1318). Phase 2 (#1651) is a later pull request, and nothing of it is judged as missing.

The harness signals the main process it spawned and the programs its search finds, and nothing else. A list that `ps` cut at each byte of the daemon's line, an id that was another program's by the time its environment was read, a run folder that begins like this one, a daemon of a second app of the same file, a pane's shell and another script that inherited `OWLERY_RUN_DIR` were each left alone. Two contrived daemons were signalled: one whose run folder is this one's path followed by a space and more words, and one that holds the text `OWLERY_RUN_DIR=<this run folder>` as a word inside another variable. `ps` prints an environment as words, so the search cannot tell them apart, and no run folder the suite or a person has takes either form. They are no finding.

## Findings

### 1. The hook that stops the built app in three files ends at 10 s, where the stop takes up to 45 s

```aicd
severity: should
kind: decision changed
location: `apps/desktop/test/watch-merge-cases.ts:25`, `apps/desktop/test/heavy-decision-view.test.ts:49`, `apps/desktop/test/kept-findings-view.test.ts:55`, `apps/desktop/test/merge-left-view.test.ts:33`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_app.test.ts` with an app that takes 12 s to end (`Hook timed out in 10000ms` at `test/watch-merge-cases.ts:25`; the stop itself took 13.1 s); executed a listing by TypeScript's parser of each call of `stop` or `stopNow` on an app in `apps/desktop/test`, with the limit of the hook or the case that encloses it
```

Why it matters: the `chosen` row of `frame/plan.md` *Alternatives considered* on `STOP_MS` keeps that value because "each hook of the built-app files gives itself that time". Three files do not. `docs/testing.md` *Waits* also asks that a limit that encloses steps with bounds of their own stands past their sum. A stop that takes 11 s is within its own bound, and it fails a case that passed. The files' next case then starts beside an app that is still stopping. The phase's own `test:app` run shows it once, in `heavy-decision-view.test.ts`.

It belongs in this change, since the change decides what the stop's callers give it and the repair is one hook in each file. The base has the same 10 s, and the new order makes the stop longer only where the app and its daemon are both slow.

The listing makes the class whole. It prints 101 calls. The hooks under `STOP_MS` are the ones of these three files, which all stop the app through the list `cleanups`. The hooks at `60_000` (`archive-earlier-daemon`, `branch-owed-window`, `daemon-restart`, `notices-with-no-window`, `run-folder-hold-app`) and the one at `3 * STOP_MS` (`single-instance-app`) hold it. A case that stops the app in its own body under the layer's limit of a case is not in the class: that limit bounds the case and not the stop, and the base has it.

The paste-ready fix gives each of the three files a hook of its own, registered after the import. Vitest runs `afterEach` hooks in the reverse order of their registration, so the app ends before the shared hook removes the world. It leaves `watch-merge-cases.ts` as it is, since files of the layer `daemon` import it, and an import of `built-app.ts` there would make each of them a reader of the harness. The same edit goes into `kept-findings-view.test.ts` and `merge-left-view.test.ts`. The fix pass then also takes the hook's bullet out of `gaps.md` *Not done*, which names one of the three files.

```ts
// apps/desktop/test/heavy-decision-view.test.ts
import { afterEach, describe, expect, it } from "vitest"; // join `afterEach` to the names the file imports now
import { BuiltApp, STOP_MS } from "./built-app"; // join `STOP_MS` to the names the file imports now

/** The app of the case. It has a hook of its own, since the one of `watch-merge-cases.ts` has Vitest's 10 s and the stop takes up to `STOP_MS`. */
let running: BuiltApp | undefined;
afterEach(async () => {
  const app = running;
  running = undefined;
  await app?.stop();
}, STOP_MS);

// In `scene`, in place of `cleanups.push(async () => { await app.stop(); });`:
running = app;
```

```aicd
verdict: fixed 4a93451e8
answer: each of the three files stops its app in a hook of its own with `STOP_MS`, registered after the import of `watch-merge-cases.ts`, so the app ends before the shared hook removes the world; the row of `frame/plan.md` *Alternatives considered* on `STOP_MS` and the bullet of `gaps.md` *Not done* are rewritten in 2b4c0ec97, and the sentence of `trail/phases/phase-1.md` on this hook stays as it was true of its commit. Cases that drive another program: none in `apps/desktop/test/heavy-decision-view.test.ts`, `apps/desktop/test/kept-findings-view.test.ts`, `apps/desktop/test/merge-left-view.test.ts`: the hook that stops the app, and no act or read of a case.
location: `apps/desktop/test/heavy-decision-view.test.ts:30`, `apps/desktop/test/kept-findings-view.test.ts:33`, `apps/desktop/test/merge-left-view.test.ts:22`
```

### 2. A stop kills whatever program has an id that it had already seen gone

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/built-app.ts:178`, `apps/desktop/test/built-app.ts:247`, `apps/desktop/test/built-app.ts:305`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_stop.test.ts`, the case "an id seen gone and used again before the bound": the signals sent were `SIGTERM` to both daemons, then `SIGKILL` to the id that had ended and to the one that stayed
```

Why it matters: `untilGone` and `untilGoneNow` read every id again at the bound, those included that an earlier read found gone. `endingEach` then sends `SIGKILL` to each one that answers. Where one process of the folder does not end, the wait lasts up to 30 s. An id that ended early in it may be another program's by then, and that program is killed with no request to end. On the owner's Mac it can be the person's own Owlery, its daemon or another agent's run.

It takes a stop that runs to its bound and the system's id counter coming round to that id in the same seconds, so it is rare. The base has the same reading in the unit this change replaced. The new comment of `ending` states the rule for the main process ("its id may be another's by then"), and the wait does not keep it for the rest. The probe stood in for the second program by answering the read of the id, and signalled no real one.

The fix keeps what the replaced lines handle: a set that is empty, a wait that runs out, and a process that ends between two reads. It was tried in the round's clone: the probe then sent no `SIGKILL` to the id that had gone. The fix owes a case in `apps/desktop/test/built-app.test.ts`, for both ends.

```ts
export async function untilGone(pids: readonly number[], ms: number): Promise<number[]> {
  // An id seen gone is not read again: the system may have given it to another program by the bound.
  let left = pids.filter(alive);
  await within(() => ((left = left.filter(alive)).length > 0 ? undefined : true), { ms, poll: 50 });
  return left.filter(alive);
}

// The end of `untilGoneNow`, in place of its `while` and its `return`:
  // An id seen gone is not read again, as in `untilGone`.
  let left = pids.filter(running);
  while (left.length > 0 && Date.now() < deadline) {
    Atomics.wait(pause, 0, 0, 50);
    left = left.filter(running);
  }
  return left;
```

```aicd
verdict: fixed 4a93451e8
answer: both waits keep the ids that no read has found gone, and answer with those. The replaced lines handled an empty set (the ended app's stop, "sends no signal to the id of an app that has ended"), a wait that runs out ("kills an app, a daemon and a helper that do not end"), a process that ends during the wait ("asks the daemons of the run folder to end"), and an id read again after it was gone, which is the defect and is dropped. The new case "does not kill an id it has seen gone" holds the window open in both ends: the first read of an id after its request to end answers that it is gone, and each later one that a program runs. It is red with each of the two waits put back (`agentic mutate`, mutants 1 and 2 of 7, 7 red, 0 survived). The shorter wait let `endNow`'s own case signal its shell before the shell's trap stood, seen in the output of mutants 3 and 5; 05cbab87c has that case wait until the shell says it stands. Cases that drive another program: `apps/desktop/test/built-app.test.ts` "does not kill an id it has seen gone": the stop at line 148 stands on two daemons having noted themselves, shown reached by the waits of `standing` at lines 130 and 131, and on the app's end, shown reached by `endedApp` at line 132; `apps/desktop/test/built-app.test.ts` "ends processes at once": the request to the shell stands on its trap, shown reached by the wait for its line at line 176, and the case passes with the shell slowed by 2 s.
location: `apps/desktop/test/built-app.ts:178`, `apps/desktop/test/built-app.ts:308`, `apps/desktop/test/built-app.test.ts:128`
```

### 3. Where `ps` cannot answer for a process, the stop reads it as ended and leaves the daemon writing

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/built-app.ts:222`, `apps/desktop/test/built-app.ts:298`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_stop.test.ts`, the case "ps of the environment fails to start": the stop answered `[]` and the folder's daemon still ran
```

Why it matters: `environmentOf` takes any failure of `ps` for the end of the process. Its comment gives the one failure that means that, the exit code 1. Where the machine cannot start `ps`, as with `EAGAIN` under the load this issue is about, the daemon is left out of the list. The stop answers that everything ended, and the harness removes the folder under a daemon that runs. That is the defect of #1318 again, and nothing names it.

`running`, which the stop of a signal's handler reads each process with, has the same catch: a `ps` that did not start says that the app has ended, so its daemons are listed while it runs. The list in `outliving` is the third call of `ps` in the stop. It throws, and the stop then fails with that error, which is right.

The replaced lines handle a process that has ended (exit code 1), one that has ended and is not read yet (`Z`), and one that runs. The fix keeps the three, and was tried in the round's clone. It owes a case in `apps/desktop/test/built-app.test.ts`.

```ts
/** What `ps` prints of the process, or nothing where it has ended. A `ps` that gave no answer, such as one the machine could not start, fails the stop: read as an end, it would leave the process running on the folder. */
function printedOf(pid: number, ...columns: string[]): string {
  try {
    return execFileSync("/bin/ps", [...columns, "-p", String(pid)], { encoding: "utf8", maxBuffer: Infinity });
  } catch (error) {
    // `ps` exits 1 where no process has the id.
    if ((error as { status?: number | null }).status === 1) return "";
    throw error;
  }
}

/** The process's command followed by its environment, as `ps -E` prints it, or nothing where it has ended. */
function environmentOf(pid: number): string {
  return printedOf(pid, "-E", "-ww", "-o", "command=");
}

/** True while the process runs. One that ended and that its parent has not read yet is listed by the system and does not run. */
function running(pid: number): boolean {
  return /^[^Z]/u.test(printedOf(pid, "-o", "stat=").trim());
}
```

```aicd
verdict: fixed 4a93451e8
answer: `printedOf` reads exit code 1 of `ps` alone as the end of a process and throws any other failure, for the environment and for the state. The replaced lines handled a process that has ended (exit code 1), one that ended and is not read yet (`Z`) and one that runs; mutants 6 and 7 take out the second and the first, and cases that stood before turn red. Read as an end, any other failure was the defect and is dropped. The new case "fails where `ps` cannot be started" is red with the old reading put back for both reads together, for the state alone and for the environment alone (mutants 3 to 5). Cases that drive another program: `apps/desktop/test/built-app.test.ts` "fails where `ps` cannot be started": the stop at line 167 stands on a daemon having noted itself, shown reached by `standing` at line 161, and on the app's end, shown reached by `endedApp` at line 162; the read of the daemon at line 168 stands on no state it reaches later, since it ignores the request to end.
location: `apps/desktop/test/built-app.ts:221`, `apps/desktop/test/built-app.ts:304`, `apps/desktop/test/built-app.test.ts:160`
```

### 4. The first pull request's body says that the work adds a job and makes a release's close longer, and phase 1 does neither

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/frame/design.md:124`, `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/frame/plan.md:44`
evidence: executed `agentic pr-body --body <scratch>/body.md --base origin/release/next <the work item's directory>` in the round's clone, with a stand-in `pr.md` and title row
```

Why it matters: `agentic pr-body` copies `## Removes` and *Operational impact* whole into the body of the pull request that opens. Phase 1 merges alone, so that body tells the merging party that a pull request with no work item now waits for a macOS runner and about 25 minutes of tests. A reader who acts on it waits for a job that does not exist, or takes #1651 for closed. The other bullets of the section are true of both parts.

`git grep -n "one macOS runner and\|adds one job"` over the work item's directory printed the two places. It is a sample, since another wording escapes it. The table *Phases* is copied too, and its status cells tell the two parts apart.

```md
<!-- frame/design.md, ## Removes -->
- nothing
  why: phase 1 changes how the tests stop the built app and takes out no check. Phase 2, a pull request of its own, adds one job and takes out no check: the suite's other runs each hold a tree that job does not read, a work item's head and the release merged together.

<!-- frame/plan.md, ## Operational impact, the first bullet -->
- Phase 1 (#1318) changes the tests' harness alone, and nothing of how a pull request is checked or a release is closed.
- Once phase 2 (#1651) has merged, a pull request into `release/next` that no work item names, such as a release's settle, waits for one macOS runner and, where it moves the version, for about 25 minutes of tests. `CLAUDE.md` has the merging party read every check, so the release's close takes that much longer.
```

```aicd
verdict: fixed 2b4c0ec97
answer: `## Removes` of `frame/design.md` and the first bullet of *Operational impact* of `frame/plan.md` are parted by phase, in the round's words. `git grep -n "one macOS runner and\|adds one job"` over the work item's directory prints those two places alone outside this record, and each says that it is of phase 2.
```

### 5. The changelog and the testing document say more than the tree holds, of a run that a signal ends and of what wrote into the folder

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/changelog.md:3`, `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/changelog.md:5`, `docs/testing.md:97`, `docs/testing.ko.md:97`
evidence: executed a run of one built-app file through `scripts/test-in-electron.mjs`, ended with `SIGTERM` to the launcher: the launcher exited 143, and the app and its daemon ran on; executed `git grep -n "stopNow()" -- apps/desktop/test`
```

Why it matters: the changelog says of the tests' order that "This also holds where a signal ends the run". `BuiltApp.stopNow` is called by the measurements (`launch.ts`, `memory.ts`) and by the two runs a person types in (`korean-input.test.ts`, `korean-file-edit.test.ts`), and by the cases that hold it. A run of the suite that `SIGTERM` ended stopped nothing in the round's probe. A person who reads the sentence takes the app and its background process for ended, and they run on. The testing document has the same sentence, and an agent reads it.

The changelog also gives as a fact that the new background process "wrote into the folder while it was being removed". `frame/grounding.md` F2 and F4 say that `ENOTEMPTY` was not met in the probes and that what each sighting met is not shown. The path is shown, and the write during the removal is read.

The other sentences of the changelog hold. `git grep` for "signal ends the run" and its Korean twin printed the places above, and one in `launch.ts` that is true there.

```md
<!-- changelog.md, the paragraph on #1318, its last sentences -->
An app that is still running starts a new background process when it loses the old one. The tests did not wait for that one, so it could write into the folder while the folder was being removed. Nothing in the app changes.

<!-- changelog.md, the first bullet, its last sentence -->
This also holds where the app's start fails, and where you stop a measurement or a typed run with Ctrl-C.

<!-- docs/testing.md, in place of "The order is the same where a signal ends the run and where a start fails." -->
The order is the same where a start fails, and in `BuiltApp`'s `stopNow`, which a measurement and a run a person types in call when a signal ends them.

<!-- docs/testing.ko.md, in place of "신호가 실행을 끝낼 때도, 시작이 실패할 때도 순서는 같습니다." -->
시작이 실패할 때도, 신호가 측정이나 사람이 직접 타이핑하는 실행을 끝낼 때 부르는 `BuiltApp`의 `stopNow`에서도 순서는 같습니다.
```

```aicd
verdict: fixed 2b4c0ec97
answer: the four sentences are rewritten in the round's words. The changelog's title said that the background process wrote into the folder too, so it now says what the tests do. `git grep` for "signal ends the run" and its Korean twin prints no place of these files, and the one in `apps/desktop/test/launch.ts`, which is true there.
```

## Confirmations

What matched: whether the change does what #1318 asks in its first *Done when* item. The cases: a stop right after the start, a stop of an app slow to end, a stop of a settled app, a start that fails, the stop of a signal's handler, a folder the caller named, and two apps of one file. The order at `apps/desktop/test/built-app.ts:270` was read in each, and the last was run: the first app's stop took 0.5 s, signalled its main process and one daemon, and left the second app's five programs and its folder. The cause is named in `docs/testing.md:97`. The second item, ten runs, is a row of `gaps.md`.

What matched: whether what worked before still works. The base waited for every child of the main process and this change waits for its helpers and daemons. The children of a real app were its three helpers, each naming the folder, and its daemon. `stop`'s answer, `STOP_MS`, a named folder's stay and a second call's answer are as they were. The four files whose stand-in daemon the harness no longer ends each end it themselves, in a hook that holds both.

What matched: whether the tests protect the change. The breaks the build ran cover the order, the search, the shares, the signal's stop, the failed start and the removal. The seam between `BuiltApp.stop` and `endApp` was broken here, and S1's case failed.

What matched: the 18 cases of seven files that failed in the phase's `test:app` run, read in its log. Each failed at an act inside its case, before any stop. In `adoptions-dialog`, `work-item-form-choice` and `file-edit` a press reached no control, and the rest of the first two follows from it. In `daemon-restart` the app itself did not replace its daemon in 30 s, and the next case found no list. In `role-bundle-app` no window opened. In `draft-releases-view` the case's own stand-in for `gh` writes the exit code before the error's text, so a call between the two reads no text. In `heavy-decision-view` the body ran out its 180 s, and finding 1's hook then ran out. The change runs nothing before a stop, no failure names a folder, and no page was loaded anew. The one it can touch is that hook, which the base would have failed too. No run of the base under that load was taken, so this is read.

What matched: the case of #1318 that `frame/design.md` *Cases left out* leaves out, a process a pane started that writes on after the daemon's end. The removal fails and names the paths. It is no finding: `docs/testing.md` *Waits* gives that wait to the case and bars a second try, and the app of the issue's fixture opens no pane.

Of the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: it prints one, the export `StopShares` as `unreached`. It stands. It is the type of a parameter that `endApp` and `endAppNow` export, whose cases pass it as a literal, and a type runs nothing.

Cases that drive another program:

- `apps/desktop/test/built-app.test.ts` "asks the daemons of the run folder to end once the app has ended": the stop at line 75 stands on two daemons, another program and the app having noted themselves, shown reached by the waits of `standing` at lines 71 to 74; the read of the notes at line 76 stands on both daemons having ended, shown reached by the return of the stop, which waits for each.
- `apps/desktop/test/built-app.test.ts` "kills an app, a daemon and a helper that do not end": the stop at line 90 stands on the four stand-ins having noted themselves, shown reached by the waits at lines 83 to 88.
- `apps/desktop/test/built-app.test.ts` "sends no signal to the id of an app that has ended": the stop at line 105 stands on the app's exit, shown reached by the wait at line 102, and on the daemon, shown reached by `standing` at line 98.
- `apps/desktop/test/built-app-stop.test.ts` "ends a daemon that has written no daemon.json yet": the stop at line 60 stands on a daemon held in its start, shown reached by `untilDaemonRuns` at line 58 and the pipe that holds it.
- `apps/desktop/test/built-app-stop.test.ts` "keeps the daemon until an app that is slow to end has ended": the hold at line 69 stands on a window connected to its daemon, shown reached by the wait at line 67, and the stop at line 70 on the hold, shown reached by the answer of `evaluateMain`.
- `apps/desktop/test/built-app-stop.test.ts` "ends the app and its daemon where the start fails": the failure stands on a daemon that runs, shown reached by `untilDaemonRuns` at line 76.
- `apps/desktop/test/built-app-user-data.test.ts` "removes the folder of a random name it made at the stop of a run that a signal ends": the stop at line 108 stands on a daemon held in its start, shown reached by `untilDaemonRuns` at line 107; the reads after it stand on the stop's return.
- `apps/desktop/test/app-programs.ts` `untilDaemonRuns`: it waits until `ps` lists a daemon of the folder, under `STATE_MS`.
- `apps/desktop/test/built-app.ts`, the harness: `endApp` and `endAppNow` ask the daemons at line 275 once the main process has ended, shown reached by the wait of `endingEach` at line 246.
- none in `apps/desktop/test/running-case.test.ts`: the limit of its hook; `apps/desktop/test/daemon-restart.test.ts`, `apps/desktop/test/fixture-projects.ts`: a comment.

One subject: `apps/desktop/test/built-app.ts` it holds how the suite starts the built app, speaks to its window and stops it, and the grown part is that stop, which the frame's `chosen` row places there.

## Nits

| What differs | Location |
|---|---|
| "The two rows of `frame/design.md` *Cases left out* wait for the orchestrator's decision", where both rows read `rejected 2026-12-27` | `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/frame/questions.md:11` |
| "The two rows of `frame/design.md` *Cases left out* reject a wait for every process that writes into the folder", where the second row alone does and the first is of #1651 | `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `running-case.test.ts` passes ten runs of `test:app` under a second worktree's run, #1318's second *Done when* item | `gaps.md`, the row S9 | the orchestrator's run, before the preflight |
| The case left out of #1651, a test file that the command `Tests reading paths` does not list | `frame/design.md` *Cases left out*, the first row | the round of phase 2 |

## Probes

| Command | Result |
|---|---|
| `PROBE_OUT=<scratch>/probe1.txt OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_stop.test.ts test/test_tmp_app.test.ts`, the first file on stand-ins | Of eleven stand-ins, nine of them on a spelling of a run folder of their own and two that inherited it, the stop ended the folder's own daemon and the two the opening names, and answered `[]`. A `ps` list that failed: the stop failed with that error and the daemon ran. A `ps -p` that failed: finding 3. A list cut at each of 260 bytes: no signal sent. An id another program had by the environment's read: no signal sent. An id used again after its process was gone: finding 2 |
| the same run, the second file on the real app | Two apps of one file: the first's stop answered `[]` in 529 ms, sent `SIGTERM` to its main process and to one daemon and left the second's five programs and its folder. An app that takes 12 s to end: finding 1 |
| a run of `test/test_tmp_signal.test.ts`, one case that holds a built app open, ended with `SIGTERM` to the launcher's own id | The launcher exited 143 and removed the run's folder. The vitest worker, the app and its daemon ran on 12 s later. The round ended them by their ids |
| `agentic mutate test/built-app.ts --replace 'const left = await outsideTheCase(() => endApp(this.child, this.userData));' 'const left = await outsideTheCase(() => endApp(this.child, dirname(this.userData)));' --tests 'node scripts/test-in-electron.mjs test/built-app-stop.test.ts --bail 1'` | red: "ends a daemon that has written no daemon.json yet as soon as it is asked, and kills nothing (S1)" |
| the case that the second row of `frame/design.md` *Cases left out* leaves out: `node scripts/test-in-electron.mjs test/test_tmp_writer.test.ts`, a process of the run folder that writes a file into it again and again, after a stop | The stop killed nothing, and the removal failed with "a process the case did not wait for wrote into it during the removal" and the paths |
| finding 2's and finding 3's fixes in the clone: `node scripts/test-in-electron.mjs test/test_tmp_stop.test.ts test/built-app.test.ts test/built-app-user-data.test.ts` | Every case passed. The id used again was sent no `SIGKILL`, and a `ps -p` that failed made the stop fail with its error |
