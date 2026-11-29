# Closing memo: 1795904036-the-built-app-layer-is-measured-and-cut

## Not verified

| Item | Who must answer |
|---|---|
| That in a whole run no built-app file starts before the three other layers end, under `sequence: { groupOrder: 1 }`. Phase 1 ran the `app` project alone, so no run of it had the other layers in it | the orchestrator, from the JSON report of its whole run (`design.md` S2) |
| That `check`'s `app` job passes with three built-app files at once on GitHub's 3-core macOS runner, and in how long | the orchestrator, from the pull request's `check` run (`questions.md` Q2) |
| That the runs a variable of their own starts still build: `pnpm run measure:memory`, `pnpm run korean:typed`, `pnpm run pane:run`, `pnpm run role:run` and `pnpm run screenshots`. Phase 1 removed each one's own build and ran none of them. Each runs in the `app` project, whose global setup built `dist/` in each `app` run phase 1 made (read) | the orchestrator, or the person who runs each command next |
| The whole suite, the typecheck of `apps/desktop` and the documents' leg, which `node scripts/gate.mjs` runs | the orchestrator, at the broad gate |
| closed why one run of `terminal-basics.test.ts` alone at `bf5c15d1` ran past 400 s, when six others passed in 53 to 55 s | a failed case that leaves another screen in front failed each later case at its bound: one early failure made 23 failures and 229.5 s at `bfe53817`, and 2 failures and 52 s at `62023b76`, whose `afterEach` puts the first work item's view back (`trail/phases/phase-2.md` *Fix pass 1*, executed) |
| closed whether A5, "leaves with its pane…", misses its click on the first tile now and then | it did once in seven runs at `bfe53817`: the first tile's screen keeps the stage's width for a frame or two, and its middle is the tile's scroll bar. At `62023b76` A5 waits for the screen to fit its tile, and passed in eight runs alone in a row and one beside two files (`trail/phases/phase-2.md` *Fix pass 1*, executed) |
| Which case failed first in phase 2's run that passed 400 s. Its log holds no case's line, and no run of *Fix pass 1* failed that way by itself, so the run's own failure is not known (`trail/phases/phase-2.md` *Fix pass 1*) | the orchestrator, from phase 3's `test:app` runs and its whole run, each read for a failure of `terminal-basics`, with the case and the line it names |
| Why the card case once missed "the card of the address, again" at line 983, after the two moves of `movesInOneTask`. It failed in one run of *Fix pass 1* and in no other, and the run gives no cause | the orchestrator, from the same runs |

## Not done

`DebugSession` in `apps/desktop/test/built-app.ts` settles no pending call when its socket closes, so a built-app file whose page session is lost waits out the bound of each later case and hook. That is a second way a run could pass 400 s with no case line. *Fix pass 1* left it as it is: the class it opens is every built-app file, not `terminal-basics`, and no run lost the session. It is a follow-up for `agentory/follow-up.md`.
