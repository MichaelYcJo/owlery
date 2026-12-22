# Review round 3: 1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back

```aicd
target: e4bf3c1ba, fixes 35c69d16a..e4bf3c1ba
```

The range holds the merge `57a062412` of the base at `58655b2fa`, which brought #1793 in, and commits of this work item's records. Round 2 left no finding, so this round has no close to answer.

## Findings

No finding.

## Confirmations

What matched: the merge's resolution. `git show --remerge-diff 57a062412` prints one conflict, in the imports of `apps/desktop/src/daemon/chain/prompts.ts`. The resolution keeps #1793's import of `MemoUnread` and `memoUnreadLines` and this work's `FAST_CHECKS_KEY`, and drops nothing of either side. No branch commit of the range changes a path outside the work item's directory.

What matched: whether what worked before still works. This work's own diff of `prompts.ts`, `skills/verify/SKILL.md`, `skills/implement/SKILL.md`, `docs/aicd.md` and `docs/aicd.ko.md` holds the same added and removed lines against `58655b2fa` as it held against `424a56711`.

What matched: where the two works meet with no conflict.

- In `prompts.ts`, #1793 changes `inspectionPrompt` alone, and this work changes `heavyRunsLines`, which that prompt does not call.
- In `skills/verify/SKILL.md`, #1793 changes who reads a deleted row of the closing memo. The row this work's rule asks for, where the command cannot run, opens with `the broad gate`, which the merged inspector's rule still takes as an open row that gives no reason to withhold.
- In both editions of `docs/aicd.md`, #1793 changes the rules of the inspection, and this work changes the list item on `agentory/config.json`.
- `commitRecords` still commits the records round 2 read as a pass's to correct. #1793 changes only how `stage-commit.ts` words why a memo does not read.

What matched: whether the tests protect the change. The resolution joins two import lines and touches no seam, so the round owed no break.

What matched: the two closed rows of `gaps.md`, read against the output the runs kept. In the run at `35c69d16a`, both prompts end with the line that names `node check-fast.mjs`. The commits `ab13bd70` and `6e0004b0` of that run's repository add `farewell` and `greetAll` to `exports.txt`. Both hand-backs name exit 1 and the line on `frame/design.md` as the framer's to add, and only the commit that made the frame holds that file. The nit of round 2 is corrected in that row. The row of the run at `7826a9b5b` holds as well.

The two notice commands print what they printed at round 2, so the judgments there stand.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop app's whole suite on the merged tree | `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/gaps.md` *Not verified* | the broad run |
| A real crafter's fix pass, pass on line comments or pass on a failed check that meets a failure on a record: both runs of S8 were builds | `apps/desktop/role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once* | the orchestrator, which decides whether the reading of round 2 is enough; S8 asks for a build alone |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` in `apps/desktop` over `chain-prompts`, `gate-failure-pass`, `build-stages`, `chain-command-inspection-reads`, `memo-unread`, `role-bundle-texts`, `role-bundle-review`, `role-bundle-opens`, `role-bundle`, `records-place-config`, `pr-check-test-runner` and `records-place-workflow-text`, each as `test/<name>.test.ts` | exit 0, 12 files and 181 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, the three files and counts of round 2 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the one `paired` line of round 2 |
