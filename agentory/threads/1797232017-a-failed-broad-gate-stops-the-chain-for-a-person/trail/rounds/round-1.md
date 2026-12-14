# Review round 1: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

```iadd
target: b71aed5d0 against origin/release/v0.8.0
```

The round read issue #147 and its two comments through `gh issue view 147`, `routing.md`, the diff of `origin/release/v0.8.0...b71aed5d0` and the code it calls, before it read the work item's other records. The base has moved one commit past the branch's merge base `7914d1658` (#1268's merge), and the branch has not merged it. The round reviews the branch against the merge base, and the base's new commit touches no file of this diff. This is the first round, so no fact is carried from an earlier round. `agentory/parity.json` is not declared.

## Findings

### 1. Where the daemon cannot write what a failed run printed, the chain runs the check again at every turn and never ends

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-gate.ts:272`, `apps/desktop/src/daemon/daemon-gate.ts:277`, `apps/desktop/src/daemon/daemon-gate.ts:481`, `apps/desktop/test/chain-gate-failures.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_failed_keep.test.ts` in `apps/desktop` of a clone at `b71aed5d0`; read `apps/desktop/src/daemon/daemon-gate.ts:252-284`, `apps/desktop/src/daemon/daemon-gate.ts:481-495`, `apps/desktop/src/daemon/chain/failed-gate.ts:81-85`, `apps/desktop/src/daemon/chain/failed-gate.ts:154`, `apps/desktop/src/daemon/daemon-chain-run.ts:296-366`
```

Why it matters: issue #147's second *Done when* item asks that the loop does not run on, and `frame/plan.md` *Alternatives considered* A8 states that each record written is followed by a round, a stop or a passed run, so the loop ends by the rounds. One failure path breaks that. `GateSubject.keepFailedRun` (`daemon-gate.ts:481`) writes what a failed run printed to `gate-output/<id>-failure.json` of the run folder, and on a failed write it only logs. The write fails where the disk is full or the folder refuses a write. Then:

1. The first failure hands over: `recordFailed` commits failure 1 and `runGate` returns null (`daemon-gate.ts:277`).
2. At the next turn `keptFailure` finds no kept run, so `gateAt` owes a run in place of the pass (`failed-gate.ts:81-85`).
3. That run fails alone. `afterFailure` reads the open record that still holds at the head and gives `pass` (`failed-gate.ts:154`).
4. `runGate` calls `keepFailedRun` again (`daemon-gate.ts:272`), the write fails again, and `runGate` returns null.
5. `runChain` (`daemon-chain-run.ts:296`) has no guard on a turn that made no progress, so step 2 follows again.

The pass never runs, no round is owed and no stop comes. Each turn is a whole run of the check, up to its time limit, on the machine's heavy-command turn, with nobody watching. The probe made the kept file's path a directory, so the write, the read and the removal each fail. The gate's command failed every time. The chain had run the check 6 times and the crafter's pass 0 times, and it still read `running`, "The broad gate is running.", when the probe stopped reading. The daemon logged "what the failed run of work item 1 printed was not written" six times. No case of `chain-gate-failures.test.ts` holds a failed keep. The docstring of `keepFailedRun` says that after a failed write "the pass on the record is then owed a run of the check first", and that run never leads to the pass.

What the fix keeps: in-memory keeping where the daemon has no run folder, the file where it has one, the match of a kept run to its record by number, check and head (`gate-failure-stages.ts#keptRunOf`), and the removal at the next run's start (`dropFailedRun`). The snippet keeps every one of them, and adds memory as the place the pass reads first. A copy held in memory is lost at the daemon's end. The next daemon then runs the check once at the head, keeps that run in memory, and the pass follows, so the loop is bounded. Where the owner would rather not hold a second copy of up to 262144 characters for each work item (`docs/architecture.md` *Memory design*), the other fix is that `keepFailedRun` returns whether it kept the run, and `runGate` stops the chain with a sentence that names the failed write in place of returning null at lines 272 and 277. The fix pass owes the sentence and the docstring of `runGate` and `keepFailedRun` either way. It also owes a case in `apps/desktop/test/chain-gate-failures.test.ts` that makes the kept file unwritable, as the probe does, and reads that the pass runs, or that the chain stops, after at most one more run.

```ts
  /** Keeps what a failed run left, tied to the failure record that names it, in place of any kept before: in memory, and in its file of the run folder, readable by the user alone and written whole, for a daemon started again. A write that fails is logged, and memory still hands the pass its run, so no turn runs the check again for it. */
  private keepFailedRun(workItemId: number, kept: KeptFailure): void {
    const held = { number: kept.number, check: kept.check, head: kept.head, ...kept.ran };
    this.failedRuns.set(workItemId, held);
    const file = this.failedRunFile(workItemId);
    if (file === undefined) return;
    try {
      mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
      writeWholeFile(file, JSON.stringify(held));
    } catch (error) {
      console.error(`what the failed run of work item ${String(workItemId)} printed was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** What the failed run the failure record `failure` names left, where the daemon keeps it tied to that record in memory or in its file (`gate-failure-stages.ts#keptRunOf`), or null where it keeps none, keeps another record's, or its file does not read. */
  private keptFailure(workItemId: number, failure: Pick<FailureStanding, "number" | "check" | "head">): FailedRunText | null {
    const remembered = keptRunOf(this.failedRuns.get(workItemId), failure);
    if (remembered !== null) return remembered;
    const file = this.failedRunFile(workItemId);
    if (file === undefined) return null;
    try {
      return keptRunOf(JSON.parse(readFileSync(file, "utf8")), failure);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`what the failed run of work item ${String(workItemId)} printed was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }
```

```iadd
verdict: fixed 39b024c77
answer: The finding holds, and the fix takes the round's first proposal in its own commit. `GateSubject.keepFailedRun` now holds the failed run in memory whether or not the daemon has a run folder, and writes the file beside it for a daemon started again. `keptFailure` reads memory first and the file second, so a write that fails costs no run of the check while the daemon runs. After the daemon's end it costs one run, which is then kept in memory, so the loop is bounded. The class is each path on which `keptFailure` gives null while an open record that holds is owed its pass. It was listed from `keptFailure` and `keepFailedRun` at HEAD. Path 1 is a write that fails: the new case `apps/desktop/test/chain-gate-failures.test.ts`, "hands the failure to the pass after one run where the daemon cannot write…", makes the kept file's path a folder, as the round's probe did, and reads one failed run, one pass with the run's output and notes, then the round and the passed run. It timed out against `b71aed5d0`'s code, still `running` after 30 s. Path 2 is a read that fails while memory holds the run: memory is read first, and the same case holds it. Path 3 is a daemon started again with no memory: the S11 case of that file still reads the file. Path 4 is a kept run of another record: `keptRunOf`'s match, held by `apps/desktop/test/gate-failure-pass.test.ts`. The S7 case of `chain-gate-failures.test.ts` wrote a kept file with no output into the daemon that held the run in memory, so it now writes the file into a daemon started again on the same run folder. The docstrings of `runGate`, `keepFailedRun`, `keptFailure` and the field `failedRuns` say the memory copy, and so does `changelog.md`. The memory copy is at most the 262144 characters a gate's output is cut to, for each work item, until the next run of a check of that work item starts; `docs/architecture.md` *Memory design* sets no rule on it. Mutation run of the fix: taking out the write to memory is red (241.3 s), and taking out the read of memory first is red (42.7 s). Taking out `if (file === undefined) return null;` in `keptFailure` SURVIVED, and that mutant is equivalent: for a daemon with no run folder, `readFileSync(undefined)` throws inside the `try`, and the `catch` returns null, the same value. The only difference is one line on the daemon's error output, which no caller reads. The phase 3 record's sentence on how a kept output is tied to its record says "or in memory where it has no run folder"; HEAD now keeps it in memory always. Runs: `TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/chain-gate.test.ts` in `apps/desktop` gave exit 0 with 28 cases, and `pnpm run typecheck` gave exit 0. The slowed run of the changed files was not taken before the machine's reboot.
```

### 2. The case of scenarios G and H needs the first runs to finish within a 1.5 s limit, so a slow machine fails it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-gate.test.ts:306`, `apps/desktop/test/chain-gate.test.ts:307`, `apps/desktop/test/chain-gate.test.ts:321`, `apps/desktop/test/chain-gate.test.ts:323`
evidence: read `apps/desktop/test/chain-gate.test.ts:302-326`, `apps/desktop/src/daemon/gate.ts:159`, `apps/desktop/src/daemon/gate-outcome.ts:43-46`, `docs/testing.md` *Waits*, `skills/code-review/when-a-case-acts.md` of the plugin
```

Why it matters: the case gives the daemon `gateLimitMs: 1_500` so that its second run, a `sleep 30`, ends at the limit and is no failure alone. That limit bounds every run of the case, the run of "Calm work" and the first run of "Loaded work" among them. Each of those must start `/bin/sh`, run `touch` and exit 3 within 1.5 s. If one does not, it is stopped at the limit and is no failure alone. The calm chain then stops with no failure record, and the loaded chain makes no second run. The case's assertions at lines 312, 314 and 321 then fail. This is the second form of `skills/code-review/when-a-case-acts.md` of the plugin: a state awaited on a deadline shorter than the harness's own bound of 30 s. `docs/testing.md` *Waits* asks that a limit stand above the longest time that a case which did not hang took in the measured runs, and no measured run stands behind 1.5 s. The case passed in this round's narrow run, on a machine where the program was ahead. Before this work the case set no limit.

The case's fact needs only a second run that is no failure alone, and a signal the command sends itself gives that with no limit and no clock. The second run then ends by `SIGTERM` (`gate-outcome.ts:46` words it "the signal SIGTERM ended the command"), and `failedAlone` reads no exit code (`chain/failed-gate.ts#failedAlone`). The snippet assumes that the gate's command runs under `/bin/sh -c` as the group's leader (`gate.ts:159`), so `$$` is the shell the daemon started. The comment and the title of the case change with it, since they name a time limit.

```ts
      // The first run in a worktree fails, and a later one is ended by a signal the command sends itself, so it is no failure alone.
      const gate = '[ -e "$OUT/$(basename "$PWD").ran" ] && kill -TERM $$; touch "$OUT/$(basename "$PWD").ran"; exit 3';
      const stood = await standing(cleanups, ["Calm work", "Loaded work"], { world: givenApart, gateCommand: gate, gateEnv: env({ OUT: out }), roleAdapter: roles({ proofer: clean, crafter: () => undefined }), load: () => load.now, cores: 4 });
      // ...
      expect(twice.says).toBe("The broad gate failed: the command exited with code 3 on its first run, while the machine was over its load, and the signal SIGTERM ended the command on its second, which ran alone.");
      // ...
      expect(await gateEntries(c, loaded.id, 12)).toMatchObject([{ state: "failed", stopped: null }, { state: "failed", stopped: null }]);
```

```iadd
verdict: fixed d5ea4740a
answer: The finding holds, and the round's snippet is applied. The case's command now ends its second run with `kill -TERM $$`. `$$` is the shell the daemon starts with `/bin/sh -c`, and the shell's `eval` keeps it. So the second run is no failure alone, with no time limit, and the case gives the daemon no `gateLimitMs`. The title, the comment and the stop's sentence now name the signal ("the signal SIGTERM ended the command on its second, which ran alone"), and both ledger entries now read `stopped: null`. The class is each case of the change whose time limit bounds a run that must finish. It was listed from `git grep -n gateLimitMs -- apps/desktop/test` and printed four cases. This is the only one whose limit bounds a run meant to finish. The two other cases of `chain-gate.test.ts` and the one of `chain-command-stages.test.ts` run one command that never ends by itself and whose limit is the fact they hold, and this work changed none of them. Runs: `TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/chain-gate.test.ts` gave exit 0 with 28 cases. The case was not seen red: the planned mutant that turns the signal into `exit 3` was stopped before it ran, for the machine's reboot. Nor was the slowed run taken.
```

### 3. The rules `## Rule changes` adds carry no `check:` line, though the work's cases hold them

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/design.md:115`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/design.md:119`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/design.md:123`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/design.md:127`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/design.md:141`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/design.md:145`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/plan.md:78`
evidence: executed `git grep -n -F "check: " b71aed5d0 -- agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/`; read `docs/iadd.md:92-128`, `docs/iadd.md:169-204`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/plan.md:52`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/trail/phases/phase-3.md`, the plugin's `skills/implement/SKILL.md` *2. Implement test-first*, and `skills/settle/rule-changes.md` *A rule has one shape*
```

Why it matters: the settle writes each `to` of `## Rule changes` into the policy documents as it stands. The plugin's `skills/implement/SKILL.md` asks that a rule the work states or changes end with a `check:` line naming the case that holds it, written in the `to` of the rule's operation, and `skills/settle/rule-changes.md` *A rule has one shape* says the line stays English in every edition. In `docs/iadd.md` and `docs/iadd.ko.md` each rule of the sections these operations write into ends with its `check:` line, as the paragraph on `trail/comments/batch-N.md` and the bullet *A batch of line comments* do. The `git grep` printed no `check:` line of a test file in the frame. Its two matches are prose that names the record's `check: <name>` field. The plan's `left to the build` row on the test files of the last pair (`frame/plan.md:52`) says the orchestrator adds the line by a correction row, and phase 3 named the files. The correction row at `b71aed5d0` (`frame/plan.md:83`) adds the architecture operations and corrects S9, and adds no `check:` line. A settle that acts on the frame as it stands writes three rules, each in two editions, that hold no `check:` line, so no check reads that a case still holds them.

The class is each `add` operation whose `to` states a rule that a case of the work holds. The round listed it by reading each operation of `## Rule changes`:

- `add` *A work item's directory*, and `작업의 디렉터리`. The cases are `chain-failed-gate.test.ts`, which owes the round after a `fixed` close, `chain-standing.test.ts`, which reads the folder, and `gate-failure-record.test.ts`.
- `add` *The record blocks*, and `기록의 블록`. The cases are `gate-failure-record.test.ts` and `gate-failure-pass.test.ts`.
- `add` *A workflow as data*, and `데이터로서의 워크플로`. These are the files phase 3 named.

The two `change` operations on *A workflow as data* and on *Code runs the order, the orchestrator judges* rewrite a sentence of a paragraph that already ends with a `check:` line. That line names `chain-gate.test.ts`, which holds the hand-over at this target, so those operations owe none. The fix is a correction row in `frame/plan.md` *Judgments of the run*, below the row at `frame/plan.md:83`:

```markdown
| 2026-12-15 | Which frame statement this corrects: `frame/design.md` `## Rule changes`, whose `add` operations on `docs/iadd.md` *A work item's directory*, *The record blocks* and *A workflow as data*, and on their editions in `docs/iadd.ko.md`, end with no `check:` line. In their place each of those six `to` values ends with one line, English in both editions: *A work item's directory* and `작업의 디렉터리` with `check: apps/desktop/test/chain-failed-gate.test.ts apps/desktop/test/chain-standing.test.ts apps/desktop/test/gate-failure-record.test.ts`; *The record blocks* and `기록의 블록` with `check: apps/desktop/test/gate-failure-record.test.ts apps/desktop/test/gate-failure-pass.test.ts`; *A workflow as data* and `데이터로서의 워크플로` with `check: apps/desktop/test/chain-gate-failures.test.ts apps/desktop/test/chain-failed-gate.test.ts apps/desktop/test/chain-gate.test.ts`. | `frame/plan.md` *Alternatives considered*, the `left to the build` row on the test files of the last pair; `trail/phases/phase-3.md`, the paragraph on those files; round 1, finding 3. | The plugin's `skills/implement/SKILL.md` *2. Implement test-first*, on the `check:` line; `skills/settle/rule-changes.md` *A rule has one shape*. |
```

```iadd
verdict: fixed 54154e219
answer: The orchestrator's correction row and the six `check:` lines at `54154e219` answer it; this pass changed no frame file.
```

## Confirmations

What matched: whether the change does what issue #147 asks, part (a). In the daemon's chain a check that failed alone is committed as `trail/gate-failures/failure-<N>.md` and handed to a crafter's pass whose prompt carries what the run printed and its notes. A `fixed` close owes a verifying round whose prompt names the record. The check runs again at the head, and the chain stops naming the record and each case where the same cases fail again. Read at `apps/desktop/src/daemon/daemon-gate.ts:252-284`, `apps/desktop/src/daemon/chain/failed-gate.ts:141-158`, `apps/desktop/src/daemon/chain/step.ts:479-485`, `apps/desktop/src/daemon/gate-failure-stages.ts:134-166` and `apps/desktop/src/daemon/gate-stage.ts:109-115`. Executed: `apps/desktop/test/chain-gate-failures.test.ts` passed in the round's narrow run. The loop is bounded by the ceiling of rounds and by the stop on a repeat or a rejection, except on the failure path of finding 1. The issue's "#141's budget" is answered by the issue's own comment of 2026-12-14: no code holds one.

What matched: whether what worked before still works. The chain command of a pane does not reach `runGate` (`apps/desktop/src/daemon/chain-command-stages.ts` holds its own gate and is unchanged), so a pane still stops at a failed check. A route with no review round, the skeleton `inspection-alone`, and a run stopped, timed out, ended by a signal or never started still stop with the earlier sentence (`chain/failed-gate.ts#handsOver`, `#failedAlone`, `gate-stage.ts#gateFailedSays`). The kept output of the newest run, the second run alone after a run under load, and the stage list are unchanged. Read at the lines above, and executed in the narrow run below.

What matched: whether the tests protect the change. Executed: `node scripts/test-in-electron.mjs` over the 16 files the diff adds or changes in the layers `logic`, `process`, `daemon` and `app` passed, 227 cases, at `b71aed5d0`. Two breaks of the seams the moved cases held each failed the case that holds them (rows of `## Probes`). Of the cases phase 3 moved or adapted, each still holds what it held, except one fact that no longer exists: the review route's "a later start runs the gate again and no round". The case of a route with no review round keeps every other pin of the old exit-code case. The case of scenarios G and H keeps the calm run's single run and the sentence of both runs, as break B1 shows. The cases on a moved head and on the kept output run at a ceiling of one round and keep their facts. The `lint` case's stop sentence that names `lint` is now held by `gate-stage.test.ts` and by the case of a request that stops `lint`, as break B2 shows. Its kept output is held by the failed stage's `output: true`. The in-memory case of `daemon-gate.test.ts` still reads the output kept in memory and its drop with the work item. `gate-line-view.test.ts` takes the route of the inspection alone and keeps its fact. Finding 2 is the one moved case with a new weakness.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the daemon's run of a chain, turn by turn, and the run of each stage kind it owes. The 26 lines this work adds are the call of the gate's stage with its skeleton and ceiling, and `runFailurePass`, which wires `gate-failure-stages.ts` into `runStage` and the orchestrator's ruling as `runFixPass` and the comments pass do. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` printed "apps/desktop/src/daemon/daemon-chain-run.ts: 884 lines, past the guide of 800, and 858 at the merge base with origin/release/v0.8.0." Phase 3's claim that `apps/desktop/src/daemon/daemon.ts` gained no line holds: three lines change in place.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line, a `paired` group of five cases whose bodies are each one `expect` of one call against one literal. The new member is `apps/desktop/test/gate-stage.test.ts:78`, which pins `rejectedNoteSays`, the note of H4. The other four pin `startsInBackground`, `measures the count of launches`, `signingWay` and a sentence of the view's connection, which are other units. No other case pins that note's words. The case stands: the group shares a shape and not a fact.

Phase 3 added a rule on the note of a rejected failure to `apps/desktop/role-bundle/agents/inspector.md`, which *Scope* item 9 does not name. The round reads it as a choice of the `left to the build` row on each further place outside the policy root that reads what the work changes (`frame/plan.md`, the row that opens "Each further place outside the policy root"). The inspector reads the gate record's notes, H4 names the inspector as the note's reader, and A10 has the note carry a rejection to the inspector. Judged as code, the rule follows the neighbouring rule on a note that names a file the gate passed over, and `apps/desktop/test/role-bundle-review.test.ts` pins its three sentences. Phase 3 says that case was not seen red. It reads text that each sentence of it holds, so deleting a sentence fails it.

The `settles` field of `chain/failed-gate.ts#FailedRun` is true at every call the daemon makes (`daemon-gate.ts:256`, `daemon-gate.ts:269`), and only `apps/desktop/test/chain-failed-gate.test.ts` passes false. The pane's chain command never calls these functions. It changes no behaviour, and is noted here and not as a finding.

## Nits

| What differs | Location |
|---|---|
| The changelog's row on `inspector.md` gives `frame/design.md` H4 and S8 as its source, and *Scope* item 9 names only the crafter's and the proofer's definitions as the role bundle's texts. A reader who takes *Scope* item 9 as the list of the bundle's changes misses `inspector.md`. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/design.md` *Scope* item 9 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the whole suite, the repository's lint and the typecheck at `b71aed5d0`: the suite is `unverified` (contract rule 2). The round ran only the narrow files of `## Probes`. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md` *Not verified* | the orchestrator, at the broad run |
| Issue #147 *Done when* 1 and 2 on the real path, with role sessions on a scratch repository. `gaps.md` names the orchestrator for both, as phase 3's *Verified by* cell gives them, so the open rows are no finding. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md` *Not verified* | the orchestrator |
| `frame/questions.md` Q1 and Q2 stand `open` with their defaults. The build follows both defaults: the ceiling of rounds, and a count on the real runs. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/questions.md` | the owner for Q1; the orchestrator's runs on the real path for Q2 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` over `test/chain-failed-gate.test.ts test/chain-gate-failures.test.ts test/chain-gate.test.ts test/gate-failure-pass.test.ts test/gate-failure-record.test.ts test/gate-failure-stages.test.ts test/gate-stage.test.ts test/chain-standing.test.ts test/stage-records.test.ts test/chain-prompts.test.ts test/role-bundle-review.test.ts test/round-commits.test.ts test/daemon-gate.test.ts test/build-stages.test.ts test/gate-line-view.test.ts test/pr-check-records.test.ts`, in `apps/desktop` of the worktree at `b71aed5d0` | exit 0: 16 files, 227 cases passed |
| Break B1, in a clone at `b71aed5d0`: `daemon-gate.ts` `const failed = lastFailedWhy(first, second);` replaced by `const failed = first.failure;`, the seam of the sentence of two runs that moved out of `gateAfterSecond`; then `node scripts/test-in-electron.mjs test/chain-gate.test.ts` | exit 1: 1 of 20 failed, the case of scenarios G and H. Restored after the run. |
| Break B2, in the same clone: `gate-stage.ts` `gateFailedSays`'s branch `as before` given `BROAD_GATE` in place of `check`, the seam of the sentence that names `lint` that moved out of `gateAfterFirst`; then `node scripts/test-in-electron.mjs test/gate-stage.test.ts test/chain-gate.test.ts` | exit 1: 2 of 29 failed, `gate-stage.test.ts`'s case of the sentence that names the check, and `chain-gate.test.ts`'s case of a request that stops `lint`. Restored after the run. |
| `test/test_tmp_failed_keep.test.ts` in the same clone: a world whose rounds settled, a broad gate that fails every run, `gate-output/1-failure.json` of the run folder made a directory before the start, and the chain read until 6 stages of the gate or a rest; `node scripts/test-in-electron.mjs test/test_tmp_failed_keep.test.ts` | the chain still read `running`, "The broad gate is running.", after 6 runs of the check and 0 crafter's passes; 6 log lines "what the failed run of work item 1 printed was not written" (finding 1) |
