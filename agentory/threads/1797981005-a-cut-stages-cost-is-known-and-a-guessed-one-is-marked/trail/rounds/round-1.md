# Review round 1: 1797981005-a-cut-stages-cost-is-known-and-a-guessed-one-is-marked

```aicd
target: 7ae776529 against origin/release/next
```

`<runner>` below is `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`, run in `apps/desktop` of the round's own clone.

## Findings

### 1. A stage is entered twice, and its cost counted twice, where the next daemon starts while the one before it still closes

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-role-sessions.ts:771`, `apps/desktop/src/daemon/ledger.ts:182`, `apps/desktop/src/daemon/daemon-chain-start.ts:518`, `apps/desktop/src/daemon/chain-restart.ts:99`, `apps/desktop/test/chain-handover-cut.test.ts`, `apps/desktop/src/daemon/daemon-gate.ts`
evidence: executed `<runner> test/test_tmp_handoff.test.ts -t PROBE` at the target, and with `-t "PROBE hand-off with a log read of 300"` on the `src/` of 26a9644ed
```

Why it matters: *State lives in three places* of `docs/architecture.md` promises one entry for each stage that ended, and H4 of `frame/design.md` says "once at most". At the base the daemon's close wrote the entry of a working stage at once, before it ended anything. A daemon that started later always found that entry, and wrote none.

The close now writes the entry only after the session's process has ended and its log is read. During that time the chain is stored `running` with the stage working, and `daemon.json` is already gone (`apps/desktop/src/daemon/main.ts:73`). A daemon that starts then reads the stage as cut and waits in `endCut` for the same process to end. It asks the ledger, finds no entry yet, and writes its own. The first daemon does not look at the ledger before it writes. `entered` guards one process alone.

The app takes this path by itself. When a daemon goes away, the window reloads after 1 second and starts another (`apps/desktop/src/renderer/renderer.ts:848-854`). `ensureDaemon` waits for no earlier process (`apps/desktop/src/main/daemon-client.ts:97`). "Restart Daemon…" is safe, since `stopDaemon` waits until the process is gone. A `SIGTERM` from anywhere else while a stage works is not.

The probe gave the stage a process that ends 1.5 seconds after its `SIGTERM`, closed the first daemon, and started the second one second later. `frame/grounding.md` F10 measured ends of up to 0.8 seconds, and about 2.1 seconds with no reader. The stage had two entries of $0.25 each:

| Time a read of the log takes | Runs with two entries |
|---|---|
| no added wait | 1 of 5 |
| 30 ms, which a log of 57 MB took here | 3 of 5 |
| 300 ms | 2 of 2 |
| 300 ms, on the base's `src/` | 0 of 2 |

Both entries enter the sheet's sum, the pull request's body, the export and the work item's budget, and nothing says so. No case starts a daemon while another closes.

The fix looks at the file again right before each of the two appends. The read and the append are synchronous, so what is left between two processes is the time of one read. It keeps what `cutEntry` decides today, that a stage with an entry gets no second one and that its log is then not read. It compares the session too, because cases on a clock that stands still give two stages of one kind and round the same start.

```ts
// apps/desktop/src/daemon/ledger.ts, in Ledger
  /** Adds the entry of a chain's stage unless the ledger holds one of the same stage, start and session, which a daemon that closes and the one that starts after it may both write. An entry of no chain's stage is added as it is. */
  addOnce(entry: LedgerEntry): void {
    const { chain } = entry;
    const same = (held: LedgerEntry): boolean => held.chain?.kind === chain?.kind && held.chain?.round === chain?.round && held.startedAt === entry.startedAt && (held.session ?? null) === (entry.session ?? null);
    if (chain && this.read(entry.workItemId, entry.startedAt).entries.some(same)) return;
    this.add(entry);
  }

// in addLater
      this.addOnce(known);

// apps/desktop/src/daemon/daemon-chain-start.ts, in resumeCut
      if (entry !== null) this.ledger.addOnce(entry);

// apps/desktop/test/chain-handover-cut.test.ts gains the case that opens the window: a build whose
// process outlives its SIGTERM, a first daemon whose close is not awaited, a read of the log a case holds,
// and a second daemon on the same run folder. The ledger then holds one entry of that build.
```

```aicd
verdict: fixed fabf0fdfa
answer: The ledger is read again right before the append in the body of `Ledger.addLater`, which drops an entry of a chain's stage where the ledger holds one of the same stage, round, start and session, and the closing daemon's stopped session and the next daemon's `resumeCut` both append through it, so no new unit was needed and `addOnce` was not built (8c2283d90). The closing daemon's entry of a check's run it ended had the same window, which predates this work, and goes the same way (fabf0fdfa). The race case is `chain-handover-cut.test.ts`, "enters a stage once where the next daemon starts while the one before it still closes", once for each order of the two writes: the build ignores `SIGTERM`, the first daemon's close is not awaited, and each daemon has found no entry and is held in its read of the session's log until the case lets it go. Both orders are red with the check taken out, on the count of 2 entries. For a check's run the case is `chain-gate.test.ts`, "enters a run its daemon's close ended once", where the closing daemon is held by the command's end while the case writes the next daemon's entry; it was red before its fix. One mutant survived at first, `each.session` without its null default, and the in-memory part of the new case of `ledger.test.ts` turns it red. The time of one read stays open between two processes, as H4 says. `role:stopped` holds a case where the next daemon signals the installed CLI again while it ends: the CLI still wrote its total, and the one entry holds it.
```

### 2. A crash's stage takes the cost of whoever went on with its conversation before the next daemon started

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/chain-restart.ts:99`, `apps/desktop/src/daemon/stopped-usage.ts:35`
evidence: executed `<runner> test/test_tmp_person.test.ts`, read `apps/desktop/src/daemon/daemon-role-sessions.ts:774-812`, `docs/architecture.md:91`
```

Why it matters: the log's total holds the whole conversation, whoever ran it. The daemon takes away only what its own ledger names. After a crash, any time may pass before the next daemon reads the log, for example after a restart of the Mac. A person who goes on with the stage's conversation in a terminal meanwhile adds their own calls to it.

The probe wrote a log with one call of the stage of 10 tokens, then a person's call of 90 tokens and the CLI's total of $1.00. The stage's entry held 100 tokens and $1.00. Without the person's turn it held 10 tokens and no cost. The sheet shows the $1.00 as the stage's, and a budget counts it.

The repository already treats this as a real case. `startAnewWhereTaken` starts a stage anew where somebody wrote to a conversation after its entry, since "its cost would be other than the ledger's", and `docs/architecture.md` *What a session survives* names `--continue` in the same folder. S15 and H6 say what an agent that went on alone leaves, and nothing about a person. The case is narrow, because a daemon that crashes under an open window is replaced within seconds.

```text
The choice the frame leaves open: what the entry holds where the daemon did not end the stage's
process itself, so the log may hold more than the stage's own turn. The build takes the whole
total. The reader that breaks on it is the work item's spend and the sheet, which show another
person's use as the stage's cost with no word of it.
Two answers a frame could give: the read tells a later start of the conversation from the stage's
own turn and stops there, which needs a measurement of what the log shows at a start; or the
total is taken as now, and H6 and the changelog name this limit.
```

```aicd
verdict: fixed ab9fa22ea
answer: The limit is named and nothing is coded, as the row of `frame/plan.md` *Judgments of the run* decides: `changelog.md` says that what a person used by going on with the stage's conversation before Owlery started again is counted in the stage's cost, and the comment of `cutUsage` now says that the calls after the newest total may hold an earlier stage's and a person's, as H6 does.
```

### 3. The policy still says that the daemon holds no entry in memory

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:325`, `docs/architecture.ko.md:325`
evidence: executed `git grep -n -F -e "no entry in memory" -e "entry in memory" -- docs apps/desktop/src apps/desktop/role-bundle`, read `apps/desktop/src/daemon/ledger.ts:154`
```

Why it matters: the sentence reads "The daemon holds no entry in memory between two reads, except an entry whose append failed". `Ledger.coming` now holds an entry on its way for up to 3 seconds and the read of its log, and `Ledger.read` does not give it. Whoever writes a new reader by this sentence calls `read` and misses a stopped session's cost. A budget read that way lets a launch pass. The search printed the English sentence alone. The Korean edition says the same in other words in the same paragraph, so the list is a sample.

```text
docs/architecture.md, State lives in three places:
The daemon holds no entry in memory between two reads, except an entry whose append failed, which it holds until an append writes it, and the entry of a stage that ended with no result, which it holds until the stage's process has ended and its log is read. A read that must hold such an entry waits for it.

docs/architecture.ko.md, 상태는 세 곳에 둡니다:
데몬은 장부를 읽을 때가 아니면 항목을 메모리에 두지 않습니다. 다만 덧붙이기에 실패한 항목은 그 항목을 적는 덧붙이기가 성공할 때까지, 결과 없이 끝난 단계의 항목은 그 프로세스가 끝나고 로그를 읽을 때까지 메모리에 남습니다. 그 항목까지 담아야 하는 읽기는 그 항목을 기다립니다.
```

```aicd
verdict: fixed 370358c7a
answer: Both editions of `docs/architecture.md` name the entry of a stage that ended with no result as the second exception, and that a read that must hold it waits for it, and `## Rule changes` holds the change with the same words. The text says "until it writes it as said above" in place of the record's "until the stage's process has ended and its log is read", since the entry is also written 3 seconds after a stop where the process has not ended. The finding's search still prints `docs/architecture.md:325`, which is the corrected sentence, and nothing else.
```

## Confirmations

What matched: whether the change does what the issue asks. A cut stage's cost comes from the agent's own total, apart from the stage that replaced it (`apps/desktop/src/daemon/stopped-usage.ts:22`), and the two stops of the issue's comment are covered (`apps/desktop/src/daemon/daemon-role-sessions.ts:760`). A cost with `costBasis` `unknown` is marked in the entry and at each surface that writes a cost. Findings 1 and 2 are the exceptions this round found.

What matched: whether what worked before still works, but for finding 1. A second stop, an exit and a result after a stop change no entry, since `entered` is set before the first wait. A stop while the adapter starts is entered at once with no usage. A daemon that dies between a stop and its entry leaves the stage stored as working, and the next daemon enters it. A delete or an archive meanwhile keeps the entry, and an account removed meanwhile gives no read of another's folder, as account ids are not given again.

What matched: whether a wait has a bound. The wait for a process ends after 3 seconds, the look for the agent after two limits of 10 seconds, and the read of a log is a read of a local file: 57 MB took 30 ms. The window is told of a stop at once, and only the answer to its `readLedger` comes later.

What matched: whether stored data reads across builds. A ledger line with no mark and a stage with no session read as before (`apps/desktop/src/daemon/ledger.ts:22`, `apps/desktop/src/daemon/chain/store.ts:32`). The base's readers copy named fields alone, so an earlier build drops `guessed` and `session`.

What matched: whether more than use and cost leaves the log's reader, and whether another session's log can be read. The reader gives counts, costs and model names. The id is held to the form of a conversation's id before it enters a path, and only `projects` of the account's own folder is searched (`apps/desktop/src/daemon/adapters/claude-conversations.ts:86`).

What matched: whether the daemon after a crash can end another program's process. `cutStageRuns` now refuses each start it cannot read. What is left is the open point of an id given again within the minute, which `docs/architecture.md` *What a session survives* states as the bound.

What matched: whether the tests protect the change. The build's phase records hold a break of each seam the diff touches but the order in `stopHeadless`, and the *Probes* table holds that one. The two composers in `apps/desktop/src/daemon/daemon-pull-request.ts` take `Pick<Ledger, "readSettled">`, so a read that does not wait fails the typecheck.

The open points the build left stand as they are: a read of the ledger while the next daemon ends the process gives the entries that stand, as at the base, and the chain starts only after the entry is written. `role:stopped` takes the crash of `role:run:cut` with the installed CLI.

The comment of `cutUsage` (`apps/desktop/src/daemon/stopped-usage.ts:31`) says that the calls after the newest total "are the session's own". H6 says that an earlier stage's calls may be among them. The code does what H6 says.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` holds the adapter of one agent, and the read of its log stands in a module of its own.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the run of one chain, which gained the wait for an entry before each turn.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` holds the life of a headless session from its start to its entry, and which usage the entry takes stands in `apps/desktop/src/daemon/stopped-usage.ts`.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`:

- `gated`, `apps/desktop/test/role-session-stopped.test.ts:192`: the cases stand, since they need the installed CLI, which the suite's machines may not have, and H7 names their script.
- `gated`, `apps/desktop/test/role-session.test.ts:468`: the case stands. The change alters one expected value of it, and it holds the crash on a real login, which no stand-in shows.
- `unasserted`, `apps/desktop/test/role-session-stopped.test.ts:193`: the case stands. It asserts through `holds`, which compares the entry's cost with the log's total.
- `unasserted`, `apps/desktop/test/role-session-stopped.test.ts:200`: the case stands. It asserts through `holds` too, for the time limit, which reaches the stop by a timer and not by a client.
- `unasserted`, `apps/desktop/test/role-session-stopped.test.ts:206`: the case stands. It asserts through `holds`, on the file after the close, so it also holds that the close waited.
- `unreached`, `apps/desktop/test/model-stand-in.ts:34`: `StandInHeld` is the type of a parameter of the exported `startModelStandIn`, and no case is concerned.

## Nits

| What differs | Location |
|---|---|
| The last row is judged against *Verification* of `frame/plan.md`, and the plan holds no such heading; the *Phases* table is where the run is named | `agentory/threads/1797981005-a-cut-stages-cost-is-known-and-a-guessed-one-is-marked/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the last commit | `gaps.md` *Not verified* | the broad run |
| Whether the CLI still writes its total where a second daemon signals it again while it ends, as finding 1's path does | `apps/desktop/src/daemon/daemon-chain-start.ts:575` | the crafter of the fix pass, with `role:stopped` |
| How often a CLI with a long conversation is killed before it writes its total | `frame/questions.md` Q1 | the measurement Q1 names |
| The tokens of a call that was killed after a part of its answer had been written to the log: whether that part's line carries the call's final count | `apps/desktop/src/daemon/adapters/claude-logged-usage.ts:68` | the orchestrator, by a run of `role:stopped` whose stand-in ends one block of the cut call |

## Probes

| Command | Result |
|---|---|
| `<runner> test/test_tmp_handoff.test.ts -t PROBE`, a copy of `chain-handover-cut.test.ts` with a case whose first daemon closes over a build that ends 1.5 s after `SIGTERM` while a second daemon starts 1 s later | two entries of the build in 1 of 5 runs with no added wait, 3 of 5 with a read of 30 ms, 2 of 2 with one of 300 ms |
| The same case with 300 ms on the `src/` of 26a9644ed | one entry in 2 of 2 runs |
| `<runner> test/test_tmp_person.test.ts`, `cutEntry` over a log with a stage's call, a person's call and a total | $1.00 and 100 tokens as the stage's, and 10 tokens with no cost without the person's turn |
| `<runner> test/test_tmp_read.test.ts`, the reader over made logs | 2 ms for 1 MB, 4 ms for 5 MB, 11 ms for 20 MB, 30 ms for 57 MB |
| `<runner> test/daemon-role-sessions-stopped.test.ts test/daemon-role-sessions-ledger.test.ts test/daemon-budgets.test.ts` with `stopHeadless` stopping the run before it writes the session's end, as at the base | no case failed, 33 passed. No finding: an exit reaches the listener later than the stop's call in the Claude adapter, so both orders give one result there |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the three files named under *Confirmations* |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the six lines judged under *Confirmations* |
