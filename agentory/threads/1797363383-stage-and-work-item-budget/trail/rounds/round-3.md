# Review round 3: 1797363383-stage-and-work-item-budget

```iadd
target: a0e45a62c, fixes d1d498cdf..a0e45a62c
```

This is a verifying round over a merge of the base. Round 2 closed no finding, so no `confirms:` line is owed. The range holds the round 2 record (`9d302dc8a`), the merge of `origin/release/v0.9.0` at `d37f987c6` (`bff02564d`), the typecheck repair of a case (`1680b9a7f`), the merge's phase record (`b01962e91`) and the frame fold (`a0e45a62c`). As `skills/code-review/merge-round.md` states, the round reviewed the merge's resolution and the branch's own commits. It held this work's diff and its records against the merged tree, and reviewed none of the text the base brought in. Carried from earlier rounds as coordinates and not as verdicts: where the budget's units stand (`budget-hold.ts`, `daemon-budgets.ts`, `daemon-role-sessions.ts`), and round 2's row of `## Not judged` on the six decimals Claude Code is given, which this range does not touch and which stays the orchestrator's. Every verdict below was reached at the target. Probes ran in a `git clone --no-local` of the worktree at `a0e45a62c`, written `<scratch>/clone` below, `<scratch>` being this round's scratch folder, with `pnpm install --frozen-lockfile --prefer-offline` run in it.

## Findings

### 1. The usage limit's rule, as merged, reads a stage that its budget stopped as a stage that ended at the usage limit

```iadd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:177`, `docs/architecture.ko.md:177`, `apps/desktop/src/daemon/daemon-chain-stage.ts:276`, `apps/desktop/src/daemon/usage-hold.ts:6`, `apps/desktop/src/daemon/usage-hold.ts:127-128`, `agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md:13`
evidence: executed `git grep -n -o -E "no person and no time limit|no person and no time$|by no person and by no time limit|a person or the session's time limit|시간 한도가 멈" -- docs apps/desktop/src` at the target, which printed the seven places in `location:` other than the frame's; read `apps/desktop/src/daemon/daemon-chain-stage.ts:276-278`, `apps/desktop/src/daemon/daemon-role-sessions.ts:434`, `apps/desktop/src/daemon/daemon-role-sessions.ts:445-447`
```

Why it matters: the merge brought in #74's rule on the usage limit, in `docs/architecture.md` *Reading usage limits* at `:177` and its Korean edition. That rule states two sentences on a stage whose session ended other than finished. A stage "stopped by no person and by no time limit of the daemon's", where the account then keeps a value that names the limit reached, "ended at the usage limit". That end is no failure, and the chain rests and starts the stage again at the reset. "A stage a person or the session's time limit stopped stays a failure", because "the stop is the person's word or the daemon's own bound". This work adds a third stop, the budget. Read as written, the first sentence covers a stage that its budget stopped. So the policy says such a stage rests and runs again after the reset, and spends its budget a second time. The code does the opposite, and does what this work's own rule at `docs/architecture.md:132` asks. A budget's stop sets `stopped: "limit"` (`daemon-role-sessions.ts:434` for tokens, `:447` for dollars). `runStage` reads the account's values only where `stopped` is null (`daemon-chain-stage.ts:278`). So the stage fails and the chain stops. The merge's resolution added the budget to the doc of `runStage` (`:207`, `:215`) and to one inline comment (`:277`). It did not add it to the policy, to the inline comment just above (`:276`), or to `usage-hold.ts`, whose header (`:6`) and the doc of `limitEnd` (`:127-128`) state the guard as "no person and no time limit". A later reader who acts on the policy, such as the settle or the next builder of the usage hold, could narrow the guard to match it. `stopped !== null` would become a test for a person or a time limit, and a stage stopped at its budget would then rest and run again. `merge-round.md` places such a finding in the file of this work's diff: `docs/architecture.md` and its Korean edition are files this work edits, at `:117`, `:132` and `:316`. The merged-in text is named on `evidence:`. The frame's Grounding row for *Reading usage limits* (`frame/design.md:13`) says "this work adds no rule to that section", and that sentence says what the work does. The fix changes that section, so the row then needs a correction row. The search above is a sample (contract rules 12 and 19), since it finds the guard only where it is worded with these phrases. The grep of `docs/design.md`, `docs/product.md`, `docs/iadd.md` and `apps/desktop/src/shared` for "usage limit" beside "stopped" or "time limit" found no other statement of the guard.

The paste-ready fix rewrites each place in place. Each `to:` below replaces the `from:` text whole.

```text
docs/architecture.md:177
  from: A stage whose session ended other than finished and was stopped by no person and by no time limit of the daemon's, where
  to:   A stage whose session ended other than finished and was stopped by no person, by no time limit of the daemon's and by no budget, where
  from: A stage a person or the session's time limit stopped stays a failure and stops its chain, whatever its account's values then say, since the stop is the person's word or the daemon's own bound,
  to:   A stage a person, the session's time limit or its budget stopped stays a failure and stops its chain, whatever its account's values then say, since the stop is the person's word or the daemon's own bound,
docs/architecture.md:178, the check: line, gains the two files that hold the budget's part:
  apps/desktop/test/chain-usage-hold.test.ts apps/desktop/test/daemon-budgets.test.ts

docs/architecture.ko.md:177
  from: 세션이 끝남(finished)이 아닌 채로 끝났고 사람이나 데몬의 시간 한도가 멈추지 않은 단계에서,
  to:   세션이 끝남(finished)이 아닌 채로 끝났고 사람도, 데몬의 시간 한도도, 예산도 멈추지 않은 단계에서,
  from: 사람이나 세션의 시간 한도가 멈춘 단계는 그때 계정의 값이 무엇을 말하든 실패로 남고 체인을 멈춥니다.
  to:   사람이나 세션의 시간 한도나 예산이 멈춘 단계는 그때 계정의 값이 무엇을 말하든 실패로 남고 체인을 멈춥니다.
docs/architecture.ko.md:178 gains the same two files.

apps/desktop/src/daemon/daemon-chain-stage.ts:276
  from: // A session that ended other than finished, and that no person and no time limit stopped, where
  to:   // A session that ended other than finished, and that no person, no time limit and no budget stopped, where

apps/desktop/src/daemon/usage-hold.ts:6
  from: // and that no person and no time limit stopped, ended at that limit, with
  to:   // and that no person, no time limit and no budget stopped, ended at that limit, with
apps/desktop/src/daemon/usage-hold.ts:127-128
  from:  * where the session ended other than finished and no person and no time
         * limit stopped it, which the caller reads before it asks
  to:    * where the session ended other than finished and no person, no time
         * limit and no budget stopped it, which the caller reads before it asks

agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md, ## Rule changes, two operations:
- change
  file: docs/architecture.md
  section: Reading usage limits
  from: <the two English sentences above, each as it stands>
  to: <the same two sentences with the budget, as above>
    check: apps/desktop/test/usage-hold.test.ts apps/desktop/test/daemon-usage-hold.test.ts apps/desktop/test/view-usage-hold.test.ts apps/desktop/test/chain-usage-hold.test.ts apps/desktop/test/daemon-budgets.test.ts
- change
  file: docs/architecture.ko.md
  section: 사용량 읽기
  (the two Korean sentences, the same way)
The Grounding row of *Reading usage limits* (frame/design.md:13) is corrected by a correction row of
frame/plan.md *Judgments of the run*: this work now names the budget in that section's two sentences
on a stage's end, and adds no other rule there.
```

The two operations above hold placeholders for the frame's `from:` and `to:` text. The fix pass writes in each the whole sentence as the document holds it before and after the edit. The case the new clause needs exists already: `## Probes` shows that the guard's case for a stop with `stopped: "limit"` fails when the guard is narrowed, and `daemon-budgets.test.ts:170` and `:185` pin that a budget's stop sets that value. So the fix owes no new case.

```iadd
verdict: fixed a99d644ef
answer: The finding holds: a budget's stop sets `stopped: "limit"` (`daemon-role-sessions.ts:434`, `:447`), and `runStage` reads the account's values only where `stopped` is null (`daemon-chain-stage.ts:278`), so a stage its budget stopped stays a failure, which the rule as merged did not say. In `a99d644ef` the rule of `docs/architecture.md` *Reading usage limits* and of `docs/architecture.ko.md` *사용량 읽기* now names the budget in both sentences on a stage's end, and its `check:` line in both editions gains `apps/desktop/test/chain-usage-hold.test.ts` and `apps/desktop/test/daemon-budgets.test.ts`; the comment at `daemon-chain-stage.ts:276`, the header of `usage-hold.ts` and the doc of `limitEnd` name the budget beside a person and the time limit. The paste-ready fix was read and written in the pass's own words in two places: the grounds of the second sentence, which named only "the person's word or the daemon's own bound", now also name "the spend the person allowed", in the paragraph, its Korean edition and the comment at `daemon-chain-stage.ts:277`, since a budget is neither; and the Korean second sentence reads "사람, 세션의 시간 한도, 예산 가운데 하나가 멈춘 단계는". The same commit corrects two places the finding does not name: the doc of `HeadlessInfo.stopped` in `apps/desktop/src/shared/protocol-sessions.ts`, which gave `limit` as the time limit alone, and the second item of `changelog.md`, which now says that a stage its budget stopped does not rest on the usage hold. The `evidence:` command, run again at `a99d644ef`, prints no place (exit 1). The two `change` operations of `frame/design.md` `## Rule changes` and the correction of its *Grounding* row at `:13` are frame lines the crafter does not write; the pass handed their text to the orchestrator. No case was added, as the finding states: `chain-usage-hold.test.ts`'s case of a stop with `stopped: "limit"` and `daemon-budgets.test.ts:170` and `:185` hold the guard, and the change is comments and documents alone, so no unit adds behaviour and no mutation run was owed. Runs at `a99d644ef` in `apps/desktop`: `pnpm run typecheck` exit 0; `node scripts/documents-check.mjs` at the top exit 0; `agentic rules --check` exit 0; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 188 files `tests-reading.mjs` lists for the changed paths and `test/view-usage-hold.test.ts`, `Test Files  1 failed | 181 passed | 7 skipped (189)`, the one failure `daemon-merge-pull-request.test.ts`'s case of scenario 8, which failed twice and passed twice at `a99d644ef`, and passed once each at `a0e45a62c`, whose code differs from `a99d644ef` in comments alone, and at the release branch's `d37f987c6`, so it fails in some runs and not by this fix: the case counts the fake gh's calls from a point and can meet a `pr view` of the daemon's own read of the pull request.
location: `apps/desktop/src/shared/protocol-sessions.ts`, `agentory/threads/1797363383-stage-and-work-item-budget/changelog.md`
```

## Confirmations

What matched: the merge changed nothing of this work that it did not resolve on purpose. For each path of `git diff --name-only d37f987c6 a0e45a62c`, the work's added and removed lines against the base were compared with its lines against the old merge base `a8777687a`, at `9d302dc8a` (executed, `## Probes`). They differ only in the merge's five conflicted files, the three builders and `daemon-parts.ts`, and `claude-launch.test.ts` of `1680b9a7f`. Two of the conflicted files, `adapters/fake.ts` and `protocol.ts`, show the same diff as before the merge, so their resolution kept this work's lines whole. `git diff --stat d37f987c6 a0e45a62c` lists only the 43 paths of this work, so no line of the base outside them was dropped (executed).

What matched: each resolution keeps both works (read). In `daemon-handlers.ts` the table takes `budgets` beside #74's `usageHold`. In `protocol.ts`, `setBudgets` stands before #74's `setCaps` with `usageHold`. In `adapters/fake.ts` the loop of `calls` runs before #74's `limitEnd`, and no case gives both. In `daemon-chain-stage.ts` the code of `runStage` is the base's with this work's `try`/`catch` of `BudgetReached`, and the doc names both reads in the order the code runs them. In `daemon.ts` the root keeps `stopCounts` as one call of `parts.clientsSubject.stopCounts()`, and `ClientsSubject` still receives `sessions` and `headless` (`daemon-clients.ts:109-110`, `:134-135`).

What matched: each placement stands where #1345's cut and `docs/architecture.md` *Overall layout* put a subject's wiring (read). `wireLoad` builds `BudgetsSubject` after `stageRanges` (`daemon-wiring-load.ts:62`). `DaemonParts.budgets` holds it (`daemon-parts.ts:82-83`). `wireSessions` hands `parts.budgets.store` to the role sessions (`daemon-wiring-sessions.ts:95`). `wireClients` hands `parts.budgets` to the handler table and to the clients' connection (`daemon-wiring-clients.ts:12`, `:29`). The root calls `wireLoad` before `wireSessions` and `wireClients` (`daemon.ts:233-240`). The budgets' arrows reach `parts.clientsSubject` only when a message is sent, after `wireClients` has built it. No new caller of `beginHeadless` or `startRoleSession` came in from the base (`git grep`, executed): the two callers are `runStage` and `startRoleSession`, as before. The base changed none of `protocol-roles.ts`, `protocol-sessions.ts`, `protocol-ledger.ts`, `daemon-role-sessions.ts` and `app-settings.ts` (`git diff --stat a8777687a d37f987c6`, executed).

What matched: `1680b9a7f` changes only the helper's return. `?? ""` gives an empty string where the index holds nothing, which `/^\d+(\.\d+)?$/` and `toBe("12.345679")` refuse as before, so the case still fails on `String(launch.budgetUsd)`, as round 2's break showed. `noUncheckedIndexedAccess` stands in `apps/desktop/tsconfig.json:9` (read). The typecheck was not run, by contract rule 2.

What matched: the hold and the budget, the two facts the spawn asked about, each judged for a case.
- **The usage hold is read before the budget at a stage's start.** No case owes it. No *Scope* item, acceptance row or `check:` line states the order: only `frame/plan.md` *Overlap with the release* describes it. Either order begins no session and spends nothing. The order decides only which sentence the person reads first: a rest until the reset and then the budget's stop, or the budget's stop at once. The order also follows from the structure. The hold is read in `runStage` before it calls `beginHeadless` (`daemon-chain-stage.ts:231-232`, `:248`), and the budget is read only inside `beginHeadless`, which `frame/plan.md` *Alternatives considered* row 6b keeps as the one place. To reverse the order, an edit would have to add the second read that row 6b rejects.
- **A stage its budget stopped keeps `stopped: "limit"`, which #74's end at the usage limit skips.** This needs no case of its own, since two cases hold it between them. `daemon-budgets.test.ts:170` and `:185` pin that a token stop and a dollar stop each set `stopped: "limit"`. #74's case "stops the chain whose round's session reached its time limit ..." of `chain-usage-hold.test.ts` pins that a stop with `stopped: "limit"` is skipped. With the guard narrowed to `session.info.stopped === "request"`, that case failed (`## Probes`). The facts would come apart only where an edit told a budget's `limit` from a time limit's, and such an edit changes one of the two pinned lines. The rule that states the fact is wrong as merged, which is finding 1.

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, its markup and its style with no logic, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names; this range adds nothing to it beyond the base's lines (1961, 1942 at the merge base).

One subject: `apps/desktop/src/renderer/renderer.ts` it is the window's table of the handlers of the daemon's messages, and this work's lines are the handler of `budgets` (898, 890).

One subject: `apps/desktop/src/renderer/shared.ts` it holds the state the window keeps of what the daemon said, and this work adds its `budgets` (822, 819).

One subject: `apps/desktop/test/screenshots-views.ts` it holds the views of the screenshot run, and this work adds the scroll of the Settings view to its budgets (872, 869).

`apps/desktop/src/daemon/daemon.ts`, named by rounds 1 and 2, is no longer named: the cut left it at 510 lines.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed twelve lines, the twelve of round 2. Only line numbers in files of the base moved. The case of `1680b9a7f` is in none of them. Each line:

- `gated` `apps/desktop/test/settings-budgets.test.ts:25`: stands. `describe.skipIf(process.platform !== "darwin")` is the gate every built-app file takes.
- `paired` bodies, 12 tokens, `view-budgets.test.ts:30` with `claude-memory.test.ts:42`, `package.test.ts:178` and `publish-mark.test.ts:22`: stands. It is one `expect` of a constant, the sentence a person reads under the budgets' rows.
- `paired` bodies, 32 tokens, `view-budgets.test.ts:46` with five cases of other subjects: stands. It pins `fieldLabel`, and the others pin other functions.
- `paired` bodies, 33 tokens, `budget-hold.test.ts:42` with `release-opening.test.ts:49`: stands. It is the one case of `launchUnit`.
- `paired` bodies, 48 tokens, `budget-hold.test.ts:88` with `machine.test.ts:412`: stands. It is the one case of `amountSays`. The base moved the other case from `:396`.
- `paired` bodies, 65 tokens, `budgets.test.ts:20` with `creation-checks.test.ts:128`: stands. It is the one case of `holdsBudget`.
- `paired` titles 10/13, `daemon-role-sessions-ledger.test.ts:145` with `:151`: both stand. One is for a stop by the limit and one for a stop by a request.
- `paired` titles 8/10, `budgets-store.test.ts:70` with `accounts.test.ts:189`: stands. The other case pairs a store of another subject.
- `paired` titles 8/10, `budgets-store.test.ts:70` with `line-comments.test.ts:170`: stands, for the same reason.
- `paired` titles 8/10, `budgets-store.test.ts:70` with `machine.test.ts:312`: stands, for the same reason.
- `paired` titles 8/10, `budgets-store.test.ts:70` with `machine.test.ts:357`: stands, for the same reason.
- `paired` titles 9/11, `view-budgets.test.ts:66` with `:71`: both stand. The tokens field and the dollars field each go through their own rule of `shared/budgets.ts`.

The seams the merge placed are the budgets' `send` and `broadcast` in `wireLoad`, the store in `wireSessions`, the two uses in `wireClients`, and the root's `stopCounts`. `trail/phases/base-merge.md` claims a red `agentic mutate` run for each. Read as claims, each replaced text is the seam, and each named test file runs a `Daemon` through those builders. So the round did not run those breaks again. The round ran the one break no claim holds: the seam where #74's end at the usage limit meets this work's stop.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 5 calls `beginHeadless` "the one place that reads the account a session runs under". Since the merge, `runStage` resolves that account too, through `accountFor` in `usageHoldOf` (`apps/desktop/src/daemon/daemon-chain-stage.ts:326-328`), to read the hold. The sentence is the reason the budget's check stands in the launch, and no reader would build or settle wrongly on it. | `agentory/threads/1797363383-stage-and-work-item-budget/frame/design.md:49` |

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| A loop over `git diff --name-only d37f987c6 a0e45a62c -- . ':!agentory'`, comparing for each path the `+`/`-` lines of `git diff -U0 a8777687a 9d302dc8a` and of `git diff -U0 d37f987c6 a0e45a62c`, at the worktree's top | exit 0. Eight paths differ: `daemon-chain-stage.ts`, `daemon-handlers.ts`, `daemon-parts.ts`, `daemon-wiring-clients.ts`, `daemon-wiring-load.ts`, `daemon-wiring-sessions.ts`, `daemon.ts`, `claude-launch.test.ts`. Every other path of the work's diff has the same lines |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts test/daemon-budgets.test.ts` in `apps/desktop` of `<scratch>/clone`, after `session.info.stopped !== null` at `src/daemon/daemon-chain-stage.ts:278` was edited to `session.info.stopped === "request"`, then restored | exit 1, `Tests  1 failed \| 20 passed (21)`: "stops the chain whose round's session reached its time limit in a run "Start now" began past a value that names the limit reached, as any stop of the daemon's (S9, S10)" failed. The nine cases of `daemon-budgets.test.ts` passed. `git status --porcelain` of the clone named only the run's output file after the restore |
| `git grep -n -o -E "no person and no time limit\|no person and no time$\|by no person and by no time limit\|a person or the session's time limit\|시간 한도가 멈" -- docs apps/desktop/src` at the worktree's top | the seven places of finding 1 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` at the worktree's top | exit 0. Four files, each judged by a `One subject:` line above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` at the worktree's top | exit 0. Twelve lines, each judged above |

The broad gate is the orchestrator's, and the closing memo labels it `unverified` with the orchestrator as its answerer. Finding 1 is open. Its fix touches two policy paragraphs, three code comments and the frame, and the next round reads that fix diff.
