# Phase 2: 1797457426-usage-window-forecast

## What this phase found

**The frame holds, and phase 2 is built to it as written.** The frame's account of the tree was read against HEAD before the build. The row of *Judgments of the run* that opens with "Which frame statement this corrects:" moves #1101's merge before this work item's, and touches nothing phase 2 builds. `apps/desktop/src/renderer/usage.ts` draws a window's `says` as it is given (G8), so the forecast needed no change there: the words stand in `apps/desktop/src/renderer/view/usage.ts` alone. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Choice from `frame/plan.md` *Alternatives considered* row 18: the words and the element.** The forecast is a clause of the window's own `.window-says` line, after "resets in ...": `would reach its limit at 14:30 by the rate since the value at 09:10`, and `would have reached its limit at 14:30 by the rate since the value at 09:10` where the time has passed by the window's clock. A time on another day than the window's clock reads `at 14:30 on 2026-12-18`, as the hold's sentence writes it. A window shows the clause where its forecast has a time before the forecast's reset, the forecast's reset and the value's reset are both after the clock, the forecast's share is below 1 and the value's status is not `reached` (S11, S12). Phase 3's view of `apps/desktop/test/screenshots-usage.ts` waits for the text `would reach its limit` in the 5-hour window's `.window-says`. Grounds: the line already holds each window's clauses, so the page, the tab order and the screen reader's reading are unchanged, and the row stays one line. Judged against `frame/design.md` S11.

**Choice from row 19: the daemon's form of a clock time moved to `apps/desktop/src/shared/protocol-accounts.ts#timeWords`.** The window imports no module of `apps/desktop/src/daemon/` (G8), and a copy would let the two sentences differ in how they write a day. The unit moved with its case (`apps/desktop/test/usage-hold.test.ts`, the case opening "says a time on the day of the daemon's clock"), which now imports it from the new place, and so did the two files that call it, `apps/desktop/test/chain-usage-hold.test.ts` and `apps/desktop/test/daemon-usage-hold.test.ts`. `git grep -n "timeWords"` at HEAD finds no import of the old place. No comment cites the unit at its old path (`apps/desktop/test/citations.test.ts` passed in the wide run below).

**Choice from row 20: no place outside the policy root states a window's row beyond those the frame names and the phase changed.** `git grep -n "UsageWindow\|windowRows" -- apps/desktop/src` at HEAD lists the type and the function of `apps/desktop/src/renderer/view/usage.ts` and the drawing of `apps/desktop/src/renderer/usage.ts`, which draws a row's `says` as given. The comment over `UsageWindow` now names the forecast among the row's words. The comment on `Account.forecasts` and the form of `WindowForecast` stand as phase 1 wrote them. The proofer reads the two comments.

**Gap of the frame, filled: `scripts/suite-reads.mjs` names the new document case.** The case of `apps/desktop/test/usage-forecast.test.ts` that reads `docs/architecture.md` through `ownPath` threw, because `PATH_READERS` of `scripts/suite-reads.mjs` did not name that file among the readers of the document. The frame names neither file. The phase added the file to the readers of `docs/architecture.md` there. The listing `node apps/desktop/scripts/tests-reading.mjs` prints now names `apps/desktop/test/usage-forecast.test.ts` for a change of that document, and the proofer reads the entry. Judged against `docs/testing.md` *The runs of a work item*, which has each such reach named in that map.

**Departure from the plan's phase split, none, and one operation left to phase 3.** The operation on `docs/design.md` *A pull request that changes the window carries its screenshots* and its Korean twin states a scene that holds the values since the reset. The scene gains them in phase 3, so the operation is written there, as `frame/plan.md` *Phases* row 3 gives it. The operations of phase 2 stand in the tree: the new paragraph of `docs/architecture.md` *Reading usage limits* and of `docs/architecture.ko.md` *사용량 읽기*, placed before the paragraph on a person's press as its text says "by the rule below", and the sentence of the row "The usage panel" in `docs/design.md` and `docs/design.ko.md`. The operations on *State lives in three places* were written in phase 1.

**The real path of the issue's second *Done when* item ran as an `app`-layer case.** The case of `apps/desktop/test/usage-panel.test.ts` that opens "lists in its panel the account in front first" starts the built app on a run folder whose `accounts.json` holds, for the account "Work", a history of its 5-hour window whose forecast falls before its reset and of its weekly window whose forecast falls after it. It opens the panel and reads, from the page, the forecast's words in the first row and none in the second. The daemon reads the file and sends the forecasts, so the case runs the product's own entry point. Its clock is the machine's, and its pattern accepts a day on either side of the clock times. The third item's real path is the case of `apps/desktop/test/usage-forecast.test.ts` opening "states the forecast in the section Reading usage limits".

**`seen red` claims.** The new cases of `apps/desktop/test/view-usage.test.ts` and the changed case of `apps/desktop/test/usage-panel.test.ts` were shown red against the view as it stood before the change:

```
agentic red --timeout 1500 --from 9b3a60647 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-usage.test.ts test/usage-panel.test.ts" src/renderer/view/usage.ts
agentic red: red (exit 1 with the paths as 9b3a60647 holds them, exit 0 at HEAD 610c3b834; 0 of 1 paths did not stand at 9b3a60647, and 0 files of HEAD's were taken out; 73.7s)
```

The case of `apps/desktop/test/usage-forecast.test.ts` that reads the document was shown red with the paragraph it pins absent, `docs/architecture.md` as `9b3a60647` holds it:

```
agentic red --timeout 1500 --from 9b3a60647 --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/usage-forecast.test.ts" docs/architecture.md
agentic red: red (exit 1 with the paths as 9b3a60647 holds them, exit 0 at HEAD 610c3b834; 0 of 1 paths did not stand at 9b3a60647, and 0 files of HEAD's were taken out; 2.3s)
```

**Mutation claims.** In each command below `<scratch>` is the crafter's scratch folder of this phase. The unit the phase adds, `apps/desktop/src/renderer/view/usage.ts#forecastWords` with its call in `windowRows` and the read of `account.forecasts`, was broken ten ways, one for each guard of S11 and S12, the choice of verb, the window's match, the time the rate was read from and the read of the field. Each mutant turned `test/view-usage.test.ts` red. A first run of the batch gave no verdict, since the file's baseline waited for the machine's turn past 300 s, and it ran again with a longer bound:

```
agentic mutate src/renderer/view/usage.ts --timeout 1500 --replace "forecast.reachesAt >= forecast.resetsAt" "forecast.reachesAt > forecast.resetsAt" --replace "forecast === undefined || forecast.reachesAt === null ||" "forecast === undefined ||" --replace "hasReset(limit, now) || forecast.resetsAt <= now ||" "forecast.resetsAt <= now ||" --replace "|| forecast.resetsAt <= now || forecast.used" "|| forecast.used" --replace "forecast.used >= 1 ||" "" --replace "|| limit.status === \"reached\") return null;" ") return null;" --replace "item.window === limit.window" "true" --replace "forecast.reachesAt <= now ? \"would have reached\" : \"would reach\"" "forecast.reachesAt <= now ? \"would reach\" : \"would have reached\"" --replace "timeWords(forecast.from, now)" "timeWords(forecast.at, now)" --replace "account.forecasts ?? []" "[]" --tests "node scripts/test-in-electron.mjs test/view-usage.test.ts --bail 1" --out "<scratch>/mut-view"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (880.2s)
```

The seams the phase touches are the moved `apps/desktop/src/shared/protocol-accounts.ts#timeWords`, which the hold and the panel both call, and the daemon's send of the forecasts to the window, `apps/desktop/src/daemon/accounts.ts#AccountStore.listed`'s call of `forecastsOf`. The sentences of the first seam were broken two ways under the case of `apps/desktop/test/usage-hold.test.ts` that opens "says a time on the day of the daemon's clock", on the side of the hold; the panel's side stands in the mutants above, which read `timeWords` through the view's words:

```
agentic mutate src/shared/protocol-accounts.ts --timeout 1500 --replace "return sameDay ? clock :" "return clock;" --replace "twoDigits(when.getMinutes())" "twoDigits(when.getHours())" --tests "node scripts/test-in-electron.mjs test/usage-hold.test.ts --bail 1" --out "<scratch>/mut-shared"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.3s)
```

The daemon's send, broken under the built-app case on the window's side of the seam:

```
agentic mutate src/daemon/accounts.ts --timeout 1500 --replace "forecasts: forecastsOf(kept, history) })" "forecasts: [] })" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts --bail 1" --out "<scratch>/mut-seam"
red: the cases failed against the mutation (exit 1) (9.3s)
```

**The phase's runs, at commit `610c3b834`.** Each ran in `apps/desktop` under the stripped environment, `<paths>` being the paths `git diff --name-only 9b3a60647 HEAD` printed that are no record of the work item. The listing printed 546 files, 57 of the layer `app` and 489 of the others, since `apps/desktop/src/shared/protocol-accounts.ts` stands in the import graph of most files. `node scripts/test-in-electron.mjs` ran the 489 and `test:app` the 57.

```
xargs node apps/desktop/scripts/tests-reading.mjs < <paths file>
(exit 0, 546 lines)
node scripts/test-in-electron.mjs <the 489 files>
      Tests  1 failed | 6097 passed | 5 skipped (6103)
node scripts/test-in-electron.mjs test/chain-pull-request.test.ts
      Tests  25 passed (25)
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts
      Tests  6 passed (6)
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  371 passed | 13 skipped (384)
pnpm run typecheck
(exit 0)
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The one failure of the wide run was the case of `apps/desktop/test/chain-pull-request.test.ts` that opens "keeps the pull request the stage stored while a read of the watch asked gh, and the stage's short wait". The file passed all 25 cases alone at the same commit. The case reads a pull request watch and the stage's short wait, and nothing it reads is a usage value, a forecast or a time written for the panel, and the run waited 699 s for the machine's slots in the rerun, so the machine was loaded. It failed in one run of two, and the phase did not chase it, as `agents/crafter.md` *The broad gate is not yours, and its label is* has a builder do. `test/work-item-form.test.ts`, which failed once in phase 1, passed in this phase's batch of the built-app files.

**The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was made.**
