# Closing memo: 1795904036-the-built-app-layer-is-measured-and-cut

## Not verified

| Item | Who must answer |
|---|---|
| That in a whole run no built-app file starts before the three other layers end, under `sequence: { groupOrder: 1 }`. Phase 1 ran the `app` project alone, so no run of it had the other layers in it | the orchestrator, from the JSON report of its whole run (`design.md` S2) |
| That `check`'s `app` job passes with three built-app files at once on GitHub's 3-core macOS runner, and in how long | the orchestrator, from the pull request's `check` run (`questions.md` Q2) |
| That the runs a variable of their own starts still build: `pnpm run measure:memory`, `pnpm run korean:typed`, `pnpm run pane:run`, `pnpm run role:run` and `pnpm run screenshots`. Phase 1 removed each one's own build and ran none of them. Each runs in the `app` project, whose global setup built `dist/` in each `app` run phase 1 made (read) | the orchestrator, or the person who runs each command next |
| The whole suite, the typecheck of `apps/desktop` and the documents' leg, which `node scripts/gate.mjs` runs | the orchestrator, at the broad gate |
| Why one run of `terminal-basics.test.ts` alone at `bf5c15d1` ran past 400 s, when six others passed in 53 to 55 s. Its reporter printed no case's line, so the run gives no place (`trail/phases/phase-2.md`) | the orchestrator, from phase 3's `test:app` runs and its whole run, each read for a failure of `terminal-basics`, with the case and the line it names |
| Whether A5, "leaves with its pane…", misses its click on the first tile now and then: once, in a run against a mutant at `df9b3f4a`, its click landed on `div.slider`. No run of the tree as it is failed it | the orchestrator, from the same runs |

## Not done

nothing
