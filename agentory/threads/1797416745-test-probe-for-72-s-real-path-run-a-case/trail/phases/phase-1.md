# Phase 1: 1797416745-test-probe-for-72-s-real-path-run-a-case

## What this phase found

**The build follows the person's answer to Q1, `documents-leg refusal too`, and not the frame as written.** `decisions.md` records the answer: `state: answered`, `answer: documents-leg refusal too`. The frame was written before that answer and builds `case as asked`. The crafter definition has the build hold to each answer `decisions.md` records. So commit `f481cc9f827ca0872b6f8a0aa11c043dd84eb4d3` adds the case of *Scope* item 1. It also makes `scripts/documents-check.mjs` refuse a run whose environment defines `GITHUB_ACTIONS`. These statements of the frame disagree with HEAD and with that answer. They stand in lines this build does not write, so the framer reads them:

- `frame/design.md` *Scope*, the first item under Out, says the work makes no change that fails `check` on the pull request into `release/v0.9.0`. HEAD holds such a change in `scripts/documents-check.mjs`, which the step `the documents' leg` of the job `changes` runs on every pull request (`.github/workflows/check.yml`).
- `frame/design.md` *User scenarios & acceptance*, the row *The pull request into the release branch*, says `check` succeeds there. With the refusal, the job `changes` should fail on GitHub's runner, and the job `check` with it, since its `case` statement accepts only `CHANGES` = `success`. That reading is `read`. The run on GitHub is `unverified`; `gaps.md` names who answers it.
- `frame/design.md` *Rule changes* and *Removes* say the work adds one test file. HEAD also changes `scripts/documents-check.mjs` and `apps/desktop/test/documents-check.test.ts`.
- `frame/plan.md` *Alternatives considered* lists the refusal as rejected for the frame as written. Its *Phases* row 1 Delivers cell names *Scope* item 1 and H1 alone. Its *Operational impact* says the work adds only one test file.
- `frame/questions.md` Q1's Status cell reads `open`. `decisions.md` records Q1 as answered.

**The frame left out where the refusal stands and what it prints, so the build filled that gap.** Three choices follow:

- The refusal stands in `documentsCheck(root, env)` and reads `env`, which defaults to `process.env`. So a run of `node scripts/gate.mjs` refuses under the variable as well. Q1's option text sets the scope, "makes `scripts/documents-check.mjs` fail where `GITHUB_ACTIONS` is set", and `scripts/gate.mjs` calls that module.
- It refuses any value, the empty string among them. That follows the `chosen` row of `frame/plan.md` *Alternatives considered* for the case.
- Its line names the variable and the value it read: `GITHUB_ACTIONS is defined in this run, as "true", and the documents' leg refuses a run where it is defined (the probe of issue #1365).` That matches what H1 asks of the case.

The crafter of the fix pass in #72's run reads this when it removes the refusal. So does the person who reads the failed `check`.

**The existing documents-leg cases no longer read the run's own `GITHUB_ACTIONS`.** `check()` in `apps/desktop/test/documents-check.test.ts` removes the variable from the environment it passes, then adds the variables a case gives it. Without that, every case of the group would fail on GitHub's runner on the refusal, not on what the case names. Other files run `scripts/gate.mjs` with the run's environment, `apps/desktop/test/repository-gate.test.ts` among them. Those would also meet the refusal on a runner that runs the suite. On a pull request into `release/v0.9.0` no runner runs the suite (G1). The build does not change those files.

**The choice from the `left to the build` row:** the case's name is `fails where GITHUB_ACTIONS is defined, whatever its value, and names the value it read`. Its message is `GITHUB_ACTIONS is defined in this run, as <value as JSON>, and the probe of issue #1365 fails wherever it is defined`. vitest adds `: expected '<value>' to be undefined` after the message.

**`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed `unreached	file	apps/desktop/test/github-runner-probe.test.ts` and exited 0.** The probe imports nothing outside `apps/desktop/test` and reads only its own process's environment, as *Scope* item 1 asks. The command decides nothing (`docs/testing.md`, the rule on `dead`, `useless` and `duplicate` cases).

The probe case's red is the launcher's own run with the variable set, as the phase's *Verified by* cell names it. It is seen red on `"true"`:

```
GITHUB_ACTIONS=true TMPDIR=<scratch> node scripts/test-in-electron.mjs test/github-runner-probe.test.ts
AssertionError: GITHUB_ACTIONS is defined in this run, as "true", and the probe of issue #1365 fails wherever it is defined: expected 'true' to be undefined
```

The same run exited 1, and its summary line read `Tests  1 failed (1)`. It is seen red on the empty value as well:

```
GITHUB_ACTIONS= TMPDIR=<scratch> node scripts/test-in-electron.mjs test/github-runner-probe.test.ts
AssertionError: GITHUB_ACTIONS is defined in this run, as "", and the probe of issue #1365 fails wherever it is defined: expected '' to be undefined
```

The new documents-leg case is seen red against a break. The break changed `runner !== undefined` to `runner === "never"` in `scripts/documents-check.mjs`, at commit `f481cc9f8`:

```
TMPDIR=<scratch> node scripts/test-in-electron.mjs test/documents-check.test.ts
      Tests  1 failed | 7 passed (8)
```

The failing case was `refuses a run whose environment defines GITHUB_ACTIONS, whatever its value, and names the value it read`. One `Edit` undid the break, and `git -C <worktree> diff --quiet -- scripts/documents-check.mjs` exited 0.

The leg run by hand at the repository's top, at `f481cc9f8`:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

```
GITHUB_ACTIONS=true node scripts/documents-check.mjs
GITHUB_ACTIONS is defined in this run, as "true", and the documents' leg refuses a run where it is defined (the probe of issue #1365).
```

The first exited 0 and the second exited 1.

The suite commands at the phase boundary ran in `apps/desktop` at `f481cc9f8`, without `GITHUB_ACTIONS`. The set is what `node apps/desktop/scripts/tests-reading.mjs scripts/documents-check.mjs apps/desktop/test/documents-check.test.ts apps/desktop/test/github-runner-probe.test.ts` listed, with `test/layers.test.ts` added because it reads each test file's layer line:

```
TMPDIR=<scratch> node scripts/test-in-electron.mjs test/case-candidates-new.test.ts test/case-candidates.test.ts test/citations.test.ts test/documents-check.test.ts test/file-sizes.test.ts test/gate-course.test.ts test/gate-reruns.test.ts test/github-runner-probe.test.ts test/repository-gate.test.ts test/tests-reading.test.ts test/layers.test.ts
      Tests  124 passed (124)
```

The run exited 0. The typecheck `pnpm run typecheck` in `apps/desktop` exited 0 on the same tree. No heavy command is owed: the change touches no path of the inputs of `test:app`, `screenshots` or `install`.
