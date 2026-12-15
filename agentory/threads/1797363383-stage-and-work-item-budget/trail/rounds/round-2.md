# Review round 2: 1797363383-stage-and-work-item-budget

```iadd
target: d1d498cdf, fixes dbcef5678..20ec8b5b0
```

This is a verifying round over fix pass 1. Carried from round 1, as coordinates and no verdicts: its two findings and where each stood (`trail/rounds/round-1.md`), and that `git fetch origin` was run before the base was read. Every verdict below was reached at the target. The fix diff is `dbcef5678..20ec8b5b0` for the code and the documents, with the records commit `d1d498cdf` read whole. Probes ran in a `git clone --no-local` of the worktree under the round's scratch folder, written `<scratch>` below, at `d1d498cdf`, with `pnpm install --frozen-lockfile --prefer-offline` and `node build.mjs` run in it.

## Findings

No finding is open at this target. The two findings round 1 closed `fixed` are confirmed below, and the new units of the fix diff, `dollarsOf` and the cent rule of `launchHold`, held under the reading and the breaks of `## Probes`.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the two `check:` lines of the budget rule, at `docs/architecture.md:133` and `docs/architecture.ko.md:133`, name `budget-hold`, `budgets-store`, `daemon-budgets`, `claude-launch`, `claude-role-launch`, `claude-streams`, `fake-adapter` and `settings-budgets` test files, each of which exists (`ls` of each path, executed), and the files hold the rule's facts as round 1 read them. The paragraph on a headless run's end keeps its `check:` line at `:118` of both editions and gains `daemon-budgets.test.ts`. The frame's own lines (`frame/design.md` S4 and S14 *Verifiable how*, and the two `check:` lines of `## Rule changes`) name the same files and no longer name `claude-adapter.test.ts` for the budget (read). The search `git grep -n -c "budget" -- apps/desktop/test/claude-adapter.test.ts` printed nothing, so the file still holds nothing of the budget and no line sends a reader to it for the rule. The other paragraphs of the document keep `claude-adapter.test.ts` for rules it does hold.

```iadd
confirms: round-1#2
```
What holds: `apps/desktop/test/archive-earlier-daemon.test.ts` has a second case that opens the Settings dialog against the stand-in whose `ready` carries no `budgets` and asserts the part hidden with no rows. Its first case keeps its meaning under the shared start. The stand-in, the temporary folder and the `received` reader now stand in a `beforeAll` and at the describe's level, and the first case's body is the old body with `started` taken from the shared app: its right-click on the work item, the press of "Archive", the wait for the `archiveWorkItem` message, the one `planArchive`, and the closed sessions dialog are the old lines. The one change to the start is `inspectMain: true`, which opens the main process's inspector on a port and changes nothing the window does (`apps/desktop/test/built-app.ts:433-440`, read). The case's own break shows it still fails on its guard: with `if (unknown) return takeArchivePlan(...)` of `apps/desktop/src/renderer/removal.ts:408` replaced by `if (false)`, the first case failed at its wait for the archive (`timed out after 30000 ms ... ["hello","hello","hello","planArchive"]`) while the second still passed. With `budgetsPlace.hidden = false;` in place of `budgetsPlace.hidden = budgets === null;` at `apps/desktop/src/renderer/app-settings.ts:205`, the second case failed (`expected false to be true`) and the first passed. Each run is in `## Probes`. The `gaps.md` row of S13 is marked `closed` and its run is the one a probe here ran again. `afterAll` still stops the app and the stand-in by the process each case-group started.

What matched: the new unit `dollarsOf` (`apps/desktop/src/daemon/adapters/claude.ts:130-132`) gives each amount a budget can hold the CLI's argument in plain decimals. A budget is a multiple of one cent from 0.01 (`apps/desktop/src/shared/budgets.ts`, `usdOf`), and a work item's cap is that less a spend and is at least 0.01 after the cent rule, so `toFixed(6)` never rounds a cap to 0, and the trailing-zero cut `/\.?0+$/` leaves "20" for 20, "10.5" for 10.5 and "100" for 100 (read, and `case "claude-launch"` of the fix pass pins an exponent amount and a rounded one). The one caller of `String(` on the cap in `apps/desktop/src` was this line (`git grep -n "budgetUsd" -- apps/desktop/src`, executed).

What matched: the cent rule at `apps/desktop/src/daemon/budget-hold.ts:82` refuses a launch whose work item has a float residue or under one cent of a dollar budget left, and leaves the token budget at `left <= 0`, so one token left stays a cap. The new case in `apps/desktop/test/budget-hold.test.ts` pins `19.995`, `20 - 3.5e-15`, `19.99` and one token. A stage's own budget is reached only through the path with no work item budget, where it is at least 0.01, so the rule leaves it alone (read).

One subject: `apps/desktop/src/daemon/daemon.ts` it is the root that builds each subject and wires them, as round 1 found, and the fix diff did not touch it (998 lines, 994 at the merge base).

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, its markup and its style with no logic, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names, and the fix diff did not touch it (1904, 1885).

One subject: `apps/desktop/src/renderer/renderer.ts` it is the window's table of the handlers of the daemon's messages, and the fix diff did not touch it (884, 876).

One subject: `apps/desktop/src/renderer/shared.ts` it holds the state the window keeps of what the daemon said, and the fix diff did not touch it (822, 819).

One subject: `apps/desktop/test/screenshots-views.ts` it holds the views of the screenshot run, and the fix diff did not touch it (862, 859).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed the same twelve lines as round 1, and the three cases the fix pass added or extended (the cent case of `budget-hold.test.ts`, the exponent lines of `claude-launch.test.ts`, the S13 case of `archive-earlier-daemon.test.ts`) are in none of them. Each line, judged again against the same cases:

- `gated` `apps/desktop/test/settings-budgets.test.ts:25`: stands. `describe.skipIf(process.platform !== "darwin")` is the gate every built-app file takes.
- `paired` bodies, 12 tokens, `view-budgets.test.ts:30` with `claude-memory.test.ts:42`, `package.test.ts:178` and `publish-mark.test.ts:22`: stands. It is one `expect` of a constant, the sentence a person reads under the rows.
- `paired` bodies, 32 tokens, `view-budgets.test.ts:46` with five cases of other subjects: stands. It pins `fieldLabel`, and the others pin other functions.
- `paired` bodies, 33 tokens, `budget-hold.test.ts:42` with `release-opening.test.ts:48`: stands. It is the one case of `launchUnit`.
- `paired` bodies, 48 tokens, `budget-hold.test.ts:88` with `machine.test.ts:396`: stands. It is the one case of `amountSays`. The line moved from 79 to 88 by the fix pass's new case above it.
- `paired` bodies, 65 tokens, `budgets.test.ts:20` with `creation-checks.test.ts:128`: stands. It is the one case of `holdsBudget`.
- `paired` titles 10/13, `daemon-role-sessions-ledger.test.ts:145` with `:151`: both stand, one for a stop by the limit and one for a stop by a request.
- `paired` titles 8/10, `budgets-store.test.ts:70` with `accounts.test.ts:189`, `line-comments.test.ts:170`, `machine.test.ts:296` and `machine.test.ts:341`: stands. Each pairs a store of another subject.
- `paired` titles 9/11, `view-budgets.test.ts:66` with `:71`: both stand, the tokens field and the dollars field each through its own rule of `shared/budgets.ts`.

A gap in the cent case, in prose and no finding: the boundary of one cent left is decided by float arithmetic. `launchHold` compares `whole - spent` with `0.01`, and for budgets in whole cents the difference at exactly one cent left falls under 0.01 in most pairs (`0.03` less `0.02` is `0.009999999999999998`; the scan in `## Probes` found 3,134 of 5,000 budgets from $0.01 to $50.00 with one cent left refused). The case's `19.99` against 20 stands on the side that rounds up, so it does not pin the boundary. A spend lands on a whole cent only by chance, since each cost is a sum of floats with many decimals, so the release ships no wrong refusal that a person can meet, and the frame's S7 is read at the cent rule, so the gap is no finding.

## Nits

| What differs | Location |
|---|---|
| H6's last sentence says "A cap at 0 or under begins no session", and *Scope* item 5 and S7 now say that what a work item has left under one cent of a dollar budget is spent; `docs/architecture.md` and `docs/architecture.ko.md` in the budget paragraph say "nothing left". The code refuses at under one cent in dollars (`apps/desktop/src/daemon/budget-hold.ts:82`). No reader of H6, #1100 among them, builds wrongly on the difference, since a cap under one cent is a launch no person's budget can set. | `agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md:94` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code accepts `--max-budget-usd` with a value of up to six decimals, as `dollarsOf` now writes it. The fix pass pins the string's shape, and no run of the round or the build gave the CLI such a value. A two-decimal budget alone gives at most a trailing float residue of the work item's remainder, written to six decimals. | `apps/desktop/src/daemon/adapters/claude.ts:130-132` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/archive-earlier-daemon.test.ts` in `apps/desktop` of `<scratch>/clone`, at the target | exit 0, `Tests  2 passed (2)`: both cases pass on the shared `beforeAll` |
| The same, after `budgetsPlace.hidden = budgets === null;` of `src/renderer/app-settings.ts` was edited to `budgetsPlace.hidden = false;` and the app rebuilt with `node build.mjs`, then restored | exit 1, `Tests  1 failed \| 1 passed (2)`: the second case failed with `AssertionError: expected false to be true`, the first passed. This is the run of round-1#2's close, run again |
| The same, after `if (unknown) return takeArchivePlan(requestId, keptFolderPlan(refusal));` of `src/renderer/removal.ts` was edited to `if (false) return ...` and the app rebuilt, then restored | exit 1, `Tests  1 failed \| 1 passed (2)`: the first case timed out after 30000 ms waiting for the archive the window sends, with `["hello","hello","hello","planArchive"]` read, and the second passed |
| `node scripts/test-in-electron.mjs test/claude-launch.test.ts` in `apps/desktop` of the clone, after `dollarsOf(launch.budgetUsd)` of `src/daemon/adapters/claude.ts:121` was edited to `String(launch.budgetUsd)`, then restored | exit 1, `Tests  1 failed \| 7 passed (8)`: the case of the dollar cap failed with `expected '3.5e-15' to match /^\d+(\.\d+)?$/` |
| A scan in node of `budget - spent < 0.01` for each budget of 1 to 5000 cents with the spend one cent under it | 3,134 of 5,000 compare below 0.01, such as `0.03 - 0.02 = 0.009999999999999998`: the gap named under `## Confirmations` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | exit 0, the five files of round 1 with the same counts, each judged by a `One subject:` line above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | exit 0, the twelve lines of round 1, each judged above |

No seam of the fix diff other than the two the breaks above name was touched: the fix diff changes the adapter's argument line, the hold's comparison and a test file's setup, and `claude-launch.test.ts` and `budget-hold.test.ts` stand on both sides of the first two. The cent rule's break, `left < 0.01` as `left <= 0`, is the build's own mutation of a unit it added and was not run again.

The broad gate is the orchestrator's, and the closing memo labels it so. Nothing is open after this round: what comes due is the orchestrator's runs on the real path, its broad run, and then the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives.
