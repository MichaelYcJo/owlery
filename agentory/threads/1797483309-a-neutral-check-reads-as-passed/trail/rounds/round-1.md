# Review round 1: 1797483309-a-neutral-check-reads-as-passed

```iadd
target: 4cdd73057 against origin/release/v0.10.1
```

This is the first round, so no fact is carried from an earlier one. Every verdict below was reached at `4cdd73057`. Stage 1 read issue #1383 through `gh issue view 1383 --json title,body,comments`, which held no comment, then the diff against `origin/release/v0.10.1` and the code it calls. It read no record of the work item other than `routing.md` before its answers. The breaks ran in a clone of the branch at the target, made with `git clone --no-local` in the round's scratch directory, written `<clone>` below. Its `node_modules` directories were copied from the worktree, as contract rule 22 states.

## Findings

The round found no defect.

## Confirmations

What matched: the change does what the issue asks. A check run that completed with the conclusion `NEUTRAL` now gets the state `neutral` (`apps/desktop/src/daemon/pull-request-checks.ts:22`, `:38`). The store's reader takes it (`apps/desktop/src/daemon/github.ts:755`). The view's row says "Neutral" with the mark `no-agent` (`apps/desktop/src/renderer/view/facts.ts:222`). The line and the view's result count it, "Checks passed, 1 neutral" (`apps/desktop/src/renderer/view/line.ts:81-94`). The pull request's one result keeps its rule (`pull-request-checks.ts:117`), so `mergeOwed` and `closeMergeOwed` read it as before. Both read only `checks` and `inspected` (`apps/desktop/src/daemon/chain/pull-request.ts:134-137`, `apps/desktop/src/daemon/release-close.ts:207-210`). `inspectedIn` is unchanged and still reads a `NEUTRAL` inspection as not inspected. The issue's third item is the case at `apps/desktop/test/pull-request-checks.test.ts:16`. Read.

What matched: what worked before still works. The readers of a check's state were listed with `grep -rn` over `apps/desktop/src` for `PullRequestCheck`, `.list.filter`, `.list.find`, `.list.some`, `.list.every`, `state === "failed"`, `"skipped"`, `"neutral"` and `conclusion`. Besides the units the diff changes, each one reads `failed` alone or the one result: `chain/pull-request.ts:135`, `release-close.ts:208`, `facts.ts:260` and `:282`, and `line.ts:107`. Where no kept check is neutral, `checksPassedSays` runs #1375's lines unchanged (`line.ts:86-90`). The baseline of each break below ran `test/view-line.test.ts`, `test/pull-request-checks.test.ts`, `test/pull-request-owed.test.ts` and `test/repositories.test.ts` at the target, and they passed. Executed.

What matched: the tests protect the change. The round broke each seam the diff touches in `<clone>`, and every break failed a case (`## Probes`). The seams are the daemon's reading of a conclusion, the order of the kept checks, the one result's rule, the store's reader and the daemon-to-window mapping of the state. Executed.

What matched: older builds and stored data. A window of this build on a daemon of an earlier build gets no `neutral`. It draws the states it gets by the `neutral === 0` branch, which is #1375's code. A daemon of an earlier build that meets a `repositories.json` holding `neutral` sets the file aside. `docs/architecture.md` *State lives in three places* states this for a file a later build wrote. `frame/plan.md` *Operational impact* and `changelog.md` tell the person to copy the file before going back. Read.

What matched: the security axis. `CONCLUDED` is a plain object indexed by `String(entry.conclusion)`. A conclusion spelt as a key of `Object.prototype`, such as `constructor`, would read a function and not `failed`. The value comes from GitHub's GraphQL enum `CheckConclusionState` through the person's `gh`, and that enum holds no such key, so no sender can reach this read. No concurrency axis applies, since the change adds no state held across a read and a write. Read.

One subject: `apps/desktop/test/view-line.test.ts` holds the cases of what a work item's inbox line and its pull request's facts say (`renderer/view/line.ts` with `facts.ts#pullRequestFacts`). The case it gains sits in the group "a work item's pull request" beside #1375's case for the same words, and the file stood past the guide at 879 lines before the change.

Case stands: `apps/desktop/test/pull-request-checks.test.ts:46` and `:39`, the `paired titles` line, hold two facts. `:46` holds that a neutral check counts with the passed ones, and `:39` holds the same of a skipped one. The break that made a neutral check read `pending` (mutant 3 of row 1 of `## Probes`) failed `:46` alone.

Case stands: `apps/desktop/test/pull-request-checks.test.ts:90` and `:80`, the `paired titles` line, hold two facts. `:90` holds where neutral checks stand among the kept. The break that moved them after the passed ones (mutant 2 of row 1 of `## Probes`) failed `:90` alone. `:80` holds where the passed ones begin (`list[32]`), which `:90` does not assert.

Case stands: `apps/desktop/test/pull-request-comments-view.test.ts:298` and `:286`, the `paired bodies` line, hold two conclusions read through the built app. `:298` reads a `NEUTRAL` run and `:286` a `SKIPPED` one, so a break of the `NEUTRAL` entry of `CONCLUDED` or of `CHECK_SAYS` leaves `:286` green. `:298` is also the run on the real path that `frame/plan.md:44` (b) gives to the issue's first item. Each unit specific to `neutral` that it reaches also fails a `logic` case (mutant 1 of row 1, and rows 2 and 3, of `## Probes`), so its one fact of its own is that the window draws the result.

## Nits

| What differs | Location |
|---|---|
| The plan says the commit that adds `changelog.md` carries the version move. At the target, `8f4ceb564` moves `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, and `4cdd73057` adds `changelog.md`. A squash merge makes both one commit, so no reader of the pull request body or the release branch acts on the difference. | `agentory/threads/1797483309-a-neutral-check-reads-as-passed/frame/plan.md:64`, `agentory/threads/1797483309-a-neutral-check-reads-as-passed/frame/plan.md:44` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| In one `test:app` run, the crafter saw `test/archive-earlier-daemon.test.ts`, `test/korean-input.test.ts` and `test/machine-dialog.test.ts` fail once each, and they passed when run again. No run of this round ran them. A `grep` of the three for `version`, `package.json`, `neutral` and `checks` found nothing the diff changes. | `agentory/threads/1797483309-a-neutral-check-reads-as-passed/trail/phases/phase-1.md` | the orchestrator, by its broad run |
| The suite is `unverified`. This round ran only its breaks and their baselines. | `apps/desktop/test/` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `agentic mutate src/daemon/pull-request-checks.ts --replace 'NEUTRAL: "neutral"' 'NEUTRAL: "passed"' --replace 'neutral: 2, skipped: 3' 'neutral: 5, skipped: 3' --replace 'has("pending") ? "pending"' 'has("pending") \|\| has("neutral") ? "pending"' --tests "node scripts/test-in-electron.mjs test/pull-request-checks.test.ts test/view-line.test.ts test/pull-request-owed.test.ts"`, in `<clone>/apps/desktop` | baseline passed; 3 mutants, 3 red, 0 survived. Mutant 1 failed the cases at `pull-request-checks.test.ts:16` and `:90`. Mutant 2 failed the case at `:90` alone. Mutant 3 failed the case at `:46` alone. |
| `agentic mutate src/daemon/github.ts --replace '"skipped", "neutral"].includes(value.state' '"skipped"].includes(value.state' --tests "node scripts/test-in-electron.mjs test/repositories.test.ts"`, in `<clone>/apps/desktop` | red: the case "keeps a work item's pull request: a second store reads it …" failed. |
| `agentic mutate src/renderer/view/facts.ts --replace 'neutral: { mark: "no-agent", words: "Neutral" }' 'neutral: { mark: "finished", words: "Passed" }' --tests "node scripts/test-in-electron.mjs test/view-line.test.ts"`, in `<clone>/apps/desktop` | red: the case at `view-line.test.ts:755` failed. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, in `<root>` | exit 0; named `apps/desktop/test/view-line.test.ts`, 908 lines, past the guide of 800, and 879 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, in `<root>` | exit 0; three `paired` lines, judged under `## Confirmations`. |
