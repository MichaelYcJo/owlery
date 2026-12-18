# Review round 3: 1797542339-screenshots-print-the-run-temporary-folder

```iadd
target: f0f4e7cbe, fixes 04e5f8594..f0f4e7cbe
```

This round verifies the fix pass of round 2. Its code stands in `e3f562cf5`, `96517614c`, `4d27511df` and `f003ebdbb`. Its changelog and closing memo stand in `9459300f5`, and its close blocks in `0496b4010`. The orchestrator's correction of the frame stands in `f0f4e7cbe`: a correction row in `frame/plan.md` *Judgments of the run*, with *Scope* item 1 and S11 of `frame/design.md` rewritten in place. The round reviewed the fix diff `04e5f8594..f0f4e7cbe` and the code it calls, then read the change as a whole.

The round carried these claims and did not establish them again. The fix pass's `agentic mutate` run showed these breaks red: `!holds` taken out of the guard of the lost hold's callback; the worker's `error` not passed to that callback; the release's check of a lost hold taken out; the check that calls back once taken out; `holds` set on a refusal; the `afterAll` taken out of `holdAround`; and the `0` taken out of its `beforeAll`. `releasing = true` survived that run and was turned red in `96517614c`. The case `fails where the holder's thread fails before it answers…` was shown red with `give(given(null))` in place of the error's message. The fix pass also ran a probe of the codes Node.js gives a bind's error, under the shell's Node.js and not the Electron one. The screenshot runs at `6e736448e` and at `124a121f3` are carried as round 2 carried them. A mutation score licenses *tested*, never *safe*.

Round 2 left to the orchestrator whether the `Atomics.wait` of the blocked-holder case meets `docs/testing.md` *Waits*. The close answers it: the block is the case's subject, a stand-in for the scene's synchronous git calls, and not a wait for a state. The tree already blocks a thread with `Atomics.wait` for the same purpose in `apps/desktop/test/slowed-process.ts:63`. This round reads the answer as holding, and carries no row for it.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file, so no file of the change asks a line of one subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed two lines, and both cases stand:

- `gated` `apps/desktop/test/screenshots-folder.test.ts:171`: the case skips itself only where the process runs as an administrator, who may bind port 1. A process of the machine's user is refused there, and the hosted runners run their jobs as their own user, so the case runs wherever the suite runs. The fix range moved the line and did not change the gate.
- `unreached` file `apps/desktop/test/screenshots-drawn-paths.test.ts`: its subject, `apps/desktop/test/screenshots-drawn-paths.ts`, stands under the test folder, so the lister finds no import outside it. The fix range does not touch either file.

## Findings

### 1. A run that lost its hold still removes the scene folder and the app's folder at its end, which by then may be the next run's

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/screenshots-app.ts:206-216`, `apps/desktop/test/built-app.ts:668-702`, `apps/desktop/test/screenshots-folder.ts:142-149`, `apps/desktop/test/screenshots-folder.test.ts:225-243`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_lost_scene.test.ts` in `apps/desktop` at the target (the first probe of `## Probes`); executed `git grep -n -e "leaves the folder" -e "leaving the folder" -e "removes nothing" -e "without removing the folder" -- apps docs agentory/threads/1797542339-screenshots-print-the-run-temporary-folder ':!agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/trail'`; read `apps/desktop/test/screenshots-app.ts:206-219`, `apps/desktop/test/screenshots-app.ts:430`, `apps/desktop/test/built-app.ts:696-702`, `apps/desktop/test/repositories.ts:109-120`, `apps/desktop/test/screenshots-folder.ts:224-246`
regression: round-2#1
recurs: round-2#2
```

Why it matters: the unit is the run's end after a lost hold. `releaseAfter` runs the `end` that `startApp` gives `holdAround`, then the hold's `release`. The fix of round 2's finding 1 made the lost-hold path. Its `release` removes nothing, because the run that waited takes the port the moment the holder's thread ends and empties the folder. A removal would then take that run's scene. But the `end` still runs before the `release`, and it removes two folders under `/tmp/owlery-screenshots`:

- `made?.remove()` (`screenshots-app.ts:213`) removes `<folder>/scene`, since `made.base` is `join(held.folder, "scene")` (`screenshots-app.ts:219`, `repositories.ts:120`).
- `app?.stop()` (`screenshots-app.ts:212`) removes the app's user data folder (`built-app.ts:701`), which `startApp` places at `<folder>/app` (`screenshots-app.ts:430`).

The next run makes its scene and its app's folder at those same two paths. So the run that lost its hold removes the next run's scene and app folder while the next run's app reads them. The next run then fails with an error that names neither cause, and the sentence of the lost hold is written on the first run's error output, not on the next run's.

S11 of `frame/design.md`, as the correction row of `f0f4e7cbe` rewrote it after the fix, says a run that lost its hold "removes nothing and fails, naming the lost hold". The row says the run fails "without removing the folder, since another run that waited may hold the port and fill the folder by then". The fix guarded only the removal in `release`, and in the same commit it moved the run's end into `holdAround` with both removals still in it. So the defect came from the fix: it kept the folder's own removal out of a lost hold, and not the removals inside it.

The probe shows it. A first hold with a stand-in holder whose thread ends gave the sentence of the lost hold. A second hold then took the port and wrote a file in `<folder>/scene`. `releaseAfter` of the first hold, with an `end` that removes `<folder>/scene` as `made.remove()` does, rejected with the lost hold's sentence. After it the second run's file no longer stood (`expected false to be true`). By reading, the app's folder takes the same path through `BuiltApp.end`.

No case holds the run's end after a lost hold. The case `says at once where the holder's thread ends…` (`screenshots-folder.test.ts:225-243`) calls `held.release()` alone and never `releaseAfter` with an `end`. The close of round 2's finding 1 lists each path of `holding` and its holder, and this path out of the unit is not among them.

Each statement of the promise that the search printed is true once the code keeps it, and the fix changes none of them. The search is a sample, since it misses a statement in other words. It printed the sentence of the lost hold (`screenshots-folder.ts:129`), the module comment (`screenshots-folder.ts:17`), the case's title and sentence (`screenshots-folder.test.ts:225`, `:230`), `changelog.md:6`, *Scope* item 1 and S11 (`frame/design.md:51`, `:78`) and the correction row (`frame/plan.md:63`). The doc comment of `hold` (`screenshots-folder.ts:219-222`) says the same in other words.

The fix tells the run's end whether the hold was lost. Where it was, the end stops the app, keeps the app's folder and keeps the scene. On the ordinary end, `release` removes the whole folder, the scene and the app's folder among it. So `made?.remove()` could go entirely, and the snippet keeps it only so that the change stays small.

```ts
// apps/desktop/test/screenshots-folder.ts
/** A run that holds the folder: its real path, the end of the hold, and whether the holder's thread ended while the run held the folder. */
export type Held = { folder: string; release: () => Promise<void>; lost: () => boolean };

// in `hold`, the object it returns gains:
          lost: () => mine.lost() !== undefined,

/** Runs `end`, the run's stop of its app and removal of its scene, told whether the hold was lost, since a run that lost it removes nothing in the folder; and lets the hold go whatever `end` threw, so a run that failed leaves no folder. It gives what `end` threw, and where the hold was lost, the sentence of the lost hold in its place. */
export async function releaseAfter(held: Held | undefined, end: (lost: boolean) => void | Promise<void>): Promise<void> {
  try {
    await end(held?.lost() ?? false);
  } finally {
    await held?.release();
  }
}
// `holdAround`'s parameter `end` takes the same type: `end: (lost: boolean) => void | Promise<void>`.

// apps/desktop/test/screenshots-app.ts, `startApp`: the `end` given to `holdAround`
    async (lost) => {
      for (const socket of asking) socket.destroy();
      // After a lost hold the next run may have made its scene and its app's folder at the same paths, so the end stops the app and removes nothing (S11).
      await app?.stop({ keepUserData: lost }); // NAME NOT IN TREE: `BuiltApp.stop` takes no option today
      if (!lost) made?.remove();
    },

// apps/desktop/test/built-app.ts: `stop` and `end`; the doc comment of `stop` adds "except where `keepUserData` keeps it"
  stop({ keepUserData = false }: { keepUserData?: boolean } = {}): Promise<number[]> {
    this.stopped ??= this.end(keepUserData);
    return this.stopped;
  }

  private async end(keepUserData: boolean): Promise<number[]> {
    this.page.close();
    this.main?.close();
    const daemon = this.daemonPid();
    const left = await outsideTheCase(() => endWithHelpers(this.pid, daemon === undefined ? [] : [daemon], APP_END_MS));
    if (!keepUserData) rmSync(this.userData, { recursive: true, force: true });
    return left;
  }

// apps/desktop/test/screenshots-folder.test.ts, the case `says at once where the holder's thread ends…`: in place of `await expect(held.release()).rejects.toThrow(sentence);`
    let told: boolean | undefined;
    await expect(
      releaseAfter(held, (lost) => {
        told = lost;
      }),
    ).rejects.toThrow(sentence);
    expect(told).toBe(true);
// and in the case `lets the folder and the port go where the run's own end throws…`, the `end` records its argument and the case asserts it is `false`.
```

The fix assumes that the next run makes its folders at the paths `scene` and `app` under the fixed folder, as `startApp` does at the target. It has no other precondition. `stopNow` of `BuiltApp` still removes the user data folder. Only a run ended by a signal takes it, and the screenshot run does not call it (`git grep -n stopNow -- apps/desktop/test`, executed). The case holds that `releaseAfter` tells the end of a lost hold. That `startApp`'s end acts on it is reached by the screenshot run alone, as the call of `holdAround` is.

```iadd
verdict: fixed 55186380c
answer: The run's end no longer removes anything under the held folder, on any path, so a run that lost its hold leaves the next run's scene and app folder alone, and the hold's release, which already removed the folder whole on the ordinary end and nothing after a lost hold, is the one removal of what stands there: `startApp` of `apps/desktop/test/screenshots-app.ts` drops `made?.remove()` from the end it gives `holdAround`, and `BuiltApp` of `apps/desktop/test/built-app.ts` removes the user data folder only where its start made it, at `stop`, at `stopNow` and at a start that fails, through `removeUserData` and a field `madeUserData`, and leaves a folder `userDataAt` named, which only the screenshot run names, as `git grep -n userDataAt -- apps/desktop/test` prints; the two catches of a failed start now end through one step, `failed`, so one case reaches the removal of both. This is the fix in the pass's own words and not the round's paste-ready one, and the reading of that fix is why: it kept `made?.remove()` and moved `app?.stop({ keepUserData: lost })` and `if (!lost) made?.remove()` into `startApp`, two branches on the lost hold that no run reaches, neither a case nor the screenshot run, since no run loses its hold, so their mutants could be turned red by nothing, and `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* bars a `fixed` close while a mutant of the fix survives; the round's own sentence that `made?.remove()` could go entirely, since the release removes the scene and the app's folder on the ordinary end, gives the end nothing to decide, so `Held.lost`, the end's argument and `keepUserData` are not added, and `releaseAfter` keeps its type. What the change leaves to a run on the real path is that the release removes the scene and the app's folder at the ordinary end, which the open row of `gaps.md` *Not verified* on the screenshot run now names and hands to the orchestrator. The class of `releaseAfter` (the finding's `recurs:` names round 2's finding 2), each path read from its code at HEAD with the case that holds it: a hold that stands, an end that returns and a release that removes the folder (`lets the hold go once the run's group has ended: …`, through `holdAround`); an end that throws with a hold that stands, the release still removing the folder and the end's error given (`lets the folder and the port go where the run's own end throws, and gives what it threw`); a lost hold, the end run and throwing, the folder left as it stood and the lost hold's sentence given in place of the end's error (`says at once where the holder's thread ends while the run holds the folder, and the run's end removes nothing and fails with the same sentence, in place of what the end threw`, now through `releaseAfter` with an end that throws, where it called `held.release()` alone); no hold, where the hold's hook failed, the end alone run and its error given (`runs the run's end alone where the hold's hook failed and no hold stands, and gives what the end threw`, new). The removals the end reached, each with its case in `apps/desktop/test/built-app-user-data.test.ts`, new: a folder of a random name removed and a named folder left at a failed start (`removes the folder of a random name it made, where the start fails`, `leaves the folder the caller named, where the start fails`), at `stop` (`removes … at the app's stop`, `leaves the folder the caller named at the app's stop, …`) and at `stopNow` (`removes … at the stop of a run that a signal ends`, `leaves the folder the caller named at the stop of a run that a signal ends`); the scene's removal is gone from the end, so no case is owed for it. Seen red at the round's target with `agentic red --from 6af67f865 --timeout 900 --tests "node scripts/test-in-electron.mjs test/built-app-user-data.test.ts -t \"leaves the folder the caller named\"" test/built-app.ts` in `apps/desktop` (`agentic red: red (exit 1 with the paths as 6af67f865 holds them, exit 0 at HEAD 57048edf7; …)`, both cases failing at `expected false to be true`, lines 61 and 78, the named folder gone), and the same for `leaves the folder the caller named at the stop of a run that a signal ends` at HEAD `e1804de78` (red at line 92). The cases of the random folder and of `releaseAfter` hold kept items and pass before the change; their red is the mutants'. Mutants, every one red: `agentic mutate test/built-app.ts --cwd <root>/apps/desktop --timeout 900 --replace … --tests "node scripts/test-in-electron.mjs test/built-app-user-data.test.ts --bail=1" --out <scratch>/mut-built-app`, `<root>` being the repository's path and `<scratch>` the pass's scratch folder, ended `agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (1633.0s)`: `if (made)` to `true` and to `false`, `madeUserData` set `true`, the argument at `end`, at `stopNow` and at `failed` each set `true` and `false`, and the constructor given `true`, each failing the case of the folder it reaches; `agentic mutate test/screenshots-folder.ts … --tests "node scripts/test-in-electron.mjs test/screenshots-folder.test.ts --bail=1" --out <scratch>/mut-folder` ended `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (10.6s)`: `held?.release()` to `held!.release()` (the no-hold case, `TypeError: Cannot read properties of undefined (reading 'release')`), the `try`/`finally` made a sequence (the lost-hold case, `… but got 'the app would not stop'`) and the end not run (the lost-hold case, `expected false to be true` at `ended`). The seam from `startApp` to its end is reached by the screenshot run alone, as round 2's close and this round's record state, and the pass ran no screenshot run, as its spawn asked. The narrow set at `55186380c`: `node scripts/test-in-electron.mjs` in `apps/desktop` with the 80 files `node apps/desktop/scripts/tests-reading.mjs` prints for the fix's paths, `test/screenshots.test.ts` taken out as the spawn asked, `Test Files 74 passed | 6 skipped (80)`, the six skipped being files that run only where a variable of their own is set; `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-user-data.test.ts` once, `Tests 6 passed (6)`; and `pnpm run typecheck` in `apps/desktop`, exit 0; `agentory/config.json` holds no `Fast checks` key. The finding's `evidence:` search, run again at `55186380c`, prints in the work item's files `changelog.md:6`, `frame/design.md:51` and `:78` and `frame/plan.md:63`, each true of HEAD now that the end removes nothing after a lost hold, and in `apps/desktop/test` the lost hold's sentence (`screenshots-folder.ts:130`), the module comment (`:18`), `releaseAfter`'s comment (`:143`), the case's title and sentence (`screenshots-folder.test.ts:225`, `:230`), the comment of `startApp`'s hook (`screenshots-app.ts:205`) and the titles of the three cases of a named folder, each true of HEAD; the rest it prints, under `apps/desktop/src`, `docs` and other test files, states other removals and stands. `trail/phases/phase-1.md` says the seam of the `userDataAt` option was broken by no `agentic mutate` run and reached by the real run alone, which held at its commit; at HEAD the cases of `built-app-user-data.test.ts` hold the option's folder at the stop. A longer name for a named folder, one level under a folder of the case's own, made the app's stop wait out `APP_END_MS` in one run of this pass, and a name as long as one the start makes took under a second; the screenshot run's `/tmp/owlery-screenshots/app` is shorter than both, and the case's comment states it.
location: `apps/desktop/test/built-app-user-data.test.ts`, `agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/gaps.md`
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `HOLDER` keeps the connection's error handler (`screenshots-folder.ts:68`), and the case `keeps the hold where a run that waits resets its connection to the holder` (`screenshots-folder.test.ts:214-223`) holds it. This round took the handler out with the `Edit` tool and ran `test/screenshots-folder.test.ts` alone. That case failed at `expect(said).toEqual([])` with `expected [ Array(1) ] to deeply equal []`, the array holding the lost hold's sentence, and the other 13 cases passed (executed, the second probe of `## Probes`). The handler was put back, and `git status --porcelain` printed nothing. The second item, `error.code ?? error.message`, became `error.code` (`screenshots-folder.ts:73`). The close's grounds read true: a bind's error comes from the bind or the listen, the host is an address so no lookup runs, and a listen option the server refuses throws in the worker, which `holding`'s listener for the worker's `error` turns into the refusal (`screenshots-folder.ts:120-123`, read). The lost-hold path this fix added is finding 1, which names this finding on its `regression:` line.

```iadd
confirms: round-2#2
```
What holds: `holdAround` (`screenshots-folder.ts:133-140`) registers the hold's `beforeAll` with the limit `0` and an `afterAll` that runs `releaseAfter` within `endMs`. `startApp` reaches the hold only through it (`screenshots-app.ts:206-216`) and registers no `afterAll` of its own. The group `a run whose folder another run holds past the limit the suite gives a hook` registers its hooks through `holdAround`, and the group after it asserts that the end ran, that the folder is gone and that the port binds (`screenshots-folder.test.ts:259-309`, read). The folder's assertion reads the release and not the case's cleanup: the group's first hold's release removed the folder, and the second hold made it again, so only the second hold's release leaves it gone. The parent folder is removed at the file's end. The evidence's commands, run again, print what the close states: `holdAround` is called by `startApp` and by the test file's group, `releaseAfter` by `holdAround` and by the case of the throwing end, `holdBeforeAll` by nobody, and the `grep` of `screenshots.test.ts` prints nothing (executed). The scene removal that the end `startApp` gives `holdAround` still makes is finding 1.

What matched: the change does what the issue asks. The fix range moves no path a view draws. In `screenshots-app.ts` it changes only the hold's registration and the run's end, and the paths that round 1 read stand as they were (`git diff 04e5f8594 f003ebdbb -- apps/`, executed).

What matched: what worked before still works, except on the path finding 1 names. `hold`'s ordinary release removes the folder and then lets the port go, as before. The sentences of the wait and of the refusals are unchanged. The case of the ordinary release now also asserts that nothing is said of a lost hold (`screenshots-folder.test.ts:125-136`, read). `holdAround` keeps the hold's hook without a limit, and the release stays the run's last hook, since `startApp` registers no other `afterAll` (read).

What matched: the tests protect the fix, except for the path finding 1 names. The seams the fix diff touches are these. `startApp` to `holdAround` is reached by the screenshot run alone: a break that drops the call leaves `held` unset, and the scene's hook throws at `held.folder` (`screenshots-app.ts:219`, read). `holdAround` to `releaseAfter` is held by the group after the waiting group, and the fix pass's mutation run showed that group red (carried). In `hold`, the callback given to `holding` calls `say` with the lost hold's sentence; the stand-in case waits for that sentence, so a callback that said nothing would fail the case at its `until` (read). The connection's error handler of `HOLDER` is the break this round ran. The run's end after a lost hold is finding 1.

## Nits

| What differs | Location |
|---|---|
| The *Verified by* cell names `test/screenshot-command.test.ts` among the files `tests-reading.mjs` prints for the phase's paths, and the listing printed no such file. The build added it by name, as `trail/phases/phase-1.md` states. Rounds 1 and 2 named this nit, and no correction row answers it at the target | `agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole screenshot run at the target: not run, since one run takes many minutes and holds the machine, and finding 1 stands on a probe and on reading | `apps/desktop/test/screenshots.test.ts` | the orchestrator, by its runs on the real path, as the open row of `gaps.md` names them |
| Two real screenshot runs started together, one of them holding through the worker thread | `agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/gaps.md` `## Not verified` | the orchestrator, as that row names it |
| The suite, the repository-wide lint and the typecheck at the target: `unverified`, since the broad gate is not the round's | the work item at `f0f4e7cbe` | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_lost_scene.test.ts` in `apps/desktop` at the target. The probe, of the layer `logic`, takes a hold of a folder and a port of its own with a stand-in holder whose thread throws at its first connection, connects to that port, and waits for the lost hold's sentence. It then takes a second hold of the same folder and port, writes a file in `<folder>/scene`, and runs `releaseAfter` of the first hold with an `end` that removes `<folder>/scene`, as `made.remove()` does. The file was moved to the round's scratch folder after the run, and `git status --porcelain` printed nothing | exit 1: the first hold said the lost hold's sentence once, `releaseAfter` rejected with that sentence, and the second hold's file no longer stood (`AssertionError: expected false to be true`) |
| `node scripts/test-in-electron.mjs test/screenshots-folder.test.ts` in `apps/desktop`, with `socket.on("error", () => {});` taken out of `HOLDER` in `apps/desktop/test/screenshots-folder.ts` through the `Edit` tool and put back after the run; `git status --porcelain` printed nothing after it | exit 1: `keeps the hold where a run that waits resets its connection to the holder` failed with `AssertionError: expected [ Array(1) ] to deeply equal []`, and 13 cases passed |
| `git grep -n "releaseAfter\|holdBeforeAll\|holdAround" -- apps/desktop/test` and `grep -n "afterAll\|afterEach\|existsSync\|owlery-screenshots" apps/desktop/test/screenshots.test.ts`, round 2's evidence for its finding 2 | the callers the confirmation of round 2's finding 2 names, and no `holdBeforeAll`; the second command printed nothing, exit 1 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | no file grew past the guide of 800 lines; exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | the two lines judged above; exit 0 |
