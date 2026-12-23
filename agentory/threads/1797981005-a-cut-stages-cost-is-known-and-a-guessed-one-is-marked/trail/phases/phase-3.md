# Phase 3: 1797981005-a-cut-stages-cost-is-known-and-a-guessed-one-is-marked

## What this phase found

**A process that never ends is entered after a bounded wait.** H4 writes the entry once the session's process has ended, and names no case where it never does. A case of `apps/desktop/test/daemon-work-items-archive.test.ts` has a delete go on past such a run, and with H4 alone the daemon's close then waited for ever on that run's entry. So the entry waits as long as the daemon waits for any run it stopped, the option `endWaitMs`, which is 3 seconds when absent. After that it takes what the stream reported, with no cost, and the log is not read. Claude Code's adapter sends `SIGKILL` 2 seconds after its `SIGTERM`, so its processes end within the wait. The rule's text in `docs/architecture.md` *State lives in three places* is the frame's and does not name this wait. The daemon's close still waits for each run it lists, as before.

**Where an entry on its way stands.** `apps/desktop/src/daemon/ledger.ts` holds it as the promise of its write: `addLater` takes it, `settled` gives what a reader waits for, and `readSettled` is a read after that wait. The plan names no place, and the ledger is what every reader already holds.

**Who waits for it.** These wait: the answer to a `readLedger`, the export, the start of a session outside the chain, the chain's loop before it asks whose turn it is, the three composers of a pull request's body, and the daemon's close. The body's composers take the ledger as `Pick<Ledger, "readSettled">`, so a read that does not wait fails the typecheck. A case holds the wait of a person's press; no case runs the wait in the chain's own stage and in the watch's rewrite. The other synchronous reads of the ledger, such as the expected spend and the record of the models, wait for nothing and find the entry at their next read.

**`HeadlessSession.ended` at the daemon's close.** For a session the close itself enters, `ended` may settle before the entry is written. The close waits for the entry on its own, and no chain goes on in a closing daemon.

**What the entry takes, where H3 and H4 leave a choice.**

- A stop that comes while the adapter is still starting is entered at once with no usage, as S10 states for the close, since no model call was made.
- A total whose conversation has earlier starts that reported nothing is not taken, because the session's own part of it is unknown. The entry takes what the stream reported.
- A log names no login. The usage is marked converted as the session's own calls were. Where the stream reported none, it is marked as the account's latest turn was, and as converted where the account had none.
- A line of the log's usage in a form the reader does not know gives nothing, unless a total stands after it. S11 asks for no error, and a sum that leaves the line out would be too small without saying so.
- The log is read from its start in parts of 1 MB, and only a line that can hold a usage is parsed. The newest-written transcript is read where two project folders keep the conversation.

**The sheet's sentence.** It reads "A stopped stage's cost holds the model calls that ended before the stop, and not one the stop cut off." It stands once in the foot, after the sentence on a guess, and only where a stopped stage has a cost. A session stopped at a budget in dollars ends with a `result` and holds its cost already, and the sentence is worded to be true of it too.

**What phase 4 needs.**

- `RoleAdapter.loggedUsage` tells a whole conversation's total (`of: "conversation"`) from the calls after the newest total (`of: "calls"`), as after a `SIGKILL`. This phase takes the total alone, and the second is there for the crash.
- `apps/desktop/test/model-stand-in.ts` can now leave an answer open. It gives every message the id `msg_stand_in`, and the reader counts each id once, so a crash after two ended calls needs ids of their own there.
- In `apps/desktop/test/role-session-stopped.test.ts` the CLI takes the place of the shell script that starts it (`exec`). With the piping stand-in of `apps/desktop/test/role-session-cases.ts` the signal ends the pipe first, and the daemon sees an exit before the CLI has written its total.

**Texts that said a stopped stage has no cost.** Outside `docs/`, the comment on `LedgerEntry.usage` in `apps/desktop/src/shared/protocol-ledger.ts`, those on `resulted`, `entered`, `ended` and `enter` in `apps/desktop/src/daemon/daemon-role-sessions.ts`, and the titles of one case each in `apps/desktop/test/daemon-role-sessions-ledger.test.ts` and `apps/desktop/test/daemon-budgets.test.ts`, whose adapter reads no log.

**The shots.** No screenshot run was taken: no entry of `apps/desktop/test/screenshots-scene.ts` is of a stopped stage, so no committed shot shows the sentence or such a cost.

**The run on the real path.** `pnpm --filter @owlery/desktop run role:stopped` ran three sessions of the installed CLI against the stand-in model, stopped at a request, at the limit and by the daemon's close. In each, the entry's cost and the `totalCostUSD` of the session's log were the same number, 0.01606, for the one call that ended:

```
pnpm --filter @owlery/desktop run role:stopped
      Tests  3 passed (3)
```

**The set of test files.** `tests-reading.mjs` prints 690 test files for the phase's paths, since `apps/desktop/package.json` is among them. The phase ran 78 of them in the suite: those of the ledger, the role sessions, the chain's runs, the sheet, the body, the adapter's reads and the budgets, with the files that read the tree as text. `gaps.md` names the rest.

The cases that go through the daemon, the ledger, the sheet and the body were seen red against the code before the change:

```
agentic red --from 3e942d865 --timeout 900 --tests "pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/daemon-role-sessions-stopped.test.ts test/chain-resume.test.ts test/ledger.test.ts test/inspection-sheet.test.ts test/pull-request-sections.test.ts test/inspection-sheet-view.test.ts" apps/desktop/src
agentic red: red (exit 1 with the paths as 3e942d865 holds them, exit 0 at HEAD ff734b070; 0 of 1 paths did not stand at 3e942d865, and 2 files of HEAD's were taken out; 118.3s): a file HEAD holds under the paths did not stand at 3e942d865, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The mutants of each unit and seam follow, in the order guess under a cent, log reader, its place on the adapter, choice of the usage, ledger, role sessions (four batches), close, chain, export, press, and the sheet with its three surfaces. `<runner>` is `env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs`, and `<scratch>` the phase's scratch folder:

```
agentic mutate apps/desktop/src/shared/guessed-cost.ts --replace 'worded === "$0.00" ? "under $0.01" : worded' 'worded' --tests "<runner> test/budget-hold.test.ts --bail=1" --timeout 1800 --out <scratch>/m-cent
red: the cases failed against the mutation (exit 1) (2.4s)
```

```
agentic mutate apps/desktop/src/daemon/adapters/claude-logged-usage.ts --replace 'hasUnknownModelCost === true ?' 'false ?' --replace $'        calls.clear();\n' '' --replace 'if (model === NO_MODEL) return null;' '' --replace 'unknown = total === undefined;' '' --replace 'if (unknown) return null;' '' --replace 'b.writtenAt - a.writtenAt' 'a.writtenAt - b.writtenAt' --replace 'calls.set(call.id, call.usage)' 'calls.set(`${call.id}${String(calls.size)}`, call.usage)' --replace 'Buffer.concat([rest, part.subarray(0, bytesRead)])' 'part.subarray(0, bytesRead)' --replace 'if (rest.length > 0) yield rest.toString("utf8");' '' --tests "<runner> test/claude-logged-usage.test.ts --bail=1" --timeout 1800 --out <scratch>/n-log
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (11.7s)
```

```
agentic mutate apps/desktop/src/daemon/adapters/claude.ts --replace $'    loggedUsage: loggedUsageIn,\n' '' --tests "<runner> test/claude-logged-usage.test.ts --bail=1" --timeout 1800 --out <scratch>/n-adapter
red: the cases failed against the mutation (exit 1) (2.2s)
```

```
agentic mutate apps/desktop/src/daemon/stopped-usage.ts --replace 'logged?.of !== "conversation"' 'logged === null' --replace '(resumed !== null && resumed.used === null)' 'false' --replace 'usageLess(logged.usage, resumed?.used ?? null)' 'logged.usage' --replace 'own.models.length === 0 ? streamed : own' 'own' --replace 'stop().then(() => true)' 'Promise.resolve(true)' --replace 'ended ? stoppedUsage' 'true ? stoppedUsage' --replace '    return session.calls;' '    return null;' --tests "<runner> test/stopped-usage.test.ts --bail=1" --timeout 1800 --out <scratch>/m-stopped
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (8.7s)
```

```
agentic mutate apps/desktop/src/daemon/ledger.ts --replace $'    await this.settled(workItemId);\n' '' --replace 'workItemId === undefined || of === workItemId ? [written] : []' '[written]' --replace $'      this.coming.delete(written);\n' '' --tests "<runner> test/ledger.test.ts --bail=1" --timeout 1800 --out <scratch>/m-ledger
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --replace $'    await this.ledger.settled(workItemId);\n' '' --replace 'void entering.then(session.end)' 'session.end()' --replace 'if (session.resulted || run === undefined) {' 'if (true) {' --replace 'usageOnceEnded(() => run.stop(), this' 'usageOnceEnded(() => Promise.resolve(), this' --replace 'session.calls?.converted ?? accountUnit(this.accounts.listed(), info.accountId ?? null) !== "usd"' 'true' --replace 'void this.ledger.readSettled(id, createdAt).then(' 'void Promise.resolve(this.ledger.read(id, createdAt)).then(' --tests "<runner> test/daemon-role-sessions-stopped.test.ts --bail=1" --timeout 1800 --out <scratch>/n-sessions
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (87.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --replace 'session.calls?.converted ?? accountUnit(this.accounts.listed(), info.accountId ?? null) !== "usd"' 'session.calls?.converted ?? true' --replace 'session.calls?.converted ?? accountUnit(this.accounts.listed(), info.accountId ?? null) !== "usd"' 'accountUnit(this.accounts.listed(), info.accountId ?? null) !== "usd"' --tests "<runner> test/daemon-role-sessions-stopped.test.ts --bail=1" --timeout 1800 --out <scratch>/m-sessions-converted
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (21.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --replace 'END_WAIT_MS, logged, session)' 'END_WAIT_MS, logged, { ...session, resumed: null })' --tests "<runner> test/chain-resume.test.ts --bail=1" --timeout 1800 --out <scratch>/m-resumed
red: the cases failed against the mutation (exit 1) (48.9s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --replace 'this.options.endWaitMs ?? END_WAIT_MS' '600_000' --tests "<runner> test/daemon-work-items-archive.test.ts --bail=1" --timeout 1800 --out <scratch>/m-bound
red: the cases failed against the mutation (exit 1) (24.7s)
```

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace $'    stops.push(this.parts.ledger.settled() ?? Promise.resolve());\n' '' --tests "<runner> test/daemon-role-sessions-stopped.test.ts --bail=1" --timeout 1800 --out <scratch>/m-close
red: the cases failed against the mutation (exit 1) (15.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --replace 'await this.ledger.settled(workItemId);' '' --tests "<runner> test/daemon-role-sessions-stopped.test.ts --bail=1" --timeout 1800 --out <scratch>/n-chain
red: the cases failed against the mutation (exit 1) (59.5s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-ledger-export.ts --replace 'await this.ledger.settled();' '' --tests "<runner> test/daemon-role-sessions-stopped.test.ts --bail=1" --timeout 1800 --out <scratch>/m-export
red: the cases failed against the mutation (exit 1) (24.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-open-pull-request.ts --replace 'await this.ledger.readSettled(' 'this.ledger.read(' --tests "<runner> test/daemon-role-sessions-stopped.test.ts --bail=1" --timeout 1800 --out <scratch>/m-press
red: the cases failed against the mutation (exit 1) (60.0s)
```

```
agentic mutate apps/desktop/src/shared/inspection-sheet.ts --replace 'entries.some((entry) => entry.stopped !== null && entry.usage !== null && entry.usage.costUsd !== null)' 'entries.some((entry) => entry.stopped !== null)' --replace 'entries.some((entry) => entry.stopped !== null && entry.usage !== null && entry.usage.costUsd !== null)' 'entries.some((entry) => entry.usage !== null && entry.usage.costUsd !== null)' --tests "<runner> test/inspection-sheet.test.ts --bail=1" --timeout 1800 --out <scratch>/m-sheet
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.5s)
```

```
agentic mutate apps/desktop/src/daemon/github.ts --replace '(back.stopped === null ? [] : [back.stopped])' '[]' --tests "<runner> test/pull-request-sections.test.ts --bail=1" --timeout 1800 --out <scratch>/m-body
red: the cases failed against the mutation (exit 1) (3.0s)
```

```
agentic mutate apps/desktop/src/renderer/sheet.ts --replace 'stopped-says' 'stopped-sayz' --tests "<runner> test/inspection-sheet-view.test.ts --bail=1" --timeout 1800 --out <scratch>/m-view
red: the cases failed against the mutation (exit 1) (29.3s)
```

```
agentic mutate apps/desktop/src/renderer/index.html --replace '.stopped-says' '.stopped-sayz' --tests "<runner> test/inspection-sheet-view.test.ts --bail=1" --timeout 1800 --out <scratch>/m-view-ink
red: the cases failed against the mutation (exit 1) (28.5s)
```
