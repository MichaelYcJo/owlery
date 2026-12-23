# Phase 2: 1797981005-a-cut-stages-cost-is-known-and-a-guessed-one-is-marked

## What this phase found

**The surfaces that write a dollar amount.** They were listed from two sides: each file under `apps/desktop/src`, `apps/desktop/role-bundle`, `apps/desktop/scripts` and `scripts` that reads `costUsd` or a sum or a mean made of it, and each place there that writes `$` before a number or calls `toFixed`. The lists are `git grep -l -P 'costUsd|costWords|costsOf|routeHistory|amountSays|recordSays|modelRecord|\busd\b'` and `git grep -n -P '\$\$\{|["`>]\$["<0-9]|toFixed\(|\bUSD\b|\bcents?\b'`.

These say a cost, and each marks a guess at this phase's end:

| Surface | Where its words are made |
|---|---|
| The inspection sheet, the pull request's body and the ledger's export | phase 1, `apps/desktop/src/shared/inspection-sheet.ts` |
| An account's refresh in the usage panel | `apps/desktop/src/renderer/view/usage.ts#refreshWords` |
| The lines of cost in the prompts of a route's judgment, a settlement and a release's proposal | `apps/desktop/src/daemon/chain/judgments.ts#costLine`, which `routeHistory` and `costsOf` read |
| The record of the models in the prompt of a route's judgment | `apps/desktop/src/daemon/stage-models.ts#recordSays` |
| The record of the models as the chain command's `models` prints it in a pane, which is JSON | the field `guessed` of `apps/desktop/src/daemon/stage-models.ts#ModelLine`, beside `converted` |
| The refusal of a launch and the end of a session at its cap, which a chain's stop, a work item's line, a release's proposal and its number quote | `apps/desktop/src/daemon/budget-hold.ts#launchHold` and `#reachedSays` |

These write a dollar amount and need no mark:

| Place | Why |
|---|---|
| "Likely over budget" and its amounts, `apps/desktop/src/renderer/view/expected-spend.ts` | The expected spend counts no work item that holds a guess, so its amount holds none. |
| The fields of the Settings dialog, `apps/desktop/src/renderer/view/budgets.ts` and `apps/desktop/src/renderer/app-settings.ts`, and the budget a sentence names | A budget is an amount the person set. |
| The cap the agent is given, `apps/desktop/src/daemon/adapters/claude.ts#dollarsOf` | It is an argument of the agent and no text of a cost. |

A session's own usage also crosses to the window in `HeadlessInfo`, and nothing under `apps/desktop/src/renderer` draws its cost. A budget in tokens marks nothing, since the tokens of a guessed cost are no guess.

**A text the frame does not name.** `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The models of the stages* tells a pane's session which fields the command `models` prints, so it now names `guessed` beside `converted`. `frame/design.md` *Scope* item 4 names the command and not this text. No row of `## Rule changes` is owed for it, since it stands outside the policy root.

**What the sentences of a budget take.** `Spend` and `LaunchCap` of `apps/desktop/src/daemon/budget-hold.ts` hold the usages behind their dollars as `costed`, and `reachedSays` takes the session's usage in place of a number, because `apps/desktop/src/shared/guessed-cost.ts#guessWords` reads usages. Phase 3 gives a session stopped at a budget in tokens a cost, and that sentence still names tokens alone.

**A guess under one cent.** H2 words the amount as the surface words its own. The prompts and the budgets write two decimals and have no words for less than a cent, so a sum whose guessed part is under half a cent ends with `($0.00 of it a guess)` there, where the sheet says `under $0.01`. It is built as H2 states.

**The fake adapter.** `FakeCall` of `apps/desktop/src/daemon/adapters/fake.ts` gains `guessed`, so a turn the agent ends at its dollar cap can report a guess, which S8 asks of the session as well as of the launch.

**The shots.** No screenshot run was taken: the scene's one guess stands on an inspection sheet, no account of it holds a refresh whose cost is a guess, and its accounts are held in tokens, so no view it draws changed.

**The set of test files.** `tests-reading.mjs` printed 405 test files for the phase's paths. The phase ran 64 of them alone: those that read a cost, a usage, a budget or one of the prompts, those of the changed text of the bundle, and `apps/desktop/test/citations.test.ts` and `apps/desktop/test/file-sizes.test.ts`, which read the tree as text. `gaps.md` names the rest. The run on the real path is the case of `apps/desktop/test/daemon-budgets.test.ts` that opens "says in the chain's own sentence how much of the dollars a work item spent is a guess".

Each case this phase adds or changes was seen red against the code before the change, each on its own assertion:

```
agentic red --from 895cbdb45 --timeout 900 --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/budget-hold.test.ts test/view-usage.test.ts test/stage-models.test.ts test/chain-command-setup.test.ts test/chain-orchestrator.test.ts test/expected-spend.test.ts test/daemon-budgets.test.ts" apps/desktop/src
agentic red: red (exit 1 with the paths as 895cbdb45 holds them, exit 0 at HEAD 2fb8e1fef; 0 of 1 paths did not stand at 895cbdb45, and 0 files of HEAD's were taken out; 40.0s)
```

The mutants of each unit follow, in the order budget, expected spend, record of the models, prompts, refresh, the seams of `apps/desktop/src/daemon/daemon-role-sessions.ts` (its calls of `reachedSays` and of `workItemSpend`) and the fake adapter. `<runner>` is `env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs`, and `<scratch>` the phase's scratch folder:

```
agentic mutate apps/desktop/src/daemon/budget-hold.ts --replace 'unit === "usd" ? guessWords(costed, (usd) => amountSays("usd", usd)) : null' 'guessWords(costed, (usd) => amountSays("usd", usd))' --replace '${spentSays(unit, spent, costed)}' '${amountSays(unit, spent)}' --replace '${spentSays(cap.unit, used, [usage])}' '${amountSays(cap.unit, used)}' --replace '[...cap.costed, usage]' '[usage]' --replace '[...cap.costed, usage]' 'cap.costed' --replace '      costed.push(usage);' '' --replace 'by: "workItem", budget: whole, spent, costed }' 'by: "workItem", budget: whole, spent, costed: [] }' --tests "<runner> test/budget-hold.test.ts --bail=1" --timeout 1800 --out <scratch>/m-budget
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (12.3s)
```

```
agentic mutate apps/desktop/src/daemon/expected-spend.ts --replace 'usage.guessed === true ? null : usage.costUsd' 'usage.costUsd' --tests "<runner> test/expected-spend.test.ts --bail=1" --timeout 1800 --out <scratch>/m-expected
red: the cases failed against the mutation (exit 1) (2.4s)
```

```
agentic mutate apps/desktop/src/daemon/stage-models.ts --replace 'costed.some(({ guessed }) => guessed === true)' 'costed.every(({ guessed }) => guessed === true)' --replace 'costed.some(({ guessed }) => guessed === true)' 'true' --replace '${line.guessed ? ` ${GUESS_COUNTED_WORDS}` : ""}' '' --tests "<runner> test/stage-models.test.ts --bail=1" --timeout 1800 --out <scratch>/m-models
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.3s)
```

```
agentic mutate apps/desktop/src/daemon/chain/judgments.ts --replace '${guess === null ? "" : ` ${guess}`}' '' --replace 'guessWords(reported, dollars)' 'guessWords(reported.filter((usage) => usage.guessed === true), dollars)' --tests "<runner> test/chain-orchestrator.test.ts --bail=1" --timeout 1800 --out <scratch>/m-prompts
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

```
agentic mutate apps/desktop/src/renderer/view/usage.ts --replace '${guess === null ? "" : ` ${guess}`}' '' --tests "<runner> test/view-usage.test.ts --bail=1" --timeout 1800 --out <scratch>/m-refresh
red: the cases failed against the mutation (exit 1) (2.7s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --replace 'failed(reachedSays(session.hold, event.usage));' 'failed(reachedSays(session.hold, event.usage === null ? null : { ...event.usage, guessed: undefined }));' --replace 'reachedSays(session.hold, session.calls), "limit"' 'reachedSays(session.hold, null), "limit"' --replace 'workItemSpend(this.ledger.read(item.id, item.createdAt).entries)' '({ ...workItemSpend(this.ledger.read(item.id, item.createdAt).entries), costed: [] })' --tests "<runner> test/daemon-budgets.test.ts --bail=1" --timeout 1800 --out <scratch>/m-daemon
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (53.9s)
```

```
agentic mutate apps/desktop/src/daemon/adapters/fake.ts --replace '...(calls.some(({ guessed }) => guessed === true) ? { guessed: true as const } : {}), ' '' --tests "<runner> test/daemon-budgets.test.ts --bail=1" --timeout 1800 --out <scratch>/m-fake
red: the cases failed against the mutation (exit 1) (33.4s)
```
