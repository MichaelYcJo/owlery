# Closing memo: 1795938782-load-flaky-cases-find-their-causes

## Not verified

| Item | Who must answer |
|---|---|
| closed The typecheck (`pnpm --filter @owlery/desktop run typecheck`) of the files phases 1 to 4 change: no phase ran it, since only its project-wide form exists | answered by the orchestrator's broad gate, `trail/gate.md` `run: 4cbdd0fd against cad8c3c3`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #452's green `check` at its merge `c60416ab`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |
| closed The suites `pnpm --filter @owlery/desktop run test:unit` and `test:app` over the files phases 1 to 4 change: each phase ran its files one command at a time, and no suite. `docs/testing.md` asks a phase that changed what the built app is built from, as phase 1 did, to run `test:app` at its end, and the spawn and contract rule 2 leave that run to the orchestrator | answered by the orchestrator's broad gate, `trail/gate.md` `run: 4cbdd0fd against cad8c3c3`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #452's green `check` at its merge `c60416ab`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |
| closed Whether the daemon's stop line holds in ten runner runs in a row, as #441 asks | re-homed to #441, whose *Done when* asks those ten runner runs. |
| closed Whether the 30 s bounds of the built app's end and of a creation's view hold in ten broad gates and ten runner runs in a row, as #440, #443 and #444 ask | re-homed to #440, #443 and #444, whose *Done when* each ask those runs of their own case. |
| closed Whether a creation from an issue that misses on the runner stalled in the daemon or its answer did not reach the window: the miss message now says whether the creation went past its record's commit, and no runner run has missed with it | re-homed to #440, which finds the cause of the creation from an issue that missed on the hosted runner. |
| closed Whether `BuiltApp#stop` takes past 10 s under load and within 30 s: the cases print no time of the stop, and the one loaded run of phase 3 passed with cases of 12 to 13 s | re-homed to #444, which finds why built-app cases find a process of the app alive after `app.stop()` under load, beside #451, which names why the main process gets almost no CPU after SIGTERM. |
| closed The first broad gate at `4cbdd0fd` failed `test/theme-controls.test.ts`'s case of the rename field while another client adds an account, on its 15 s wait, at a load of 9 to 17; the file passed alone right after, 11 of 11, and the next gate passed. This work changes only the file's `afterAll` bound | re-homed to #448, whose section *Readings of 2026-11-29, later* holds this failure of `test/theme-controls.test.ts`. |

## Not done

- **The second loaded run of phase 3.** The plan allows two. Another work's suite started during the first run's second file, and the crafter took no run beside it. The first run passed 37 of 37 cases at loads up to 240.
- **The files that read `test/built-app.ts` and call nothing phase 4 changed were not run again at phase 4's close.** Phase 4 changed `LEFT_OPEN` alone in that file. The files whose `afterEach` calls it ran, and the rest ran at phase 3's close (`trail/phases/phase-4.md`).
