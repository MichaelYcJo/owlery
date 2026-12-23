# Review round 2: 1797981005-a-cut-stages-cost-is-known-and-a-guessed-one-is-marked

```aicd
target: 320b4d440, fixes 7ae776529..320b4d440
```

`<runner>` below is `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`, run in `apps/desktop` of the round's own clone.

## Findings

### 1. A check's run that ended by itself is still entered twice, where the commit of its record outlasts the next daemon's start

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/daemon-gate.ts:492`, `apps/desktop/src/daemon/daemon-gate.ts:468`, `apps/desktop/test/chain-gate.test.ts`
evidence: executed `<runner> test/chain-gate.test.ts -t PROBE` at the target, `<runner> test/chain-gate.test.ts` with line 468 back to a plain append, and the same file with each of the two fixes named below
reopens: round-1#1
```

Why it matters: the close of round 1's finding 1 holds for a session's stage and not for each run of a check. H4 of `frame/design.md` says that an entry of a chain's stage is written only where the ledger, read again right before the append, holds none of the same stage. The row of *Judgments of the run* names three appends that keep to it. A fourth does not: `daemon-gate.ts:492` writes the entry of a run that ended by itself with a plain `add`.

That append comes after the wait for `recordGate`, which commits the run's record. The daemon can close during that wait. The close lets a commit under way go on for 3 seconds (`apps/desktop/src/daemon/daemon-word.ts:34`), and the window starts the next daemon after 1 second. The next daemon finds the stage stored as working and no entry, and writes `failed`, stopped by the daemon. The commit then ends, and the first daemon adds `finished` beside it.

The probe held the commit of a passed run, closed the daemon, started the next one 1 second later and let the commit go. The run had both entries in 2 of 2 runs. A run of a check has no cost, so no sum is wrong. The sheet shows a line for each entry, so it shows a run that passed as one the daemon stopped too. It needs a commit that takes more than a second, such as one with a slow commit hook. The base does the same, so this is no regression.

The second place of the closed daemon, line 468, does append through `addLater`, and no case of the two files that run a check to its leftovers holds it: with a plain `add` there, the 27 cases of `chain-gate.test.ts` and the 14 of `chain-gate-leftovers.test.ts` pass. The new case reaches line 445 alone.

Line 492 cannot take `addLater` for every run. A check's run names no session, and the cases stand on a clock that does not move, so two runs of one round have the same start. With `addLater` there at all times, 3 cases of `chain-gate.test.ts` lose the entry of a second run. A daemon that has not closed has no other writer, so only a closed one needs the look. The entry that stands is then the next daemon's `failed`, which is also what the stored chain says of that stage.

```ts
// apps/desktop/src/daemon/daemon-gate.ts, in place of line 492
      const entry = entryOf(done.state, done.stopped);
      // The daemon may have closed while the record was committed, and the next one may have entered the run meanwhile.
      if (this.closed) await this.ledger.addLater(item.id, Promise.resolve(entry));
      else this.ledger.add(entry);

// apps/desktop/test/chain-gate.test.ts gains the case that opens this window: `heldGit` holds the commit
// of the record of a run that passed, the daemon's close is not awaited, the next daemon's entry of the
// run is added, the commit is released, and the ledger holds one entry of the run. A second row of the
// same case holds the run in the read of what it left (`readProcesses`), which reaches line 468.

// frame/plan.md, Judgments of the run, the row on two daemons that overlap: the third place reads
// "and a check's run whose daemon closed before the run was entered".
```

```aicd
verdict: fixed d49cce477
answer: `daemon-gate.ts` enters a check's run in one place, which reads the ledger again right before the append where the daemon has closed and appends as before where it has not, so the entry of a run that ended by itself is dropped where the next daemon entered the run while its record was committed. The new file `apps/desktop/test/chain-gate-closed.test.ts` holds one case for each of the three waits a close can fall into: the command's end (moved there from `chain-gate.test.ts`), the read of the processes the run left, held in `readProcesses`, and the commit of a passed run's record, held in git. The commit's case failed against the code before the fix with a second entry, `finished`; with a plain append where the daemon closed all three cases fail, and with the second read at all times 3 cases of `chain-gate.test.ts` lose a second run's entry. Each other append of `apps/desktop/src` was read again: `resumeCut` and a session stopped with no result already read the ledger again, and a session with a result, a session the close ends while its adapter starts and a pane's stage are appended with no wait before the daemon has closed. The row of *Judgments of the run* in `frame/plan.md` says which appends read again and why the others need not
```

## Confirmations

```aicd
confirms: round-1#2
```

What holds: the limit is named where a reader meets it. `changelog.md` says that a person's use after a crash is counted in the stage's cost. H6 and the comment of `cutUsage` (`apps/desktop/src/daemon/stopped-usage.ts:28`) say the same, and the code does it. The probe of round 1 was not run again, since no line of that code changed.

```aicd
confirms: round-1#3
```

What holds: both editions of `docs/architecture.md` name the entry of a stage with no result as the second exception, in the words of `## Rule changes`. `Ledger` does what the sentence says: `coming` holds such an entry until its write, `read` does not give it, and `settled` and `readSettled` wait for it. An entry of a cut stage or of a check's run passes through `coming` too, but it is known when it is given, so it is written before any other event is handled.

What matched: the part of round 1's finding 1 that counted a cost twice. The hand-off probe gave one entry in 12 of 12 runs, 5 with no added read wait, 5 with 30 ms and 2 with 300 ms. Round 1 had two entries in 1 of 5, 3 of 5 and 2 of 2. The new case opens the window for both orders of the writes, and a plain `add` in `resumeCut` turns it red.

What matched: whether `Ledger.addLater` can drop another stage's entry. It compares the kind, the round, the start in milliseconds and the session. Two stages of one work item run one after the other, and a session's stage names its session, so on a clock that moves no two stages share all four. Two sessions with no name, or two runs of a check, would need the same millisecond. An entry an earlier build wrote names its session or lacks the field, and a missing one reads as null on both sides. Such a build wrote the entry at its close, before a next daemon starts, so `cutEntry` finds it by kind, round and start and writes none.

What matched: whether a dropped entry keeps a reader waiting. `coming` loses the promise and the promise settles whether or not the entry was appended. `Ledger.read` logs a file it cannot read and gives no line, so it does not reject and the entry is then added. An entry whose append fails goes to the held ones, and a later one of the same stage is dropped against it, since `read` gives the held ones too.

What matched: whether the sessions of the two daemons can differ for one stage. The closing daemon takes the name as it stands at the close, and the chain stores that name when the session gives it. Each other append of a session's stage writes at once, before the next daemon starts.

What matched: the first closed path of the gate. The closing daemon waits for the command's end, reads the ledger again and adds nothing where the next daemon entered the run. A record whose commit the close ended throws, and the first daemon then writes nothing and leaves the run to the next one.

One subject: `apps/desktop/test/chain-gate.test.ts` holds the runs of a chain's checks from their start to their entry, and the new case is one more end of such a run.

One subject: `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/src/daemon/daemon-role-sessions.ts` stand as round 1 judged them, since no fix touched them.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are the six of round 1 at other line numbers, and each case stands for the reason given there. The case the fixes added to `role-session-stopped.test.ts`, on a next daemon that signals the CLI again while it ends, is under the same `gated` line. It stands, since only the installed CLI shows that a second signal does not cost the total.

## Nits

| What differs | Location |
|---|---|
| The close of finding 1 names `fabf0fdfa`, which changes no path of the finding's `location:` line. `chain_check.py` refuses it until the close block has a `location:` line that names `apps/desktop/src/daemon/daemon-gate.ts` | `trail/rounds/round-1.md:61` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite, the lint and the typecheck pass at the target | the target | the orchestrator's broad run |
| The new case of `role:stopped` with the installed CLI, which this round read and did not run | `apps/desktop/test/role-session-stopped.test.ts:242` | the orchestrator's runs on the real path |

## Probes

| Command | Result |
|---|---|
| `<runner> test/test_tmp_handoff.test.ts -t PROBE`: the build's process ends 1.5 s after `SIGTERM`, the first daemon closes, the second starts 1 s later, and a read of the log takes 0, 30 or 300 ms more | one entry in 12 of 12 runs |
| `<runner> test/chain-gate.test.ts -t PROBE`: the commit of a passed run's record is held, the daemon closes, the next one starts 1 s later, and the commit goes on | two entries in 2 of 2 runs, `failed` stopped by the daemon and `finished` |
| `resumeCut` with a plain `add`, `<runner> test/chain-handover-cut.test.ts` | 1 failed, the new case where the closing daemon writes first, and 13 passed |
| `daemon-gate.ts:468` with a plain `add`, `<runner>` over `test/chain-gate.test.ts` and `test/chain-gate-leftovers.test.ts` | 27 and 14 passed, so neither file holds the line |
| `daemon-gate.ts:492` with `addLater` for every run, `<runner> test/chain-gate.test.ts` with the probe | the probe has one entry, and 3 cases fail |
| `daemon-gate.ts:492` with `addLater` where the daemon closed, as in finding 1's fix, the same file with the probe | the probe has one entry, and all 29 cases pass |
