# Closing memo: 1796707073-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the test files `node apps/desktop/scripts/tests-reading.mjs` names for the setup and configuration paths the phase changed were not run. Those paths are `apps/desktop/test/pty-guard.ts`, `apps/desktop/test/pty-guard-setup.ts`, `apps/desktop/test/slowed-process.ts`, `apps/desktop/vitest.config.mts` and `apps/desktop/package.json`, and they name all 363 files of the suite. The 45 built-app files that read `apps/desktop/test/built-app.ts`, whose comment alone changed, were not run either. The phase ran the 33 files the other changed paths name, and 5 more (`trail/phases/phase-1.md`). H1 and A2 promise that every case of `logic` and `process` still passes under the guard's new end of a case, and no run of the phase reached the files of those layers outside the 38 it ran. | the orchestrator, by the broad gate's first run, which runs every file; the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| Phase 1, A5: `check`'s `unit` shards run each `daemon` file once, in one shard, under the renamed step "the layers before the built app, shard N of 3". The phase's *Verified by* cell gives this to `check` at the pull request. | the orchestrator, at the pull request's `check` run; the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| Phase 2: A8, a window of this build against a daemon of an earlier build, and the reverse. No run of the phase held two builds. The window's form sends a kind in each creation (`apps/desktop/src/renderer/form.ts`, read), and the built-app files of the form's creation passed against the daemon of this build. | the orchestrator, who reads the form's send at the pull request; no run of two builds is planned |
| Phase 2: the screenshot run, which `Check inputs` selects for the changes under `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`. | the orchestrator; the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| Phase 2: five built-app files the listing names were skipped in the run, `role-session.test.ts`, `screenshots.test.ts`, `pane-session.test.ts`, `launch.test.ts` and `memory.test.ts`. The phase did not read why each skips. | the orchestrator, by the broad gate's run of the layer `app`; the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |

## Not done

- **The push of the phase's commits.** The spawn asked for `git push origin HEAD` after each commit. The crafter did not push, because the agent contract's rule 6 and the plugin's `skills/implement/SKILL.md` leave the push to the orchestrator.
- **`docs/testing.md` and `docs/testing.ko.md` still name three layers in the places `frame/design.md` `## Rule changes` lists.** They are policy, and the settle writes them from those operations (`frame/plan.md`, the paragraph after *Phases*).
- **`apps/desktop/test/fixtures/rerun-unstarted/github.json` keeps the step name "the three layers, shard N of 3".** It records GitHub's payloads of earlier runs, and its case reads only the step `install`.
