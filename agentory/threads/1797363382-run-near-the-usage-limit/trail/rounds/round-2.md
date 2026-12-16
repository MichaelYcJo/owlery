# Review round 2: 1797363382-run-near-the-usage-limit

```iadd
target: 71b65d3ce, fixes 290130ddc..e372e2f08
```

This verifying round reviewed the fix diff `290130ddc..e372e2f08` and the records commit `71b65d3ce` at HEAD, against issue #74 read through `gh issue view 74`. The fix diff changes `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/usage-hold.ts`, `apps/desktop/test/chain-usage-hold.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md` and `docs/design.ko.md`. The round followed the calls the fix makes into `apps/desktop/src/daemon/daemon-role-sessions.ts` (`stopHeadless`, `stopAtRequest`), `apps/desktop/src/daemon/daemon-work-items.ts` (`endSessions`) and `apps/desktop/src/shared/protocol-sessions.ts` (`HeadlessInfo.stopped`). It read nothing of the branch outside that diff except those calls.

Carried from round 1 and not established again: the stage 1 answers for the code outside the fix diff, the six breaks of round 1's `## Probes`, and its reading of the shots under `screenshots/`. No commit of the fix diff touches those paths.

The base moved again. `git fetch origin` put `origin/release/v0.9.0` at `28108f734`, which holds #1331 and #1332 above the merge base `a8777687a`. `git merge-tree --write-tree HEAD origin/release/v0.9.0` exited 1. It reports content conflicts in `apps/desktop/test/screenshots-app.ts`, `docs/design.md` and `docs/design.ko.md`. The base's changes do touch what this work reads: #1332 adds the list "Ready worktrees not removed" to the Machine dialog. That list changes `apps/desktop/src/shared/protocol-machine.ts` (`Machine.worktrees.left`), `apps/desktop/src/renderer/machine.ts`, `apps/desktop/src/renderer/view/machine.ts` and `apps/desktop/src/daemon/daemon-machine.ts`, which git merges with no conflict. It also changes the Machine dialog's row of `docs/design.md` *Components and their states* and the screenshot scene, which this work changes too and git cannot merge. A dialog that holds that list stands taller, so the shot `machine-hold`, scrolled to "Hold runs at usage", is drawn again after the merge. The base also adds one line to `apps/desktop/src/daemon/daemon.ts`. The tree `git merge-tree` wrote holds that file at 1,001 lines, past `LIMIT` of `scripts/file-sizes.mjs` (1,000), so `apps/desktop/test/file-sizes.test.ts` fails once the base is merged. `frame/plan.md` *Overlap with the release* already gives that count to the item that merges second, by row 30's means, and this work is now that item. No finding stands on this at the target, which holds no merge; the row of `## Not judged` names who answers it.

## Findings

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `runStage` asks for no limit end where `session.info.stopped !== null` (`apps/desktop/src/daemon/daemon-chain-stage.ts:264`), so a stop by a person or by the session's time limit leaves the stage `failed` and throws `StageStopped`. The class is whole. `git grep -n "stopHeadless(" -- apps/desktop/src/daemon` lists every call that stops a role session: `stopAtRequest` (a person's `stopHeadless`, `daemon-role-sessions.ts:226`), the timer of the time limit (`daemon-role-sessions.ts:524`) and `endSessions` (archive, delete and a repository's removal, `daemon-work-items.ts:484`). Each one passes through `stopHeadless`, which sets `info.stopped` (`daemon-role-sessions.ts:281`). No other line sets the field after the launch, which `git grep -n "info.stopped" -- apps/desktop/src` lists. The fix adds a guard and replaces no mechanism. The defect is no race: the stop and the other session's hand-over were each read whole before the guard. So the close owed no list of handled inputs and no window-opening case. The `answer:` reports no surviving mutant. The two cases at `apps/desktop/test/chain-usage-hold.test.ts:118-169` assert the state `stopped`, the stop's sentence and a stage with no `reached`. The round read the `seen red` claim at `290130ddc` as a claim, and it holds by reading. Without the guard, the person's case is round 1's probe, which the round ran red. In the time-limit case, the value arrives at `NOW`, the stage starts at `NOW` on the daemon's fixed clock (`since: NOW`, `chain-usage-hold.test.ts:53`), and `limitEnd` counts it. The statements the finding listed now carry the condition: `git grep -n -F "ended other than finished" -- docs apps/desktop/src agentory/threads/1797363382-run-near-the-usage-limit` prints `changelog.md:8`, `daemon-chain-stage.ts:200` and `:262`, `usage-hold.ts:5` and `:127`, `docs/architecture.md:174` and `frame/design.md:123`, and each holds it. Executed and read.

```iadd
confirms: round-1#2
```
What holds: `docs/design.ko.md:488` gives the gate's reason right after the gate's sentence, and the usage-limit sentences follow it, as the finding's passage reads. The `from:` and `to:` of `frame/design.md:138-139` match the document. Executed: `git grep -n -F "그 실패는 검수자의 실패가 아니기 때문입니다" -- docs` prints that line alone.

```iadd
confirms: round-1#3
```
What holds: `docs/architecture.md:174` and `docs/architecture.ko.md:174` no longer say what the dialog of "Start now" says, and link `docs/design.md` and `docs/design.ko.md` *Components and their states* for it. `git grep -n -F "that a stage that reaches the limit ends, and that the chain then waits for" -- docs agentory/threads/1797363382-run-near-the-usage-limit` prints `docs/design.md:507` among the documents, and `git grep -n -F "한도에 이른 단계는 끝나"` prints `docs/design.ko.md:507`. The chain check run of this round prints no notice on `frame/design.md`, where round 1's run printed two. Executed.

What matched: the fix does what issue #74 asks. Its fourth *Done when* item tells a stage that ends because the limit was reached apart from a failed stage. A stage a person stopped did not end at the limit, and it now stays a failed stage that stops the chain, as a stage the time limit stopped does. Read at `apps/desktop/src/daemon/daemon-chain-stage.ts:259-266`.

What matched: what worked before this work still works. A person's stop leaves the chain `stopped`, and only the person starts it again, as `apps/desktop/test/chain-start-stopped.test.ts:72-81` held before this work. A session that ended by itself under an account with a `reached` value still takes the limit end, because the guard reads only `info.stopped`, which stays null for such a session (`daemon-role-sessions.ts:501`). Read.

What matched: the tests protect the seam the fix diff touches. That seam lies between `runStage` and `stopHeadless`'s write of `info.stopped`. Fix pass 1's close claims that the break of that write failed both new cases. The round did not run the break again, because reading settles it. The replaced line is the seam. The cases run in the `daemon` layer through the real `RoleSessionsSubject`, so they run the modules on both sides. Read.

The new cases each hold a fact the other cases of `chain-usage-hold.test.ts` and of `chain-start-stopped.test.ts` do not: the person's stop with another session's `reached` value under the account, and the time limit's stop in a run "Start now" began. The close's mutants `stopped === "request"` and `stopped === "limit"` each failed a different case, so the two cases are no pair. Read.

The frame reads as its correction rows correct it. The correction rows of `frame/plan.md` *Judgments of the run* dated 2026-12-16 rewrite S9, *Scope* item 3, the two `add` operations on `docs/architecture.md` and its Korean edition, and the Korean `from:`. The frame states each rewrite in place, and the code and the documents follow them. Each `to:` text of `## Rule changes` stands in its document, which the round read by a script over `frame/design.md:118-198`. A crash under an account with a `reached` value still rests, as the last correction row decides (`daemon-chain-stage.ts:264` reads only `info.stopped`).

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` grew by 12 lines on `UsageHeld` and the end of the pass "Start now", both acts of the chain's run, which stays its one subject; the fix diff does not touch it.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by 6 lines of wiring, which are an import, a field and one construction of the hold's turn. It stays the root that builds each subject, at 1,000 lines, which `LIMIT` of `scripts/file-sizes.mjs` allows at the target; the merge of the base passes it, as the third paragraph says.

One subject: `apps/desktop/src/renderer/index.html` grew by the hold's place, its style and its dialog, and stays the window's page of markup and style, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names.

One subject: `apps/desktop/test/screenshots-views.ts` grew by 7 lines that scroll two sidebar rows into sight and the list to its top, steps of the existing views; the new views stand in `apps/desktop/test/screenshots-held.ts`.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed, each judged. They are the lines round 1 judged, and the fix diff's cases add none:

- `paired bodies apps/desktop/test/machine.test.ts:271` and `:291`: the case at 291 stands. It pins that `usageHold` is kept in `limits.json` under its own key and read back. The case at 271 pins `heavyCommands`. `LimitsStore` is generic over `CAPS`, so each case holds its own member of that list.
- `paired titles apps/desktop/test/machine.test.ts:271` and `:281`: both cases stood before this work, which changed only their expected objects, so the pair is no new one.
- `paired titles apps/desktop/test/accounts.test.ts:189` and `apps/desktop/test/machine.test.ts:312`: the cases hold two stores, the accounts and the caps. This work changed only the expected object of 312.
- `paired titles apps/desktop/test/line-comments.test.ts:170` and `apps/desktop/test/machine.test.ts:312`: two stores, the comments and the caps, and one expected object changed.
- `paired titles apps/desktop/test/machine.test.ts:312` and `:357`: the caps' store and the measures' store, a pair that stood before this work.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: it stands. `screenshots.ts` reads `VIEWS` itself to name each shot, and this work added the views `held` and `machine-hold` to it.

Round 1's nit holds closed: the closed row of `gaps.md` *Not verified* now names phase 3's crafter as the party in its `Who must answer` cell.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code hands over a limit value of status `rejected` before it ends a turn the usage limit stopped. A second question now rests on the same run: whether such a turn ends by itself at all. A session that waits at the limit until the daemon's time limit of one hour (`HEADLESS_LIMIT_MS`) now stays a failure and stops its chain, where before fix pass 1 it rested. | `agentory/threads/1797363382-run-near-the-usage-limit/frame/questions.md` Q1 | the owner |
| The merged tree with `origin/release/v0.9.0`: the three conflicts, the Machine dialog's row of `docs/design.md` and `docs/design.ko.md` that the frame's `change` operations then apply to, the shot `machine-hold` drawn again, and `apps/desktop/src/daemon/daemon.ts` at 1,001 lines. | `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/test/screenshots-app.ts`, `docs/design.md` *Components and their states* | the orchestrator, at its merge of the base |
| The runs on the real path of the issue's second and third *Done when* items: a held chain that starts at its reset, and one started by "Start now", each running a real stage. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* | the orchestrator |
| The suite is `unverified` at `71b65d3ce`. The round ran no case of the suite, and no broad gate. | `agentory/threads/1797363382-run-near-the-usage-limit/gaps.md` *Not verified* | the orchestrator, by the broad gate |

The round leaves no finding open. What comes due is the orchestrator's merge of the base, then its runs on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `git merge-tree --write-tree HEAD origin/release/v0.9.0` at the repository's top | exit 1: content conflicts in `apps/desktop/test/screenshots-app.ts`, `docs/design.md` and `docs/design.ko.md`; `wc -l` of `apps/desktop/src/daemon/daemon.ts` in the tree it wrote prints 1001 |
