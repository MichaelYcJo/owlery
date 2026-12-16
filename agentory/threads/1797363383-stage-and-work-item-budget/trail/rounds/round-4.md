# Review round 4: 1797363383-stage-and-work-item-budget

```iadd
target: 0c3ca9e49, fixes a0e45a62c..0c3ca9e49
```

This is a verifying round over the fix pass of round 3. The range holds the round 3 record (`f55479099`), the fix (`a99d644ef`) and the records commit with the frame fold (`0c3ca9e49`). The round read round 3's record first, then issue #1098, the fix diff and the code it touches, and then the work item's records at the target, each to its end. The base is `origin/release/v0.9.0` at `d37f987c6`, which HEAD holds (`git merge-base --is-ancestor`, exit 0). The range holds no merge of the base.

Carried from earlier rounds as coordinates, and not as verdicts: where the budget's units stand (`budget-hold.ts`, `daemon-budgets.ts`, `daemon-role-sessions.ts`), and round 3's break of the guard at `daemon-chain-stage.ts:278`. In that break, the guard narrowed to `stopped === "request"` failed the time-limit case of `chain-usage-hold.test.ts`. The break was not run again. `git diff -U0 a0e45a62c HEAD -- apps/desktop/src` holds no line outside a comment, and `git diff --stat a0e45a62c HEAD -- apps/desktop/test` prints nothing (executed), so the guard and the cases that break read are the ones round 3 ran. Every verdict below was reached at the target. The round made no clone and ran no probe in one, since the fix diff changes no line of code.

## Findings

No finding is open at this target. The one finding round 3 closed `fixed` is confirmed below.

## Confirmations

```iadd
confirms: round-3#1
```
What holds: the rule of `docs/architecture.md` *Reading usage limits* at `:177` now names the budget in both sentences on a stage's end, and so does its Korean edition at `docs/architecture.ko.md:177`. "stopped by no person, by no time limit of the daemon's and by no budget" matches "사람도, 데몬의 시간 한도도, 예산도 멈추지 않은". "A stage a person, the session's time limit or its budget stopped stays a failure" matches "사람, 세션의 시간 한도, 예산 가운데 하나가 멈춘 단계는". The added ground, "the spend the person allowed", stands in both editions as "사람이 허락한 지출의 한도" and in the comment at `daemon-chain-stage.ts:277`. The two editions say the same thing. The `check:` line at `:178` of each edition names `chain-usage-hold.test.ts` and `daemon-budgets.test.ts` beside the three earlier files, and each of the five files exists (`ls`, executed). The rule now matches the code. A budget's stop sets `stopped: "limit"` (`daemon-role-sessions.ts:435` for tokens, `:447` for dollars). `runStage` reads the account's values only where `stopped` is null (`daemon-chain-stage.ts:278`). So a stage its budget stopped stays a failure and stops its chain, as the rule and the changelog's new sentence say. The cases the new clause names hold it between them. `daemon-budgets.test.ts:170` and `:185` pin `stopped: "limit"` for a token stop and a dollar stop. The time-limit case of `chain-usage-hold.test.ts` (`:159`) pins that a stop with that value is skipped. An edit that told a budget's stop apart from a time limit's would change the value one of those lines pins (read). The finding's `evidence:` command, run again at the target, prints nothing (exit 1). A wider search for "time limit" in `docs` and `apps/desktop/src` (executed, `## Probes`) printed the guard's statements in the doc of `runStage` (`daemon-chain-stage.ts:207-208`, `:215`), the two inline comments (`:276-277`), the header of `usage-hold.ts` (`:6`) and the doc of `limitEnd` (`:127-128`), and the doc of `HeadlessInfo.stopped` (`protocol-sessions.ts:122`). Each now names the budget. That search is a sample (contract rules 12 and 19), since a statement of the guard in other words escapes it. `protocol-ledger.ts:45` says "its limit" of `stopped: "limit"`, which covers both stops. The close owed no list of `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* beyond the class of statements. The fix replaced no mechanism, is no fix of a race, ran no mutation and stands under no `recurs:` line, since it changes comments and documents alone.

What matched: the two `change` operations the fold added to `frame/design.md` `## Rule changes` (`:192-205`) hold against both documents (executed, `## Probes`). Each `from:`, with its `check:` line, stands at `d37f987c6` in `docs/architecture.md` and `docs/architecture.ko.md`, and the file at HEAD no longer holds it. Each `to:` stands at HEAD and not at the base, and the `to:` ends its paragraph with the `check:` line as the document holds it. The `from:` quotes a part of the paragraph #74's `add` writes (`agentory/threads/1797363382-run-near-the-usage-limit/frame/design.md:119-123`), as `skills/settle/rule-changes.md` asks of a `from` that replaces what another design's `to` wrote. The settle meets #74's `add` and this `change` on one section, in the order the two merged. Each operation has its `.ko.md` edition, as that file asks. `chain_check.py` read the design with no refusal (`## Probes`).

What matched: the correction row the fold added (`frame/plan.md:96`) opens with `Which frame statement this corrects:`, and each statement it gives holds at HEAD (read). The Grounding row of *Reading usage limits* (`frame/design.md:13`) now says this work names the budget among the stops in that section and adds no other rule there. *Scope* item 5 (`frame/design.md:49`) now names `runStage`'s own read of the account for #74's hold. That read is `usageHoldOf` through `accountFor` (`daemon-chain-stage.ts:231`, `:326-328`), which answers round 3's nit. The `a99d644ef` the row names is on the branch, and it wrote both operations into the documents.

What matched: the change does what issue #1098 asks, within the fix diff. The issue asks that a stage which reaches its budget end as `limit` and that the inbox say so. Before the fix, the policy merged in from #74 read such a stage as one that rests on the usage hold and runs again at the reset. The fix makes the rule say what the code does, and the code ends such a stage as a failure with the budget's clause (read, `daemon-chain-stage.ts:278`, `daemon-role-sessions.ts:435`, `:447`).

What matched: what worked before still works. Every changed line of `apps/desktop/src` in the range is a comment or a doc comment, and no test file changed (executed, the two `git diff` commands above). The changelog's new sentence on a stage its budget stopped is what the code at `daemon-chain-stage.ts:278` does (read).

What matched: the fix diff touches no seam. Its code lines are comments, and its documents' only line a check reads is the `check:` line of *Reading usage limits*, whose targets exist. So no break is owed.

What matched: this work does not change the scenario 8 case of `daemon-merge-pull-request.test.ts` ("refuses, with the daemon's sentence and no gh, a work item with no branch", `:242-248`). The case counts the calls of the fake `gh` between `from` and the press's answer. Issue #1364 traces a failure to a `gh pr view` of the daemon's own watch of the pull request landing in that span, and records the same failure in #72's runs. The work's diff against the base adds no `gh` call and touches neither the merge press nor the watch of a pull request. `git diff d37f987c6 HEAD -- apps/desktop/src` filtered for `gh`, `pullRequest` and `watch` prints only the parameter lines of `handlerTable` and its call, which gain `budgets` (executed). The fix pass's account of its runs (2 failed of 4 at `a99d644ef`, 1 passed at `a0e45a62c`, 1 at `d37f987c6`) cannot alone tell a flake from a change. The verdict above rests on the diff, and the runs were not taken again.

What matched: the row of `gaps.md:17` names the proofer for the scroll of the dialog to the budgets in the view `app-settings`. The view scrolls `#app-settings-budgets` into view after it waits for the scene's values (`apps/desktop/test/screenshots-views.ts:584-585`, read). All six shots under `screenshots/` were opened. Each shows the heading "Budgets" and every budget row, with "400,000" in the "Tokens" field of "Review rounds", "20.00" in the "Dollars" field of "Each work item" and "No budget" in every other field. The sentence under the rows is in each shot, and "Cancel" and "Save" stand at the dialog's foot, as S16 states. No case asserts the scroll, as the row says.

One subject: `apps/desktop/src/renderer/index.html` is the window's page, its markup and style with no logic, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names; this work adds the budgets' part and the dialog's sticky foot (1961 lines, 1942 at the merge base), and the fix diff does not touch it.

One subject: `apps/desktop/src/renderer/renderer.ts` is the window's table of handlers for the daemon's messages, and this work's lines are the `budgets` handler and the read of `ready`'s `budgets`, each handed on to `app-settings.ts` (898, 890).

One subject: `apps/desktop/src/renderer/shared.ts` holds the state the window keeps of what the daemon said, and this work adds the one field `held.budgets` (822, 819).

One subject: `apps/desktop/test/screenshots-views.ts` holds the views of the screenshot run, and this work adds the `app-settings` view's wait for the budgets and its scroll to them (872, 869).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed twelve lines (executed), with the same cases and lines as round 3. The fix diff adds and changes no case. Each line, judged at the target:

- `gated` `apps/desktop/test/settings-budgets.test.ts:25`: stands. `describe.skipIf(process.platform !== "darwin")` is the gate of a built-app file, since the built app runs on macOS alone.
- `paired` bodies, 12 tokens, `view-budgets.test.ts:30` with `claude-memory.test.ts:42`, `package.test.ts:178` and `publish-mark.test.ts:22`: stands. The bodies share only their shape, one `expect` of a constant. This one pins `BUDGETS_SAYS`, the sentence a person reads under the rows (contract rule 14).
- `paired` bodies, 32 tokens, `view-budgets.test.ts:46` with five cases of other subjects: stands. It is the one case of `fieldLabel`, the name a screen reader reads for each field, and the others test other functions.
- `paired` bodies, 33 tokens, `budget-hold.test.ts:42` with `release-opening.test.ts:49`: stands. It is the one case of `launchUnit`, and the other tests a release's names.
- `paired` bodies, 48 tokens, `budget-hold.test.ts:88` with `machine.test.ts:412`: stands. It is the one case of `amountSays`, whose words every clause of a stop uses.
- `paired` bodies, 65 tokens, `budgets.test.ts:20` with `creation-checks.test.ts:128`: stands. It is the one case of `holdsBudget`.
- `paired` titles 10/13, `daemon-role-sessions-ledger.test.ts:145` with `:151`: both stand. One holds a stop at the time limit and the other a stop at a request, and each asserts its own `stopped` value.
- `paired` titles 8/10, `budgets-store.test.ts:70` with `accounts.test.ts:189`: stands. The other case tests the store of another subject.
- `paired` titles 8/10, `budgets-store.test.ts:70` with `line-comments.test.ts:170`: stands, for the same reason.
- `paired` titles 8/10, `budgets-store.test.ts:70` with `machine.test.ts:312`: stands, for the same reason.
- `paired` titles 8/10, `budgets-store.test.ts:70` with `machine.test.ts:357`: stands, for the same reason.
- `paired` titles 9/11, `view-budgets.test.ts:66` with `:71`: both stand. The tokens field and the dollars field are each read by their own rule of `shared/budgets.ts`, with their own refused values and sentence.

## Nits

| What differs | Location |
|---|---|
| The #74 row of *Overlap with the release*, its *Where both change* cell, says that both works state rules in `docs/architecture.md`, "#74 in *Reading usage limits*, this work in *Agent adapters*, *Options for launching Claude Code* and *State lives in three places*". Since `a99d644ef`, this work also changes *Reading usage limits*, by the two `change` operations the fold added, and the correction row at `:96` does not name this cell. #74 has merged, and the settle orders the two operations on that section by their merges, so no reader merges or settles wrongly on the cell. | `agentory/threads/1797363383-stage-and-work-item-budget/frame/plan.md:70` |

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| `git grep -n -o -E "no person and no time limit\|no person and no time$\|by no person and by no time limit\|a person or the session's time limit\|시간 한도가 멈" -- docs apps/desktop/src` at the worktree's top, round 3's `evidence:` line | exit 1, no line |
| `git grep -n -i -E "time limit" -- docs apps/desktop/src`, filtered for lines that also hold "usage", "stopped" or "person" | the places listed under `confirms: round-3#1`, each naming the budget, and lines of the gate's and the time limit's own stops that state no guard |
| A `python3` script at the worktree's top that reads the two `change` operations on *Reading usage limits* and *사용량 읽기* from `frame/design.md`, and tests each `from:` and `to:` against `git show d37f987c6:<file>` and against the file at HEAD | for each edition: `from:` stands at the base and not at HEAD; `to:` stands at HEAD and not at the base; `to:` with its `check:` line ends its paragraph |
| `git diff -U0 a0e45a62c HEAD -- apps/desktop/src`, filtered for lines that are not a comment | no line |
| `git diff --stat a0e45a62c HEAD -- apps/desktop/test` | no line |
| `git diff d37f987c6 HEAD -- apps/desktop/src`, filtered for `gh`, `pullRequest` and `watch` | only the parameter line of `handlerTable` and its call in `daemon-wiring-clients.ts`, which gain `budgets` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | exit 0. Four files, each judged by a `One subject:` line above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | exit 0. Twelve lines, each judged above |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, the script being the plugin's | exit 0. It refused nothing and printed no notice at a line of `frame/design.md` and no line for `File length`. It named the gate record and `inspection.md` as not yet written, which are the orchestrator's and the inspector's, and the pull request as not yet open |

The broad gate is the orchestrator's, and the closing memo labels the suite, the lint and the typecheck `unverified` with the orchestrator as their answerer, which is honest. Nothing is open after this round. What comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn.
