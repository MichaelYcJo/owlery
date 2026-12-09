# Review round 2: 1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved

```iadd
target: 4ac067e6, fixes 3c15bb6a..4ac067e6
```

This is the verifying round of round 1's fix pass. It read the range `3c15bb6a..4ac067e6`: the framer's fold `eb799a86`, the orchestrator's rewrites `15bf13a2`, `282182cd`, `00de1920` and `bd8f7494`, the fix `a26c5f9b`, and the close blocks of `4ac067e6`. It read `routing.md`, the frame, the phase records, `gaps.md` and `changelog.md` at `4ac067e6`, and `trail/rounds/round-1.md`. The coordinates of round 1 (the draft's runs, the records' figures of H5 and H13) are carried, not re-established, and the round re-derived the arithmetic only where a close rests on it. The new unit of the fix diff is a step's two keys and one assert of a case, and the round read both as code.

## Findings

No finding is open. Each close of round 1 holds, as `## Confirmations` gives.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the close `fixed a26c5f9b` rests on the folded A9, which the fold `eb799a86` wrote. `frame/design.md` A9 now gives the count as the smallest whose largest shard runs under the `app` job among the counts whose shards and the `app` job stay within five macOS jobs, and the matrix's count where none does, and `## Rule changes` has the matching `docs/testing.md` and `docs/testing.ko.md` operations. Their `from:` lines each stand once in the document they name (executed `grep -c` on `docs/testing.md` and `docs/testing.ko.md`: 1 and 1). By G13 and round 1's figures no count up to 4 qualifies, since 4 shards give about 375 s against the `app` job's 352 s, so the matrix keeps 3. The fix adds to the case at `apps/desktop/test/check-workflow.test.ts:244` an assert that the macOS jobs of one run, each `unit` shard and the `app` job, make at most five. At 3 it holds (3 and 1), and a matrix of five would make six. G13's figure of five concurrent macOS jobs on the Free, Pro and Team plans was read from GitHub's page of Actions limits at this round (WebFetch of docs.github.com, *Actions limits*: 5 for each of the three plans), as the frame's own read of the same day. The `rejected` row on dealing into 5 shards at `frame/plan.md` is the owner's choice of 2026-12-09, recorded in *Judgments of the run*. A case does not hold the rule's other half, that no count under the limit qualifies, and cannot: it rests on the draft's runs, which `gaps.md:12` carries. Read.

```iadd
confirms: round-1#2
```
What holds: `gaps.md:12` at HEAD gives run 48066899725's shards at 1,301.3 s, 938.3 s and 745.3 s of files across 663.7 s, 480.9 s and 382.9 s, its `check` time of 13 min 11 s and its failed `app` job; and run 48069375180's shards at 984.2 s, 966.6 s and 1,046.8 s across 503.2 s, 496.2 s and 535.1 s, each of the 346 files once, and its first attempt's `check` time of 21 min 35 s with the wait for macOS runners named as the cause. The figures equal round 1's executed ones, which this round carries and does not re-read from GitHub. Read `gaps.md:12`.

```iadd
confirms: round-1#3
```
What holds: `frame/plan.md`'s Phase 2 Status cell reads "built, `a15e9c18`; H6 as folded at `43f86efe` gives 8 and 6 on the owner's Mac (`trail/phases/phase-2.md`)", and the figures at `trail/phases/phase-2.md` and the changelog bullet on `layers.mjs#appFilesAtOnce` (6 built-app files on 12 cores, 3 on the runner) agree with it. Read.

```iadd
confirms: round-1#4
```
What holds: the deal step at `.github/workflows/check.yml:88-93` carries `continue-on-error: true` and `timeout-minutes: 2`, under the job's `timeout-minutes: 5` (`check.yml:37`). The pin at `check-workflow.test.ts` reads `[continue-on-error, timeout-minutes, changes.timeout]` to equal `["true", "2", 5]`. The fallback path, read from the code and from GitHub's page of workflow syntax (WebFetch of docs.github.com, *Workflow syntax*, at this round):

- `shards.mjs#main` appends `shards=<lists>` as its last act (`shards.mjs:172`). A call of `gh` that stalls, or a throw outside the `try`, ends the step with no `shards=` line. A step ended by its timeout writes none for the same reason.
- The page says of a step's `continue-on-error`: "Prevents a job from failing when a step fails. Set to `true` to allow a job to pass when this step fails." Of a step's `timeout-minutes`: "The maximum number of minutes to run the step before killing the process." Of a job's outputs: "If an output evaluates to an empty string, the output is not set."
- So `changes` passes, `steps.deal.outputs.shards` evaluates to an empty string, `needs.changes.outputs.shards` is empty, and the unit step's `[ -z "$SHARDS" ]` runs `test:unit --shard=<n>/3` (`check.yml:150-155`).

How far the cases and the docs show it: the keys and the count of the fallback's command are pinned by the case; an empty `shards=` on an error `main` catches is pinned by `shards.test.ts:162`; and the page states the three behaviours above, except that it does not say in a sentence that a step killed at its timeout counts as a failed step for `continue-on-error`, nor that a job output mapped to a step output that was never written is the empty string, though the last follows from the rule on an empty output. No case runs `main` killed before its last act, and none can on this machine. These two are `unverified`, and `gaps.md:14` hands them to the orchestrator's hosted run with a deal that fails. Their cost is bounded: were `continue-on-error` not to cover a timeout, `changes` would fail as it did before the fix, and no other result follows. The changelog's bullet says a deal that fails or runs past its 2 minutes fails no job, which agrees with the keys.

What matched: the folded text in the other records. `frame/design.md` Scope item 7, G13 and A9, `frame/plan.md`'s `chosen` row and `rejected` row on the count, and `changelog.md` (the count stays 3, `check` runs four macOS jobs of five) state the same rule and value. `frame/questions.md`'s new row records the owner's answer of 2026-12-09. `trail/phases/phase-3.md` holds "the step never fails the job" and states phase 3 at `f5a1df98`; at HEAD it holds, as round 1's close says.

What matched: the new case against its group. The assert added to the case at `check-workflow.test.ts:244` covers what no case beside it covers, the keys of the deal step and the macOS job count. It adds no new case. Read.

One subject: no file was named. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0."

Nothing is open. What comes due is the orchestrator's runs on the real path, among them the hosted run with a failing deal that `gaps.md:14` names, then its broad run, in the order of `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, then the inspector.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole, the repository-wide lint and the typecheck: `unverified`. Contract rule 2 keeps them from this round. | `node scripts/gate.mjs` | the orchestrator, in its broad run |
| Whether a step ended by `timeout-minutes` counts as failed under `continue-on-error`, and whether an output no step wrote reaches the job's output as an empty string. The page of workflow syntax gives the rule on an empty output and does not state either case in a sentence. | `.github/workflows/check.yml:88-93`, `gaps.md:14` | the orchestrator, by the hosted run with a failing deal |
| What the release branch's later merges change against this work. The branch's merge base with `origin/release/v0.6.0` is `174d592f`, and the remote-tracking branch has moved on since. | `apps/desktop/scripts/`, `.github/workflows/check.yml` | the orchestrator, at the merge of the base and its round |
| The records of H5 and H13 themselves, carried from round 1 | `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/gaps.md:10` | the orchestrator, and the inspector for A6 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/check-workflow.test.ts test/shards.test.ts` in `apps/desktop` | exit 0, 2 files and 14 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` at the repository root | exit 0, no file named |
| WebFetch of GitHub's pages *Workflow syntax* and *Actions limits* | the quoted sentences on a step's `continue-on-error` and `timeout-minutes`, on an empty job output, and 5 concurrent macOS jobs for Free, Pro and Team |
