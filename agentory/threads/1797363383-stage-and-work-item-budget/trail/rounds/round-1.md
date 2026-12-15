# Review round 1: 1797363383-stage-and-work-item-budget

```iadd
target: 4e5f6f116 against origin/release/v0.9.0
```

This is the work item's first round, so no fact was carried from an earlier round: every verdict below was reached at the target. The base was read after `git fetch origin`, and the diff is the branch against its merge base `a8777687a` with the release branch. Probes ran in a `git clone --no-local` of the worktree under the round's scratch folder, written `<scratch>` below, with its dependencies installed there by `pnpm install --frozen-lockfile --prefer-offline`.

## Findings

### 1. The new budget rule's `check:` line names a test file that holds nothing of the rule, and leaves out the files that do

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md:110`, `agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md:115`, `agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md:71`, `agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md:81`, `docs/architecture.md:133`, `docs/architecture.ko.md:133`, `docs/architecture.md:118`, `docs/architecture.ko.md:118`
evidence: executed `git grep -n -e "max-budget-usd" -e "error_max_budget_usd" -e 'type: "used"' -e "budget" -- apps/desktop/test/claude-adapter.test.ts` (no line, exit 1); executed `git grep -n -F 'claude-adapter.test.ts' -- docs/architecture.md docs/architecture.ko.md agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md`; read `apps/desktop/test/claude-streams.test.ts:378-432`, `apps/desktop/test/claude-role-launch.test.ts:87-110`, `apps/desktop/test/claude-launch.test.ts:77-85`, `apps/desktop/test/settings-budgets.test.ts:1-192`
```

Why it matters: the rule added to `docs/architecture.md` *Agent adapters*, the paragraph that opens "A headless role session of a work item is held to the budget", has the `check:` line at `docs/architecture.md:133`. That line names `apps/desktop/test/claude-adapter.test.ts`, and the search above finds no line of that file that holds `--max-budget-usd`, `error_max_budget_usd`, a `used` event or any budget. The facts of the rule the adapter carries are held elsewhere. The launch with `--max-budget-usd` is held by `claude-launch.test.ts` and `claude-role-launch.test.ts`. The `error_max_budget_usd` subtype read as `budget`, and the counts of each call read from the stream, are held by `claude-streams.test.ts`. The Settings dialog that sets the budgets is held by `settings-budgets.test.ts`. None of these four files stands on the line. A reader who changes the rule, or the code under it, runs the files the line names, and so runs a file that tests nothing of it. The Korean edition's line at `docs/architecture.ko.md:133` is the same. The frame's `to` gave the build both lines (`frame/design.md:110` and `:115`), and the *Verifiable how* cells of S4 and S14 (`frame/design.md:71` and `:81`) name `claude-adapter.test.ts` for H1, H2 and S14 in the same way. The paragraph whose opening this work changed to "A headless run ends at its limit of 60 minutes, at its budget, or when a client stops it" keeps its `check:` line at `docs/architecture.md:118`, and that line names no file that holds a stop at a budget. Its Korean edition is at `docs/architecture.ko.md:118`. The search on the file name is a sample of the statements, by contract rules 12 and 19: a statement that names the tests by other words would escape it.

```text
docs/architecture.md:133 and docs/architecture.ko.md:133, and the two `check:` lines of frame/design.md `## Rule changes` (:110, :115):
check: apps/desktop/test/budget-hold.test.ts apps/desktop/test/budgets-store.test.ts apps/desktop/test/daemon-budgets.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts apps/desktop/test/settings-budgets.test.ts

docs/architecture.md:118 and docs/architecture.ko.md:118: add apps/desktop/test/daemon-budgets.test.ts to the end of the existing line.

frame/design.md S4 (:71), *Verifiable how*: replace "`apps/desktop/test/claude-adapter.test.ts` and `apps/desktop/test/claude-streams.test.ts` for H1 and H2" with "`apps/desktop/test/claude-launch.test.ts`, `apps/desktop/test/claude-role-launch.test.ts` and `apps/desktop/test/claude-streams.test.ts` for H1 and H2".
frame/design.md S14 (:81), *Verifiable how*: replace "`claude-adapter.test.ts`" with "`claude-streams.test.ts`".
```

```iadd
verdict: fixed 2c4316586
answer: The two `check:` lines of `docs/architecture.md` and `docs/architecture.ko.md` at 133 now name the eight files the round gave, and the paragraph on a headless run's end at 118 gains `daemon-budgets.test.ts`. `test/citations.test.ts` and each named file ran green. The frame's own lines were rewritten by the records commit.
location: `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. No case holds S13's window: a `ready` with no `budgets` draws no part of the budgets

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/app-settings.ts:205`, `apps/desktop/test/archive-earlier-daemon.test.ts`, `agentory/threads/1797363383-stage-and-work-item-budget/gaps.md:14`
evidence: read `apps/desktop/src/renderer/app-settings.ts:203-210`, `apps/desktop/src/renderer/app-settings.ts:222-226`, `apps/desktop/src/renderer/renderer.ts:457`, `apps/desktop/test/archive-earlier-daemon.test.ts:1-60`; executed `git grep -l -e app-settings-budgets -- 'apps/desktop/test/*.ts'`, which printed `settings-budgets.test.ts` and `screenshots-views.ts`, each against the built app's own daemon
```

Why it matters: S13 of `frame/design.md` promises that a client reading a `ready` with no `budgets` treats the daemon as one that keeps none, and draws no budget field. The code keeps the promise. `renderer.ts:457` holds the absent key as null, `app-settings.ts:205` hides the part, and `budgetsAsked` at `app-settings.ts:222` sends nothing. No case holds it, though. The build's own mutant `budgetsPlace.hidden = false;` survived `settings-budgets.test.ts` (`trail/phases/phase-4.md`), and the two test files that read the part both run against the built app's daemon, which always sends `budgets`. The closing memo's row at `gaps.md:14` claims that "no run of the suite can answer it without a daemon that sends no `budgets`". The suite already holds such a daemon. `apps/desktop/test/archive-earlier-daemon.test.ts` starts the built app against a stand-in daemon of an earlier build. That stand-in answers the hello with a `ready` that carries no `budgets` (its line 39). A case there, or in a file built the same way, holds the promise and needs no second start of the app. Without it, a later edit that shows the part to an earlier daemon passes the suite. The window would then draw empty fields whose Save sends a `setBudgets` that the earlier daemon refuses as a request it does not know.

```ts
// apps/desktop/test/archive-earlier-daemon.test.ts, a second case on the same app and stand-in.
// The stand-in's `ready` (line 39) carries no `budgets`, as a daemon of an earlier build sends.
// PRECONDITION NOT IN THIS FILE YET: the file starts its stand-in and the app inside its first case
// (line 63), with no `inspectMain`. This case needs both started once for the file, in a `beforeAll`,
// and the app started with `{ inspectMain: true, writeRun: ... }`, as `settings-budgets.test.ts`
// starts it, so that `evaluateMain` reaches the application menu.
it("draws no part of the budgets in the Settings dialog, where the daemon sends no budgets (S13)", async () => {
  await app!.evaluateMain(`electron.Menu.getApplicationMenu().getMenuItemById("settings").click()`);
  await app!.until(`document.getElementById("app-settings-dialog")?.open === true`, "the Settings dialog open");
  expect(await app!.evaluate<boolean>(`document.getElementById("app-settings-budgets").hidden`)).toBe(true);
  expect(await app!.evaluate<number>(`document.querySelectorAll("#app-settings-budget-rows .budget").length`)).toBe(0);
  await app!.click("#app-settings-cancel");
});
```

The case is shown red by the mutant the build already ran, `budgetsPlace.hidden = false;` in place of `budgetsPlace.hidden = budgets === null;`. The row at `gaps.md:14` is then closed with that run. The file's opening comment, which names an archive alone, gains the Settings dialog's part. A file of its own whose stand-in sends the same `ready` serves too, where the file is meant to hold archives alone.

```iadd
verdict: fixed 2c4316586
answer: A second case in `archive-earlier-daemon.test.ts` opens the Settings dialog against the stand-in whose `ready` has no `budgets`, and asserts the part hidden with no rows; the stand-in and the app start once in a `beforeAll` with `inspectMain`. With `budgetsPlace.hidden = false;` the case failed (`expected false to be true`), restored it passes. The gaps row is closed.
location: `apps/desktop/test/archive-earlier-daemon.test.ts`, `agentory/threads/1797363383-stage-and-work-item-budget/gaps.md`
```

## Confirmations

What matched: the change does what issue #1098 asks. Settings hold a token and a dollar budget for each stage and for each work item (`apps/desktop/src/renderer/app-settings.ts:203-226`, `apps/desktop/src/shared/budgets.ts`). A dollar cap reaches the CLI as `--max-budget-usd` only where the account is known as billed for each token (`apps/desktop/src/daemon/adapters/claude.ts:121`, `apps/desktop/src/daemon/daemon-role-sessions.ts:465`). The unit follows the account (`daemon-role-sessions.ts:318-321`). A token cap stops the session through the time limit's own stop, with `stopped: "limit"` (`daemon-role-sessions.ts:432-437`). A turn the CLI ended at its cap fails with `limit` and the clause (`daemon-role-sessions.ts:446-450`). A work item with nothing left begins no session (`daemon-role-sessions.ts:539-540`), and the chain stops on it with the sentence the inbox line shows (`apps/desktop/src/daemon/daemon-chain-stage.ts:213-216`). Read.

What matched: what worked before still works. A `stream_event` line read with no map of open calls gives no event (`apps/desktop/src/daemon/adapters/claude.ts:469`), and the refresh of usage launches with neither new option and ignores a `used` event (`apps/desktop/src/daemon/daemon-accounts.ts:460-469`). A role session's `used` event changes no state until the session's `result` (`daemon-role-sessions.ts:432-437`), and a session that reached its `result` enters the result's usage as before (`daemon-role-sessions.ts:653`). The move of `stopCounts` into `ClientsSubject` reads the same two maps the root read (`apps/desktop/src/daemon/daemon-clients.ts:393-397`). Read.

What matched: the tests protect the change, apart from finding 2. The seams the diff touches are these: the adapter's run passing its map of open calls to `eventsForLine`, the role sessions' `budgetUsd` to the adapter, the root's wiring of the store, the handler table's `setBudgets`, the `ready`'s `budgets`, the chain stage's turn of `BudgetReached` into its stop, the window's `ready` and `budgets` handlers, and the dialog's sticky foot. The build's phase records claim a break of each but the first, and those claims name the replaced line and the case that failed. This round broke the first in its clone, and the case of H1 to H3 in `claude-role-launch.test.ts` failed (`## Probes`). Executed for the first; read for the rest.

One subject: `apps/desktop/src/daemon/daemon.ts` it is the root that builds each subject and wires them, and this work added only the import, the field, the construction and two uses of the budgets' subject, and moved `stopCounts`'s body out to `ClientsSubject`.

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, its markup and its style with no logic, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names, and this work added the part of the budgets and the style of the dialog's foot.

One subject: `apps/desktop/src/renderer/renderer.ts` it is the window's table of the handlers of the daemon's messages, and this work added the `budgets` handler and the read of `ready`'s `budgets`, each of which hands on to `app-settings.ts`.

One subject: `apps/desktop/src/renderer/shared.ts` it holds the state the window keeps of what the daemon said, and this work added the one field `held.budgets`.

One subject: `apps/desktop/test/screenshots-views.ts` it holds the views of the screenshot run, and this work added the `app-settings` view's wait for the budgets and its scroll to them.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0`, each judged:

- `gated` `apps/desktop/test/settings-budgets.test.ts:25`: the case stands. `describe.skipIf(process.platform !== "darwin")` is the gate every built-app file of the suite takes, since the built app runs on macOS alone.
- `paired` bodies, 12 tokens, `apps/desktop/test/view-budgets.test.ts:30` with `claude-memory.test.ts:42`, `package.test.ts:178` and `publish-mark.test.ts:22`: the case stands. The bodies match only in shape, each one `expect` of a constant, and this case pins the sentence under the rows that a person reads (contract rule 14).
- `paired` bodies, 32 tokens, `apps/desktop/test/view-budgets.test.ts:46` with five cases of other subjects: the case stands. It pins `fieldLabel`, the name a screen reader reads, and the others pin other functions.
- `paired` bodies, 33 tokens, `apps/desktop/test/budget-hold.test.ts:42` with `release-opening.test.ts:48`: the case stands. It is the one case of `launchUnit`, and the other case tests the release's names.
- `paired` bodies, 48 tokens, `apps/desktop/test/budget-hold.test.ts:79` with `machine.test.ts:396`: the case stands. It is the one case of `amountSays`, the words every clause of a stop uses.
- `paired` bodies, 65 tokens, `apps/desktop/test/budgets.test.ts:20` with `creation-checks.test.ts:128`: the case stands. It is the one case of `holdsBudget`, which decides what `budgets.json` writes.
- `paired` titles 10/13, `apps/desktop/test/daemon-role-sessions-ledger.test.ts:145` with `:151`: both cases stand. They are existing cases whose titles this work narrowed, and they hold different stops, the time limit and a request.
- `paired` titles 8/10, `apps/desktop/test/budgets-store.test.ts:70` with `accounts.test.ts:189`, `line-comments.test.ts:170`, `machine.test.ts:296` and `machine.test.ts:341`: the case stands. Each pairs a store of another subject. Within its own file, the case at `:59` uses a store with no run folder too, but `:70` alone fails where `get` drops the work item's budget of such a store.
- `paired` titles 9/11, `apps/desktop/test/view-budgets.test.ts:66` with `:71`: both cases stand. One reads the tokens field and the other the dollars field, each through its own regular expression and its own rule of `shared/budgets.ts`.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 5 places the check before a chain's stage "where the stage's launch reads its model, in `apps/desktop/src/daemon/daemon-chain-stage.ts`". The build reads the budgets in `RoleSessionsSubject.beginHeadless` (`apps/desktop/src/daemon/daemon-role-sessions.ts:539-540`), the one place that reads the account the unit follows. The chain stage turns the error into its stop (`daemon-chain-stage.ts:213-216`). A chain and a person's start meet the same clause either way, so no behaviour differs, and the logic stays in `budget-hold.ts`, the module of its own *Scope* item 4 gives it. | `agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md:49` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code reads a `--max-budget-usd` amount that `String` prints in exponent form. H6 leaves the amount unrounded (`trail/phases/phase-3.md`), so what a work item has left can be a float residue below 1e-6, such as `3.5e-15`. No run of the round or of the build gave the CLI such a value. | `apps/desktop/src/daemon/adapters/claude.ts:121`, `apps/desktop/src/daemon/budget-hold.ts:79` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/claude-role-launch.test.ts` in `apps/desktop` of the clone, with `, open` removed from the call of `eventsForLine` at `apps/desktop/src/daemon/adapters/claude.ts:728` through the `Edit` tool, then restored | exit 1: `Tests  1 failed \| 23 passed (24)`. The failing case was the one that opens "launches a role with the start's dollar cap as `--max-budget-usd` and with `--include-partial-messages`" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | exit 0. It named five files: `apps/desktop/src/daemon/daemon.ts` 998 (994 at the merge base), `apps/desktop/src/renderer/index.html` 1904 (1885), `apps/desktop/src/renderer/renderer.ts` 884 (876), `apps/desktop/src/renderer/shared.ts` 822 (819), `apps/desktop/test/screenshots-views.ts` 862 (859) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | exit 0, twelve lines: one `gated`, five `paired` by bodies, six `paired` by titles, each judged under `## Confirmations` |
| `git grep -n -e "max-budget-usd" -e "error_max_budget_usd" -e 'type: "used"' -e "budget" -- apps/desktop/test/claude-adapter.test.ts` | no line, exit 1 (finding 1) |
| `git grep -l -e app-settings-budgets -- 'apps/desktop/test/*.ts'` | `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/settings-budgets.test.ts` (finding 2) |
| `git show origin/feat/74-run-near-the-usage-limit:apps/desktop/src/daemon/daemon.ts \| wc -l`, and `git diff` of that file from its merge base with the release branch | 1000 lines, 6 more than the base's 994 |

## The root's lines at the merge of #74

#74's branch holds `apps/desktop/src/daemon/daemon.ts` at 1,000 lines, 6 over the base's 994, and this branch holds it at 998, 4 over. Both edit the one line of `handlerTable`, so the merge gives 1,004 lines, and `LIMIT` of `scripts/file-sizes.mjs` is 1,000. This work's root lines are these: the import at `:9`, the comment and the field at `:195-196`, the construction at `:350`, the role sessions' `budgets: this.budgets.store` at `:424`, and the clients' `budgets: this.budgets` at `:721`. Its key in the `handlerTable` call at `:704` adds no line. Of these, the comment and the field at `:195-196` can leave: nothing outside the constructor reads `this.budgets`, so a `const budgets` of the constructor serves. That breaks the root's form, in which each of its subjects is a field with its comment. The other four lines stay while the root builds the subject and hands it to three readers. So at most 2 of this work's lines leave the root, and the merge owes at least 2 more. Those have to come from wiring that is not this work's, moved as phase 3 moved `stopCounts`, or from #74's own lines. No change was made.

## The weight of a stopped stage in a dollar budget

H7 enters a stopped session's calls with no cost. So under a login billed for each token, a stage that the time limit, a request or the daemon's stop ended adds no dollars to its work item's spend (`apps/desktop/src/daemon/budget-hold.ts:50`). The work item's next launch is then capped at the whole of what it has left. The frame places the cost of a stopped stage out of scope, at #141 (`frame/design.md` *Scope*, out). That issue's first *Done when* item records the cost of such a stage, and the spend reads it once it stands. So the round opens no finding on it.

The broad gate is the orchestrator's: the closing memo names the suite, the lint and the typecheck over the whole tree with the orchestrator as their answerer, and that label is honest. Once findings 1 and 2 are closed and a round confirms them, the orchestrator's runs on the real path come due, then its broad run, and then the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives.
