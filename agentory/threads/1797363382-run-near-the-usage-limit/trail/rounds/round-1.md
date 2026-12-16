# Review round 1: 1797363382-run-near-the-usage-limit

```iadd
target: 19b6bd6c4 against origin/release/v0.9.0
```

The round reviewed the branch at `19b6bd6c4` against its merge base with `origin/release/v0.9.0`, `a8777687a`. It read issue #74 through `gh issue view 74`. It carried no fact from an earlier round, since this is the first.

The base moved after the branch was cut. `origin/release/v0.9.0` stood at `439300dd4` (#1331) when the round fetched, and #1332 had not reached it. #1331 changes the update's download and trust (`apps/desktop/src/main/update-source.ts`, `apps/desktop/src/main/update-trust.ts`, their tests), `.github/workflows/owlery-inspection.yml`, `apps/desktop/package.json`, its own work item's records and `docs/architecture.md` (and its Korean edition) at the paragraph on the macOS package, near line 564. This work changes `docs/architecture.md` at *Reading usage limits*, near line 171, and touches none of #1331's other paths. So the base's change touches nothing this work reads. `git merge-tree --write-tree HEAD origin/release/v0.9.0` exited 0 and printed a tree, so the two merge with no conflict.

## Findings

### 1. A person's stop of a stage, or the stage's time limit, becomes a rest on the usage limit that starts the chain again by itself at the reset

```iadd
severity: must
kind: acted-on record
location: `apps/desktop/src/daemon/daemon-chain-stage.ts:259-263`, `apps/desktop/test/chain-usage-hold.test.ts`, `agentory/threads/1797363382-run-near-the-usage-limit/frame/design.md:91`, `agentory/threads/1797363382-run-near-the-usage-limit/frame/design.md:123`, `docs/architecture.md:174`, `docs/architecture.ko.md:174`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_stop_at_limit.test.ts` in `apps/desktop` of a clone at `19b6bd6c4` (`## Probes`); read `apps/desktop/src/daemon/daemon-chain-stage.ts:258-263`, `apps/desktop/src/daemon/daemon-role-sessions.ts:276-284`, `apps/desktop/test/chain-start-stopped.test.ts:72-81`
```

Why it matters: before this work, a person who pressed "Stop" on a stage's session left the chain `stopped`, and only the person started it again (`apps/desktop/test/chain-start-stopped.test.ts:72-81`). `runStage` now reads every session that ended other than `finished` against the account's values (`apps/desktop/src/daemon/daemon-chain-stage.ts:259-263`). It does not read why the session ended. `RoleSessionsSubject.stopHeadless` marks a stopped session `failed` and records why in `info.stopped`, `request` for a person's press and `limit` for the session's time limit (`apps/desktop/src/daemon/daemon-role-sessions.ts:276-284`). The values are kept per account, so a value of status `reached` that another session handed over under the same account counts as this stage's limit end. The probe ran two work items under System default. Work item A's round was still running when work item B's round handed over a `reached` 5-hour value. Then the person stopped A's round. A's chain did not stop: it rested on the usage limit, `waits: "usage"`, with the sentence "Review round 1 ended at the usage limit of System default. The chain goes on from its last finished stage once the limit resets", and the stage was listed `reached: "usage"`. The hold's turn then starts that chain at the reset with nobody asking, which reverses the person's stop. The approval line also says "Usage limit" in place of the stop's failure. A person is likely to press Stop exactly when the account reaches its limit, so this path is not rare.

The frame told the build to do this. `frame/design.md` S9 (line 91) and the `add` of `## Rule changes` (line 123) give the limit end to every "session that ended other than `finished`", and `docs/architecture.md:174` and its Korean edition now state the same. The class is wider than the stop: any failure of the stage's own, such as a crash, also reads as a limit end once another session under the account handed over `reached` after the stage started. The fix below closes the stops, which reverse a person's word or the daemon's own bound. Whether a crash under a reached account should rest or stop is the frame's to decide. The stronger form reads only the `reached` values the stage's own session handed over, which `daemon-role-sessions.ts` could mark on the session at its `limit` event, and the fix pass weighs it.

```ts
// apps/desktop/src/daemon/daemon-chain-stage.ts, in runStage
// A stage a person or the session's time limit stopped stays a failure: the stop is the person's word, or the daemon's own bound, and not the account's limit.
const account = failure === null || session.info.stopped !== null ? undefined : this.heldAccount(session.info.accountId ?? SYSTEM_DEFAULT_ID);
```

The same commit owes these statements of the fact, found by `git grep -n -F "ended other than finished" -- docs apps/desktop/src agentory/threads/1797363382-run-near-the-usage-limit`, which is a sample since a statement in other words escapes it: `apps/desktop/src/daemon/daemon-chain-stage.ts:200` and `:259`, `apps/desktop/src/daemon/usage-hold.ts:5` and `:126`, `docs/architecture.md:174`, `docs/architecture.ko.md:174` (the clause "세션이 끝남(finished)이 아닌 채로 끝난 단계에서"), and `changelog.md:8`. Each gains "and no person and no time limit stopped it", or the Korean "사람이나 시간 한도가 멈추지 않았고". The frame's S9 and its `## Rule changes` text take a correction row. The case belongs in `apps/desktop/test/chain-usage-hold.test.ts`: the probe of `## Probes` holds it, with its expected state `stopped` and the stop's sentence.

```iadd
verdict: fixed b84e193d0
answer: The fix pass read the paste-ready guard against the correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-16 that rewrites S9, and against `HeadlessInfo.stopped` (`apps/desktop/src/shared/protocol-sessions.ts`), which `stopHeadless` sets to `request` or `limit` and nothing else sets on a stage's session, and applied it as written: `runStage` now asks for no limit end where `session.info.stopped !== null`, so a stop by a person or by the session's time limit stays a failure and the chain stops. The fix adds a guard and replaces no mechanism, and the finding carries no `recurs:` line. Two cases in `apps/desktop/test/chain-usage-hold.test.ts` hold it, each with a round's session that the fake adapter's `work` holds open until the case's cleanups, so only the stop ends it: a person's stop of one work item's round after the other work item's round handed over a `reached` value under System default, which is the round's probe, and a round started by "Start now" past a `reached` value kept at the daemon's clock that then reaches its time limit. Commit `a02d10a98` gave the cases that hold: the forms of `b84e193d0` timed the round with the adapter's delay, and in the run of the listed files on a loaded machine the person's round finished before the stop and the case failed with the chain rested. Each case at `a02d10a98` was seen red at `290130ddc` with `agentic red`, its failing line the assertion that reads `rested` and `usage` where `stopped` was expected. `agentic mutate` turned three mutants of the guard red: the guard taken out (both cases), `stopped === "request"` (the time-limit case) and `stopped === "limit"` (the person's case); none survived. A break of the seam, `stopHeadless` no longer setting `info.stopped` in `apps/desktop/src/daemon/daemon-role-sessions.ts`, turned both cases red. A crash under a reached account still rests, as the correction row decides. Comments of `daemon-chain-stage.ts` and `usage-hold.ts`, `docs/architecture.md:174` and `docs/architecture.ko.md:174` now name the condition and its reason, and `changelog.md` names the stop. The evidence's `git grep -n -F "ended other than finished" -- docs apps/desktop/src agentory/threads/1797363382-run-near-the-usage-limit`, run again at `e372e2f08`, prints `changelog.md:8`, `daemon-chain-stage.ts:200` and `:262`, `usage-hold.ts:5` and `:127` and `docs/architecture.md:174`, each now carrying the condition; `trail/rounds/round-1.md:32`, which is this finding; and `frame/design.md:123`, the `add` whose new `to:` the orchestrator writes from the fix pass's hand-back.
location: `apps/desktop/src/daemon/usage-hold.ts`, `agentory/threads/1797363382-run-near-the-usage-limit/changelog.md`
```

### 2. The Korean approval-line row now gives the broad gate's reason after the usage-limit sentences, where it reads as the reason of the limit

```iadd
severity: should
kind: acted-on record
location: `docs/design.ko.md:488`, `agentory/threads/1797363382-run-near-the-usage-limit/frame/design.md:139`
evidence: executed `git grep -n -F "그 실패는 검수자의 실패가 아니기 때문입니다" -- docs agentory/threads/1797363382-run-near-the-usage-limit`; read `docs/design.ko.md:488`, `docs/design.md:488`
```

Why it matters: in the Korean edition the gate's sentence and its reason were two sentences: "전체 검사가 실패한 검수자의 자리는 기다림의 표시를 씁니다. 그 실패는 검수자의 실패가 아니기 때문입니다." The `change` of `frame/design.md:136-139` took only the first sentence as its `from:` and appended the usage-limit sentences after it. So `docs/design.ko.md:488` now reads: the gate's place takes the mark of a wait; a place whose stage ended at the usage limit says "Usage limit"; the limit is no failure of the role; its line names the account and the reset; "그 실패는 검수자의 실패가 아니기 때문입니다". The last sentence's "그 실패" now follows the usage limit and names the inspector, so a reader of the design document takes it as the reason of the limit's place, which is any role's. The English edition (`docs/design.md`) keeps the reason in the gate's own sentence and reads right. The command above prints only `docs/design.ko.md:488` for the reason sentence.

```text
docs/design.ko.md:488, in the row 승인 줄, the passage as it should read:
전체 검사가 실패한 검수자의 자리는 기다림의 표시를 씁니다. 그 실패는 검수자의 실패가 아니기 때문입니다. 단계가 사용 한도에서 끝난 자리는 "Usage limit"이라고 말하고 기다림의 표시를 씁니다. 한도는 그 역할의 실패가 아니기 때문입니다. 자리들 아래에 오는 그 자리의 줄은 계정과 그 한도가 다시 채워지는 시각을 말합니다.

frame/design.md:136-139, the operation's from: and to: then take the reason sentence too:
  from: 전체 검사가 실패한 검수자의 자리는 기다림의 표시를 씁니다. 그 실패는 검수자의 실패가 아니기 때문입니다.
  to: (the passage above)
```

```iadd
verdict: fixed 4f7354fc8
answer: `docs/design.ko.md:488` now gives the gate's reason, "그 실패는 검수자의 실패가 아니기 때문입니다", right after the gate's own sentence, and the usage-limit sentences follow it, as the round's passage reads. The evidence's `git grep -n -F "그 실패는 검수자의 실패가 아니기 때문입니다" -- docs agentory/threads/1797363382-run-near-the-usage-limit`, run again at `e372e2f08`, prints `docs/design.ko.md:488`, which now reads in that order, and lines of `trail/rounds/round-1.md`, which is this finding. The frame's operation at `frame/design.md:136-139` takes its new `from:` and `to:` from the fix pass's hand-back, which the orchestrator writes.
```

### 3. The rule in `docs/architecture.md` and the row in `docs/design.md` each state what the dialog of "Start now" says, so the fact has two homes

```iadd
severity: should
kind: acted-on record
location: `docs/architecture.md:174`, `docs/architecture.ko.md:174`, `agentory/threads/1797363382-run-near-the-usage-limit/frame/design.md:123`, `agentory/threads/1797363382-run-near-the-usage-limit/frame/design.md:128`
evidence: executed `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, `<plugin>` being the AgenticSeal plugin's root; executed `git grep -n -F "that a stage that reaches the limit ends, and that the chain then waits for" -- docs agentory/threads/1797363382-run-near-the-usage-limit`
```

Why it matters: the chain check printed two notices on the frame's `## Rule changes`: "agentory/threads/1797363382-run-near-the-usage-limit/frame/design.md:123  this `to` repeats a passage of `docs/design.md`: 10 of its runs of 15 words stand there, one of them "that a stage that reaches the limit ends, and that the chain then waits for"", and "agentory/threads/1797363382-run-near-the-usage-limit/frame/design.md:163  this `to` repeats a passage of `docs/architecture.md`: 10 of its runs of 15 words stand there, one of them "that a stage that reaches the limit ends, and that the chain then waits for"". Both operations are written, so `docs/architecture.md:174` and `docs/design.md:507` now each state what the dialog says of a start before the reset, and so do their Korean editions at line 174 and line 507. What the window says is the design document's (`docs/design.md` *Components and their states*). A later change of the dialog's words that edits one home leaves the other stating the old words. The command above prints the two `docs/` places and the frame's S8 (line 90), which is a scenario and no copy. The search is a sample: a statement in other words escapes it.

```text
docs/architecture.md:174, the sentence on "Start now", as it should read:
"Start now" in the work item's view starts a held chain at once, once the person reads what a start before the reset does (`docs/design.md` *Components and their states*, *The hold on the usage limit*), and the run the press starts reads no hold.

docs/architecture.ko.md:174, the same sentence:
작업 화면의 "Start now"는 사람이 다시 채워지기 전에 시작하면 어떻게 되는지 읽은 뒤 붙잡힌 체인을 바로 시작하고(`docs/design.ko.md` 「부분과 그 상태」의 "사용 한도의 붙잡기"), 그 누름이 시작한 실행은 붙잡기를 읽지 않습니다.

frame/design.md:123 and :128, the `to:` texts of the two `add` operations, take the same sentences, by a correction row.
```

```iadd
verdict: fixed b84e193d0
answer: `docs/architecture.md:174` no longer says what the dialog of "Start now" says: its sentence now starts the held chain once the person has read what a start before the reset does, and links `docs/design.md` *Components and their states* for *The hold on the usage limit*; `docs/architecture.ko.md:174` does the same with `docs/design.ko.md` 「부분과 그 상태」 and "사용 한도의 붙잡기". The evidence's `git grep -n -F "that a stage that reaches the limit ends, and that the chain then waits for" -- docs agentory/threads/1797363382-run-near-the-usage-limit`, run again at `e372e2f08`, prints `docs/design.md:507`, the one home; `frame/design.md:90`, S8, a scenario and no copy; `frame/design.md:123` and `:163`, the `add` operations whose new `to:` the orchestrator writes from the fix pass's hand-back; and lines of `trail/rounds/round-1.md`, which is this finding. The Korean words, `git grep -n -F "한도에 이른 단계는 끝나" -- docs agentory/threads/1797363382-run-near-the-usage-limit`, print `docs/design.ko.md:507`, the Korean home, and `frame/design.md:128` and `:167`, the Korean `add` operations, `:128` among those the orchestrator rewrites. The chain check's two notices on `frame/design.md:123` and `:163` stand until that rewrite of the `to:` text of line 123.
```

## Confirmations

What matched: the change does what issue #74 asks, the stop of finding 1 aside. Each *Done when* item has its code: the read before every stage that runs a session (`apps/desktop/src/daemon/daemon-chain-stage.ts:221-222`, reached by every `runStage` call of `daemon-chain-run.ts`), the line that says the wait and the reset time (`apps/desktop/src/shared/line-state.ts:154`, `apps/desktop/src/renderer/view/line.ts:263`), the start at the reset or on the person's word (`apps/desktop/src/daemon/daemon-usage-hold.ts`), the dialog that says what may happen (`apps/desktop/src/renderer/view/usage-hold.ts:27`), the limit end told apart with the draft kept (`apps/desktop/src/daemon/chain-start-refusal.ts:164`), the rule in `docs/architecture.md:174` with the threshold in the Machine dialog, and the fake adapter's `limitEnd` (`apps/desktop/src/daemon/adapters/fake.ts:130-135`). Read, and executed by the breaks of `## Probes`.

What matched: what worked before still works outside finding 1. A failure with no `reached` value since the stage started stays a failure (`apps/desktop/test/chain-usage-hold.test.ts:174`), `chainOf` keeps every earlier mark, and the rename of `startBuiltAfter` to `startResting` leaves its body as it was (read in the diff of `apps/desktop/src/daemon/daemon-chain-start.ts` and `daemon-prerequisites.ts`). The move of `windowWords` and `shareWords` to `apps/desktop/src/shared/protocol-accounts.ts` keeps both bodies unchanged. Read.

What matched: the tests protect the seams the diff touches. Each break of `## Probes` failed the case of the module on the other side: the idle exit, the accounts' and the share's wiring into the hold's turn, the store's read of `waits: "usage"`, and the draft rule. Executed. A break of the end of the pass "Start now" gives (`daemon-chain-run.ts`, `this.pastHold.delete`) waited 500 s for the machine's slots, which another worktree's whole suite held, and ran no case; `trail/phases/phase-2.md` claims that break red, and the round read that claim and did not run it again.

The frame placed the hold's judgment in `apps/desktop/src/daemon/usage-hold.ts`, the hold's turn in `apps/desktop/src/daemon/daemon-usage-hold.ts` and the window's part in `apps/desktop/src/renderer/view/usage-hold.ts` and `apps/desktop/src/renderer/usage-hold.ts`, and the diff put each there. The read in `daemon-chain-stage.ts` (`usageHoldOf`, `pastHold` and the limit end in `runStage`) is the unit `frame/plan.md` *Alternatives considered* row 26 places there.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it grew by 12 lines, the rest on `UsageHeld` and the end of the pass "Start now", both acts of the chain's run, which stays its one subject.

One subject: `apps/desktop/src/daemon/daemon.ts` it grew by 6 lines of wiring, an import, a field and one construction of the hold's turn, and stays the root that builds each subject, at 1,000 lines, which `scripts/file-sizes.mjs` `LIMIT` allows.

One subject: `apps/desktop/src/renderer/index.html` it grew by the hold's place, its style and its dialog, and stays the window's page of markup and style, which `scripts/file-sizes.mjs` `EXCEPTIONS` names.

One subject: `apps/desktop/test/screenshots-views.ts` it grew by 7 lines that scroll two sidebar rows into sight and the list to its top, steps of the existing views, and the new views stand in `apps/desktop/test/screenshots-held.ts`.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged:

- `paired bodies apps/desktop/test/machine.test.ts:271` and `:291`: the case at 291 stands. It pins that `usageHold` is kept in `limits.json` under its own key and read back; the case at 271 pins `heavyCommands`. `LimitsStore` is generic over `CAPS`, so each case holds its own member of that list, and no other case writes `usageHold` to the file.
- `paired titles apps/desktop/test/machine.test.ts:271` and `:281`: both cases stood before this work, which changed only their expected objects, so the pair is no new one.
- `paired titles apps/desktop/test/accounts.test.ts:189` and `apps/desktop/test/machine.test.ts:312`: the cases hold two stores, the accounts and the caps; this work changed only the expected object of 312.
- `paired titles apps/desktop/test/line-comments.test.ts:170` and `apps/desktop/test/machine.test.ts:312`: the same reading, two stores, one expected object changed.
- `paired titles apps/desktop/test/machine.test.ts:312` and `:357`: the caps' store and the measures' store, two stores; the pair stood before this work.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: it stands. `VIEWS` is read inside `screenshots.ts` itself to name each shot, and the change added the views `held` and `machine-hold` to it; the export stood before this work.

In the case `keeps the scrollback under its own key` at `apps/desktop/test/machine.test.ts:281-288`, the change added `usageHold: null` to two `set` calls, which pins nothing, since the case at 291 holds the share's key.

## Nits

| What differs | Location |
|---|---|
| The row closed as "the issue's first *Done when* item on the real path" holds its evidence in the `Who must answer` cell, and names no party there. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code hands over a limit value of status `rejected` before it ends a turn the usage limit stopped. The limit end of S9 rests on it, and no run of the round reaches an account at its limit. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q1 | the owner |
| The runs on the real path of the issue's second and third *Done when* items: a held chain that starts at its reset, and one started by "Start now", each running a real stage. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* | the orchestrator |
| The suite is `unverified` at `19b6bd6c4`: the round ran its probes and breaks alone, and no broad gate. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* | the orchestrator, by the broad gate |

The round leaves three findings open, so what comes due next is the fix pass, and not yet the orchestrator's runs on the real path. The shots under `screenshots/` were read for the themes `night-watch`, `register` and `desk` (`night-watch-dark-held.png`, `register-light-held.png`, `desk-dark-machine-hold.png`) against `docs/design.md` *Components and their states*: the hold's place, its dialog with "Accounts with room" and the row "Hold runs at usage" stand as the rows say.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_stop_at_limit.test.ts` in `apps/desktop` of the clone, a case that stops work item A's round after work item B's round handed over a `reached` value under System default | failed: A's chain rested with `waits: "usage"` and the stage `reached: "usage"`, where `stopped` with "Review round 1 failed: the session was stopped at a request before it finished." was expected (finding 1) |
| Break of `apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.checkIdle`, the count of a chain resting on the hold taken out; `node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts` | 1 failed: `waits while the hold still holds, keeps that daemon from its idle exit` |
| Break of `apps/desktop/src/daemon/daemon-usage-hold.ts`, the listener of the accounts taken out; `node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts` | 2 failed: `starts it once a refresh of its account reads a share under the threshold` and `rests it again with the later reset and both windows` |
| Break of `apps/desktop/src/daemon/daemon-usage-hold.ts`, the listener of the share taken out; `node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts -t "share above"` | 1 failed: `starts it once the person sets a share above its value` |
| Break of `apps/desktop/src/daemon/chain/store.ts#chainOf`, the line that keeps `waits: "usage"` and `resumesAt` taken out; `node scripts/test-in-electron.mjs test/chain-store.test.ts` | 1 failed: `keeps a chain that rests on its account's usage limit` |
| Break of `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart`, a fix pass the limit ended no longer drafted; `node scripts/test-in-electron.mjs test/chain-start-refusal.test.ts test/chain-usage-hold.test.ts` | 2 failed: `takes a change no commit holds after a fix pass that ended at the usage limit` and `starts again over the draft of a fix pass the usage limit ended` |
