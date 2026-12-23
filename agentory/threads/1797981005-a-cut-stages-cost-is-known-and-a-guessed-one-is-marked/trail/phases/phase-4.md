# Phase 4: 1797981005-a-cut-stages-cost-is-known-and-a-guessed-one-is-marked

## What this phase found

**By what the daemon tells the stage's own process from another program's.** By the time the process started, which `ps -o lstart=` gives. The stored process id is the stage's only where that time is no earlier than the second the stage started in and within a minute of it (`apps/desktop/src/daemon/chain/store.ts#cutStageRuns`). `docs/architecture.md` *What a session survives* states the rule, and this work sets neither bound. Every other process is left alone, and the stage's entry still takes what its session's log says. A process group that outlives `SIGTERM` keeps its id until it is gone, so the `SIGKILL` that follows reaches the same group. An id given again within that minute is not told apart. The case "signals nothing where ps names a start of the stored process before the stage's start" of `apps/desktop/test/chain-handover-cut.test.ts` holds a real process that keeps running.

**A departure the frame does not name: a start that cannot be read ends nothing.** The code ended the process where `ps` printed no start, or one in another form. The document says that the daemon reads a process as the stage's "only where `ps` names a start" within the bound. The document outranks the code, and a signal to a process nothing identifies could end a program of the person's, so the code now leaves it alone. The cost is that a stage's own process whose start `ps` does not give runs on beside the stage started again. The case in `apps/desktop/test/chain-store.test.ts` that held the old answer holds the new one.

**What the entry takes, where H5 and H6 leave a choice.**

- The session names itself to the chain's stage through a promise, `HeadlessSession.naming`, as `ended` tells it of the end.
- The session and the account leave the stage with the process id, at its end and once the next daemon has written the entry.
- The read of the log is one for a stopped and for a cut stage, `apps/desktop/src/daemon/daemon-accounts.ts#loggedUsage`. A daemon that has just started does not know the default login's folder, so the read waits for the adapter's look for its agent.
- An account the daemon keeps no more gives no read. Without that check the read would fall back to the default login's folder.
- A total whose session has earlier entries that all hold no usage is not taken, as phase 3 decided for a stopped stage.
- `endedAt` is the time the process was ended, taken before the log is read, as H4 has it for a stop.
- `model` stays null, as H6 keeps the present fields. The record of the models leaves such an entry out of each model's mean, so a crash's cost enters no mean.

**A limit of the calls after a kill.** H6 takes the calls after the newest total as they stand. Where an earlier stage of the same session ended without a total in the log, its calls are among them. The log marks no start of a stage, so the read cannot tell them apart.

**A read of the ledger while the next daemon ends the process** does not wait, as before this work. H4's wait is stated for a stop. The entry stands before the chain starts again.

**A frame line that HEAD contradicts.** The Korean item of `frame/design.md` `## Rule changes` on `docs/architecture.ko.md` *만들기 전에 잴 것* still says "가격표를 대지 못한 비용". The document says a price table written as `unknown`, as the English item and S1 do. The orchestrator corrects the frame's line.

**The stand-in model** now gives each message an id of its own, as the API does.

**The run on the real path.** `role:stopped` holds two crashes beside the three stops. A daemon in a process of its own is ended with `SIGKILL` while its crafter's session, which has made two calls, waits in its third. With the CLI left alone, the next daemon ended it, and the entry's cost and the log's `totalCostUSD` were the same number, 0.03232. With the CLI killed too, the log held no total, and the entry held the tokens of both calls and no cost:

```
pnpm --filter @owlery/desktop run role:stopped
      Tests  5 passed (5)
```

**The set of test files.** `tests-reading.mjs` printed 389 test files for the phase's paths. The phase ran 36 in the suite: the five it changed, with those of the chain's runs, the stored work items, the ledger, the role sessions, the accounts and the budgets, and the case on a file's size. `gaps.md` names the rest. No built-app file and no screenshot run was taken: no text or view of the window changed.

Each new case was seen red by a break of the unit it names. The mutants and the seams follow, in the order choice of the usage, store, entry, account's read (the first form of the case let its first mutant live, and the second block is that mutant against the mended case), billing mark, the chain's start (the check of whose process it is, the fields that leave the stage, the wait for the end, the read), the chain's stage, the choice of the conversation (S17), the ledger's read since the work item's creation, the stand-in's ids, and the `SIGTERM` on the real path. `<runner>` is `env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs`, and `<scratch>` the phase's scratch folder:

```
agentic mutate apps/desktop/src/daemon/stopped-usage.ts --replace 'earlier.length === 0 ? null : { used }' 'null' --replace 'logged?.of === "calls" ? logged.usage : null)' 'null)' --tests "<runner> test/stopped-usage.test.ts --bail=1" --timeout 1800 --out <scratch>/m-cut
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.3s)
```

```
agentic mutate apps/desktop/src/daemon/chain/store.ts --replace 'if (account === null) return { id, account };' '' --replace ' || (account.id as number) < 0' '' --replace ' || value.id === ""' '' --replace '(sessionOf(session) === undefined ? {} : { session: sessionOf(session) })' '{}' --replace 'if (match === null || month < 0) return false;' 'if (match === null || month < 0) return true;' --tests "<runner> test/chain-store.test.ts --bail=1" --timeout 1800 --out <scratch>/m-store
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (8.9s)
```

```
agentic mutate apps/desktop/src/daemon/chain-restart.ts --replace 'each.session === session.id' 'true' --replace '.catch(() => null)' '' --replace 'account: session.account, session' 'account: null, session' --replace 'resumed: earlier.length === 0 ? null : session.id' 'resumed: null' --replace 'if (session === undefined) return entry;' 'if (session === undefined) { await reads.logged({ id: "", account: null }).catch(() => null); return entry; }' --replace '(cut.pid === undefined && cut.session === undefined)' 'cut.pid === undefined' --tests "<runner> test/chain-restart.test.ts --bail=1" --timeout 1800 --out <scratch>/m-restart
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (9.5s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-accounts.ts --replace 'if (own && this.accounts.account(accountId) === undefined) return null;' '' --replace 'if (!own && (roleAdapter.defaultLoginFolder?.() ?? null) === null) await roleAdapter.notice();' '' --tests "<runner> test/chain-handover-cut.test.ts --bail=1" --timeout 1800 --out <scratch>/m-accounts
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (105.5s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-accounts.ts --replace 'if (own && this.accounts.account(accountId) === undefined) return null;' '' --tests "<runner> test/chain-handover-cut.test.ts --bail=1 -t #141" --timeout 1800 --out <scratch>/m2-accounts
red: the cases failed against the mutation (exit 1) (16.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-accounts.ts --replace 'converted ?? accountUnit(this.accounts.listed(), accountId) !== "usd"' 'converted ?? true' --replace 'converted ?? accountUnit(this.accounts.listed(), accountId) !== "usd"' 'accountUnit(this.accounts.listed(), accountId) !== "usd"' --tests "<runner> test/daemon-role-sessions-stopped.test.ts --bail=1" --timeout 1800 --out <scratch>/m-billed
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --replace 'if (!cutStageRuns(printed, startedAt)) return false;' '' --replace 'const { pid: _pid, session: _session, ...rest } = stage;' 'const { pid: _pid, ...rest } = stage;' --replace 'const ended = await cutEnded(cut, (pid, startedAt) => this.endCut(pid, startedAt));' 'const ended = false; void cutEnded(cut, (pid, startedAt) => this.endCut(pid, startedAt));' --replace 'this.accountsSubject.loggedUsage(account?.id ?? null, id)' 'Promise.resolve(void id ?? void account ?? null)' --tests "<runner> test/chain-handover-cut.test.ts --bail=1" --timeout 1800 --out <scratch>/m-start
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (68.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --replace 'void session.naming.then((id) => holds({ session: { id, account: session.account } }));' '' --replace 'holds({ session: { id, account: session.account } })' 'holds({ session: { id, account: null } })' --tests "<runner> test/chain-handover-cut.test.ts --bail=1" --timeout 1800 --out <scratch>/m-stage
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (68.4s)
```

```
agentic mutate apps/desktop/src/daemon/session-resume.ts --replace 'if (newest !== ran || ran.state !== "finished") return null;' 'if (ran.state !== "finished") return null;' --replace 'session == null && stopped === "daemon"' 'stopped === "daemon"' --tests "<runner> test/session-resume.test.ts --bail=1 -t S17" --timeout 1800 --out <scratch>/m2-resume
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.5s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --replace 'this.ledger.read(workItemId, held.item.createdAt).entries, ended' 'this.ledger.read(workItemId, cut.startedAt).entries, ended' --tests "<runner> test/chain-handover-cut.test.ts --bail=1 -t #141" --timeout 1800 --out <scratch>/m2-start
red: the cases failed against the mutation (exit 1) (14.9s)
```

```
agentic mutate apps/desktop/test/model-stand-in.ts --replace '`msg_stand_in_${String(received.length)}`' '"msg_stand_in"' --tests "pnpm --filter @owlery/desktop run role:stopped" --timeout 600 --out <scratch>/m2-ids
red: the cases failed against the mutation (exit 1) (53.1s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-chain-start.ts --replace 'signal("SIGTERM");' '' --tests "pnpm --filter @owlery/desktop run role:stopped" --timeout 600 --out <scratch>/m3-real
red: the cases failed against the mutation (exit 1) (61.6s)
```
