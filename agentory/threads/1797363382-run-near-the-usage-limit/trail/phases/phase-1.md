# Phase 1: 1797363382-run-near-the-usage-limit

## What this phase found

**The frame holds as built.** `frame/plan.md` *Judgments of the run* held no correction row. Each coordinate the phase reads, G1 to G12 and G14 to G16 of `frame/design.md`, matched the tree at the phase's base, `f905ef9e0`. Rows 1, 4, 6, 9, 12, 16 and 26 of *Alternatives considered* were built as stated.

**Gap filled: the usage panel's words for a window and a share stood in the window's code alone.** S1 asks the chain's sentence to name the window "as the usage panel names it". `windowWords` was private to `apps/desktop/src/renderer/view/usage.ts`, and `shareWords` was exported from that file. The daemon imports no renderer module. Both functions moved, unchanged, to `apps/desktop/src/shared/protocol-accounts.ts`. The usage panel and the hold now read one source. This is a move of two units with their bodies, signatures and output unchanged, so no case was written for it. The cases of `apps/desktop/test/view-usage.test.ts` and the built-app file `apps/desktop/test/usage-panel.test.ts` hold the words at the new place. The census: `git grep -n 'function windowWords\|function shareWords'` over `apps/desktop/src` and `apps/desktop/test` prints only `apps/desktop/src/shared/protocol-accounts.ts`. `git grep -n 'usage.ts#shareWords\|usage.ts#windowWords'` prints nothing. Judged against `docs/architecture.md` *Overall layout* and `skills/core/SKILL.md` *The rule a mechanism is kept against*, which give a fact one source. The proofer reads the result.

**Gap filled: the threshold's read and its field in the `machine` message stand in `apps/desktop/src/daemon/daemon-machine.ts`.** *Scope* item 6 and G8 name `apps/desktop/src/daemon/machine.ts` for the store. The subject that holds the store, sends `Machine` and takes `setCaps` is `daemon-machine.ts`. It gained `usageHold()`, which gives the person's share or 90 whether or not the daemon was given a reader of the machine, and the field `usageHold: { proposed: 90, set }` of `Machine`. `takeCaps` reads every cap of `CAPS`, so `usageHold` reached it through `CAPS` alone. The proofer and phase 3, which draws the row, read this.

**A type follows the new cap in a test file of phase 3.** `apps/desktop/test/view-machine.test.ts` builds a `Record<Cap, …>` for `capChanges`, and the typecheck refused it once `Cap` held `usageHold`. The file's helper gained a `usageHold` field. No assertion changed.

**Choices taken from `left to the build` rows of *Alternatives considered*.**

- Row 30: `apps/desktop/src/daemon/daemon.ts` grew from 994 to 996 lines. Its `ChainStageSubject` takes two more uses, `accounts` and `machine`. The role adapter's features reach the stage through the daemon's options, which the root already passes, so no line was added for them. No wiring moved out. Phase 2's builder starts with 4 lines left under the limit of 1,000.
- Row 31: the words stand in `apps/desktop/src/daemon/usage-hold.ts`. A held chain says `The chain waits for the usage limit of <account>: <window> at <share>. It goes on once it resets, at 14:30.`, with each window joined by `and` and `once each has reset` for more than one. A limit end lists the clause `the usage limit of <account> was reached, and it resets at 14:30` as the stage's `failure`. The chain then says `<Stage> ended at the usage limit of <account>. The chain goes on from its last finished stage once the limit resets, at 14:30.` Where the agent named no reset time, the clause ends `and the agent named no reset time`, and the chain stops with `<Stage> ended at the usage limit of <account>, and the agent named no reset time, so the chain stopped.` A time is `at HH:MM` on the day of the daemon's clock and `at HH:MM on YYYY-MM-DD` on another day, by the machine's own clock. Phase 3 reads these where the line shows the chain's sentence.
- Row 33: the fake adapter takes the option `limitEnd(prompt, role)`. Where it gives a value, the session does its work, reports the value as a `limit` event, and ends its turn with an error and exit 1.
- Row 36: the comments that state which holds a chain rests on, or how a stage ends, were rewritten in `apps/desktop/src/shared/protocol-chain.ts` (`ChainStage.state`, `ChainStage.reached`, `Chain.state`, `Chain.waits`, `Chain.resumesAt`), `apps/desktop/src/daemon/daemon-chain-run.ts` (`runChain`), `apps/desktop/src/daemon/daemon-chain-stage.ts` (its head and `runStage`), `apps/desktop/src/daemon/chain-start-refusal.ts` (`whyNoStart`), `apps/desktop/src/daemon/chain/store.ts` (`chainOf`), `apps/desktop/src/daemon/machine.ts` (`CAPS`, `LimitsStore`) and `apps/desktop/src/shared/protocol.ts` (`setCaps`). The search was `git grep` of `waits`, `"prerequisites"`, `two holds` and `scrollback` over `apps/desktop/src` and `docs`, which is a sample. `apps/desktop/src/daemon/chain-turn.ts` was read and left as it stands: its `Rest` names the marks `atEnd` and `waits`, and the hold's rest is thrown from the stage and not decided there.

**Decisions settled while building, for phase 2.**

- `runStage` throws `UsageHeld` (`apps/desktop/src/daemon/usage-hold.ts`), carrying the sentence and `resumesAt`. `runChain` catches it and rests `rested` with `waits: "usage"` and `resumesAt`. Phase 2's "Start now" has to pass the read that stands in `runStage` just before `rank` is computed, for every stage of the run it starts.
- The hold reads the account as `beginHeadless` resolves it: `accountFor(null, item, repository, default)` where the adapter declares `accounts`, and System default otherwise, since that is where such a session's values are kept. A limit end reads the account the session ran under, `session.info.accountId`, or System default where it ran under none.
- Of several values that name the limit reached since the stage started, the limit end takes the one with no reset time, since nothing would start the chain again after it, and otherwise the one that resets last. A held chain's `resumesAt` after a limit end is that value's reset time. Phase 2's turn reads the hold again then, as S6 states.
- A fix pass the limit ended passes the start's refusal of a loose change (`chain-start-refusal.ts#whyNoStart`). The next fix pass is told the stage's `failure`, the clause above, by `chain/step.ts#failedPass` with no change, since the stage stays `failed`.

**Found while building, for the orchestrator and the framer: a ruling the hold holds loses the questions it would rule on.** This was read and not run. The questions a build, a round or a fix pass asks are read from the stage's answer in memory (`chain/answers.ts#asksOf`). `runRuling` then runs at once, and it goes through `runStage` (row 1 of *Alternatives considered*). Where a value comes to hold between the asking stage and its ruling, the ruling lists no stage and the chain rests. The next start reads the step its records owe, and nothing re-derives those questions, so they stay unruled. A build that asked and wrote no record is built again, so its build asks again. A build with a record, a round and a fix pass are not built again. The frame's row 1 includes the ruling among the stages the read covers. Whether the ruling should be left unheld, or its questions kept, is the frame's to decide.

**Rule changes.** This phase writes no operation of `frame/design.md` `## Rule changes`. *Scope* item 10 is phase 4's, and the `add` to `docs/architecture.md` *Reading usage limits* also states "Start now" and the window's words, which phases 2 and 3 build.

**Each new or changed case was seen red.** The cases that hold code that stood before the phase were seen red against `f905ef9e0`:

```
agentic red --from f905ef9e0 --tests "node scripts/test-in-electron.mjs test/chain-store.test.ts -t 'keeps a chain that rests on its account'" src/daemon/chain/store.ts
agentic red: red (exit 1 with the paths as f905ef9e0 holds them, exit 0 at HEAD 7d445ebaa; 0 of 1 paths did not stand at f905ef9e0, and 0 files of HEAD's were taken out; 45.5s)
```

```
agentic red --from f905ef9e0 --tests "node scripts/test-in-electron.mjs test/chain-start-refusal.test.ts -t 'after a fix pass that ended at the usage limit'" src/daemon/chain-start-refusal.ts
agentic red: red (exit 1 with the paths as f905ef9e0 holds them, exit 0 at HEAD 7d445ebaa; 0 of 1 paths did not stand at f905ef9e0, and 0 files of HEAD's were taken out; 2.1s)
```

```
agentic red --from f905ef9e0 --tests "node scripts/test-in-electron.mjs test/stage-outcome.test.ts -t 'ends a stage finished'" src/daemon/stage-outcome.ts
agentic red: red (exit 1 with the paths as f905ef9e0 holds them, exit 0 at HEAD 7d445ebaa; 0 of 1 paths did not stand at f905ef9e0, and 0 files of HEAD's were taken out; 1.8s)
```

```
agentic red --from f905ef9e0 --tests "node scripts/test-in-electron.mjs test/machine.test.ts -t 'keeps the share of a usage limit'" src/daemon/machine.ts src/shared/machine.ts
agentic red: red (exit 1 with the paths as f905ef9e0 holds them, exit 0 at HEAD 7d445ebaa; 0 of 2 paths did not stand at f905ef9e0, and 0 files of HEAD's were taken out; 1.8s)
```

```
agentic red --from f905ef9e0 --tests "node scripts/test-in-electron.mjs test/machine.test.ts -t 'refuses a share of a usage limit'" src/shared/machine.ts
agentic red: red (exit 1 with the paths as f905ef9e0 holds them, exit 0 at HEAD 7d445ebaa; 0 of 1 paths did not stand at f905ef9e0, and 0 files of HEAD's were taken out; 1.6s)
```

```
agentic red --from f905ef9e0 --tests "node scripts/test-in-electron.mjs test/daemon-machine.test.ts -t 'sends in .ready. what it read'" src/daemon/daemon-machine.ts
agentic red: red (exit 1 with the paths as f905ef9e0 holds them, exit 0 at HEAD 7d445ebaa; 0 of 1 paths did not stand at f905ef9e0, and 0 files of HEAD's were taken out; 3.2s)
```

The failing lines read the guard each case names: `test/chain-store.test.ts:40`, `test/chain-start-refusal.test.ts:216`, `test/stage-outcome.test.ts:80`, `test/machine.test.ts:295` and `:151`, and `test/daemon-machine.test.ts:43`. The other cases of `machine.test.ts` gained `usageHold: null` in their expected value, a field the store gives every cap, and were not run at the base.

**Mutation claims.** The cases of `apps/desktop/test/usage-hold.test.ts` hold the judgment the phase adds. Each of the 17 mutants broke one unit of `apps/desktop/src/daemon/usage-hold.ts#holds`, `#usageHold`, `#timeWords`, `#valueWords`, `#heldSays`, `#limitEnd` and `#limitEndSays`:

```
agentic mutate src/daemon/usage-hold.ts --replace … (17 pairs) --tests "node scripts/test-in-electron.mjs test/usage-hold.test.ts --bail=1" --out "<scratch>/mutants-usage-hold"
agentic mutate: 17 mutants, 17 red, 0 SURVIVED, 0 with no verdict (13.3s)
```

The cases of `apps/desktop/test/chain-usage-hold.test.ts` hold the seams of `apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.runStage`. The breaks were these: the throw of the hold taken out; the person's share replaced by 90; the adapter's `limits` read as always declared; the account resolved as System default always; the limit end read from System default's values; the limit end's clause taken out; `reached` left off the stage; the stop on no reset time taken out; and the rest after a limit end turned into a stop. A tenth mutant moved the stage's start 1 ms earlier, `working.startedAt - 1`, and it survived. On the cases' fixed clock every value arrives at the stage's start, so that shift changes nothing there. The bound itself is held by the case of `usage-hold.test.ts` whose value arrives 1 ms before the start. The seam is held by the break below that hands `limitEnd` a start of 0. That break makes the stale value of the case `holds no stage, and leaves a round whose session failed failed` read as a limit end.

```
agentic mutate src/daemon/daemon-chain-stage.ts --replace … (10 pairs) --tests "node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts --bail=1" --out "<scratch>/mutants-chain-stage"
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (367.2s)
```

```
agentic mutate src/daemon/daemon-chain-stage.ts --replace 'limitEnd(account.limits, working.startedAt, this.handsLimits)' 'limitEnd(account.limits, 0, this.handsLimits)' --tests "node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (186.0s)
```

The seam of `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` was broken by taking out its rest on `UsageHeld`. The case `rests before the inspection once round 1 handed over a value at 95%` of `chain-usage-hold.test.ts` failed at line 50:

```
agentic mutate src/daemon/daemon-chain-run.ts --replace '      if (error instanceof UsageHeld) return rest("rested", error.message, { waits: "usage", resumesAt: error.resumesAt });' '' --tests "node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (141.3s)
```

The fake adapter's limit end, `apps/desktop/src/daemon/adapters/fake.ts#fakeAdapter`, was broken by never ending at the limit:

```
agentic mutate src/daemon/adapters/fake.ts --replace '        if (ending !== null) {' '        if (false) {' --tests "node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (14.1s)
```

The threshold's read, `apps/desktop/src/daemon/daemon-machine.ts#MachineSubject.usageHold`, was broken by ignoring the person's share. The case `holds no stage at a value of 95%` failed:

```
agentic mutate src/daemon/daemon-machine.ts --replace 'return this.limits.get().usageHold ?? USAGE_HOLD_DEFAULT;' 'return USAGE_HOLD_DEFAULT;' --tests "node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (14.1s)
```

The field of the `machine` message, `apps/desktop/src/daemon/daemon-machine.ts#MachineSubject.machineNow`, was broken by taking it out. The case `sends in ready what it read of the machine` of `apps/desktop/test/daemon-machine.test.ts` failed:

```
agentic mutate src/daemon/daemon-machine.ts --replace '      usageHold: { proposed: USAGE_HOLD_DEFAULT, set: set.usageHold },' '' --tests "node scripts/test-in-electron.mjs test/daemon-machine.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (7.1s)
```

The stored marks, `apps/desktop/src/daemon/chain/store.ts#chainOf`, were broken by dropping the hold, keeping `waits` with no time, dropping `reached`, and keeping any `reached`. All four were held by `apps/desktop/test/chain-store.test.ts`:

```
agentic mutate src/daemon/chain/store.ts --replace … (4 pairs) --tests "node scripts/test-in-electron.mjs test/chain-store.test.ts --bail=1" --out "<scratch>/mutants-store"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (7.6s)
```

The draft rule, `apps/desktop/src/daemon/chain-start-refusal.ts#whyNoStart`, was broken by forgetting a fix pass the limit ended:

```
agentic mutate src/daemon/chain-start-refusal.ts --replace '(newest.failure === DAEMON_ENDED || newest.reached === "usage")' '(newest.failure === DAEMON_ENDED)' --tests "node scripts/test-in-electron.mjs test/chain-start-refusal.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (3.6s)
```

The stage's end, `apps/desktop/src/daemon/stage-outcome.ts#stageEnded`, was broken by keeping `reached` on a finished stage, and by dropping it:

```
agentic mutate src/daemon/stage-outcome.ts --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/stage-outcome.test.ts --bail=1" --out "<scratch>/mutants-outcome"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.6s)
```

The list of caps, `apps/desktop/src/daemon/machine.ts#CAPS`, was broken by leaving `usageHold` out:

```
agentic mutate src/daemon/machine.ts --replace '"heavyCommands", "usageHold"];' '"heavyCommands"];' --tests "node scripts/test-in-electron.mjs test/machine.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (2.7s)
```

The refusal of the share, `apps/desktop/src/shared/machine.ts#capRefusal`, was broken by taking out its upper bound, and by taking out its whole-number check:

```
agentic mutate src/shared/machine.ts --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/machine.test.ts --bail=1" --out "<scratch>/mutants-shared-machine"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.5s)
```

The calls the move wires in, from `apps/desktop/src/renderer/view/usage.ts#usageBlocks` and `#usageMeter` to `apps/desktop/src/shared/protocol-accounts.ts#windowWords` and `#shareWords`, were broken by turning each call into the raw value. The cases of `apps/desktop/test/view-usage.test.ts` failed:

```
agentic mutate src/renderer/view/usage.ts --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/view-usage.test.ts --bail=1" --out "<scratch>/mutants-view-usage"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.4s)
```

`<scratch>` is the build's scratch directory outside the repository.

**The phase's runs**, at `a6fc42f76`, in `apps/desktop`. `node apps/desktop/scripts/tests-reading.mjs` with the 25 paths of `git diff --name-only f905ef9e0 a6fc42f76` printed 316 files: 262 of the layers `logic`, `process`, `daemon` and `pty`, and 54 built-app files. The skipped files are the gated ones, `test/pane-memory.test.ts` and `test/pane-first-start.test.ts` among the first set.

```
node scripts/test-in-electron.mjs <the 262 files>
 Test Files  260 passed | 2 skipped (262)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  47 passed | 7 skipped (54)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-usage-hold.test.ts test/daemon-machine.test.ts
 Test Files  2 passed (2)
```

```
pnpm run typecheck
exit 0
```

The repository's `agentory/config.json` names no `Fast checks` key, so no such run was owed. No screenshot run was owed: the phase changes what the window imports and not what it draws.
