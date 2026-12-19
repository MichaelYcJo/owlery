# Phase 1: 1797642901-built-app-files-run-only-at-the-owners-display-scale

## What this phase found

**The frame holds as written, and no correction row stands.** `frame/plan.md` *Judgments of the run* holds no correction row. G4's claim that `BuiltApp.start` is the one start of the built app in the suite holds at `23bb6fc12`: `git grep -n "remote-debugging-port"` prints the start's own argument line, the listing inside a case of `memory-measurement.test.ts`, and `apps/desktop/src/package/package.ts`, which starts the packaged app and is no start of the suite. The measurement runs and the screenshot run start the app only through `BuiltApp.start`, as `apps/desktop/package.json` names their files. `apps/desktop/test/built-app.ts` holds 785 lines after the phase, which is under the guide of 800 that G8 names.

**The choices taken from the `left to the build` row of `frame/plan.md` *Alternatives considered*.** No other person, program or later phase reads them, as that row states.

- The switch stands last among the start's arguments, after `--user-data-dir`.
- The refusal reads `OWLERY_TEST_SCALE holds "<value>", which is no decimal number greater than 0, so the app does not start`. The value is quoted as JSON, so a value with a space at its end, such as `"2 "`, shows that space.
- The app case gives the variable to its start by setting it in `process.env` in a `beforeAll` of each group and putting back what the run had in an `afterAll`, as `apps/desktop/test/slowed-page.test.ts` does for `OWLERY_TEST_SLOW`.
- The docstring of `BuiltApp.start` gains one sentence after the one on `OWLERY_TEST_SLOW`.

**The start reads the scale first, before it makes the app's folder.** H1 asks that the start throw before it spawns the app. The read stands at the head of `BuiltApp.launch`, before `userDataAt` is made, so a refused value leaves no folder to remove and no process to stop. Judged against `frame/design.md` H1.

**`apps/desktop/test/page-scale.test.ts` holds a third group beyond U1 and U2: a start under `OWLERY_TEST_SCALE=2x` is refused, naming the variable and the value.** U3 gives the refused values to `page-scale-setting.test.ts`, which starts no app and so cannot read that the start calls the reader. The case holds that seam, the call of `page-scale.ts#scaleOf` in `BuiltApp.launch`, which no other case holds: removing the call leaves the cases of U1 and U2 green on a display at one pixel to the point where the variable is absent. Judged against `skills/implement/SKILL.md` *Break each seam the change touches*. In its first form the case awaited only the rejection, so a run in which the start did not refuse left that app and its daemon running. The run under the mutant below did so, and the phase stopped what it left and removed its folders. `e7f3c5e05` has the group stop an app a start gave.

**A stop right after a start waits the whole `APP_END_MS`, 30 s, at the base too.** Each group of `page-scale.test.ts` stops its app about 30,100 ms after a start of about 600 ms, so the file takes about 62 s on the owner's Mac. The second group of `slowed-page.test.ts`, whose case also reads one value, took 30,114 ms in its `afterAll` with `apps/desktop/test/built-app.ts` as `af4c0d9f4` holds it, read from the run's record of hook times (`OWLERY_CASE_TIMES`), and its first group, which runs about 10 s of cases, stopped in 243 ms. The cause is not this phase's change and is outside the issue's scope. The phase did not take it.

**`seen red` for the case of U2 and the refusal's case, against the start as `af4c0d9f4` holds it**, run in `apps/desktop` at `23bb6fc12`. The case of U2 read `{ ratio: 1, size: [ 1440, 900 ] }` where it asks `ratio: 2`. The refusal's case read `promise resolved "BuiltApp{ …(9) }" instead of rejecting`. The case of U1 passed, since the Mac's display stood at one pixel to the point, as U1's row says.

```
agentic red --from af4c0d9f4 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-scale.test.ts" test/built-app.ts
agentic red: red (exit 1 with the paths as af4c0d9f4 holds them, exit 0 at HEAD 23bb6fc12; 0 of 1 paths did not stand at af4c0d9f4, and 0 files of HEAD's were taken out; 147.2s)
```

**`seen red` for the refusal's case in its form at `e7f3c5e05`, with only its guard removed**: the call `const scale = scaleOf();` in `BuiltApp.launch` made `const scale = 1;`. Its failing line reads `promise resolved "BuiltApp{ …(9) }" instead of rejecting`, which is the guard it names. A single mutant prints its verdict first and the launcher's line naming a file of this machine last, so the block holds the verdict line. `<scratch>` is the phase's scratch directory.

```
agentic mutate test/built-app.ts --replace '    const scale = scaleOf();' '    const scale = 1;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-scale.test.ts -t naming.no.scale" --out "<scratch>/mutants-refusal-2"
red: the cases failed against the mutation (exit 1) (234.1s)
```

**Mutation claim for `apps/desktop/test/page-scale.ts`, under its `logic` cases**, run at `23bb6fc12`: the default made 2; an empty value read as a value; the pattern without its end anchor, without its start anchor, and loosened to digits and points in any order; the number read without the pattern, which lets `Infinity` through; `> 0` made `>= 0`; the message without the value; and the switch made a fixed `1`. Each mutant failed a case of `page-scale-setting.test.ts`.

```
agentic mutate test/page-scale.ts --replace 'export const DEFAULT_SCALE = 1;' 'export const DEFAULT_SCALE = 2;' --replace 'if (value === undefined || value === "") return DEFAULT_SCALE;' 'if (value === undefined) return DEFAULT_SCALE;' --replace 'const DECIMAL = /^[0-9]+(\.[0-9]+)?$/;' 'const DECIMAL = /^[0-9]+(\.[0-9]+)?/;' --replace 'const DECIMAL = /^[0-9]+(\.[0-9]+)?$/;' 'const DECIMAL = /[0-9]+(\.[0-9]+)?$/;' --replace 'const DECIMAL = /^[0-9]+(\.[0-9]+)?$/;' 'const DECIMAL = /^[0-9.]+$/;' --replace 'const scale = DECIMAL.test(value) ? Number(value) : 0;' 'const scale = Number(value);' --replace 'if (scale > 0) return scale;' 'if (scale >= 0) return scale;' --replace 'throw new Error(`${SCALE_VARIABLE} holds ${JSON.stringify(value)}, which' 'throw new Error(`${SCALE_VARIABLE} holds a value, which' --replace 'return `--force-device-scale-factor=${String(scale)}`;' 'return `--force-device-scale-factor=1`;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-scale-setting.test.ts --bail=1" --out "<scratch>/mutants-page-scale-logic"
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (12.7s)
```

**Mutation claim for U1, the default made 2 in `apps/desktop/test/page-scale.ts`, under the app case**, run at `23bb6fc12`, as U1's row asks. The case of `page-scale.test.ts` that opens "draws its page at one pixel to the point" read `ratio: 2`. The block holds the verdict line, printed first, for the reason above.

```
agentic mutate test/page-scale.ts --replace 'export const DEFAULT_SCALE = 1;' 'export const DEFAULT_SCALE = 2;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-scale.test.ts --bail=1" --out "<scratch>/mutants-page-scale-app"
red: the cases failed against the mutation (exit 1) (96.9s)
```

**Mutation claim for the seams the change touches in `apps/desktop/test/built-app.ts#BuiltApp.launch`**, run at `23bb6fc12`: the switch taken out of the start's arguments, and the call of `page-scale.ts#scaleOf` made the constant 1. The case of `page-scale.test.ts` that opens "draws its page at two pixels to the point" failed on each, reading `ratio: 1`.

```
agentic mutate test/built-app.ts --replace '`--user-data-dir=${userData}`, scaleSwitch(scale)];' '`--user-data-dir=${userData}`];' --replace '    const scale = scaleOf();' '    const scale = 1;' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-scale.test.ts --bail=1" --out "<scratch>/mutants-built-app"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (277.0s)
```

**The suite commands of the phase**, each run in `apps/desktop` at `e7f3c5e05`. `<list>` is a file of the phase's scratch directory holding the 82 test files that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed, every built-app file, `file-sizes.test.ts` and `citations.test.ts` among them, each written from `apps/desktop`. The repository declares no `Fast checks` key in `agentory/config.json`, so no run over the tree follows these.

```
pnpm run typecheck
exit 0
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <list>)
exit 0: Test Files  75 passed | 7 skipped (82), Tests  651 passed | 13 skipped (664)
```

The seven files skipped are those that start the app only where a variable of their own is set: `role-session.test.ts`, `screenshots.test.ts`, `pane-session.test.ts`, `editor-typed.test.ts`, `editor-measurement.test.ts`, `launch.test.ts` and `memory.test.ts`.

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-scale.test.ts
exit 0: Test Files  1 passed (1), Tests  3 passed (3)
```

The run of an existing built-app file at another scale by the variable, which the issue's first *Done when* item and U2 name. Its starts passed the start's check of the page's size, 1440 by 900. That the page drew at two pixels to the point under the variable is the case of U2's to show, and the file reads no scale.

```
OWLERY_TEST_SCALE=2 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts
exit 0: Test Files  1 passed (1), Tests  3 passed (3)
```
