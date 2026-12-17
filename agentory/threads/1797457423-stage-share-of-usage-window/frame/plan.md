# Implementation Plan: a stage's cost says what share of the account's usage window it spent (#1101)

## Technical context

The tree as read at `65f461e14`.

- `apps/desktop/src/daemon/daemon-role-sessions.ts`: a headless session's events, its `limit` events among them, and the ledger entry it writes when it ends (G1, G5).
- `apps/desktop/src/daemon/adapters/adapter.ts`, `apps/desktop/src/daemon/adapters/claude.ts` and `apps/desktop/src/daemon/adapters/fake.ts`: the `limit` event, how the Claude adapter reads it from the stream, and how the fake adapter reports it (G2, G4, G5).
- `apps/desktop/src/shared/protocol-ledger.ts` and `apps/desktop/src/daemon/ledger.ts`: the entry's fields and how a line is read (G1, G8).
- `apps/desktop/src/daemon/accounts.ts`: the account store, which this work reads nothing from and leaves as it stands (G1).
- `apps/desktop/src/shared/inspection-sheet.ts`, `apps/desktop/src/renderer/sheet.ts`, `apps/desktop/src/renderer/index.html` and `apps/desktop/src/daemon/github.ts`: the sheet's columns, its cells in the window and in the body's table, and the grid that lays them out (G7).
- `apps/desktop/src/shared/protocol-accounts.ts`: `windowWords` and `shareWords` (G7).
- `apps/desktop/test/screenshots-scene.ts` and `apps/desktop/test/screenshots-app.ts`: the finished work item's ledger entries in the scene (G10).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. A stage's windows are read from the first and the last value its own session handed over (H1) | A window that moved less than one step of the CLI's share during the stage shows "under 1%" (S2), and a stage that ran beside other sessions of the account counts their use too (S10). | chosen: the session's own values arrive while the stage runs, so none is older than the stage, and the CLI hands a new one each time the values move (G2, G3), so the last one stands within one step of the stage's end. |
| 1b. The account's kept value at the stage's start against its kept value at the stage's end | The kept value at the start is the last any session handed over, which can be hours old, so the rise counts everything spent since then; where it came from the previous stage's session, it counts that stage's use in this one. | rejected |
| 1c. The stage's first value against the next value of the account that arrives after the stage ended, from whichever session hands it over next | The line is written once when the stage ends (`docs/architecture.md` *State lives in three places*), so the rise would need a second write of the line or a history of values, and the next value counts what other sessions spent until it came. | rejected |
| 1d. The share estimated from the stage's cost against a capacity in dollars, derived from the account's rises and its ledger's costs | A person's terminal sessions add to the window and never to the ledger, so the capacity is overstated by their use, and the number looks exact while it is a guess. | rejected |
| 1e. The share read through the CLI's `get_usage` control request at the stage's start and its end | The published types call the request experimental and say its shape may change, and it reads the CLI's usage endpoint, which `docs/architecture.md` *Reading usage limits* weighs and declines among the ways to read usage, so taking it is a rule change beyond this issue's "read with #73's limit values". | rejected: a follow-up issue (`frame/design.md` *What the daemon could do beyond the issue*) |
| 2. The daemon judges the windows when the stage ends and writes them into the stage's entry, as the first and last share of each window with its reset time (H1) | A reader that wants every value of the stage, as a forecast's rate would, finds two of them. | chosen: the ledger's line is appended once and never rewritten, and the premise that keeps that structure holds, checked: the stage's own session hands over its values before it ends (G3), so nothing arrives later that the line would need. |
| 2b. The ledger's entry is rewritten once a later value of the account arrives, so its share ends at that value | A rewrite of `ledger.jsonl` can lose an entry that an append wrote, which the ledger's rule that nothing rewrites a line keeps out (`docs/architecture.md` *State lives in three places*). | rejected |
| 2c. The entry keeps every value the session handed over, and the sheet judges the windows | The sheet repeats a judgment the daemon can make once, and a window of one build and a body of another could judge one line apart. | rejected |
| 2d. The entry keeps the rise alone, with no first or last share | A later reader, such as the threshold of *What the daemon could do beyond the issue*, cannot tell how full the window stood when the stage ran. | rejected |
| 3. The judgment of a stage's windows is a module of its own, `apps/desktop/src/daemon/stage-windows.ts`, and the session's keeping of its values stays in `apps/desktop/src/daemon/daemon-role-sessions.ts` | The role sessions' file grows by the values a session keeps and the field of its entry. | chosen: a session's events and its entry are that file's subject, and the sum of its `used` events stands there the same way; which windows count is a judgment of its own (*Scope* item 2). |
| 3b. The role sessions' file judges the windows itself | The file, at 678 lines (G9), takes a second subject: the reset, the fall and the order of windows. | rejected |
| 4. The sheet shows the rise in a column "Limit used" after "Cost", in the window and in the body's table (H2) | The window's line grows one column wider. | chosen: the issue asks for the share beside the stage's cost, and one column of `STAGE_COLUMNS` reaches the window and the body alike (G7). |
| 4b. The rise inside the cost's cell | One cell then holds a dollar amount and a share of another measure, and a reader of the body's table reads them as one figure. | rejected |
| 4c. The rise on the line's second row, beside the session's account | The body's table has no second row, so the pull request would not show it. | rejected |
| 5. A rise that rounds to 0% reads "under 1%" | A stage that spent nothing of the window reads "under 1%" too. | chosen: it is true whatever the step in which the CLI gives the share (G4, Q2), as the sheet's "under $0.01" is true of a cost below a cent. |
| 5b. The rise with one decimal | The stream may give the share in whole percents (G4), and a decimal would claim a precision the value does not hold. | rejected |
| 5c. "0%" for a rise that rounds to 0% | It reads as a stage that spent nothing. | rejected |
| 6. A stage that shared its account with other sessions shows its window's rise, and the sheet's sentence says every session under the account adds to it (S10) | A stage that ran beside a long one shows a rise most of which was the other's. | chosen until `frame/questions.md` Q1 is answered: the daemon sees none of the person's terminal sessions (G6), so every rise is an upper bound of the stage's own, and one sentence says so for all of them. |
| 6b. A mark "up to" on a stage that ran beside another of the daemon's headless sessions under the account | A pane's or a terminal's session under the account adds unseen, so a rise without the mark is an upper bound as well, and the mark splits rises that are the same kind. | rejected |
| 6c. No share where another session of the account overlapped the stage | The daemon runs several sessions under one account at once (G6), so most stages would show none. | rejected |
| 6d. The rise apportioned among the overlapping sessions by their tokens | It needs each session's use over time, and the window weighs the tokens of models in a way nothing publishes. | rejected |
| 7. The values each window of the scene's entries carries | | left to the build: the shots are read against `docs/design.md`, whose paragraph asks for one stage at a whole percent or more and another under one, and no program reads the numbers. |
| 8. The words of the sentence under the sums | | left to the build: `docs/design.md` *Components and their states* states what it says (`## Rule changes`), and no program reads its words. |
| 9. How a session keeps its values while it runs, every value or the first and last of each window | | left to the build: H1 fixes what the entry holds, and nothing reads a running session's values but the entry it writes. |
| 10. How the grid of `#back .back-chain` takes the seventh column | | left to the build: no program reads the grid, and phase 3's shots and `docs/design.md` *Components and their states* hold what a person sees. |

No other choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A stage's ledger entry keeps how far each usage window of its account rose while the stage ran, read from the values its own session handed over. *Scope* items 1, 2 and 3; H1. Writes the operations on `docs/architecture.md` *State lives in three places*, the two on *Reading usage limits* that change its table and its sentence on what has not been read from a real run, and the one on *Measure before building*, with their four on `docs/architecture.ko.md`. | `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` for each file that `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the phase's paths, `test/stage-windows.test.ts`, `test/ledger.test.ts` and `test/daemon-role-sessions-ledger.test.ts` among them; `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-role-sessions-ledger.test.ts` once; `pnpm run typecheck` in `apps/desktop`. Real path of *Done when* item 1's ledger entry under the real CLI: the orchestrator takes it, since it spawns an agent. Within 20 minutes, it starts the app's daemon as `docs/architecture.md` *Measure before building* states, under the machine's subscription login, has one headless role session of a small work item run to its end, and reads that session's line of `ledger.jsonl` in the daemon's run folder: `windows` holds the window the session's `limit` events named, with `from` at most `to` and the reset time they gave. The run proves only that the real stream's values reach the entry; the cases hold the judgment. | `962dd08cb` |
| 2 | H1 | The inspection sheet shows, beside each stage's cost, how far the account's usage window rose while the stage ran, in the window and in the pull request's body, and shows nothing where no value came. *Scope* item 4; H2. Writes the `add` operation on `docs/architecture.md` *Reading usage limits* and the two on `docs/design.md` *Components and their states*, with their three on `docs/architecture.ko.md` and `docs/design.ko.md`. | The same launcher for each file the listing names, `test/inspection-sheet.test.ts`, `test/pull-request-sections.test.ts` and `test/inspection-sheet-view.test.ts` among them; the app-layer file run slowed once; `pnpm run typecheck`. Real path of *Done when* items 1 and 2 on the sheet: a case of `test/inspection-sheet-view.test.ts` that starts the built app on a daemon whose run folder's `ledger.jsonl` holds one entry with `windows` and one with none, and reads the line of the first showing its limit used under "Limit used", the line of the second with that cell empty, and the sentence under the sums. | `c76140a89` |
| 3 | H1, H2 | The pull request's screenshots of the finished work item's sheet with its limit used, in each theme and appearance. *Scope* item 5. Writes the two operations on `docs/design.md` *A pull request that changes the window carries its screenshots* and their two on `docs/design.ko.md` *창을 바꾸는 PR은 스크린샷을 싣습니다*. | `pnpm --filter @owlery/desktop run screenshots`, which `Heavy commands` in `agentory/config.json` names, and `node scripts/test-in-electron.mjs test/screenshots.test.ts test/file-sizes.test.ts` in `apps/desktop`; the shots of the views `finished` and `picked` under the work item's `screenshots/`, read against `docs/design.md` *Components and their states*. Real path of S12: that run. | `b5b2a557c` |

Phases 1 and 2 run on Opus. Phase 3 changes the scene's entries and takes the run, and runs on Sonnet.

## Overlap with the release

Read on 2026-12-17 from `origin` and from the milestone `release: 0.10.0`'s description. The description orders this work first in its track 2, #1257 second, and #1100's frame after #1257's frame is committed. #1257's frame stood committed on its branch that day, and no item of the milestone had merged into the release branch.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1257 | #1257's frame keeps each window's values since its reset in a new module, `apps/desktop/src/daemon/usage-history.ts`, which the account store `apps/desktop/src/daemon/accounts.ts` feeds, and sends forecasts in `apps/desktop/src/shared/protocol-accounts.ts`. This work reads nothing from that store and changes neither file: it reads the `limit` events in `apps/desktop/src/daemon/daemon-role-sessions.ts`, where the call that hands each event to the store stays as it stands, and it imports `windowWords` and `shareWords` from `protocol-accounts.ts` as they stand. Both add a rule to `docs/architecture.md` *Reading usage limits* and to `docs/architecture.ko.md` *사용량 읽기*, and this work also changes that section's sentences on what has not been read from a real run. Both change `apps/desktop/test/screenshots-app.ts`, #1257 for the handed account's values and this work for the finished work item's ledger entries, and both change the paragraphs of `docs/design.md` *A pull request that changes the window carries its screenshots* in both editions, each its own paragraph. | #1101 | The milestone orders this work first in the track. #1257's frame names itself first on the premise that this work reads a stage's share from #1257's history of values; this frame reads it from the stage's own session (*Alternatives considered* row 1), so no code of either stands on the other. Either order then meets only the documents' sections and the scene's file, and the later item keeps what each `to` adds, as `skills/implement/SKILL.md` *Document layout* has it do. The milestone's order decides. |
| #1100 | #1100's branch stood on `origin` on 2026-12-17, and the milestone orders it framed again after #1257's frame. Where its frame reads an expected rise of an account's windows from past stages, it reads this work's H1 from the ledger. | #1101 | A frame of #1100 that reads H1 stands on the field this work adds. |

## Operational impact

- A ledger line of a headless stage may now hold `windows` (H1). A daemon of an earlier build reads the line and drops the field, and a window of an earlier build draws the sheet without the column (S11).
- The table of the pull request's body that the daemon writes gains the column "Limit used".
- No new file in the daemon's run folder, no new message of the protocol, no new dependency and no environment variable.
- The work is one pull request. A ledger field that no sheet shows meets no item of the issue's *Done when* alone, so no phase merges apart.
- The pull request carries the screenshots of phase 3 and `Closes #1101`. `frame/questions.md` Q1 and Q2 do not hold the close: each default is the frame as written.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
