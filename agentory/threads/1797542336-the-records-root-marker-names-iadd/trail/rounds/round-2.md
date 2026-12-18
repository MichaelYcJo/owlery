# Review round 2: 1797542336-the-records-root-marker-names-iadd

```iadd
target: 05266e3d8, fixes d478dab9b..05266e3d8
```

This is a verifying round. It read round 1's record first, then the inspection at `b982de9d9`, whose verdict withheld for two reasons, and then the range after `d478dab9b`. The range holds the inspection record, a merge of the base (`6cb54d129`, no conflict) and one fix commit (`05266e3d8`), which changes `apps/desktop/test/pr-check-records.test.ts` alone. The merge was reviewed as `skills/code-review/merge-round.md` states: the branch's own commits and the merge's resolution, with the work held against the merged tree. The issue was read with `gh issue view 1448`.

Carried from earlier records, not re-established: the coordinates round 1 named in `records-place.ts`, `records-migration.ts`, `protocol-repository.ts` and `optin.py`; the plugin's reading of both lines at its tag `v0.63.0`, which `gaps.md` row 1 and the inspection read; and the broad run of `trail/gate.md`. The code files of the work are the same at round 1's target `f99d1c242` and at `05266e3d8` (`git diff --stat f99d1c242 HEAD` over them printed nothing, executed). The merge did not touch `pr-check/lib/optin.py`, `pr-check/lib/config.py` or `chain_check.py` either.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the correction row round 1 drafted stands whole as a line of `frame/plan.md:61`. A script compared the drafted line with each line of the file, executed. At the target, `planRecords` keeps a committed root's `README.md` where its first line is either line (`apps/desktop/src/daemon/records-place.ts:581`). It hashes each kept file in the checkout against the commit's (`:612` to `:617`) and blocks on a difference (`:663`), as the row says. Read. The fix touched the records alone and replaced no mechanism, so it owed no class beyond the row.

What matched: the fix answers the inspection's first reason. The S1 case (`apps/desktop/test/pr-check-records.test.ts:198`) now commits a root `config.json` whose `Policy root` is `rules`, with a design whose one rule change is in `rules/x.md` (`:69` to `:72`). The check reads that key only through `chain_check.py#policy_root`, which reads `config.policy_root(OPTIN.home_at(...))` (`pr-check/skills/code-review/scripts/chain_check.py:1714` to `:1718`, `pr-check/lib/config.py:333`). A root the check does not take therefore leaves the policy root at `docs`, and the design is refused at `rule_changes.py:254`. The case was shown red against `optin.py` at `90c6132ee` with `agentic red`. It was also red under phase 1's mutant `== MARKERS[0]`. Both runs failed at `:202`, the assertion that the ready run does not say `rules/x.md` is outside `docs/`, so the case's guard is the check's comparison of the first line (`## Probes`). Executed. The control (`:208` to `:211`), a first line of `# Our own agentory` on the same branch, shows that the design is parsed in that run, so the assertion at `:202` is not vacuous. Read.

What matched: the fix answers the inspection's second reason. The S6 case (`:218`) passes `-B` beside `-I` and no longer sets `PYTHONPYCACHEPREFIX`, which `-I` ignores. Before and after a run of the S6 case at the target, `git status --porcelain --ignored -- pr-check` printed nothing. On a copy of `pr-check/lib` in this round's scratch directory, `python3 -B -I` wrote no `__pycache__`, and `python3 -I` alone wrote `optin.cpython-315.pyc`. Executed. The class is every `python3 -I` run of the test files. `git grep -n -E '"-I"'` over `apps/desktop/test`, `apps/desktop/scripts` and `scripts` lists six runs: `hotfix-prefix.test.ts:39` and `:110`, `pr-check-records.test.ts:218` and `:576`, `shot-links.test.ts:85` and `small-change.test.ts:149`. Each passes `-B`. Executed.

What matched: the merge leaves the work as round 1 found it. The merge changed `pr-check/skills/settle/scripts/rule_changes.py`, where it took out `apply_op` and its helpers and left `parse`, which the new S1 stands on. It also appended a case of #1146 to `pr-check-records.test.ts` (`:765`). Neither reads the marker. It moved `.github/workflows/owlery-inspection.yml` to clone the check at `v0.10.2`, or else from `release/v0.10.2`. That matches `frame/plan.md` *Operational impact*, where the sentence that Owlery's own check takes the AICD line from this work's merge into the release branch stays true. It added to `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` how a later operation stands on an earlier one in the same section. No other design under `agentory/threads/` names `docs/aicd.md` *The root and its configuration* or `docs/aicd.ko.md` *루트와 그 설정* (`git grep` over the designs' `file:` lines, executed), so this work's two operations meet no earlier one. Read.

What matched: the seam the fix diff touches is the S1 case's reach into `optin.py#_opens_with_marker` through `chain_check.py#policy_root`. The mutant of `## Probes` breaks it, and the case fails. Executed.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file needs a one-subject line. Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed one line, `unreached export apps/desktop/test/pr-check-cases.ts:50 commitRoot`, the same line round 1 judged. The case stands. `commitRoot` is a helper and no case, and its surplus `export` is older than this work. Its one caller is `rootedBuild` in the same file. Executed.

The question of `trail/phases/phase-1.md:47` is answered here. No record a later step acts on still states the old S1 as the run on the real path. `frame/plan.md` *Phases* row 1's *Verified by* cell names the case by what it does: it runs `chain_check.py` with `python3` on a temporary repository whose committed root opens with the AICD line. The case at the target still does that, and it now reads the change. The same holds for S1's *Verifiable how* cell in `frame/design.md`. `phase-1.md:47` and the mutation claim at `:36` to `:41`, which said the check's two mutants were red "with the cases of S1 and S6", describe the case as it stood at the phase. A phase record is no record a later step acts on, so neither is a finding or a nit. The fix commit claims no red run of its own, and this round's `agentic red` run supplies it.

One gap is worth naming, and it is no finding. The new S1 case's name says the check reads the root's `config.json` where the root opens with the AICD line "as it does where it opens with the IADD line". The case runs only the AICD line and a line that is neither. No case of the suite runs the check's `Policy root` on a root under the IADD line (`git grep -n "Policy root" -- apps/desktop/test` lists this case and one sentence of `role-bundle-texts.test.ts`, executed). The IADD path is the one the check read before this work, and the diff does not change it, so the gap leaves the code as the frame says (`apps/desktop/test/pr-check-records.test.ts:198`).

No record of the work item names a path of this machine: `git grep -n -E '/Users/|/private/|/tmp/'` over its directory printed only round 1's quotation of that same command, executed. The fix diff names no other product.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target are `unverified` by this round. The broad run of `trail/gate.md` stands at `25ef76361`, before the merge and the fix. A broad run at the target is the orchestrator's, followed by the inspector's spawn. | the whole tree at `05266e3d8` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `agentic red pr-check/lib/optin.py --from 90c6132ee --timeout 1200 --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/pr-check-records.test.ts -t 'S1 of #1448'"` | red: exit 1 with `optin.py` as `90c6132ee` holds it, exit 0 at `05266e3d8`. The S1 case failed at `pr-check-records.test.ts:202`, where the ready run printed "`## Rule changes` does not parse ... `rules/x.md` is not a `.md` of docs/ or of one group directory in it". |
| `agentic mutate pr-check/lib/optin.py --replace 'rstrip("\r") in MARKERS' 'rstrip("\r") == MARKERS[0]' --timeout 1200 --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/pr-check-records.test.ts -t 'S1 of #1448'" --out <scratch>/m1`, where `<scratch>` is this round's scratch directory | red, exit 1 of the cases: the S1 case failed at `:202` with the same line. The file was restored, and `git status --porcelain` then printed nothing. |
| `node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/pr-check-records.test.ts -t "S6 of #1448"`, with `git status --porcelain --ignored -- pr-check` before and after | exit 0, 1 passed. Both status runs printed nothing. |
| `python3 -B -I -c "import sys; sys.path.insert(0, sys.argv[1]); import optin" <scratch>/pyc/b`, then the same without `-B` on `<scratch>/pyc/i`, each a copy of `pr-check/lib` | both exit 0. With `-B`, no `__pycache__` was written. Without it, `__pycache__/optin.cpython-315.pyc` was written. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | exit 0; named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | exit 0; one line, `unreached export apps/desktop/test/pr-check-cases.ts:50 commitRoot` |
