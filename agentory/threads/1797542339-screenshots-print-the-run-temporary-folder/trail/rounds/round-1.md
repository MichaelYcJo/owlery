# Review round 1: 1797542339-screenshots-print-the-run-temporary-folder

```iadd
target: d766c48a0 against origin/release/v0.10.2
```

This is the work item's first round, so no earlier round's coordinate or verdict carries. The round carried these claims of `trail/phases/phase-1.md` and did not establish them again: the two screenshot runs at `6e736448e` that exited 0 with the check before each of 174 shots, the paths compared in the shots `machine`, `view` and `adoptions`, the red line of the check's first run at the view `accounts-added`, and the mutation runs of `screenshots-folder.ts`, `screenshots-drawn-paths.ts` and `repositories.ts`. A mutation score licenses *tested*, never *safe*.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file, so no file of the change asks a line of one subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed two lines, and both cases stand:

- `gated` `apps/desktop/test/screenshots-folder.test.ts:105`: the case skips itself only where the process runs as an administrator, who may bind port 1. A process of this Mac's user that binds `127.0.0.1:1` is refused with `EACCES` (probe below), and `.github/workflows/check.yml` runs its jobs on the hosted runners as their own user, so the case runs wherever the suite runs.
- `unreached` file `apps/desktop/test/screenshots-drawn-paths.test.ts`: its subject is the helper `apps/desktop/test/screenshots-drawn-paths.ts`, which stands under the test folder, so the lister finds no import outside it. A change of that helper can fail the cases, as the build's mutation run claims for eight of nine breaks.

## Findings

### 1. A second screenshot run fails, naming "a program that is no screenshot run", where the first run's thread is busy when it asks

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots-folder.ts:57-75`, `apps/desktop/test/screenshots-folder.ts:81-123`, `apps/desktop/test/screenshots-folder.ts:173`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_hold_busy.test.ts` in `apps/desktop` (the probe of `## Probes`); read `apps/desktop/test/screenshots-app.ts:209-415`, `apps/desktop/test/repositories.ts:50-52`, `apps/desktop/scripts/suite-turn.mjs:322`
```

Why it matters: the holder's server answers a waiting run from the event loop of the screenshot run's own test thread (`holding`, `screenshots-folder.ts:57-75`). The system accepts the waiting run's connection at once, but the holder's line is written only when that thread takes its next turn. The waiting run gives the line 2 s (`LINE_WAIT_MS`, `screenshots-folder.ts:28`), then reads the holder as foreign (`screenshots-folder.ts:95-98`), and `hold` throws `port 27473 is held by a program that is no screenshot run` (`screenshots-folder.ts:173`). The screenshot run's thread does block: its scene hook makes about fifty synchronous git calls (`git` of `repositories.ts:50-52` is `execFileSync`) between its awaits (`screenshots-app.ts:209-415`), and its end removes the scene with one synchronous removal. Two screenshot runs meet only when the machine is loaded, which is when each git call is slowest. So a second run that starts while the first builds its scene can fail with a sentence that names the wrong cause, and S4 of `frame/design.md` does not hold for it. The probe shows the mechanism. A holder that answers with the run's own line and whose loop is blocked for 3 s made `hold` throw that sentence, while the same holder left idle was waited on. How long the real scene hook blocks under load was not measured, so how often this happens is not known. The precedent the frame names does not have the defect. `suite-turn.mjs` answers from the launcher's process, whose loop runs no case, and where it reads a holder as foreign it starts without slots and does not fail (`suite-turn.mjs:322`).

The fix runs the holder's server in a worker thread, whose event loop the run's synchronous calls do not block. The holder still dies with its process, so a killed run still leaves no hold. S7 stands as it is: a program that answers no line is still foreign after 2 s.

```ts
// apps/desktop/test/screenshots-folder.ts, in place of `bind` and `holding`
import { Worker } from "node:worker_threads";

/** The holder's server, which runs in a worker thread of its own, so a run's thread blocked by synchronous work, as the scene's git calls block it, still answers a waiting run within `LINE_WAIT_MS`. It posts null once it listens, or the code that refused the bind, and lets the port go at any message. */
const HOLDER = `
const { createServer } = require("node:net");
const { parentPort, workerData } = require("node:worker_threads");
const { port, line } = workerData;
const accepted = new Set();
const server = createServer((socket) => {
  accepted.add(socket);
  socket.on("error", () => {});
  socket.on("close", () => accepted.delete(socket));
  socket.write(line);
});
server.once("error", (error) => parentPort.postMessage(error.code ?? error.message));
server.listen({ port, host: "127.0.0.1", exclusive: true }, () => parentPort.postMessage(null));
parentPort.once("message", () => {
  for (const socket of accepted) socket.destroy();
  server.close(() => process.exit(0));
});
`;

/** Binds `port` in a worker thread that tells each connection a screenshot run holds `folder`: null once it listens, or the code that refused it; and the end of the hold. */
function holding(folder: string, port: number): Promise<{ refused: string | null; release: () => Promise<void> }> {
  const line = `${JSON.stringify({ is: IS, pid: process.pid, folder })}\n`;
  const worker = new Worker(HOLDER, { eval: true, workerData: { port, line } });
  const release = (): Promise<void> =>
    new Promise((done) => {
      worker.once("exit", () => done());
      worker.postMessage("release");
    });
  return new Promise((give) => {
    worker.once("message", (refused: string | null) => {
      if (refused !== null) void worker.terminate();
      give({ refused, release });
    });
  });
}

// in `hold`, the loop's head:
//   const mine = await holding(folder, port);
//   const refused = mine.refused;
// and each `mine.release()` awaited: `await mine.release()` in the release's `finally` and in the `catch` of a folder that cannot be made.
```

The case that holds it stands in a file of the layer `process`, since it starts a process. The case holds the folder with `hold` and starts a child process that connects to the port and prints the line it read with the milliseconds it waited. Then it blocks its own thread for 3 s with `execFileSync("sleep", ["3"])`, and asserts that the child read the holder's line in under `LINE_WAIT_MS`. Against `holding` as it stands, the child reads no line until the block ends. The fix assumes no precondition beyond Node.js's `worker_threads` with `eval`, which Electron's Node.js gives.

```iadd
verdict: fixed f53cae2e1
answer: The holder's server now runs in a worker thread (`HOLDER`, `holding` of `apps/desktop/test/screenshots-folder.ts`), written in the pass's own words from the paste-ready fix: the worker ignores a server error after it listens and posts only before, the main side gives a worker's own failure as the refusal, release awaits the worker's exit, and in `124a121f3` a worker that could not bind is terminated before its refusal is given. What the replaced `bind` and `holding` handled, each kept: a bind that listens gives null (every case of `the hold of the screenshot run's folder`); `EADDRINUSE` leads to the wait (`makes nothing and says another screenshot run holds the folder…`); another code fails the hold (`fails where the port cannot be bound for another reason than being held…`); an error with no code gives its message (no case, kept as `error.code ?? error.message`); each connection gets the line with the run's process and folder (`makes nothing and says…`, which names the process, and the new case below); release closes every connection and lets the port go, so a waiting run binds (`makes nothing and says…`, `removes the folder at the end of the run, and lets the port go`); a connection's error is ignored (no case, kept). The case `answers a run that waits while the holding run's own thread is blocked, as the scene's synchronous git calls block it` stands in the layer `logic` of `screenshots-folder.test.ts` and not in a file of the layer `process` as the round proposed: its asker is a worker thread and its thread blocks with `Atomics.wait` up to `STATE_MS`, so it starts no process, and `docs/testing.md` *The layers* has a file name the lightest layer its cases need; the block ends early where the asker has read the line, so the case asserts a state, `ok` against `timed-out`, and reads no clock. Seen red against the hold of `bb5b10e04` with `agentic red --from bb5b10e04 --tests "node scripts/test-in-electron.mjs test/test_tmp_busy.test.ts" <root>/apps/desktop/test/screenshots-folder.ts`, through a probe file holding a copy of the case that imports only `hold`, since the test file at HEAD imports `holdBeforeAll` and `releaseAfter`, which that commit lacks: `AssertionError: expected 'timed-out' to be 'ok'`, `agentic red: red (exit 1 with the paths as bb5b10e04 holds them, exit 0 at HEAD f53cae2e1 …)`; the probe was moved out of the tree after the run. Mutation of the worker, `agentic mutate apps/desktop/test/screenshots-folder.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/screenshots-folder.test.ts --bail=1"`: the holder's write of its line taken out, red at `makes nothing and says…` (`timed out after 30000 ms waiting for the second run's sentence`); the close of each connection at release taken out, red at the same case (`Test timed out in 60000ms.`); the terminate of a worker that could not bind taken out, which survived the first batch and was closed in `124a121f3` by the port case's new assertion that no thread of the holder stays, red on that mutant (`AssertionError: expected 3 to be 2`). A worker that fails before it answers is reached by no case. On the real path, the screenshot run of finding 2's close at `124a121f3` held the folder through the worker and exited 0. The sentences of `trail/phases/phase-1.md` that name the hold's hook in `startApp` and the case title `fails where the port cannot be bound for another reason than being held` state the phase's commit: HEAD registers the hook through `holdBeforeAll` and the case's title adds `and leaves no thread of the holder running`.
```

### 2. No case and no run shows a second screenshot run waiting past the limit of the suite's hooks

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/screenshots-app.ts:205-208`, `agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/gaps.md:9`
evidence: executed `git grep -n 'from "./screenshots-app"' -- apps/desktop/test` and `git grep -n "startApp" -- apps/desktop/test/screenshots.test.ts`; read `node_modules/.pnpm/@vitest+runner@4.1.12/node_modules/@vitest/runner/dist/chunk-artifact.js:2261-2264`, `apps/desktop/vitest.config.mts:53-66`
```

Why it matters: S4 of `frame/design.md` promises that a second run "waits without failing on any limit of the suite's hooks (G5)". The code keeps it by reading. The hold stands in a hook of its own with the limit `0` (`screenshots-app.ts:205-208`), and Vitest's runner returns a hook unbounded where its limit is 0 or less (`chunk-artifact.js:2262`). Without that `0`, the hook would take Vitest's default limit of 10 s, which `vitest.config.mts` does not change. Nothing holds it, though. Only `screenshots.test.ts` calls this `startApp`, and only under `OWLERY_SCREENSHOTS=1`. No case and no run of the phase put a second run in front of a held port: the cases of `screenshots-folder.test.ts` call `hold` outside any hook. A later edit that moves the hold into the scene's hook, with its 240 s, or drops the `0`, passes every case. The two runs together would then fail at the hook's limit in a release that runs them side by side. The row of `gaps.md` hands this to "the orchestrator, who sees the first two screenshot runs of the release that start beside each other". That names no act the orchestrator takes. It waits on two runs meeting, which may not happen in this release.

The fix is a run on the real path, written into the phase record, and the row rewritten to name it. The run also shows the fix of finding 1 on the real path.

```sh
# in apps/desktop, at the fix's commit: a stand-in holder answers on 27473 with the run's own line for 30 s, past Vitest's hook limit of 10 s, then lets go
node -e 'const s=require("node:net").createServer((c)=>{c.on("error",()=>{});c.write(JSON.stringify({is:"screenshot-folder",pid:process.pid,folder:"/tmp/owlery-screenshots"})+"\n")});s.listen({port:27473,host:"127.0.0.1"});setTimeout(()=>process.exit(0),30000)' &
OWLERY_SCREENSHOT_DIR=<scratch>/held pnpm run screenshots
# expected: one line "another screenshot run holds /tmp/owlery-screenshots (process <pid>); this run waits until it ends.", then the run's shots, exit 0, and `test -e /tmp/owlery-screenshots` exiting 1
```

```md
| A second screenshot run that waits on a held folder: phase 1's run on the real path with a stand-in holder on port 27473 for 30 s, recorded in `trail/phases/phase-1.md` | the builder, at the fix pass |
```

```iadd
verdict: fixed f53cae2e1
answer: The hook that takes the hold is registered by `holdBeforeAll` of `apps/desktop/test/screenshots-folder.ts`, with the limit `0`, and `startApp` of `apps/desktop/test/screenshots-app.ts` calls it before the scene's hook. The case `waits in the hold's hook, which no limit ends, says once that another run holds the folder, and holds it once that run has ended`, in the group `a run whose folder another run holds past the limit the suite gives a hook` of `apps/desktop/test/screenshots-folder.test.ts`, registers that hook while the group's hook limit is 200 ms (`vi.setConfig`), with a first hold that lets go twice that limit after the waiting run's sentence; seen red with `agentic mutate` taking the `0` out of `holdBeforeAll`: `Error: Hook timed out in 200ms.`. On the real path, `OWLERY_SCREENSHOT_DIR=<scratch>/held pnpm --filter @owlery/desktop run screenshots` ran at `124a121f3`, `<scratch>` being the fix pass's scratch folder, while a stand-in held port 27473 and answered every connection with a screenshot run's own line for 30 s from its first connection: the run printed `another screenshot run holds /tmp/owlery-screenshots (process <the stand-in's process>); this run waits until it ends.`, the stand-in let go 30002 ms after the run's connection, past Vitest's hook limit of 10 s, the run wrote 174 screenshots with the check before each and exited 0, and `test -e /tmp/owlery-screenshots` exited 1 after it; its `night-watch-dark-machine` shot, opened, draws `/private/tmp/owlery-screenshots/ready/worktrees/project/.owlery-ready-a1b2c3`, the path `trail/phases/phase-1.md` names for both of its runs. The run is written into the `gaps.md` row it closes and here, and not into `trail/phases/phase-1.md`, as the round and the spawn asked, since a fix pass writes no phase record (`skills/implement/fix-pass.md` *The close blocks, last*). `gaps.md` closes the row of the waiting run's side with that run and the case, and opens one row for what no run reached, a real screenshot run as the holder, naming the case that holds a blocked holder's answer and the orchestrator's two runs started together. The evidence's commands, run again after the fix: `git grep -n "startApp\|holdBeforeAll\|releaseAfter" -- apps/desktop/test` prints `holdBeforeAll` and `releaseAfter` called only by `startApp` of `screenshots-app.ts`, and `screenshots.test.ts` is the one caller of that `startApp`; the other `startApp` lines are those of `menus-app.ts` and `terminal-pane.ts`, which take no hold. A break of the call in `startApp` itself, such as a hold moved into the scene's hook, is reached only by a screenshot run, as the run above reached it.
location: `apps/desktop/test/screenshots-folder.ts`, `apps/desktop/test/screenshots-folder.test.ts`
```

### 3. A screenshot run whose app stop or scene removal throws leaves `/tmp/owlery-screenshots` standing

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/screenshots-app.ts:728-733`
evidence: read `apps/desktop/test/screenshots-app.ts:728-733`, `apps/desktop/test/repositories.ts:120`, `apps/desktop/test/remove-folder.ts`
```

Why it matters: S11 of `frame/design.md` promises that a run that ends, "passed or failed", leaves no `/tmp/owlery-screenshots`. The run's `afterAll` releases the hold last, after `await app?.stop()` and `made?.remove()`. `made.remove` is `removeFolder` of the scene (`repositories.ts:120`), which throws on purpose where a late writer came into the folder, and on any other failure. When it throws, the release never runs and the folder stands after the run. The port goes free when the process ends, and the next run removes the folder. But the run that failed leaves the machine's `/tmp` holding the scene, and the `test -e` of the plan's *Verified by* exits 0 after it.

```ts
  afterAll(async () => {
    try {
      for (const socket of asking) socket.destroy();
      await app?.stop();
      made?.remove();
    } finally {
      // The folder goes whatever the stop or the scene's removal threw, so a run that failed leaves no folder (S11).
      await held?.release();
    }
  }, STOP_MS);
```

```iadd
verdict: fixed f53cae2e1
answer: The run's `afterAll` in `startApp` of `apps/desktop/test/screenshots-app.ts` stops the app and removes the scene through `releaseAfter` of `apps/desktop/test/screenshots-folder.ts`, which lets the hold go in a `finally` and gives what the end threw, so a case can hold it outside a screenshot run. The case `lets the folder and the port go where the run's own end throws, and gives what it threw` of `apps/desktop/test/screenshots-folder.test.ts` holds a folder, has the end throw, and asserts the error, the folder gone and the port free to the next hold; seen red with `agentic mutate` putting the release after the end with no `finally`: `AssertionError: expected true to be false` at the folder's assertion. The screenshot run of finding 2's close at `124a121f3`, which passed, left no `/tmp/owlery-screenshots` (`test -e` exited 1); no run on the real path failed at its end, so the release after a failed end on the real path stands on the case and on `startApp`'s call as read. The round's nit on `gaps.md:8` is answered in the same commit `828340890`: the row of the slowed case names issue #1209, read with `gh issue view 1209`, in place of a follow-up to file.
location: `apps/desktop/test/screenshots-folder.ts`, `apps/desktop/test/screenshots-folder.test.ts`
```

## Confirmations

What matched: the change does what the issue asks. The scene's repository and worktrees (`screenshots-app.ts:211`), the ready worktree of the Machine dialog (`screenshots-app.ts:410-411`), the shared workflows' source repository (`screenshots-adoptions.ts:72`) and the app's folder (`screenshots-app.ts:422`) all stand under the held folder at fixed names, read at `d766c48a0`. The check before each shot (`screenshots.test.ts:317-319`) fails at any view that still draws a folder of the machine. No shot is committed: `git ls-files '*.png'` lists only the app's icon. That two runs draw the same paths is the phase record's claim, carried and not run again.

What matched: what worked before still works for every other caller. `temporaryRepository` with no `at` and `BuiltApp.start` with no `userDataAt` make the same folders under `os.tmpdir()` as before (`repositories.ts:111-112`, `built-app.ts:418-419`, read). The tests' other callers of either pass neither argument (`git grep`, executed).

What matched: the tests hold the new units. `screenshots-folder.test.ts` holds the hold's empty folder, its release, its wait and sentence, a foreign holder, another bind error and a folder that cannot be made. `screenshots-drawn-paths.test.ts` holds the judgment and the page's reading. `temporary-repository-at.test.ts` holds the new argument (read). The seams the diff touches, from the diff: `screenshots-app.ts` to `hold`, to `temporaryRepository` with `at`, and to `BuiltApp.start` with `userDataAt`; `screenshots.test.ts` to the check; `screenshots-adoptions.ts` to `held.folder`. A break of the first is finding 2. A break of each of the others reaches only the screenshot run, where the check meets a folder of the machine. The phase's first run shows that red at `accounts-added`, before `userDataAt` stood, and this round carries it as a claim.

The two choices the phase record reports as gaps of the frame it filled hold. `userDataAt` keeps the default path of every other caller, and the folder it names is made, used and removed as the random one was (`built-app.ts:418-433`, `built-app.ts:693-701`). The `screenshots` entry of `Check inputs` follows H2 word for word. `CLAUDE.md` defines that entry by what the window draws, which `screenshots-drawn-paths.ts` does not change, and the logic cases hold every branch of that file. `built-app.ts` is read by every case of the layer `app`, and it was not in the entry before this work either.

## Nits

| What differs | Location |
|---|---|
| The *Verified by* cell names `test/screenshot-command.test.ts` among the files `tests-reading.mjs` prints for the phase's paths, and the listing printed no such file; the build added it by name, as `trail/phases/phase-1.md` states | `agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/frame/plan.md` *Phases* |
| The row of the slowed screenshot case asks the orchestrator to file the 300 s limit as a follow-up, and open issue #1209 already holds the screenshot run's limit | `agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/gaps.md:8` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole screenshot run at the round's target, and the check before each of its shots, were not run again: one run takes many minutes and holds the machine, and the phase record's two runs at `6e736448e` are carried as a claim | `apps/desktop/test/screenshots.test.ts:317-319` | the orchestrator, by its runs on the real path |
| How long the check's page reading before each shot adds to the slowed screenshot case, which ends at its 300 s limit at the base as well | `apps/desktop/test/screenshots.test.ts:317` | the orchestrator, with issue #1209 |
| The suite, the repository-wide lint and the typecheck at the target: `unverified`, since the broad gate is not the round's | the work item at `d766c48a0` | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_hold_busy.test.ts` in `apps/desktop`, a probe that holds a port with a child process answering the screenshot run's own line, once idle and once with its loop blocked for 3 s, then calls `hold` on it; the file was removed after the run | 2 passed. The idle holder was waited on, with one sentence, and released when the child was killed. The blocked holder made `hold` throw `port <port> is held by a program that is no screenshot run` after 2.4 s |
| `node -e` that binds `127.0.0.1:1` as this Mac's user | refused with `EACCES` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | no file grew past the guide of 800 lines; exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | the two lines judged above; exit 0 |
