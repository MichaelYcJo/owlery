# Review round 2: 1797542339-screenshots-print-the-run-temporary-folder

```iadd
target: 5e3e47f1b, fixes bb5b10e04..5e3e47f1b
```

This round verifies the fix pass of round 1. Its code stands in `f53cae2e1` and `124a121f3`, its closing memo in `828340890`, and its close blocks in `5e3e47f1b`. The round reviewed the fix diff `bb5b10e04..5e3e47f1b` and the code it calls, then the change as a whole.

The round carried these claims and did not establish them again. The fix pass ran the screenshot run once at `124a121f3` with a stand-in holder for 30 s, and that run wrote 174 shots and exited 0, and `test -e /tmp/owlery-screenshots` exited 1 after it. `agentic red` showed the blocked-holder case red against the hold of `bb5b10e04`. `agentic mutate` showed three breaks red: the `0` taken out of `holdBeforeAll`, the release moved out of the `finally` of `releaseAfter`, and the terminate of a worker that could not bind taken out. The two screenshot runs of `trail/phases/phase-1.md` at `6e736448e` are carried as round 1 carried them. A mutation score licenses *tested*, never *safe*.

The fix pass put the case of round 1's finding 1 in the layer `logic`, with a worker thread as the asker, where round 1 proposed a file of the layer `process`. That choice holds. The defect was a holder that answers from the thread the run blocks. The case shows it in one process: the case's own thread blocks with `Atomics.wait`, a worker thread asks, and against the old holder the asker reads no line until the block ends. The defect does not depend on the asker being another process. Round 1's proposal blocked with `execFileSync` and started a child process. The layer `logic` refuses both (`docs/testing.md` *The layers*), and the case needs neither. `docs/testing.md` *The layers* asks a file to name the lightest layer its cases need. The case asserts a state, `ok` against `timed-out`, under the bound `STATE_MS`, and reads no clock. Whether its `Atomics.wait` meets the rule of *Waits* that every wait goes through `waits.ts` is a row of `## Not judged`.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file, so no file of the change asks a line of one subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed two lines, and both cases stand:

- `gated` `apps/desktop/test/screenshots-folder.test.ts:126`: the case skips itself only where the process runs as an administrator, who may bind port 1. Round 1's probe showed a process of the machine's user refused at port 1 with `EACCES`, and the hosted runners run the jobs as their own user, so the case runs wherever the suite runs. The fix pass's added assertion, that no thread of the holder stays, does not change the gate.
- `unreached` file `apps/desktop/test/screenshots-drawn-paths.test.ts`: its subject, `apps/desktop/test/screenshots-drawn-paths.ts`, stands under the test folder, so the lister finds no import outside it. The fix range does not touch it, and round 1's line stands.

## Findings

### 1. A connection error in the hold's worker thread ends the hold with no word, and no case holds the handler that prevents it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots-folder.ts:58-63`, `apps/desktop/test/screenshots-folder.ts:86-94`, `apps/desktop/test/screenshots-folder.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_holder_reset.test.ts` in `apps/desktop` at the target, and `node scripts/test-in-electron.mjs test/test_tmp_holder_reset.test.ts test/screenshots-folder.test.ts` with `socket.on("error", () => {});` taken out of `HOLDER` (the two probes of `## Probes`); read `apps/desktop/test/screenshots-folder.ts:52-95`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the fix of round 1's finding 1 replaced the holder's server on the run's own thread with a server in a worker thread (`HOLDER`, `holding`). That replaced a mechanism. Its close lists what the replaced code handled and holds most items by a case. Two kept items have no case. A connection's error is ignored by the holder (`screenshots-folder.ts:60`), and an error with no code gives its message (`screenshots-folder.ts:65`). The close says so: "no case, kept". `skills/code-review/SKILL.md` *A close is confirmed only where the fix covered its class* makes a kept item that no case holds a finding.

The first item matters more than it did before the move. On the run's own thread, a connection error with no handler threw in the run, and the run failed with an error. In the worker, the same throw ends the worker thread. The listener `holding` keeps for the worker's `error` only settles the promise that gives the hold (`screenshots-folder.ts:93`), and that promise has settled by then, so the error goes nowhere. The port goes free, and the run goes on as though it held the folder. A second run can then bind the port and empty `/tmp/owlery-screenshots` under the first run's app. The first run would then fail with an error that does not name the cause.

The probe shows the mechanism. A waiting run that read the holder's line and then reset its connection (`resetAndDestroy`) left the holder answering at the target. With the handler taken out, the holder no longer answered 3 s later. Vitest reported no error. Every case of `screenshots-folder.test.ts` still passed, 10 of 10. The frame puts the hold's cases in that file (*Scope* item 1), and S5 and S7 give the hold's failure paths to them. To answer round 1's finding 1, the fix moved the holder into a worker thread. That move turned a throw in the holder into a hold that ends with no word, and it left the handler that stops such a throw held by no case.

For the second item, an error with no code (`error.code ?? error.message` in `HOLDER`), the fix pass either writes a case or says in its answer why no listen error can arrive without a code. The paste-ready case below holds the first item only.

```ts
// apps/desktop/test/screenshots-folder.test.ts, in the group `the hold of the screenshot run's folder`; `createConnection` joins the import from "node:net"
  it("keeps the hold where a run that waits resets its connection to the holder", async () => {
    const { folder, port } = await ownGround();
    await holdAs({ folder, port, say: () => {} });
    const lineFrom = (reset: boolean): Promise<string> =>
      new Promise((give, fail) => {
        const socket = createConnection({ port, host: "127.0.0.1" });
        let text = "";
        socket.setEncoding("utf8");
        socket.on("error", fail);
        socket.on("data", (chunk: string) => {
          text += chunk;
          const end = text.indexOf("\n");
          if (end === -1) return;
          if (reset) socket.resetAndDestroy();
          else socket.destroy();
          give(text.slice(0, end));
        });
      });
    await lineFrom(true);
    // A wait that measures time on purpose: its fact is that the holder does not end within it after the reset, which a holder that throws on the reset does at once.
    await pause(500, "the holder reads the reset");
    expect(JSON.parse(await lineFrom(false))).toEqual({ is: "screenshot-folder", pid: process.pid, folder });
  });
```

This fix assumes a Node.js that has `resetAndDestroy`, which the Electron Node.js the launcher runs has, since the probe called it there. It has no other precondition. With the handler taken out, the second `lineFrom` should reject with `ECONNREFUSED`. The probe retried that connection and failed at its 3 s limit, and this case was not run.

### 2. A run whose `startApp` no longer calls `releaseAfter` passes every case, though it leaves `/tmp/owlery-screenshots` behind

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/screenshots-app.ts:728-735`, `apps/desktop/test/screenshots-folder.ts:97-111`, `apps/desktop/test/screenshots-folder.test.ts`
evidence: executed `git grep -n "releaseAfter\|holdBeforeAll" -- apps/desktop/test` and `grep -n "afterAll\|afterEach\|existsSync\|owlery-screenshots" apps/desktop/test/screenshots.test.ts` (no line); read `apps/desktop/test/screenshots-app.ts:204-212`, `apps/desktop/test/screenshots-app.ts:728-735`, `node_modules/.pnpm/@vitest+runner@4.1.12/node_modules/@vitest/runner/dist/chunk-artifact.js:2608-2639`
regression: round-1#3
recurs: round-1#2
```

Why it matters: the fix of round 1's finding 3 split the run's end out of `startApp`. `releaseAfter` of `screenshots-folder.ts` now stops the app and removes the scene, then lets the hold go in a `finally`. The case `lets the folder and the port go where the run's own end throws…` holds that unit. `startApp`'s call of it (`screenshots-app.ts:728-735`) is a seam the split made. The row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* on such a call says that a case holding only the extracted unit does not hold the call.

The break that takes the call out fails no case. `git grep` lists `screenshots.test.ts` as the one file that reaches `startApp` of `screenshots-app.ts`. That file runs no case after its own `afterAll`, and it reads neither the folder nor the port. With the call taken out, every shot is still written and the run passes, but the folder and the hold stay. The break that turns the call into a failed try is held, since an `afterAll` that throws fails the file. The hold's own call, `holdBeforeAll` at `screenshots-app.ts:206-208`, is held too: without it, the scene's hook throws at `held.folder`.

S11 of `frame/design.md` promises that a run that ends, passed or failed, leaves no `/tmp/owlery-screenshots`, and the plan's *Verified by* gives it to `test -e` after each screenshot run of the phase. Only that run of the phase reads the folder after a run. A later work item that edits `startApp` runs the screenshot run as a heavy check and reads its shots, not the folder. The fix of round 1's finding 3 held the unit it extracted by a case and left the call of it to no case.

The round did not run the screenshot run with the break: one run takes many minutes, and the reading above settles which cases reach the call. The fix registers both hooks in one call, so the call that `startApp` cannot do without also carries the release. A group of the test file can then hold the registered release, as the group of `holdBeforeAll` holds the registered hold.

```ts
// apps/desktop/test/screenshots-folder.ts, in place of `holdBeforeAll` (`afterAll` joins the import from "vitest")
/** Registers on the group that calls it the hook that takes the hold, with no limit, since a run waits as long as another run holds the folder, and gives the hold to `take`; and the hook after the group that runs `end` and lets the hold go whatever `end` threw, within `endMs`. A hook registered after it runs after it, so the scene's hook keeps its own limit for the scene alone. `options` is read when the hook runs. */
export function holdAround(take: (held: Held) => void, end: () => void | Promise<void>, endMs: number, options: () => HoldOptions = () => ({})): void {
  let held: Held | undefined;
  beforeAll(async () => {
    held = await hold(options());
    take(held);
  }, 0);
  afterAll(() => releaseAfter(held, end), endMs);
}

// apps/desktop/test/screenshots-app.ts, `startApp`: the call of `holdBeforeAll` becomes this, and the `afterAll` at its end goes
  holdAround(
    (taken) => {
      held = taken;
    },
    async () => {
      for (const socket of asking) socket.destroy();
      await app?.stop();
      made?.remove();
    },
    STOP_MS,
  );

// apps/desktop/test/screenshots-folder.test.ts: the group `a run whose folder another run holds past the limit the suite gives a hook` calls `holdAround` with an `end` that records that it ran and `STATE_MS` as its limit, and a group after it asserts that the end ran, that the group's folder does not stand and that a hold of the group's port binds.
```

`startApp` registers no other `afterAll`, so the hold's `afterAll` stays the group's last hook to run. Vitest stops the hooks after the first one that throws (`chunk-artifact.js:2628-2630`), so the release stays inside `releaseAfter` and not in a hook of its own. A rename of `holdBeforeAll` also reaches the module comment of `screenshots-folder.ts`, the comment above the call in `startApp`, and the closing memo's row that names the group's case.

## Confirmations

```iadd
confirms: round-1#2
```
What holds: the hold's hook stands in `holdBeforeAll` of `apps/desktop/test/screenshots-folder.ts:97-102` with the limit `0`, and `startApp` registers it before the scene's hook (`screenshots-app.ts:206-208`, read). Vitest's `beforeAll` takes the configured hook limit only where it is given none (`chunk-artifact.js:668`, read), so the group that sets the limit to 200 ms with `vi.setConfig` before it registers `holdBeforeAll` fails where the `0` is taken out, as the fix pass's mutation run showed (carried). The fix pass did not replace a mechanism here, and its real-path run at `124a121f3` showed a run waiting 30 s in that hook (carried). The closing memo closes its row and names that run and the case. Its new open row hands two real runs together to the orchestrator. S4's *Verifiable how* names the cases of `screenshots-folder.test.ts` and not two real runs, so that row is an addition, and it is no finding.

```iadd
confirms: round-1#3
```
What holds: `releaseAfter` (`screenshots-folder.ts:104-111`) awaits the end inside `try` and the release in `finally`, and `startApp`'s `afterAll` passes the app's stop and the scene's removal as the end (`screenshots-app.ts:728-735`, read). The case `lets the folder and the port go where the run's own end throws, and gives what it threw` asserts the error, the folder gone and the port free, and the fix pass's mutation run showed it red without the `finally` (carried). The fix replaced no mechanism and holds no race, so it owed no further list. The split's call from `startApp` is finding 2, which names this finding on its `regression:` line.

What matched: the change does what the issue asks. The fix range moves no path a view draws. `screenshots-app.ts` changes only the hold's hook and the run's end, and the paths round 1 read at `d766c48a0` stand as they were (`git diff bb5b10e04 5e3e47f1b -- apps/`, executed).

What matched: what worked before still works. `hold`'s callers and its sentences are unchanged. The refusals of S6 and S7, the wait of S4 and the release keep their cases in `screenshots-folder.test.ts`, which the fix range extends and does not narrow (read). The holder still dies with its process, since a worker thread ends with it.

What matched: the tests protect the fix, except where findings 1 and 2 say otherwise. The seams the fix diff touches are these: `hold` to `holding` in its worker thread, `startApp` to `holdBeforeAll`, and `startApp` to `releaseAfter`. The first is a unit the fix rewrote, which the fix pass's mutation run covers. That run did not cover the handler of finding 1, which this round broke. The second is held by the screenshot run, as finding 2 states. The third is finding 2.

## Nits

| What differs | Location |
|---|---|
| The *Verified by* cell names `test/screenshot-command.test.ts` among the files `tests-reading.mjs` prints for the phase's paths, and the listing printed no such file; the build added it by name, as `trail/phases/phase-1.md` states. Round 1 named this nit, and no correction row answers it at the target | `agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `docs/testing.md` *Waits*, which sends every wait of a test file through `apps/desktop/test/waits.ts`, admits the case's `Atomics.wait`. The case blocks its own thread on purpose, and its comment says that `until` would give the event loop the turns the case takes away. The wait takes the bound `STATE_MS`, and the rule's one stated exception is a wait inside a signal handler, which blocks for the same reason | `apps/desktop/test/screenshots-folder.test.ts:157-158` | the orchestrator |
| The whole screenshot run at the target, and the break of finding 2 through it: not run, since one run takes many minutes and holds the machine | `apps/desktop/test/screenshots.test.ts` | the orchestrator, by its runs on the real path |
| Two real screenshot runs started together, one of them holding through the worker thread, which the open row of `gaps.md` hands over | `agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/gaps.md` `## Not verified` | the orchestrator, as that row names it |
| The suite, the repository-wide lint and the typecheck at the target: `unverified`, since the broad gate is not the round's | the work item at `5e3e47f1b` | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_holder_reset.test.ts` in `apps/desktop` at the target. The probe holds a folder and a port of its own with `hold`, reads the holder's line on a connection it then resets with `resetAndDestroy`, waits 500 ms, and reads the line again on a new connection. The file was moved to the round's scratch folder after the runs | 1 passed, exit 0: the holder still answered after the reset |
| The same probe with `test/screenshots-folder.test.ts`, with `socket.on("error", () => {});` taken out of `HOLDER` in `apps/desktop/test/screenshots-folder.ts` through the `Edit` tool and put back after the run; `git status --porcelain` printed nothing after the probe file was moved | exit 1: the probe failed with `timed out after 3000 ms waiting for a second line from the holder`; the 10 cases of `screenshots-folder.test.ts` passed; the output named no error of the worker thread |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | no file grew past the guide of 800 lines; exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | the two lines judged above; exit 0 |
