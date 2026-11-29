# Review round 4: 1795904036-the-built-app-layer-is-measured-and-cut

```iadd
target: 678f5d59 against origin/release/v0.2.2
```

This is a finding round on a new range after the inspection that cleared `977990c0`, so its target takes the finding round's form, `<sha> against <base>`, and not the verifying form `<sha>, fixes <a>..<b>`: round 3 opened no finding, so no close stands for this round to answer, and the range holds no fix pass of a round. The base `origin/release/v0.2.2` resolves to `647b901e`, which HEAD descends from. The code this round reviewed is `git diff 977990c0..678f5d59`, five commits and no merge of the base: `cfbee171`, the inspector's second verdict in `inspection.md`; `68f8ddbc`, which gives the role bundle's build case `{ timeout: 30_000 }` and a comment, `apps/desktop/test/role-bundle.test.ts:392-394`; `1702c195` and `5ca2a71b`, the departure in `trail/phases/phase-1.md:59-73` and the row of `gaps.md:9`; and `678f5d59`, the row of `frame/plan.md:62`. No file under `apps/desktop/src` changed. The round worked in the branch's worktree, as the caller named it, and changed no file there but this record.

At `678f5d59` the round read `routing.md`, `frame/questions.md`, `frame/plan.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/rounds/round-3.md` whole, and `frame/design.md` and `trail/phases/phase-1.md` at the lines that state the bundle case, its builds or its bound (`grep -n -i "bundle\|bound\|timeout"` over them, executed). No `pr.<lang>.md` stands, since both language keys of `agentory/config.json` read English. The repository declares no `agentory/parity.json`. Carried from round 3 and not re-established: the handlers `handedBeforeKey` rests on, `freePort`'s allocation, and phase 3's figures, none of them in the range.

## Findings

### 1. Phase 1's departure says the case's two builds were moved out of a `beforeAll`, where the base held one build there and the other in the case already

```iadd
severity: should
location: `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/trail/phases/phase-1.md:59`, `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/trail/phases/phase-1.md:61`
evidence: executed `git show 647b901e:apps/desktop/test/role-bundle.test.ts | sed -n 384,402p`; `git grep -n -F 'from a `beforeAll`' -- agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut`; read `frame/plan.md:8`
```

Why it matters: the departure is the inspector's ground for the bound, and its first sentence misstates what phase 1 changed. `phase-1.md:59` says "Phase 1 moved the case's two builds from a `beforeAll` with a bound of 60 s into the case's body". At the base, `role-bundle.test.ts:387` held one build, `beforeAll(() => buildApp(), 60_000)`, which the file's daemon cases also read, and the case itself held the second, `buildApp()` at `:399`, under the default bound already. `frame/plan.md:8` says the same: "`role-bundle.test.ts:399` calls it in a case whose fact is the build". So phase 1 moved one build into the case and doubled the case's own build work, and the alternative `:61` rejects, "A first build in the describe's `beforeAll` would leave one build in the case … under a bound of 5 s", is the base's own shape, which the record does not say. The search on the sentence's words printed `phase-1.md:59` alone. It is a sample under contract rules 12 and 19, and a statement in other words escapes it; `gaps.md:9`, `frame/plan.md:62` and the comment at `role-bundle.test.ts:394` say "two builds" of the case at the target, which holds.

```markdown
**A departure the pull request's run found: the bundle case needs a bound of its own.** At `647b901e` the describe's `beforeAll` built `dist/` with a bound of 60 s and the case built it again under vitest's default bound of 5 s. Phase 1 moved the first build into the case's body, into a folder of the case's own, so the case makes both, and left it under the default bound.
```

and in `:61`, after "A first build in the describe's `beforeAll` would leave one build in the case, about 2.65 s on the runner, under a bound of 5 s, which is less than twice what it takes.":

```markdown
That is the shape of the base, which no run on the runner timed out.
```

The second sentence states that the base's shape passed on the runner; where the fix pass cannot read a passing `check` run at the base for it, it writes "That is the shape of the base." alone.

```iadd
verdict: fixed 387356d6
location: `agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/trail/phases/phase-1.md:59-61`
answer: The orchestrator's `387356d6` applies the round's sentence to `:59` and says at `:61` that the rejected `beforeAll` is the base's shape. Only the work item's records change, so the inspector is the first reader of this fix.
```

## Confirmations

What matched: the bound of 30 s is grounded (read and executed). The case's body is synchronous: it calls `buildInto`, an `execFileSync` (`apps/desktop/test/built-app.ts:38-41`), twice, then reads files (`role-bundle.test.ts:392-419`). Vitest 4.1.12 sets its timer and, where a synchronous body returns past the bound, rejects at return (`@vitest/runner` `dist/chunk-artifact.js:2291`, read in the main checkout's `node_modules`), so the bound cannot cut a hang of the builds and only fails a case that finished slow. 30 s is about 5.7 times the runner's 5306 ms, and it is the bound of the file's daemon cases, `role-bundle.test.ts:514` and `:561`. The phase record says each of these, and `gaps.md:9` hands the runner's answer to the next `check` run with the case's time, which is where it can be read.

What matched: no other case builds under a default bound (executed, `git grep -n "buildInto\|buildApp\b\|buildApp(" -- apps/desktop` at the target). The callers are the `app` project's `globalSetup` (`test/app-build.ts:11`), outside any case; `launch.test.ts:158`, in a `beforeAll` of 120 s; `launch.ts:206`, inside `launchOnce`, which the cases at `launch.test.ts:170` and `:180` call under 600 s; `role-bundle.test.ts:397` and `:402`, the case under review; and three fixture lines of `layers.test.ts:94-120`, whose `buildApp` the guard `appLayerOnly` stops before it builds (`built-app.ts:44-46`). This matches the class paragraph of `phase-1.md:63`. Outside `build.mjs`, `git grep -n "build\.mjs\|esbuild"` over `apps/desktop/test` and `apps/desktop/scripts` printed the esbuild bundles of `scripts/settle.mjs`, `package.mjs` and `verify-package.mjs`. Of these only `settle.mjs` runs in a case, `settle.test.ts:83`, a `process` file under that layer's `testTimeout: 20_000` (`vitest.config.mts:30`), which the range does not touch and which builds one script, not the app. The list is the callers of the one build function and the build tool's name, a sample under contract rule 12 for builds reached another way, such as a spawned package script.

What matched: the records say what the tree holds, but for finding 1. `gaps.md:9`'s figures, 5306 ms on the runner and 373 ms to 470 ms here, match `phase-1.md:59` and its table at `:69-71`. `frame/plan.md:62` names round 4, the broad gate and the inspector as owed, which `skills/core/SKILL.md` *Judgment is not licence to skip a party* gives a change of test code after an inspection. The comment at `role-bundle.test.ts:394` states the runner's 5.3 s and the 180 ms median build of `phase-1.md:49`. `changelog.md` and `pr.md` state nothing the range changed, and the bound changes nothing a person sees, so neither owes a line. This round's run of the file passed, the case in 393 ms (executed, *Probes*).

Two things this round opens no finding for. The comment's citation "(issue #376's phase 1)" names a record the settle removes; the issue and git keep it, and `apps/desktop/measurements/built-app-launch.md` *A launch* holds a dated median build of its own, 143 ms. And `phase-1.md:65` writes the session's scratchpad as a real absolute path where `:5` defines `<scratch>` for it; other work items' records hold the same path, and the repository runs no scan of tracked files that refuses it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the case passes under 30 s on GitHub's macOS runner, and in how long | `gaps.md:9`, `.github/workflows/check.yml` | the orchestrator, from the pull request's next `check` run |
| The suite, the typecheck and the documents' leg, which this round did not run, under contract rule 2 and the caller's instruction; the suite stands `unverified` | `node scripts/gate.mjs` | the orchestrator, at the broad gate |

## Probes

No probe file was written. The round ran the file the caller named, once and alone, from `apps/desktop` in the worktree, with `OWLERY_BACKGROUND=1` and `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, as `/Users/x/Documents/GitHub/owlery/node_modules/.pnpm/electron@45.3.3/node_modules/electron/dist/Electron.app/Contents/MacOS`. Its log is `<scratchpad>/1795904036-the-built-app-layer-is-measured-and-cut/round-4/role-bundle.log`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/role-bundle.test.ts` | exit 0: 1 file, 23 passed, 4.10 s; the case "is the bundle of the tree at dist/bundle…" took 393 ms. Load 3.26 before and 3.40 after |
