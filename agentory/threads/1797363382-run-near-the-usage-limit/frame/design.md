# Design: a run started near the usage limit is held, and a stage the limit ends is told apart (#74)

## Grounding

The tree as read at `a8777687`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Reading usage limits* | The daemon checks the account's limit values before it runs the Owl Chain, and holds the run or tells the person. The values are as of the last call. Only a person's press starts a refresh, so the hold starts none (*Scope* item 2, S4). The rule this work adds stands in this section (`## Rule changes`). |
| `docs/architecture.md` *Authentication of the Claude adapter* | Only a person's setting chooses the account a session runs under, so the hold never moves a run to another account (*Scope*, out). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **The daemon runs a work item's review rounds and fix passes one stage at a time** | A chain goes on from its committed records at its next start, so a held chain started again after the reset needs no position of its own (S6, S9). |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own, and a file of `apps/desktop/src` or `apps/desktop/test` stays under the limit of `scripts/file-sizes.mjs` (*Scope* items 1, 5 and 7; G12). |
| `docs/design.md` *Components and their states* | The approval line, the line of the inbox and the Machine dialog each change their row, and the hold's control takes a row of its own, in both editions (`## Rule changes`). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The pull request carries the held work item's view, and the view joins that section's list in both editions (*Scope* item 9). |
| `docs/testing.md` *The runs of a work item* | A phase runs the files `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for its paths through `node scripts/test-in-electron.mjs`, and `pnpm run typecheck` once, in `apps/desktop` (`plan.md` *Phases*). |

**G1. What produces the symptom** (read). Each stage of the daemon's chain that runs a session goes through `apps/desktop/src/daemon/daemon-chain-stage.ts` (`runStage`). It lists the stage and begins the session with no read of the limit values the daemon keeps. A session that ends at the usage limit ends other than `finished`, so `apps/desktop/src/daemon/stage-outcome.ts` gives the stage `failed`, `runStage` throws, and `apps/desktop/src/daemon/daemon-chain-run.ts` (`runChain`) leaves the chain `stopped` with the stage's failure as its sentence. No subject starts a stopped chain again by itself. So the producer stands in the repository, and it is what the issue asks to change: this work changes it. The limit itself is the account's, set outside the repository, and nothing here changes it.

**G2. The values the daemon keeps** (read). `apps/desktop/src/shared/protocol-accounts.ts` gives each account a list of values, one for each window: a status (`ok`, `near`, `reached` or null), a share from 0 to 1 or null, a reset time on the daemon's clock or null, the window's name or null, and the time the value arrived. `apps/desktop/src/daemon/daemon-role-sessions.ts` keeps each `limit` event of a role session under the session's account at its arrival, and under System default for a session launched under none. `apps/desktop/src/daemon/adapters/claude.ts` reads the stream's `rejected` as `reached`, and a reset it cannot read as null. `Account.keyed` is true where the account's latest turn was billed to an API key.

**G3. Every stage that runs a session goes through `runStage`** (executed: `git grep -n 'runStage(' -- apps/desktop/src/daemon` at `a8777687`). It lists calls from `apps/desktop/src/daemon/daemon-chain-run.ts` for the stages of the kinds `fix-pass`, `frame`, `build`, `round`, `route`, `judgment`, `ruling` and `inspection`. The gate and the pull request stage run no session (`apps/desktop/src/shared/protocol-chain.ts`, `CHAIN_STAGE_KINDS`), so they spend nothing of a limit.

**G4. How a chain rests on a hold** (read). `Chain.waits` names the two holds a chain rests `rested` on, `request` and `prerequisites` (`apps/desktop/src/shared/protocol-chain.ts`). `apps/desktop/src/daemon/chain-turn.ts` (`stepAct`) decides each rest. `apps/desktop/src/daemon/daemon-prerequisites.ts` is the turn that reads its hold again and starts each chain whose hold passed, through the queue of changes. `apps/desktop/src/daemon/chain/store.ts` (`chainOf`) keeps `waits` only where it reads `request` or `prerequisites`, and drops any other value.

**G5. A stage state an earlier build does not know loses the whole store** (read). `apps/desktop/src/daemon/chain/store.ts` accepts a stored stage only where its `state` is `working`, `finished` or `failed` (`isChainStage`), and its comment on `isChain` says that a chain the guard refuses fails the guard of its whole file, so the store then holds no repository. A field a stage holds beyond its known ones is not refused. An earlier build's daemon reads the store after a downgrade, so this work stores a stage that ended at the limit as `failed` with a field beside it (H1).

**G6. What a start does with a stage's draft** (read). `apps/desktop/src/daemon/chain-start-refusal.ts` refuses a start where the worktree holds a change no commit holds outside the work item's directory, except after a build stage that did not finish, after a ruling of round 0, and after a fix pass whose failure is the daemon's end (`apps/desktop/src/daemon/chain/store.ts`, `DAEMON_ENDED`). The next build or fix pass is given those files. A frame, a round, a judgment, a ruling and an inspection write inside the work item's directory alone.

**G7. What the next fix pass is told of the last one** (read). `apps/desktop/src/daemon/chain/step.ts` (`failedPass`) gives the next fix pass on a round's record the `failure` of the newest fix pass of that round where that one's `state` is `failed`.

**G8. The caps a person sets** (read). `apps/desktop/src/daemon/machine.ts` (`LimitsStore`) keeps each cap of `CAPS` a person set in `limits.json` of the run folder, reads only those keys, and writes only those keys back. `apps/desktop/src/shared/machine.ts` holds each cap's names, its refusal (`capRefusal`) and its sentence. The `setCaps` request of `apps/desktop/src/shared/protocol.ts` carries each cap. `apps/desktop/src/renderer/view/machine.ts` draws one row for each cap the message carries, by name.

**G9. The state of a line** (read). `apps/desktop/src/shared/line-state.ts` (`lineState`) gives a line its state from an ordered list of rows, and the daemon sends it with each work item. No row reads `Chain.waits`, so a chain resting on a hold falls to a later row. `apps/desktop/src/renderer/view/line.ts` (`lineText`) words each row, and a row it has no words for says what the work item's pane says.

**G10. How a person starts a chain from the window** (read). The window starts the daemon's chain only by "New inspection" or "First inspection" (`apps/desktop/src/renderer/new-inspection.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts`, `startInspection`) and by sending line comments (`apps/desktop/src/daemon/daemon-line-comments.ts`). `apps/desktop/src/shared/protocol.ts` answers a request with `done` or `error`, and `apps/desktop/src/daemon/daemon-handlers.ts` answers a request it does not know with `error` and `unknown: true`.

**G11. The account a stage runs under** (read). `apps/desktop/src/daemon/daemon-role-sessions.ts` (`beginHeadless`) resolves it at the launch through `apps/desktop/src/shared/protocol-accounts.ts` (`accountFor`): the work item's, then its repository's, then the default. Through an adapter that does not declare `accounts` the session runs under none, and its values are kept as System default's. An adapter that does not declare `limits` hands over no values (`apps/desktop/src/daemon/adapters/adapter.ts`, `RoleFeature`).

**G12. File sizes against `scripts/file-sizes.mjs`** (executed: `wc -l` at `a8777687`). The guide is 800 lines and the limit 1,000, which `apps/desktop/test/file-sizes.test.ts` holds. `apps/desktop/src/daemon/daemon.ts` 994, `apps/desktop/src/daemon/daemon-chain-run.ts` 905, `apps/desktop/src/renderer/renderer.ts` 876, `apps/desktop/test/screenshots-views.ts` 859, `apps/desktop/src/renderer/shared.ts` 819, `apps/desktop/src/daemon/daemon-role-sessions.ts` 626, `apps/desktop/src/daemon/daemon-chain-start.ts` 594, `apps/desktop/src/daemon/daemon-chain-stage.ts` 360. The root `daemon.ts` builds each subject, so a new subject of the daemon adds lines to a file that stood 6 lines under the limit at that commit (`plan.md` *Alternatives considered*, row 30).

**G13. What the cost ledger says of such a stage** (read). `apps/desktop/src/shared/protocol-ledger.ts` gives an entry `state: "finished" | "failed"` and `stopped`, whose `limit` names the session's own time limit and not the usage limit. A stage that ends at the usage limit is entered `failed` today, and `apps/desktop/src/shared/inspection-sheet.ts` words it "Failed". This work leaves the ledger as it stands (*Scope*, out).

**G14. What Claude Code hands over when a turn meets the limit** (unverified; answered by `frame/questions.md` Q1). The published type of the stream's limit event names the status `rejected`, which `apps/desktop/src/daemon/adapters/claude.ts` reads as `reached`. No recorded run reached a limit: the two recorded runs `docs/architecture.md` *Reading usage limits* names were far from one, and their values were replaced. A probe needs an account at its limit, which only spending the owner's subscription reaches, so no probe ran. The limit end of S9 rests on that status. Where Claude Code ends such a turn without it, the stage stays `failed` as today, and nothing else breaks.

**G15. Why an old value still holds** (read, with the part outside the repository unverified). A value carries its window's reset time. Within one window, before that time, use only adds to the share, so a share read at any earlier moment is the least the share is now. The reset time is the account's, set outside the repository. Whether a window's share can fall before its reset time has not been read anywhere, and no party of the run can read it. Where it can fall, a run is held that could have run, and "Start now" (S8) answers it.

**G16. The threshold's number** (read). No document fixes one, and no run measured what share of a window one stage takes: the recordings' values were replaced (G14). So 90% is set from no run. What bounds the room one stage needs stands outside the repository: the window sizes of the person's plan and the model a stage runs on, which Anthropic sets and does not publish per plan (unverified; the account values the first held runs hand over answer it). The person changes the number in the Machine dialog (S14).

**G17. The policy root and its editions** (executed: `ls docs` at `a8777687`). `docs/` holds no `README.md` index, so each `file:` of `## Rule changes` is picked from `docs/` directly. Each document there has a `.ko.md` edition, and `docs/design.md` *A pull request that changes the window carries its screenshots* asks for each view in both editions.

**G18. What starts the screenshot run** (read). `agentory/config.json` `Check inputs` `screenshots` selects `apps/desktop/src/renderer/`, `apps/desktop/src/shared/` and each screenshot file of `apps/desktop/test` by its path. A new screenshot file is not selected until that entry names it.

## Scope

In:

1. **The hold's judgment is a new subject, `apps/desktop/src/daemon/usage-hold.ts`**, with its cases in `apps/desktop/test/usage-hold.test.ts`. It decides from values alone: whether the values of the account a stage would run under hold the stage (S1, S4, S5), which value names the hold, the time at which the chain is read again (H2), and whether a stage that ended, ended at the usage limit (S9). It reads no file and starts nothing.
2. **The read before each stage.** `runStage` reads the hold before it lists the stage or begins the session, for every stage G3 lists. Where the hold holds, no stage is listed and no session begins, and the chain rests as S1 states. The run that a person's "Start now" began reads no hold (S8).
3. **The limit end.** Where a stage's session ended other than `finished` and was stopped by no person and by no time limit of the daemon's, `runStage` asks the judgment whether it ended at the usage limit. Such a stage takes H1, and the chain rests or stops as S9 states.
4. **The next stage takes the draft.** `apps/desktop/src/daemon/chain-start-refusal.ts` reads a fix pass that ended at the usage limit as it reads one the daemon's end cut, so its draft does not refuse the start (G6). A build's draft already passes. The next fix pass is told the clause H1 writes (G7).
5. **The hold's turn is a new subject, `apps/desktop/src/daemon/daemon-usage-hold.ts`**, with its cases in `apps/desktop/test/daemon-usage-hold.test.ts`. It reads each chain resting on the hold again at the times S6, S7 and S12 name, starts each whose hold no longer holds through the queue of changes, as `apps/desktop/src/daemon/daemon-prerequisites.ts` starts its chains, and stores a refused start as `apps/desktop/src/daemon/chain-restart.ts` (`restartStopped`) stores one where the read released the chain, and, where a read that still holds it meets the refusal of a merged pull request, stores the refusal alone (S6). It answers H4.
6. **The threshold is a cap** (H3): its value and its store in `apps/desktop/src/daemon/machine.ts`, its name, default, refusal and sentence in `apps/desktop/src/shared/machine.ts`, its fields in `apps/desktop/src/shared/protocol-machine.ts` and `apps/desktop/src/shared/protocol.ts`, and its row in the Machine dialog (`apps/desktop/src/renderer/view/machine.ts`, `apps/desktop/src/renderer/machine.ts`).
7. **The window tells the hold and the limit end apart.** The line's row H5 stands in `apps/desktop/src/shared/line-state.ts`, with its words in `apps/desktop/src/renderer/view/line.ts`. The approval line's note and mark for H1 stand in `apps/desktop/src/renderer/view/approval-line.ts`, and the word of such a stage in the lines of the daemon's chain in `apps/desktop/src/renderer/view/facts.ts`. The hold's control and its dialog are a new subject: their words in `apps/desktop/src/renderer/view/usage-hold.ts`, with their cases in `apps/desktop/test/view-usage-hold.test.ts`, and their drawing and press in `apps/desktop/src/renderer/usage-hold.ts`.
8. **The fake adapter can end one role's session at the limit**, handing over a `reached` value with a reset time before the session fails, so the suite drives S9 (`apps/desktop/src/daemon/adapters/fake.ts`).
9. **The screenshot view of a held work item**, with the dialog of "Start now" open. Where its steps stand in a new file, `agentory/config.json` `Check inputs` `screenshots` names it (G18).
10. **The rule changes.** The build writes each operation of `## Rule changes` into `docs/` in this work item's pull request.

Out, with why:

- **A pane's own chain**, run through the chain command: its stages run in the person's session, which Claude Code itself shows the limit in, and a pane hands the daemon no limit value until #1096.
- **The ledger's and the inspection sheet's word for a stage that ended at the limit** (G13): #1098 tells a budget's end apart in the same entry, so the entry's word for an end at a limit is decided once there for both (`plan.md` *Overlap with the release*).
- **A refresh before the hold**: `docs/architecture.md` *Reading usage limits* lets only a person's press start one.
- **Moving a held run to an account with room**: only a person's setting chooses an account (`docs/architecture.md` *Authentication of the Claude adapter*). A person who changes the work item's account in its dialog starts the read of S7.
- **Panes a person opens**: they run in the person's sight, and nothing of the chain launches them.
- **A notification of a hold or of its start**: *What the daemon could do beyond the issue*.

## User scenarios & acceptance *(mandatory)*

The threshold is the share H3 holds, 90% unless the person set another. A value **holds** a stage where its reset time is later than the daemon's clock and either its share is at the threshold or above, or its status is `reached`.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A stage is held | Given the account a stage would run under (G11) keeps a value that holds. When the daemon's chain reaches a stage that runs a session (G3). Then no session begins and no stage is listed; the chain rests `rested` with H2; its sentence names the account, the window as the usage panel names it, its share, and the time at which every value that holds the chain resets; and the line of the inbox shows that sentence (H5). | `apps/desktop/test/usage-hold.test.ts`; a `daemon`-layer case through the fake adapter; the built-app case of phase 3 |
| S2 The first stage of a start | Given such a value when a chain starts, by a hand-over, a request's start, the hold of the work a build is built after, or a person's press of "New inspection". Then the chain rests as S1 before its first stage, and the stages listed before the start stay listed. | the `daemon`-layer case |
| S3 No session, no hold | The gate and the pull request stage start whatever the values hold. | the `daemon`-layer case |
| S4 Old values | A value whose reset time has passed holds nothing, whatever its share. A value with no reset time holds nothing. A value whose reset time has not passed is read whatever its age (G15). The hold starts no refresh. | `usage-hold.test.ts` |
| S5 Nothing to hold by | Nothing holds where the account keeps no value, where `Account.keyed` is true, and where the role adapter does not declare `limits`. | `usage-hold.test.ts`; the `daemon`-layer case with an adapter that declares no `limits` |
| S6 The reset | At `Chain.resumesAt` the daemon reads the hold again. Where the work item's pull request merged while the chain rested, the chain stops with the sentence of a merged pull request and starts no stage, and "Start now" is refused the same way. Where nothing holds, the chain starts and goes on from its records. Where another value still holds, the chain rests again with that value's reset time. | `apps/desktop/test/daemon-usage-hold.test.ts` |
| S7 The values or the setting change | Each of these reads the hold again, and starts each chain nothing holds any more: a change of the values the daemon keeps, by a refresh or by another session under the account; a change of the threshold; and a change of the work item's, its repository's or the default account. | `daemon-usage-hold.test.ts` |
| S8 Start now | Given a chain resting on the hold. When the person presses "Start now" in its view. Then a dialog names the account, the window, its share and the reset time (after a stage ended at the limit, the daemon's sentence of that end, naming the account and the reset time), and says that a stage that reaches the limit ends, and that the chain then waits for the reset and goes on from its last finished stage. "Start now" in the dialog sends H4: the chain starts, and no stage of that run is held. "Cancel" sends nothing. A press on a chain that no longer rests on the hold is refused with the daemon's sentence, shown in the dialog. | `apps/desktop/test/view-usage-hold.test.ts`; `daemon-usage-hold.test.ts`; the built-app case; the orchestrator's run on the real path (`plan.md` phase 3) |
| S9 A stage the limit ends | Given a stage whose session ended other than `finished` and was stopped by no person and by no time limit of the daemon's, where at the stage's end the account it ran under keeps a value of status `reached` that arrived at or after the stage's start. Then the stage takes H1. Its place on the approval line says "Usage limit" with the mark of a wait, and its line under the places names the account and the reset time. The chain rests on the hold until that value's reset time, and then goes on from the last finished stage, a build's or a fix pass's draft going to the next stage of its kind (*Scope* item 4). Where that value names no reset time, the chain stops, and its sentence says that the usage limit was reached and the agent named no reset time. | `usage-hold.test.ts`; a `daemon`-layer case through the fake adapter (*Scope* item 8); `frame/questions.md` Q1 |
| S10 A failure stays a failure | A session that ended other than `finished` with no such value leaves the stage `failed`, and the chain stops, as before this work. | the `daemon`-layer case |
| S11 Runs at once | Several chains held on one account start together at its reset, and the cap on agents orders their sessions as it orders any (`apps/desktop/src/daemon/agent-queue.ts`). Two chains under one account that both pass the read may each reach the limit, and each then rests as S9. A held chain takes no place in that queue. | `daemon-usage-hold.test.ts` |
| S12 The daemon ends | A chain stored resting on the hold is read again at the next daemon's start: it starts where nothing holds it any more, and waits for its `resumesAt` otherwise. | `daemon-usage-hold.test.ts` |
| S13 Older builds | A daemon of an earlier build loads a store that holds H1 and H2: it reads the stage as `failed`, and the chain rests with no mark and starts by no turn of its own. A window of an earlier build reads the line's row H5 as one it has no words for. A daemon of an earlier build refuses H4 as unknown, and drops `usageHold` from `limits.json` at its next write of the caps. | `apps/desktop/test/chain-store.test.ts`; `apps/desktop/test/view-line-state.test.ts` |
| S14 The threshold is the person's | The Machine dialog has a row "Hold runs at usage", a whole percent from 1 to 100, with "Use the default". Its sentence says the default is 90% and that a chain's next stage waits while a window of its account has used that share. Save sends H3, and a value outside the range is refused with `capRefusal`'s sentence. | `apps/desktop/test/view-machine.test.ts`; `apps/desktop/test/machine.test.ts`; the built-app case |
| S15 The rule stands in the documents | The rule of `## Rule changes` stands in `docs/architecture.md` *Reading usage limits*, and the rows stand in `docs/design.md`, each in both editions. | `apps/desktop/test/citations.test.ts`; `node scripts/documents-check.mjs` |
| S16 Screenshots | The held work item's view with the dialog of "Start now" open, and the Machine dialog with its new row, in each theme and appearance. | phase 4's screenshot run |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `ChainStage` in `apps/desktop/src/shared/protocol-chain.ts` gains `reached?: "usage"`: the limit the stage's session ended at, where it ended at one; `usage` is the usage limit of the account the stage ran under. A stage that holds it is stored and sent with `state: "failed"`, and its `failure` is the clause that names the account and the reset time, worded as `failure` is worded (no capital, no full stop). Every reader of this build reads such a stage as no failure of the stage's work. A daemon or a window of an earlier build reads it as a failed stage. The type is a union, so a later limit, such as a budget's (#1098), takes a value beside `usage`. | phase 2's turn; phase 3's window; #1098; a client of another build |
| H2 | `Chain.waits` gains `"usage"`, beside `"request"` and `"prerequisites"`, and `Chain` gains `resumesAt?: number`, set with `waits: "usage"` alone: the daemon's clock at which every value that holds the chain has reset, the latest of their reset times. `apps/desktop/src/daemon/chain/store.ts` keeps both. A start of a run takes both away. A daemon of an earlier build drops both at its load (G4). | phase 2's turn; phase 3's window; a daemon of another build |
| H3 | `Cap` in `apps/desktop/src/shared/protocol-machine.ts` gains `"usageHold"`: a whole percent from 1 to 100, 90 where no person set one, kept in `limits.json` under `usageHold`, set through `setCaps`'s `usageHold?: number \| null`, null returning it to 90, and sent as `Machine.usageHold?: { proposed: number; set: number \| null }`. A window that reads no `usageHold` draws no row. | phase 1's hold; phase 3's Machine dialog; a client of another build |
| H4 | The request `{ type: "startPastHold"; requestId: number; workItemId: number }` of `apps/desktop/src/shared/protocol.ts`. The daemon starts the work item's chain where it rests with `waits: "usage"`, and the run it starts reads no hold before any of its stages. It answers `done` once the chain is stored `running`, and `error` with the sentence where the chain does not rest on the hold or the start is refused as any start is (`apps/desktop/src/daemon/chain-start-refusal.ts`). | phase 3's window |
| H5 | `LineWhy` gains `"usage"`, the row `working`, `usage` of `apps/desktop/src/shared/line-state.ts`: its chain rests `rested` with `waits: "usage"`. It stands after the row `working`, `between` and before `working`, `pane-stage`, its `since` is `Chain.since`, and `lineText` gives it the chain's sentence. | phase 3's window; a window of another build (S13) |

## What the daemon could do beyond the issue

- **Name an account with room in the hold's dialog.** The daemon keeps every account's values, so the dialog could list the accounts whose fullest window stands under the threshold, each leading to the work item's account dialog with that account chosen, which the person saves. The press would set nothing by itself, as the usage panel's press sets nothing. It needs a list in the dialog and no change of the daemon, and the dialog is this work's, so it is cheap and inside the issue's scope, for the orchestrator to weigh.
- **A notification when a held run starts, or when a stage ends at the limit.** The window already notifies of events, and a held run that starts at night is the case a person away wants to hear of. A follow-up issue.
- **Order the held runs at a reset.** When several chains of one account start at its reset, the daemon could start first the one whose work others wait on (the `build-after:` holds, the release's order) and hold the rest until that one's first stage hands over fresh values. A follow-up issue, read beside #32's queue.
- **Learn what share a stage takes.** The daemon sees the values before a stage and the values the stage's own session hands over, and the ledger names each stage. Kept together, they give the share each kind of stage took on each model, which could set the threshold per stage and feed #1100's expected spend. A follow-up issue.
- **Hold a pane's chain too.** The chain command already asks the daemon for a turn before the broad gate, and it could ask for the hold before each stage it hands a pane's session. A follow-up issue, after #1096 brings a pane's values.

## Rule changes

- add
  file: docs/architecture.md
  section: Reading usage limits
  to: **Before each stage of the daemon's chain that runs a session, the daemon reads the last limit values it keeps of the account the session would run under, and holds the chain where a window of that account has reached the threshold.** A run can launch four or five stages, and each spends the account's limit, so the read stands before each of them and not only before the first. The threshold is a share of a window: 90% unless the person sets another in the Machine dialog, from 1% to 100%. No run has measured what share one stage takes, so the default leaves one stage the last tenth of a window, and the person who knows their plan sets another. A value holds the chain where its window's reset time is later than the daemon's clock, and its share is at the threshold or above or the agent named the limit reached. A held chain starts no session and lists no stage. It rests, and its sentence names the account, the window, its share and the time at which every window that holds it resets. A value is as of the last call, and its reset time is what makes it usable: before that time use only adds to a window's share, so a value of any age is the least the share is now, and a value whose reset time has passed is read as none. A value with no reset time holds nothing, since nothing would start the chain again by itself. The hold starts no refresh, by the rule below. Nothing holds a chain under an account whose last turn was billed to an API key, nor under an adapter that hands over no limit values. The daemon reads a resting chain's hold again at that reset time, at each change of the values it keeps, of the threshold and of the account a work item takes, and at its own start, and starts the chain once nothing holds it. The chain goes on from its records. "Start now" in the work item's view starts a held chain at once, once the person has read what a start before the reset does ([docs/design.md *Components and their states*](design.md#components-and-their-states), *The hold on the usage limit*), and the run the press starts reads no hold. Where the work item's pull request merged while the chain rested, a read of the hold that would start the chain or rest it again stops it instead, and "Start now" is refused, since a merged pull request leaves no step of its route to run. A stage whose session ended other than finished and was stopped by no person and by no time limit of the daemon's, where the account it ran under then keeps a value that names the limit reached and arrived after the stage started, ended at the usage limit. That is no failure of the stage's work: its place on the approval line says "Usage limit", the next build or fix pass takes its draft, and the chain rests on the hold until that value's reset time, or stops and says so where the agent named no reset time. A stage a person or the session's time limit stopped stays a failure and stops its chain, whatever its account's values then say, since the stop is the person's word or the daemon's own bound, and a start at the reset would undo it. A pane's own chain is not held, since its stages run in the person's session, which shows its own limit.
    check: apps/desktop/test/usage-hold.test.ts apps/desktop/test/daemon-usage-hold.test.ts apps/desktop/test/view-usage-hold.test.ts
- add
  file: docs/architecture.ko.md
  section: 사용량 읽기
  to: **데몬은 체인의 단계 가운데 세션을 띄우는 단계마다, 그 앞에서 세션이 쓸 계정의 마지막 한도 값을 읽고, 그 계정의 창 하나가 기준에 이르렀으면 체인을 붙잡아 둡니다.** 한 번의 실행은 단계를 네다섯 번 띄우고 단계마다 계정의 한도를 쓰므로, 첫 단계 앞에서만이 아니라 단계마다 읽습니다. 기준은 창 하나를 얼마나 썼는지의 비율입니다. 사람이 Machine 대화 상자에서 1%부터 100%까지 다른 값을 정하지 않으면 90%입니다. 단계 하나가 창을 얼마나 쓰는지 잰 실행은 아직 없으므로, 기본값은 창의 마지막 10분의 1을 단계 하나에 남기고, 자기 요금제를 아는 사람이 다른 값을 정합니다. 값의 창이 다시 채워지는 시각이 데몬의 시계보다 뒤이고, 그 비율이 기준 이상이거나 에이전트가 한도에 이르렀다고 말했으면, 그 값이 체인을 붙잡습니다. 붙잡힌 체인은 세션을 띄우지 않고 단계를 올리지 않습니다. 체인은 쉬고, 그 문장은 계정, 창, 그 비율, 그리고 붙잡은 창이 모두 다시 채워지는 시각을 말합니다. 값은 마지막 호출 때의 것이고, 그 값을 쓸 수 있게 하는 것은 다시 채워지는 시각입니다. 그 시각 전에는 쓴 만큼 창의 비율이 늘기만 하므로, 얼마나 오래된 값이든 지금 비율의 아래 한계이고, 다시 채워지는 시각이 지난 값은 없는 값으로 읽습니다. 다시 채워지는 시각이 없는 값은 아무것도 붙잡지 않습니다. 그 체인을 저절로 다시 시작할 것이 없기 때문입니다. 붙잡기는 아래 규칙대로 새로 고침을 시작하지 않습니다. 마지막 턴이 API 키로 과금된 계정과, 한도 값을 넘겨주지 않는 어댑터에서는 아무것도 체인을 붙잡지 않습니다. 데몬은 쉬는 체인의 붙잡기를 그 다시 채워지는 시각에, 자기가 가진 값이나 기준이나 작업이 쓸 계정이 바뀔 때마다, 그리고 자기가 시작할 때 다시 읽고, 아무것도 붙잡지 않게 되면 체인을 시작합니다. 체인은 기록에서 이어 갑니다. 작업 화면의 "Start now"는 다시 채워지기 전에 시작하면 어떻게 되는지 사람이 읽은 뒤 붙잡힌 체인을 바로 시작하고([docs/design.ko.md 「부분과 그 상태」](design.ko.md#부분과-그-상태)의 "사용 한도의 붙잡기"), 그 누름이 시작한 실행은 붙잡기를 읽지 않습니다. 체인이 쉬는 동안 작업의 풀 리퀘스트가 머지되었으면, 데몬은 붙잡기를 다시 읽어 체인을 시작하거나 다시 쉬게 할 때 그 대신 체인을 멈추고, "Start now"도 거절합니다. 머지된 풀 리퀘스트에는 경로에서 돌 단계가 남지 않기 때문입니다. 세션이 끝남(finished)이 아닌 채로 끝났고 사람이나 데몬의 시간 한도가 멈추지 않은 단계에서, 그 단계가 쓴 계정이 단계가 시작한 뒤에 도착한, 한도에 이르렀다고 말하는 값을 가지고 있으면, 그 단계는 사용 한도에서 끝난 것입니다. 이는 단계의 일이 실패한 것이 아닙니다. 승인 줄의 그 자리는 "Usage limit"이라고 말하고, 다음 구현이나 수정 패스가 그 초안을 받으며, 체인은 그 값이 다시 채워지는 시각까지 붙잡기에 쉬고, 에이전트가 다시 채워지는 시각을 말하지 않았으면 멈추고 그렇게 말합니다. 사람이나 세션의 시간 한도가 멈춘 단계는 그때 계정의 값이 무엇을 말하든 실패로 남고 체인을 멈춥니다. 그 멈춤은 사람의 말이거나 데몬 자신의 한계이고, 다시 채워질 때 시작하면 그 멈춤을 되돌리기 때문입니다. 칸이 돌리는 자기 체인은 붙잡지 않습니다. 그 단계는 사람의 세션에서 돌고, 그 세션이 자기 한도를 보여 주기 때문입니다.
    check: apps/desktop/test/usage-hold.test.ts apps/desktop/test/daemon-usage-hold.test.ts apps/desktop/test/view-usage-hold.test.ts
- change
  file: docs/design.md
  section: Components and their states
  from: The inspector's place where the broad gate failed takes the mark of a wait, since that failure is no failure of the inspector.
  to: The inspector's place where the broad gate failed takes the mark of a wait, since that failure is no failure of the inspector. A place whose stage ended at the usage limit says "Usage limit" and takes the mark of a wait, since the limit is no failure of the role, and its line under the places names the account and the time its limit resets.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 전체 검사가 실패한 검수자의 자리는 기다림의 표시를 씁니다. 그 실패는 검수자의 실패가 아니기 때문입니다.
  to: 전체 검사가 실패한 검수자의 자리는 기다림의 표시를 씁니다. 그 실패는 검수자의 실패가 아니기 때문입니다. 단계가 사용 한도에서 끝난 자리는 "Usage limit"이라고 말하고 기다림의 표시를 씁니다. 한도는 그 역할의 실패가 아니기 때문입니다. 자리들 아래에 오는 그 자리의 줄은 계정과 그 한도가 다시 채워지는 시각을 말합니다.
- change
  file: docs/design.md
  section: Components and their states
  from: "Waiting for the machine", a commit's subject or, while a search is typed, the branch.
  to: "Waiting for the machine", the sentence of a chain that waits for its account's usage limit to reset, a commit's subject or, while a search is typed, the branch.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: "Waiting for the machine", 커밋의 제목, 검색어를 입력하는 동안의 브랜치가 그 예입니다.
  to: "Waiting for the machine", 계정의 사용 한도가 다시 채워지기를 기다리는 체인의 문장, 커밋의 제목, 검색어를 입력하는 동안의 브랜치가 그 예입니다.
- change
  file: docs/design.md
  section: Components and their states
  from: "Agents at once", "Worktrees", "Panes side by side", "Scrollback lines" and "Heavy commands at once":
  to: "Agents at once", "Worktrees", "Panes side by side", "Scrollback lines", "Heavy commands at once" and "Hold runs at usage", a whole percent whose sentence says that a chain's next stage waits while a window of its account has used that share:
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: "Agents at once", "Worktrees", "Panes side by side", "Scrollback lines", "Heavy commands at once"의 행이고,
  to: "Agents at once", "Worktrees", "Panes side by side", "Scrollback lines", "Heavy commands at once", "Hold runs at usage"의 행이고("Hold runs at usage"는 정수 퍼센트이고, 그 문장은 계정의 창 하나가 그 비율만큼 쓰인 동안 체인의 다음 단계가 기다린다고 말합니다),
- add
  file: docs/design.md
  section: Components and their states
  to: | The hold on the usage limit | At a view's foot, above the lines of the daemon's chain, while the work item's chain rests on its account's usage limit: the chain's sentence in `--ink` at `--size-second`, wrapped, which names the account, the window, its share and the time it resets, then a button "Start now" at the line's end. A press opens a dialog headed "Start before the reset?". It says the same values, and that a stage that reaches the limit ends, and that the chain then waits for the reset and goes on from its last finished stage. Under them, where another account's fullest window stands under the share at which runs are held, a part headed "Accounts with room" lists each such account with its window and its share, each with a button "Choose" that closes the dialog and opens the work item's account dialog with that account chosen, and sets nothing by itself. "Start now" is the dialog's main button and "Cancel" its other. The daemon's refusal stands in its words above the buttons, and the dialog stays open. Where the chain no longer rests on the limit, the place is not drawn. | — | — | — | The ring, on each button. | "Start now" in the dialog, while its request is on its way. |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 사용 한도의 붙잡기 | 작업의 체인이 계정의 사용 한도에 붙잡혀 쉬는 동안, 화면 아래에서 데몬의 체인의 줄들 위에 놓입니다. 계정, 창, 그 비율, 다시 채워지는 시각을 말하는 체인의 문장이 `--ink`와 `--size-second`로 줄을 바꿔 가며 놓이고, 줄 끝에 "Start now" 단추가 놓입니다. 누르면 "Start before the reset?"이라는 머리의 대화 상자가 열립니다. 대화 상자는 같은 값을 말하고, 한도에 이른 단계는 끝나며 체인은 그때 다시 채워지기를 기다렸다가 마지막으로 끝난 단계에서 이어 간다고 말합니다. 그 아래에는, 다른 계정의 가장 찬 창이 붙잡는 비율 아래에 있으면, "Accounts with room"이라는 머리의 부분이 그런 계정마다 창과 그 비율을 나열하고, 줄마다 "Choose" 단추가 있습니다. 그 단추는 대화 상자를 닫고 그 계정을 고른 채 작업의 계정 대화 상자를 열 뿐, 스스로는 아무것도 바꾸지 않습니다. "Start now"가 대화 상자의 주 단추이고 "Cancel"이 다른 단추입니다. 데몬의 거절은 데몬의 말 그대로 단추들 위에 놓이고, 대화 상자는 열린 채로 남습니다. 체인이 더는 한도에 붙잡혀 있지 않으면 이 자리는 그리지 않습니다. | — | — | — | 단추마다 고리. | 대화 상자의 "Start now"는 요청이 가는 동안. |
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the view of a work item whose setup failed, scrolled to its setup,
  to: the view of a work item whose setup failed, scrolled to its setup, the view of a work item whose chain waits for its account's usage limit to reset, with the dialog of "Start now" open,
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 셋업이 실패한 작업의 화면,
  to: 셋업이 실패한 작업의 화면, 체인이 계정의 사용 한도가 다시 채워지기를 기다리고 "Start now"의 대화 상자가 열린 작업의 화면,
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: where its chain runs a stage or stands between two, where a pane runs
  to: where its chain runs a stage, stands between two or waits for its account's usage limit to reset, where a pane runs
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 체인이 단계를 돌리거나 두 단계 사이에 있을 때,
  to: 체인이 단계를 돌리거나, 두 단계 사이에 있거나, 계정의 사용 한도가 다시 채워지기를 기다릴 때,
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: the Machine dialog with a ready worktree's setup waiting at the place `ready`,
  to: the Machine dialog with a ready worktree's setup waiting at the place `ready`, the Machine dialog scrolled to its row "Hold runs at usage",
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 준비된 worktree의 셋업이 자리 `ready`에서 기다리는 Machine 대화 상자,
  to: 준비된 worktree의 셋업이 자리 `ready`에서 기다리는 Machine 대화 상자, "Hold runs at usage" 행까지 내린 Machine 대화 상자,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: and starts the build with no person's act, a local base's at the next read of the hold.
  to: and starts the build with no person's act, a local base's at the next read of the hold. Where the work item's own pull request merged while its chain rested, that read stops the chain instead, since a merged pull request leaves no step of its route to run.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 로컬 base는 붙잡음을 다음에 읽을 때 시작합니다.
  to: 로컬 base는 붙잡음을 다음에 읽을 때 시작합니다. 체인이 쉬는 동안 작업 자신의 PR이 머지되었으면, 그 읽기는 구현을 시작하는 대신 체인을 멈춥니다. 머지된 PR에는 경로에서 돌 단계가 남지 않기 때문입니다.

## Removes

The work removes no unit, copy, rule sentence or test of the tree. The path a session that ended at the usage limit took, a `failed` stage and a stopped chain, stays for every other failure (S10), and such a session now takes S9.

Framed 2026-12-16 by framer, before the build.
