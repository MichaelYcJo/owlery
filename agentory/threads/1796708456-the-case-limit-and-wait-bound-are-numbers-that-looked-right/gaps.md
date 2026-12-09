# Closing memo: 1796708456-the-case-limit-and-wait-bound-are-numbers-that-looked-right

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1, A12 on the hosted runner: that A21 of `apps/desktop/test/running-case.test.ts` passes where the late start and its stop are as slow as in the runs `frame/design.md` G12 read. The runs of the phase passed on the owner's Mac, where the late stop ended well within the old bound, so no run of the phase met the slow stop that failed on GitHub's runner. The run needs GitHub's macOS runner, which the build's machine lacks. | the orchestrator, from the `app` job of the pull request's `check`, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* places that run |
| Phase 1, A12's two branches for a hang: a stop that does not end, which the stop's own bound ends, and a start that does not return, where the wait runs out naming the late start's stop before the case's limit and the fixture run's timeout. No run of the phase made the start or the stop hang, so each stands on the derivation in `apps/desktop/test/running-case.test.ts`, which A13 has review read. | the proofer of the first review round, reading each derived bound against `frame/design.md` G15 |
| Phase 1, `frame/design.md` `## Rule changes`: the operations on `docs/testing.md` *Waits* and `docs/testing.ko.md` *기다림* are a promise that a later act applies first. The settle after the release writes them, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |
| Phase 1: the whole suite, the lint and the typecheck across the repository at the work item's head. The phase ran the files the listing names, slowed and at full speed, and `pnpm run typecheck` in `apps/desktop` (`trail/phases/phase-1.md`). | the orchestrator's broad gate |

## Not done

nothing
