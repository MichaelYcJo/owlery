# Closing memo: 1796540322-built-app-cases-keep-failing-on-the-hosted-runner

## Not verified

| Item | Who must answer |
|---|---|
| The broad gate, `node scripts/gate.mjs`: the whole suite, the repository-wide lint and the typecheck, over phase 1's tree. Contract rule 2 gives it to the orchestrator, and no agent runs it. | the orchestrator, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| Each built-app file passes under `OWLERY_TEST_SLOW=1` (scenario A12). Phase 1 changed `apps/desktop/test/built-app.ts`, which every built-app file imports, so the gate's slowed run of phase 1's tree runs each built-app file that `node apps/desktop/scripts/tests-reading.mjs` lists for that path. Phase 1 ran slowed only `slowed-page.test.ts`, whose first group starts the app under the variable, `line-comments-view.test.ts`, which passed, and the copy of it from before #964's fix, which failed as the phase record states. Phases 2 and 3 move the presses and the waits these files rely on, so a slowed run of the layer before they land can fail cases that phase 3 changes. | the orchestrator, at the broad gate that `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives it, after phase 3; phase 2's `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 pnpm run test:app` reads it first |

## Not done

- `apps/desktop/test/built-app-navigation.test.ts` now puts back `runRate()` after its slow page's case (*Scope* item 7), and no case pins that put-back: at full speed `runRate()` is 1, the value the line held before, and under the variable nothing after the case reads the page's rate. A case that read the rate after the slow page's case would read a value through the timing of a busy loop, as `slowed-page.test.ts` does, for one line of a teardown. The proofer reads the line.
- `scripts/gate-slowed.mjs` gives a run that could not start the exit code 1 and says so. Its case removes the stand-in for `pnpm` during the suite's run and leaves `/usr/bin` and `/bin` alone on `PATH` after it, so the case rests on no `pnpm` standing in those two folders. On macOS they stand on the system's read-only volume, and the job `unit` of `.github/workflows/check.yml`, which runs the layer `process`, runs on `macos-latest` and installs `pnpm` through `pnpm/action-setup`.
