# Phase 2: 1797363382-run-near-the-usage-limit

## What this phase found

**The frame holds as its correction row corrects it.** The one correction row of `frame/plan.md` *Judgments of the run* says a ruling is not held, and the phase built that exception into `runStage`'s hold. *Scope* item 5, S6, S7, S8, S11, S12 and H4 were built as stated, and rows 16, 19 and 27 of *Alternatives considered* were kept. Each coordinate the phase reads, G4, G6, G10 and G11 of `frame/design.md`, matched the tree at the phase's base, `ef188ce6c`.

**A ruling reads no hold, and neither does any stage of a run that "Start now" began.** `runStage` (`apps/desktop/src/daemon/daemon-chain-stage.ts`) skips the read where the stage's kind is `ruling` or where the work item stands in `ChainStageSubject.pastHold`. The ruling's exception is the correction row's, judged against `trail/phases/phase-1.md` and `chain/answers.ts#asksOf`: the questions a ruling rules on stand in the asking stage's answer in memory alone, so a held ruling would lose them. The ruling on an inspector's undecided question is read from the records (`daemon-chain-run.ts`, the `at.is === "ruling"` branch) and is not held either, since the row names every ruling.

**What holds a chain is read in one place.** `ChainStageSubject.usageHoldOf` holds the account's resolution and the call of `usage-hold.ts#usageHold` that `runStage` held in phase 1, and both `runStage` and the hold's turn call it. Judged against `docs/architecture.md` *Overall layout* and `skills/core/SKILL.md` *The rule a mechanism is kept against*, which give a fact one source. The proofer reads it.

**The hold's turn reads the hold at every write of the store and of the accounts, and not only at the changes S7 names.** The read is in the daemon's memory alone, so the turn asks `usage-hold.ts#heldAgain` at each write and queues a step only where a chain is owed a start or a write. A write of the store that is no change of an account therefore starts a chain a little after its reset, ahead of the timer, where one comes. Judged against `frame/plan.md` *Alternatives considered* row 16, whose premise is that this hold is read again at a time and at a change of the values. The proofer reads it.

**Where another window holds past the time a chain rests until, the turn writes the later time and the hold's sentence at once, and does not wait for the earlier time.** S6 says the chain is read again at its `resumesAt`. The turn reads it at every change too (S7), and a sentence that names a reset the chain will not go on at would be false until then. A chain whose newest stage ended at the usage limit keeps its sentence, which names that end, until the time is another (`usage-hold.ts#heldAgain`). Phase 3 reads both sentences where the line shows the chain's sentence.

**Gap filled: a chain that rests on the usage limit keeps the daemon from its idle exit.** `daemon-clients.ts#ClientsSubject.checkIdle` counts such a chain as work, beside a running chain. The frame names no change of the idle exit. Without it, a daemon with no window connected ends 60 seconds after its last work, and the chain starts only at the next daemon's start (S12), so the sentence "It goes on once it resets" would not hold while the app is closed. The daemon then stays until the reset, which for a weekly window is days. Judged against S6 and `docs/architecture.md` *Reading usage limits*'s rule as `## Rule changes` adds it ("The daemon reads a resting chain's hold again at that reset time"). The orchestrator and the framer read it, and the proofer.

**Gap filled: a start the turn makes and that is refused stops the chain with a sentence of its own.** *Scope* item 5 says the turn stores a refused start "as `chain-restart.ts` (`restartStopped`) stores one". That function's sentence for a `rested` chain says the start followed a change of the route, which is false here. `RestartedFrom` gained `usage`, and `chain/says.ts#usageNotResumedSays` says "The chain did not start again once the usage limit no longer held it." with the refusal. Judged against `skills/agent-contract/SKILL.md` rule 14. The proofer reads it.

**A rename with no new case.** `ChainStartSubject.startBuiltAfter` is now `ChainStartSubject.startResting`, with its body, signature and output unchanged and its comment widened to name both holds that call it, since the hold's turn on the usage limit starts its chains through it as `daemon-prerequisites.ts` does. The `startBuiltAfter` field of `PrerequisitesUses` took the same name. The existing cases of `apps/desktop/test/daemon-prerequisites.test.ts` run at the new name in the phase's runs below. The census: `git grep -n startBuiltAfter -- apps docs scripts` prints nothing.

**Choices taken from `left to the build` rows of *Alternatives considered*.**

- Row 30: `apps/desktop/src/daemon/daemon.ts` grew from 996 to 1,000 lines, its limit: the import of `UsageHoldSubject`, its field and the field's comment, and its construction on one line. The handler table names the subject in its existing line. The close needs no line: the turn runs whole in a step of the queue of changes, which the close waits for (`daemon.ts#Daemon.close`, `this.changing`). Any later work that builds a subject in the root has no line left.
- Row 31: the turn's refusal reads `The chain did not start again once the usage limit no longer held it. <the start's refusal>.`, and a press of "Start now" on a chain that does not rest on the hold is refused with `daemon-usage-hold.ts#NOT_HELD_SAYS`, "The chain does not wait for the usage limit, so there is nothing to start now." A press whose start is refused is answered with the start's own sentence, and the chain stays resting. Phase 3 shows these in the dialog.
- Row 32: the turn reads a chain again 1 second after its `resumesAt` (`RESET_SLACK_MS`), so the daemon's clock stands past every reset time it waited for. The timer is set at the earliest `resumesAt` of the resting chains, waits no longer than Node.js's longest timer, 2^31 − 1 ms, and does not keep the daemon's process alive by itself.
- Row 34: no call site tells the turn. The turn listens: to `RepositoryStore#onWrite`, which stood, to `AccountStore#onWrite`, which this phase adds, and to `MachineSubject#onUsageHold`, which this phase adds and which `takeCaps` calls where the share changed. So the work item's account, the repository's account, the default account, a refresh and another session's values each reach the turn through the store that keeps them.
- Row 36: the comments that state which holds a chain rests on, or how a resting chain starts, were rewritten in `apps/desktop/src/daemon/daemon-chain-stage.ts` (its head, `runStage`, `usageHoldOf`, `pastHold`), `apps/desktop/src/daemon/daemon-chain-run.ts` (`runChain`), `apps/desktop/src/daemon/daemon-chain-start.ts` (its head, `startResting`), `apps/desktop/src/daemon/chain-restart.ts` (`RestartedFrom`, `restartStopped`), `apps/desktop/src/daemon/usage-hold.ts` (its head), `apps/desktop/src/daemon/daemon-clients.ts` (`checkIdle`) and `apps/desktop/src/shared/protocol.ts` (`startPastHold`). The search was `git grep` of `startBuiltAfter`, `waits`, `prerequisites` and `restartStopped` over `apps/desktop/src`, which is a sample.

**Decisions settled while building, for phase 3.**

- H4 is `{ type: "startPastHold", requestId, workItemId }`. It answers `{ type: "done", requestId }` once the chain is stored `running`, and `error` with the sentence otherwise. A daemon of an earlier build answers `error` with `unknown: true` (`daemon-handlers.ts#dispatch`).
- The pass a press gives lasts the run it starts: `ChainRunSubject.runChain` takes the work item out of `pastHold` at the run's end, so a stage that reaches the limit in that run ends there, the chain rests on the hold again, and the next start is held.
- A held chain's sentence names the share as last read: a refresh that reads another share under the same reset rewrites the sentence.

**S11 is held in part by a case.** The case `starts each such chain where nothing holds it any more` shows two chains held on one account start together at the next daemon's start and each run to its end. That the cap on agents orders their sessions was read and not run: each stage's session goes through `RoleSessionsSubject.beginHeadless` with its rank as any stage's does, and no stage of a held chain reaches it.

**Each new or changed case that holds code standing before the phase was seen red** against `ef188ce6c`:

```
agentic red --from ef188ce6c --tests "node scripts/test-in-electron.mjs test/chain-restart.test.ts -t 'stops it with the sentence of how it started again'" src/daemon/chain-restart.ts src/daemon/chain/says.ts
agentic red: red (exit 1 with the paths as ef188ce6c holds them, exit 0 at HEAD 0f7152ae4; 0 of 2 paths did not stand at ef188ce6c, and 0 files of HEAD's were taken out; 7.0s)
```

The failing line is `test/chain-restart.test.ts:56`, the `usage` sentence.

```
agentic red --from ef188ce6c --tests "node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts -t 'runs the ruling'" <the 14 source paths the phase changed>
agentic red: red (exit 1 with the paths as ef188ce6c holds them, exit 0 at HEAD 0f7152ae4; 1 of 14 paths did not stand at ef188ce6c, and 1 files of HEAD's were taken out; 7.0s): a file HEAD holds under the paths did not stand at ef188ce6c, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The case does not load the file that did not stand, `src/daemon/daemon-usage-hold.ts`. Its failing line is `test/chain-usage-hold.test.ts:71`, which read the stages `round` alone: at the base the ruling was held, and the chain rested before it.

**Mutation claims.** The cases of `apps/desktop/test/usage-hold.test.ts` hold `apps/desktop/src/daemon/usage-hold.ts#heldAgain`. The mutants started a chain nothing held as nothing owed, read no limit end, ignored the time, ignored the sentence, and wrote the chain's own sentence or its own time back:

```
agentic mutate src/daemon/usage-hold.ts --replace … (6 pairs) --tests "node scripts/test-in-electron.mjs test/usage-hold.test.ts --bail=1" --out "<scratch>/mutants-usage-hold"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (12.1s)
```

The cases of `apps/desktop/test/daemon-usage-hold.test.ts` hold `apps/desktop/src/daemon/daemon-usage-hold.ts#UsageHoldSubject`. The mutants took out the listener of the store, of the accounts and of the share, the turn at the daemon's start, the timer's read, the turn's write of a later time, the turn's stop of a refused start, its `usage` sentence (turned into `rested`), the press's entry into `pastHold`, the press's check that the chain rests on the hold, the press's removal from `pastHold` on a refusal, every act of the turn, and the timer's setting at the turn's end:

```
agentic mutate src/daemon/daemon-usage-hold.ts --replace … (13 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts --bail=1" --out "<scratch>/mutants-daemon-usage-hold"
agentic mutate: 13 mutants, 12 red, 0 SURVIVED, 1 with no verdict (726.0s)
```

The mutant with no verdict, the accounts' listener taken out, timed out while another worktree's run held all twelve of the machine's slots. It ran again alone with a longer bound, and the case of the refresh failed:

```
agentic mutate src/daemon/daemon-usage-hold.ts --timeout 900 --replace '    uses.accounts.onWrite(() => this.changed());' '' --tests "node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts --bail=1 -t 'refresh of its account'"
red: the cases failed against the mutation (exit 1) (194.3s)
```

The seams the phase touches were broken one by one, each under the cases of the modules on both sides. `apps/desktop/src/daemon/accounts.ts#AccountStore.write`'s call of its listeners, taken out; the case `starts it once a refresh of its account reads a share under the threshold` failed:

```
agentic mutate src/daemon/accounts.ts --timeout 900 --replace '    for (const tell of this.told) tell();' '' --tests "node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts --bail=1 -t 'refresh of its account'"
red: the cases failed against the mutation (exit 1) (196.7s)
```

`apps/desktop/src/daemon/daemon-machine.ts#MachineSubject.takeCaps`'s call of the share's listeners, taken out; the case `starts it once the person sets a share above its value` failed:

```
agentic mutate src/daemon/daemon-machine.ts --timeout 900 --replace 'if (changes.usageHold !== undefined) for (const tell of this.usageHoldTold) tell();' '' --tests "node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts --bail=1 -t 'share above its value'"
red: the cases failed against the mutation (exit 1) (140.9s)
```

`apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.runStage`'s exception of a ruling, and its read of `pastHold`, each taken out; the case `runs the ruling on round 1's question` of `apps/desktop/test/chain-usage-hold.test.ts` and the case `starts the held chain at once` of `apps/desktop/test/daemon-usage-hold.test.ts` failed:

```
agentic mutate src/daemon/daemon-chain-stage.ts --timeout 900 --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts test/daemon-usage-hold.test.ts --bail=1 -t 'runs the ruling|starts the held chain at once'" --out "<scratch>/mutants-chain-stage"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (622.2s)
```

`apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain`'s removal from `pastHold` at the run's end, taken out; the case `lasts the run it starts` failed:

```
agentic mutate src/daemon/daemon-chain-run.ts --timeout 900 --replace '      this.pastHold.delete(workItemId);' '' --tests "node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts --bail=1 -t 'lasts the run'"
red: the cases failed against the mutation (exit 1) (250.4s)
```

`apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.checkIdle`'s count of a chain resting on the hold, taken out; the case `keeps that daemon from its idle exit` failed at `test/daemon-usage-hold.test.ts:186`:

```
agentic mutate src/daemon/daemon-clients.ts --timeout 900 --replace ' || this.store.workItems().some(({ item }) => item.archivedAt === null && item.chain?.state === "rested" && item.chain.waits === "usage");' ';' --tests "node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts --bail=1 -t 'keeps that daemon'"
red: the cases failed against the mutation (exit 1) (384.3s)
```

The handler of `startPastHold` in `apps/desktop/src/daemon/daemon-handlers.ts#handlerTable`, turned into one that answers nothing; the case `starts the held chain at once` failed:

```
agentic mutate src/daemon/daemon-handlers.ts --timeout 900 --replace 'startPastHold: (socket, message) => usageHold.startPastHold(socket, message),' 'startPastHold: () => undefined,' --tests "node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts --bail=1 -t 'starts the held chain at once'"
red: the cases failed against the mutation (exit 1) (35.1s)
```

The root's wiring of the turn's start, `apps/desktop/src/daemon/daemon.ts#Daemon`, turned into a start that starts nothing; the case `starts it once the person sets a share above its value` failed:

```
agentic mutate src/daemon/daemon.ts --timeout 900 --replace 'startResting: (workItemId) => this.chainStart.startResting(workItemId), chainStage' 'startResting: async () => undefined, chainStage' --tests "node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts --bail=1 -t 'share above its value'"
red: the cases failed against the mutation (exit 1) (37.4s)
```

`apps/desktop/src/daemon/chain-restart.ts#restartStopped`'s `usage` sentence, taken out:

```
agentic mutate src/daemon/chain-restart.ts --timeout 900 --replace 'from === "usage" ? usageNotResumedSays(why) : ' '' --tests "node scripts/test-in-electron.mjs test/chain-restart.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (2.1s)
```

`<scratch>` is the build's scratch directory outside the repository.

**The phase's runs**, at `0f7152ae4`, in `apps/desktop`. `node apps/desktop/scripts/tests-reading.mjs` with the 18 paths of `git diff --name-only ef188ce6c 0f7152ae4` printed 295 files: 241 of the layers `logic`, `process`, `daemon` and `pty`, and 54 built-app files. `test/usage-hold.test.ts`, `test/daemon-usage-hold.test.ts`, `test/chain-usage-hold.test.ts`, `test/chain-restart.test.ts` and `test/daemon-prerequisites.test.ts` stand among the first set.

```
node scripts/test-in-electron.mjs <the 241 files>
 Test Files  1 failed | 238 passed | 2 skipped (241)
```

The file that failed is `test/daemon-merge-pull-request.test.ts`, at its case `refuses, with the daemon's sentence and no gh, a work item with no branch`: it read a call of `gh pr view` after the press, where it expected none. The phase adds no call of `gh`, and the call is the pull request watch's read of a followed pull request. The file then passed twice alone:

```
node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts
      Tests  14 passed (14)
```

```
node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts
      Tests  14 passed (14)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  47 passed | 7 skipped (54)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-usage-hold.test.ts test/chain-usage-hold.test.ts
 Test Files  2 passed (2)
```

```
pnpm run typecheck
exit 0
```

The repository's `agentory/config.json` names no `Fast checks` key, so no such run was owed. No screenshot run was owed: the phase changes `src/shared/protocol.ts` by one request, and no view draws it.
