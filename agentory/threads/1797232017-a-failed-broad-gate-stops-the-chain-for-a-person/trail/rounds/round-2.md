# Review round 2: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

```iadd
target: 303df973c, fixes b71aed5d0..303df973c
```

This is a verifying round. It read round 1's record first. Stage 1 then read issue #147 and its two comments through `gh issue view 147`, `routing.md`, and the fix diff `b71aed5d0..303df973c` with the code it calls: `apps/desktop/src/daemon/daemon-gate.ts` *runGate*, *keepFailedRun*, *dropFailedRun*, *keptFailure* and *dropGateOutput*, `apps/desktop/src/daemon/gate.ts#startGate`, `apps/desktop/src/daemon/gate-stage.ts#lastFailedWhy`, `apps/desktop/src/daemon/chain/failed-gate.ts#failedAlone` and `apps/desktop/src/daemon/gate-failure-stages.ts#keptRunOf`. Stage 2 then read the frame as its three correction rows correct it, `frame/questions.md`, `gaps.md`, `changelog.md`, the phase records and round 1's record. `agentory/parity.json` is not declared.

The base `origin/release/v0.8.0` has moved two commits past the branch's merge base `7914d1658`, the squash merges of #1228 and #1230, and the branch has not merged them. `git diff --name-only 7914d1658 origin/release/v0.8.0` shares no path with `git diff --name-only origin/release/v0.8.0...303df973c`, so the round reviews the branch against the merge base.

Carried from round 1 as coordinates, and not re-established: where the gate's subject keeps a work item's outputs, the seams of breaks B1 and B2, and the place of the `paired` group of `apps/desktop/scripts/case-candidates.mjs`. Every verdict below was reached at `303df973c`.

## Findings

### 1. The daemon now holds a failed run's output in memory for as long as the work item waits after a failure, so its memory grows with the work items stopped at one

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-gate.ts:485`, `apps/desktop/src/daemon/daemon-gate.ts:258`, `apps/desktop/src/daemon/daemon-gate.ts:282`, `apps/desktop/src/daemon/daemon-gate.ts:101`, `apps/desktop/src/daemon/daemon-gate.ts:246`, `apps/desktop/src/daemon/daemon-gate.ts:482`, `apps/desktop/test/chain-gate-failures.test.ts`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/changelog.md:8`
evidence: read `apps/desktop/src/daemon/daemon-gate.ts:252-286`, `apps/desktop/src/daemon/daemon-gate.ts:464-520`, `apps/desktop/src/daemon/gate.ts:24`, `apps/desktop/src/daemon/main.ts:79-83`, `docs/architecture.md` *Memory design*; executed `git grep -n -F "in memory" 303df973c -- apps/desktop/src/daemon/daemon-gate.ts agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/changelog.md apps/desktop/test/chain-gate-failures.test.ts`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `GateSubject.keepFailedRun`, the method round 1's finding 1 named, with `GateSubject.runGate`, which calls it. The fix commit `39b024c77` stores each failed run in the map `failedRuns` on every keep (`daemon-gate.ts:485`). Only `dropGateOutput` lets the copy go. It runs when the next check of the work item starts, when the work item leaves the lists, or when its id goes to a new work item. Between those, the chain often stops and waits for a person. It stops after a pass that hands back no close and after a refused answer (S11, S6). It also stops where the failure record is not committed (`daemon-gate.ts:282`). A person may never start that chain again. Until they do, the daemon holds up to 262144 characters of output for that work item (`gate.ts:24`), with the run's notes. The app always starts its daemon with a run folder (`src/daemon/main.ts:83`). So before this fix, the app's daemon held no failed run in memory.

`docs/architecture.md` *Memory design* opens with the rule this breaks: "a feature costs nothing while nobody uses it. What a feature holds is made when it opens and let go when it closes, and memory grows with the stages working right now, not with the work items left open." The close's answer says that *Memory design* "sets no rule on it". That claim does not hold: the opening rule covers this copy.

The frame leaves how the daemon ties a kept output to its record to the build (`frame/plan.md` *Alternatives considered*, the `left to the build` row that opens "How the daemon ties a kept output"). Row A7 has the pass take the output from the run folder. The fix took round 1's first proposal and kept the copy in memory, for every daemon, until the next run of a check. That lifetime is the source of the defect. Round 1 named the cost of that lifetime and left the choice to the owner.

The fix keeps the loop bounded and lets the copy go once the pass has it. A copy in memory is then held only between the keep and the next turn, which is the stage at work. The next turn hands the pass its run (`daemon-gate.ts:258`) and deletes the memory copy. The file stays for a pass owed again later. Where the file was not written, a later start runs the check once more, which is S7's path. Each of those runs follows a person's start, because a pass that ends with no close stops the chain. The bound round 1's finding asked for therefore holds. A stop where the failure record is not committed (`daemon-gate.ts:282`) leaves no committed record that names the copy, so the memory copy goes there too. The file is not removed there, because a commit that landed before the error still owes the pass.

A narrower fix would keep memory only where the file was not written. It leaves a loop where a write succeeds and every later read fails, which is path 2 of the close's own class. So the snippet does not take it.

The fix pass owes these statements of the lifetime, which the `git grep` printed or the round read beside them: the comment on the field `failedRuns` (`daemon-gate.ts:101`), the docstring of `runGate` (`daemon-gate.ts:246`), the docstring of `keepFailedRun` (`daemon-gate.ts:482`), and the `changelog.md` bullet at line 8. That search on the words "in memory" is a sample, because a statement of the lifetime in other words escapes it. The docstring of `keptFailure` (`daemon-gate.ts:508`) still holds as written. The fix pass also owes a case in `apps/desktop/test/chain-gate-failures.test.ts` that shows the copy let go. One way: on the daemon whose kept file is a folder, a pass that hands back no close stops the chain, and a start again runs the check once before the pass on failure 1.

```ts
  // What the failed run each work item's failure record names left, by the work item's id, as its file holds it: the copy the pass reads first, held from the keep until the pass is handed it, so a file that cannot be written costs no run of the check while the chain runs.
  private readonly failedRuns = new Map<number, unknown>();

  // In runGate:
    if (at.is === "pass" && kept !== null) {
      // The pass now holds the run, so memory lets its copy go; the file keeps it for a pass owed again.
      this.failedRuns.delete(item.id);
      return { failure: at.failure, ran: kept };
    }
  // ...
    } catch (error) {
      if (this.closed) throw error;
      // No committed record names what was kept, so memory lets it go with the stop; the file stays for a commit that landed before the error.
      this.failedRuns.delete(item.id);
      throw new StageStopped(gateFailedSays(check, `${failed}, and its failure record was not committed: ${error instanceof Error ? error.message : String(error)}`, { is: "as before" }));
    }

  // runGate's docstring, in place of "in memory and in a file of the run folder, so a daemon started again owes the same pass, and a file that cannot be written costs no run in its place":
   * starts, with what the newest run printed, in a file of the run folder,
   * so a daemon started again owes the same pass, and in memory until the
   * pass is handed it, so a file that cannot be written costs no run in its
   * place while the chain runs.

  /** Keeps what a failed run left, tied to the failure record that names it, in place of any kept before: in memory until the pass is handed it (`runGate`), and in its file of the run folder, readable by the user alone and written whole, for a pass owed again and a daemon started again. A write that fails is logged, and memory still hands the pass its run (`keptFailure`), so no turn of this daemon runs the check again in place of the pass. */
```

```markdown
- **What the failed run printed stays on the machine, and a lost copy costs one more run.** The daemon keeps the failed run's output and notes in `gate-output/<work item>-failure.json` of its run folder, readable by the user alone, until the next run of a check of the work item starts, and in memory until the pass is handed them. A daemon started again owes the same pass, and a file that cannot be written costs no run while the chain runs. Where the copy is gone, as after a move to another machine, the check runs again at the head, and that run's output is handed to the pass on the same record.
```

```iadd
verdict: fixed 08f17d1ae
answer: The finding holds: *Memory design*'s opening rule covers the copy, and the round-1 close was wrong to say it set none. The fix takes neither of the round's two snippets. It is in its own words, and for a daemon with a run folder it leaves no copy in memory at all. The class is each path that puts a run into `failedRuns`, and each path after which nothing reads that run again. It was read from `runGate`, `keepFailedRun`, `keptFailure`, `dropGateOutput` and `daemon-chain-run.ts#ChainRunSubject.runChain` at HEAD. Before the fix, the paths in were the keep after a hand-over and the keep after a stand-in run (`after.is === "pass"`). The exits after which nothing read the copy are each way the chain run ends between that keep and the next turn's `runGate`: a stop where the record is not committed, a stop or end at `turnOpens` or `turnStands` (a person's stop, the daemon's close, a refused commit), a rest from `stepAct`, and any `ChainStop` the turn's reads throw. The round's snippet let go the copy at two of those exits (`:258` and `:282`) and left it at the others, such as a person's stop between the two turns. So the fix removes the copy rather than chasing the exits. `keepFailedRun` and `keptFailure` again keep and read memory only for a daemon given no run folder; the app's daemon always has one (`main.ts:83`). Without the memory copy, round 1's loop needed a second fix, which also covers the round's path 2, a write that succeeds and a read that fails. In `runGate`, a stand-in run (`after.is === "pass"`) commits nothing, so the standing still holds the record. The run is now handed to the pass in the same turn (`return { failure: after.failure, ran: last.ran }`), and is still written to the file for a pass owed again. A kept file that cannot be written or read therefore costs one run after the hand-over, and one run at each start a person makes after a pass that stopped the chain. That keeps round 1's bound with nothing held while the work item waits. The hand-over itself still returns null, because its record commit moves the head the standing read. The case `apps/desktop/test/chain-gate-failures.test.ts`, "hands the failure to the pass after one more run, at each start, …", makes the kept file a folder. It holds two runs before the pass, a stop after the pass hands back no close, and one more run before the pass at the start again, with no second failure record and the run's output and notes in both prompts. It was seen red against `86c4efa0f`'s code with `agentic red --from 86c4efa0f` over `daemon-gate.ts` and `daemon-chain-run.ts`, failing at its first `kinds` assertion: one gate stage there in place of two, the memory copy's line. Mutation run on `daemon-gate.ts`: handing the stand-in run back as `null` was red; dropping the memory keep, and the memory read, where no run folder stands were each red (`test/daemon-gate.test.ts`, the in-memory case). None survived. Statements of the lifetime brought along: the field comment on `failedRuns`, the docstrings of `runGate`, `keepFailedRun` and `keptFailure`, the comment at the gate step of `daemon-chain-run.ts`, and the `changelog.md` bullet. The `git grep -n -F "in memory"` sample, with `memory first` and `failure.json`, over `daemon-gate.ts`, `daemon.ts`, the two test files and the work item's records, finds one statement HEAD now contradicts. It stands in a frame line this pass does not write: the correction row of `frame/plan.md` *Judgments of the run* committed at `86c4efa0f`, which says the pass reads "from the daemon's memory first". At HEAD, row A7's "from the daemon's run folder" holds again. Runs: `pnpm run typecheck` gave exit 0. `TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/chain-gate.test.ts test/daemon-gate.test.ts test/gate-failure-pass.test.ts` in `apps/desktop` gave exit 0, 39 cases. `OWLERY_TEST_SLOW=1 TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts` gave exit 0, 8 cases. `agentic range <item> --from 303df973c` printed 669 lines, read to line 669.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the loop round 1 found is gone, and the close covers its class. Executed: round 1's probe, `test/test_tmp_failed_keep.test.ts`, was run again from its `## Probes` row in a clone at `303df973c`. With the kept file's path made a folder, the chain ran the check once and the crafter's pass once. It then stopped with the pass's own sentence, because the probe's crafter hands back no close. The daemon logged the failed write once. Executed: removing the read of memory first, `if (remembered !== null) return remembered;` in `keptFailure`, turns the new case "hands the failure to the pass after one run where the daemon cannot write…" red: it times out after 30 s with the gate's stage repeating. Read: the four paths of the close's class are each held as its answer says, and none is missing from the class, which is every path on which `keptFailure` gives null while an open record that holds is owed its pass (`daemon-gate.ts:508-520`). Finding 1 of this round stands in the same unit, on how long the copy lives, and not on the bound.

The mutant the close calls equivalent and surviving is neither. The close claimed that removing `if (file === undefined) return null;` in `keptFailure` survived as an equivalent mutant. Executed: `tsc` over `src/daemon/daemon-gate.ts` with the project's compiler options refuses that mutant with TS2769 at `daemon-gate.ts(514,48)`, because `file` is then `string | undefined`. So the repository's typecheck kills it. The close's reasoning on the return value also holds. `readFileSync(undefined)` throws inside the `try`, and the `catch` returns null. No surviving mutant is handed on.

```iadd
confirms: round-1#2
```
What holds: the case of scenarios G and H gives the daemon no time limit, and its second run ends by `kill -TERM $$` (`apps/desktop/test/chain-gate.test.ts:305-307`). `$$` names the shell the daemon starts with `/bin/sh -c` (`gate.ts:159`). The cases' world runs the command through `eval "${OWLERY_CASE_GATE:-true}"`, as the probe's chain printed, and `eval` keeps `$$`. Executed: the planned mutant, `&& kill -TERM $$; touch` replaced by `&& exit 3; touch`, turns the case red at `chain-gate.test.ts:321`, the stop's sentence. The second run becomes a failure alone and is handed to the pass. Executed: the slowed run of `test/chain-gate-failures.test.ts` and `test/chain-gate.test.ts` passed all 28 cases. Read: the class the close listed with `git grep -n gateLimitMs -- apps/desktop/test` holds. The case dropped one fact it held at `b71aed5d0`: a second run alone that its time limit stopped is no failure alone. That fact stays held elsewhere. The case "ends the command at its time limit" (`chain-gate.test.ts:368`) holds that a run stopped at its limit commits no failure record. `lastFailedWhy` composes the sentence of two runs from any two failures (`gate-stage.ts:90-92`), and `gate-stage.test.ts:64` holds that.

```iadd
confirms: round-1#3
```
What holds: at `303df973c` each of the six `add` operations of `frame/design.md` `## Rule changes` ends with one `check:` line, English in both editions, naming the files of the correction row at `frame/plan.md` *Judgments of the run*. Each file it names stands in `apps/desktop/test/`. Read, and executed `ls` over the six files.

What matched: whether the fix diff does what issue #147 asks. *Done when* 2 asks that the loop does not run on. At `303df973c` a failed write of the kept file costs one run of the check, and the pass follows. This was executed in the probe row and the new case. Finding 1 is a cost of the fix and not a break of that bound.

What matched: whether what worked before still works. Executed: the slowed run of the two files the fix diff changes passed every case, the S7 and S11 cases among them. The S7 case now writes the kept file into a daemon started again on the same run folder. The fact it holds, that a kept file with no output reads as none, stays held for the one reader of the file, a daemon started again. Read at `chain-gate-failures.test.ts:228-245` and `daemon-gate.ts:508-520`.

What matched: whether the tests protect the fix. The seams the fix diff touches are the read of memory first in `keptFailure` and the narrowed case of scenarios G and H. The break of each is red, in the rows of `## Probes`. The fix diff splits no module, so it moves no wiring.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the daemon's run of a chain, turn by turn, and the fix range does not change it (`git diff --quiet b71aed5d0 303df973c -- apps/desktop/src/daemon/daemon-chain-run.ts` exit 0). So this round carries round 1's reading of it. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` printed "apps/desktop/src/daemon/daemon-chain-run.ts: 884 lines, past the guide of 800, and 858 at the merge base with origin/release/v0.8.0."

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line, the `paired` group of five cases whose new member is `apps/desktop/test/gate-stage.test.ts:78`. The fix range changes none of the five, so the round carries round 1's reading. The case stands: it pins `rejectedNoteSays`, which no other case pins, so the group shares a shape and not a fact.

## Nits

| What differs | Location |
|---|---|
| The row says the sentence of both runs stays held "where the second run is no failure alone, as one stopped at its time limit". At `303df973c` the case's second run is ended by a signal the command sends itself (`apps/desktop/test/chain-gate.test.ts:305`). | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/design.md:177` |
| Row A7 says the pass is handed what the failed run printed "from the daemon's run folder". At `303df973c` the daemon reads its memory copy first and the file second (`apps/desktop/src/daemon/daemon-gate.ts:509-513`). The text handed is the same, and nothing is committed, as A7 chose. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/plan.md:35` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at `303df973c`: the whole suite, the repository's lint and the typecheck. The suite is `unverified` (contract rule 2). The round ran the narrow files and the one-module type probe of `## Probes`. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md` *Not verified* | the orchestrator, at the broad run |
| Issue #147 *Done when* 1 and 2 on the real path, with role sessions on a scratch repository. `gaps.md` names the orchestrator for both, as phase 3's *Verified by* cell gives them, so the open rows are no finding. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md` *Not verified* | the orchestrator |
| `frame/questions.md` Q1 and Q2 stay `open` with their defaults, which the build follows. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/questions.md` | the owner for Q1; the orchestrator's runs on the real path for Q2 |
| The spawn prompt asked the round to read the whole diff against the base. This round reviewed the fix diff `b71aed5d0..303df973c` as code, as a verifying round's definition gives it. Of the rest of the branch it opened only the list of changed paths and the code the fix diff calls. Round 1 reviewed the rest at `b71aed5d0`, and no commit of the fix range changes it. | the branch against `origin/release/v0.8.0` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `agentic mutate test/chain-gate.test.ts --replace '&& kill -TERM $$; touch' '&& exit 3; touch' --tests "node scripts/test-in-electron.mjs test/chain-gate.test.ts -t 'scenarios G and H' --bail=1"` in `apps/desktop` of `<clone>`, round 1's clone moved to `303df973c` | red, exit 1 in 14.7 s: the case failed at `chain-gate.test.ts:321`, the chain saying "The fix pass of round 1 failed: the pass on failure 1 handed back no close block: …" in place of the sentence of two runs. The file was restored. |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/chain-gate.test.ts` in `apps/desktop` of `<root>` at `303df973c`, with `TMPDIR` set to the round's scratch folder | exit 0: 2 files, 28 cases passed, 161.6 s; the case of scenarios G and H took 4.4 s. `git status --porcelain` printed nothing after the run. |
| `node scripts/test-in-electron.mjs test/test_tmp_failed_keep.test.ts` in `apps/desktop` of `<clone>` at `303df973c`, round 1's probe run again from its row | exit 1, on the probe's own assertion of at least 6 runs: the chain ran the check 1 time and the crafter's pass 1 time, then read `stopped` with the pass's no-close sentence; 1 log line "what the failed run of work item 1 printed was not written: EISDIR …" |
| `agentic mutate src/daemon/daemon-gate.ts`, removing `if (remembered !== null) return remembered;` in `keptFailure`, with `--tests "node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts -t 'cannot write what the run left' --bail=1"`, in `apps/desktop` of `<clone>` | red, exit 1 in 39.8 s: the new case timed out after 30 s waiting for the chain to rest, with the gate's stage failing again at each turn. The file was restored. |
| `node_modules/.bin/tsc --noEmit` with the options of `apps/desktop/tsconfig.json` over `src/daemon/daemon-gate.ts` alone, in `apps/desktop` of `<clone>`; then `agentic mutate` of the same file removing `if (file === undefined) return null;` in `keptFailure`, with that command as `--tests` | the baseline exit 0; the mutant exit 2: TS2769 at `daemon-gate.ts(514,48)`, "Argument of type 'string \| undefined' is not assignable to parameter of type 'PathOrFileDescriptor'". The file was restored. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | exit 0; one line, quoted under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | exit 0; one `paired` line, read under `## Confirmations` |

`<root>` is the branch's worktree, and `<clone>` is round 1's clone in the work item's scratch folder.
