# Review round 3: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

```iadd
target: 1f756face, fixes 303df973c..1f756face
```

This is a verifying round. It read round 2's record first. Stage 1 then read issue #147 and its two comments through `gh issue view 147`, `routing.md`, and the fix diff `303df973c..1f756face` with the code it calls. That code is `apps/desktop/src/daemon/daemon-gate.ts` *runGate*, *keepFailedRun*, *keptFailure*, *dropFailedRun* and *dropGateOutput*, `apps/desktop/src/daemon/daemon-chain-run.ts` *runChain* at the gate's step and *runFailurePass*, `apps/desktop/src/daemon/chain/failed-gate.ts#gateAt` and `#afterFailure`, `apps/desktop/src/daemon/stage-records.ts#gateOwed`, `apps/desktop/src/daemon/gate-failure-stages.ts#keptRunOf` and `#failureStage`, and `apps/desktop/src/daemon/main.ts:27-31`. Stage 2 then read the frame as the correction rows of `frame/plan.md` *Judgments of the run* correct it, `frame/questions.md`, `gaps.md`, `changelog.md`, the phase records and rounds 1 and 2. `agentory/parity.json` is not declared.

The fix range holds three commits: `86c4efa0f`, which records round 2 and corrects two nits; `08f17d1ae`, the fix; and `1f756face`, the close and one correction row. As a verifying round's definition gives it, this round reviewed the fix diff as code, and of the rest of the branch it opened only the code the fix diff calls. The base `origin/release/v0.8.0` stands at `671c95094`, two commits past the merge base `7914d1658`. `git diff --name-only` of those two commits shares no path with the branch's diff from the merge base, so the round reviews the branch against the merge base.

Carried from rounds 1 and 2 as coordinates, and not re-established: where the gate's subject keeps a work item's outputs, and where the `paired` group of `apps/desktop/scripts/case-candidates.mjs` stands. Every verdict below was reached at `1f756face`.

The chain round-1#1, round-2#1 opens no third finding in this round.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: a daemon given a run folder, which is every daemon the app starts (`main.ts:27-31` exits where `OWLERY_RUN_DIR` is unset), now holds no copy of a failed run in memory while a work item waits. Read: `failedRuns` is written at one place, `daemon-gate.ts:491`, inside `if (file === undefined)`, and read at one place, `daemon-gate.ts:517`, under the same condition. `gateOutputs` follows the same rule, as it did before the work. The run handed to the pass at `daemon-gate.ts:278` lives as long as `runFailurePass` does, which is the stage at work. So the close's choice to remove the copy, in place of letting it go at each exit, covers every exit its answer lists, and any exit that list missed. Read: the stand-in run hands the pass a `standing` the run did not outdate, because `stage-records.ts#gateOwed` refuses a run whose head moved after the standing was read (`stage-records.ts:72-73`), and the run commits nothing. Executed: the new case "hands the failure to the pass after one more run, at each start, …" is red against `86c4efa0f`'s code (`agentic red`), at its first `kinds` assertion. It is also red against a break that puts back only the memory copy of a stand-in run and the read of memory first, at `chain-gate-failures.test.ts:268`: the start again handed the pass its run with no run of the check. So the case holds the lifetime this finding names, and not only the loop of round 1. Executed: handing the stand-in run back as `null` turns the same case red with the gate's stage failing at each turn, the loop round 1 found. Executed: reading no memory for a daemon given no run folder turns the in-memory case of `test/daemon-gate.test.ts` red at `:155`. These are the three mutation claims of the close, run again. Read: each statement of the lifetime the close names was brought along: the comment on `failedRuns` (`daemon-gate.ts:101`), the docstrings of `runGate` (`:246-251`), `keepFailedRun` (`:486`) and `keptFailure` (`:514`), the comment at the gate's step of `daemon-chain-run.ts:362`, the `changelog.md` bullet at line 8, and the correction row of `frame/plan.md` *Judgments of the run* at line 87.

What matched: whether the fix diff does what issue #147 asks. *Done when* 2 asks that the loop does not run on. At `1f756face` a kept file that cannot be written or read costs one run of the check before the pass, in the same turn, and one more at each start a person makes after a pass that stopped the chain. Executed in the probe rows below, through the new case and the break that hands `null` back.

What matched: whether what worked before still works. Executed: `test/chain-gate-failures.test.ts` and `test/daemon-gate.test.ts`, slowed, passed all 13 cases in the clone at `1f756face`, the S7 and S11 cases and the in-memory case among them. Read: the S7 and S11 case's third start, where the kept file names another head, now reaches the pass in the turn of the stand-in run, and its stages are the ones it held before the fix (`chain-gate-failures.test.ts:221-225`).

What matched: whether the tests protect the fix. The seams the fix diff touches are the hand-over of a stand-in run from `runGate` to `daemon-chain-run.ts#runFailurePass`, the memory copy that the fix diff narrows to a daemon given no run folder, and the case of S1 the fix diff rewrote. The break of each is red, in the rows of `## Probes`. The fix diff splits no module, so it moves no wiring. The rewritten case covers what no other case of `chain-gate-failures.test.ts` or `daemon-gate.test.ts` covers: that a stopped chain holds no copy of the run.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the daemon's run of a chain, the loop over the steps from a start to a rest and the stage each step runs, and the fix range changes one comment of it at line 362 and no line count. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` printed "apps/desktop/src/daemon/daemon-chain-run.ts: 884 lines, past the guide of 800, and 858 at the merge base with origin/release/v0.8.0."

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line, the `paired` group of five cases whose new member is `apps/desktop/test/gate-stage.test.ts:78`. The case stands: it is the one case that pins the words of `gate-stage.ts#rejectedNoteSays`, which `test/stage-records.test.ts:117` and `test/chain-gate-failures.test.ts:186` call to build what they expect, so the group shares a shape and not a fact. The fix range does not change the file (`git diff --quiet 303df973c 1f756face -- apps/desktop/test/gate-stage.test.ts` exit 0).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at `1f756face`: the whole suite, the repository's lint and the typecheck. The suite is `unverified` (contract rule 2). The round ran the two narrow files of `## Probes` and no typecheck. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md` *Not verified* | the orchestrator, at the broad run |
| Issue #147 *Done when* 1 and 2 on the real path, with role sessions on a scratch repository. `gaps.md` names the orchestrator for both, as phase 3's *Verified by* cell gives them, so the open rows are no finding. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md` *Not verified* | the orchestrator |
| `frame/questions.md` Q1 and Q2 stay `open` with their defaults, which the build follows. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/questions.md` | the owner for Q1; the orchestrator's runs on the real path for Q2 |

This round leaves nothing open. What comes due is the orchestrator's runs on the real path, then its broad run, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `OWLERY_TEST_SLOW=1 TMPDIR=<scratch> node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts test/daemon-gate.test.ts` in `apps/desktop` of `<clone>` at `1f756face` | exit 0: 2 files, 13 cases passed; `chain-gate-failures.test.ts` 8 cases in 82.6 s, `daemon-gate.test.ts` 5 cases in 31.1 s |
| `agentic red --from 86c4efa0f --tests "node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts -t 'one more run, at each start' --bail=1" src/daemon/daemon-gate.ts src/daemon/daemon-chain-run.ts` in `apps/desktop` of `<clone>` | red: exit 1 with the paths as `86c4efa0f` holds them, exit 0 at HEAD, 108.9 s. The case failed at its first `kinds` assertion: two stages where it expects three. |
| A break made with the `Edit` tool in `src/daemon/daemon-gate.ts` of `<clone>`: in `runGate`'s stand-in path, `this.failedRuns.set(...)` of the run after `keepFailedRun`; in `keptFailure`, the read of `failedRuns` first for every daemon. Then `node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts -t 'one more run, at each start' --bail=1` | red, exit 1: `chain-gate-failures.test.ts:268`, the start again gave `fix-pass` first where the case expects a run of the check. The file was restored with `git restore`, and `git status --porcelain` printed nothing. |
| `agentic mutate src/daemon/daemon-gate.ts --replace 'return { failure: after.failure, ran: last.ran };' 'return null;' --tests "node scripts/test-in-electron.mjs test/chain-gate-failures.test.ts -t 'one more run, at each start' --bail=1"` in `apps/desktop` of `<clone>` | red, exit 1 in 36.8 s: the case timed out after 30 s at `chain-gate-failures.test.ts:264`, the stored stages a row of failed gate stages. The file was restored. |
| `agentic mutate src/daemon/daemon-gate.ts --replace 'if (file === undefined) return keptRunOf(this.failedRuns.get(workItemId), failure);' 'if (file === undefined) return null;' --tests "node scripts/test-in-electron.mjs test/daemon-gate.test.ts -t 'in memory where the daemon was given no run folder' --bail=1"` in `apps/desktop` of `<clone>` | red, exit 1 in 4.3 s: `daemon-gate.test.ts:155`, four stages where the case expects three. The file was restored. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | exit 0; one line, quoted under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | exit 0; one `paired` line, read under `## Confirmations` |

`<root>` is the branch's worktree. `<clone>` is a `git clone --no-local` of it at `1f756face` in the round's scratch folder, with its dependencies installed by `pnpm install --frozen-lockfile`. `<scratch>` is a folder in the round's scratch folder.
