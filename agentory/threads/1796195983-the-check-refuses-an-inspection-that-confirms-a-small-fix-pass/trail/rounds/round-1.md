# Review round 1: 1796195983-the-check-refuses-an-inspection-that-confirms-a-small-fix-pass

```iadd
target: 73d3e0c0 against release/v0.3.3
```

The range is `e57c5483..73d3e0c0`. No earlier round stands, so this round carried no coordinate and re-derived every verdict. It read the frame at `e9ba6ee7`, both phase records, `gaps.md`, `changelog.md` and the code. It also read AgenticSeal 0.47.1's `lib/small_change.py` and `skills/code-review/scripts/chain_check.py#records`, which the change ports. The scope is the one the owner set on 2026-11-30: whether the code keeps each acceptance row with a test that can fail, and the defects the plan did not foresee. The wording of the records is not reviewed.

## Findings

### 1. A change to the count's module lists one of the test files whose cases read the count

```iadd
severity: should
kind: unforeseen defect
location: `scripts/suite-reads.mjs:46`
evidence: executed `node apps/desktop/scripts/tests-reading.mjs pr-check/lib/small_change.py` (prints `apps/desktop/test/citations.test.ts` and `apps/desktop/test/pr-check-small-change.test.ts` alone); executed `node apps/desktop/scripts/tests-reading.mjs pr-check/skills/code-review/scripts/chain_check.py` (prints the seven files that run the check); executed `git grep -l -e fixPassBuild -e "small by count" -- apps/desktop/test`; read `scripts/suite-reads.mjs:30-36`
```

Why it matters: `docs/testing.md` *The runs of a work item* has a phase and a fix pass run the test files that `tests-reading.mjs` prints for the paths they changed. For `pr-check/lib/small_change.py` that listing comes from the `SCRIPT_READERS` entry this diff adds, which names `pr-check-small-change.test.ts` alone. No case runs `small_change.py` by its path. Every case that runs `chain_check.py` on a work item through the review chain whose last record is behind HEAD, or holds a `fixed` finding, loads the module through `records`. That reaches S5, both S6 cases, S8, S10 and the #127 case in `pr-check.test.ts`, the confirmed world of `pr-check-body.test.ts`, and the changed expectation of `pr-check-post.test.ts` (a revert pair the count calls small). So a fix pass that changes the count runs none of those cases, and a regression they would catch first shows at the broad gate. This work's own next fix pass may be one of them. The paragraph above the map, at `scripts/suite-reads.mjs:34`, gives the rule for a module that a case reaches only through a script run by its path: it "names the test files that run the gate among its readers". The same holds for a module that `chain_check.py` loads, and for that module the files are those `chain_check.py`'s own entry names.

The class is larger than this diff, and this diff did not make the rest of it. `lib/fields.py`, `lib/config.py` and the other modules `chain_check.py` loads have no entry at all, so `tests-reading.mjs` lists no check case for them either. The fix below covers the one entry this diff wrote. The rest is a gap from before this work, which the orchestrator may file as an issue.

```js
  "pr-check/lib/small_change.py": ["apps/desktop/test/pr-check.test.ts", "apps/desktop/test/pr-check-body.test.ts", "apps/desktop/test/pr-check-gate.test.ts", "apps/desktop/test/pr-check-post.test.ts", "apps/desktop/test/pr-check-shots.test.ts", "apps/desktop/test/pr-check-small-change.test.ts", "apps/desktop/test/round-record.test.ts"],
```

```iadd
verdict: fixed cf737339
answer: Applied as written after reading it against the map's comment and the code: the entry for `pr-check/lib/small_change.py` now lists the seven files of `chain_check.py`'s entry, the test file of the count among them, so `node apps/desktop/scripts/tests-reading.mjs pr-check/lib/small_change.py` prints the same seven plus `citations.test.ts` (executed after the fix); the paste-ready line is no count or universal. The class the proofer names beyond this diff (`lib/fields.py`, `lib/config.py` and the other modules the check loads have no entry) predates this work and is the orchestrator's to file; this pass does not take it. Record owed by the round's Not judged: the result of phase 2's `pnpm run test:app` and of its last run of the set is now in `trail/phases/phase-2.md` (commit d36c8148), as the hand-back gave it. The read of the range after 73d3e0c0, run at d36c8148 as `agentic range agentory/threads/1796195983-the-check-refuses-an-inspection-that-confirms-a-small-fix-pass --from 73d3e0c0 --out <scratch>/fix-1/range.txt` (411 lines, `bound: 40 lines, printed hunks cut at it: 0`), read to its last line: the hunks are this record, the phase record's run paragraph and the map's entry, and no statement it printed is contradicted by HEAD. The sample `git grep -n "small_change" -- scripts apps/desktop/test pr-check/README.md` names the same module only where it stands as a script or key; the part it did not reach is each sentence that lists the readers of a check module without that name. No mutant: the fix is a data entry, and the set of files `tests-reading.mjs` prints for the module is its case.
```

## Confirmations

What matched: the issue's first *Done when* item holds on the real path. On a clone at #572's head `6ff258f2`, on the branch its `routing.md` names, with a payload that reads ready, the target's `chain_check.py --baseline eec1b711` exited 0 and named no line of that work item's records. The base's `chain_check.py`, from `e57c5483`, refused `inspection.md:43` and `inspection.md:49` at their `confirms: round-1#1` lines and exited 1 (executed, both runs; see `## Probes`).

What matched: no inspection written before this work is refused by the new reader (S2). Every `inspection.md` and `trail/gate.md` blob that `git log --all` reaches in the shared repository, 136 of them, was read by the base's `pr-check/lib/fields.py` and by the target's. The target's refuses no line the base's read and drops no block the base's read. It reads 3 blocks more, which are #572's inspections (executed). The phase 1 record claimed 0 and 3 over 70 inspection blobs, and this run agrees. In the daemon's reader the order rule applies only to a line of a `placed` key, or to a key read after one, at `apps/desktop/src/daemon/record-blocks.ts:525-527`. Only the verdict kind's `confirms:` is `placed`, so a block with no `confirms:` line meets no new rule (read).

What matched: the check's reader and the daemon's reader answer alike on the verdict grammar (S1, S3, S4). The two readers run their checks in the same order: a second line of a key held once, then a pair of which the block holds one, then the place rule, then the value's shape, then a repeated value (`pr-check/lib/fields.py:411-447`, `apps/desktop/src/daemon/record-blocks.ts:520-532`, read). The Python place test `ANY in (spec.many, kind.keys[k].many)` and the TypeScript `its.placed || found.keys.get(other)?.placed` pick the same lines, since `confirms:` is the one key of any number in the verdict kind and no other kind the two share has one (read). `CONFIRMS_FIXTURES` in `apps/desktop/test/record-blocks.test.ts` compares both readers on each line of each key, for blocks that read, every refusal H1 lists, and `round-1`, `none` and an empty value. It passed (executed). The phase 1 record lists three mutants of each reader and of the body arm, each red. This round read that as a claim and did not re-run it.

What matched: the port of AgenticSeal 0.47.1 is faithful where the frame takes it whole (H2, H3). `diff` of `pr-check/lib/small_change.py` against the plugin's `lib/small_change.py` differs only in the module text and in taking `chain_check.py#git` in place of `lib/gitcmd.py#git`, which the phase 2 record names. `records` at `pr-check/skills/code-review/scripts/chain_check.py:1701-1812` is the plugin's `records` line for line, with Owlery's `reader` argument and its `behind` list kept (executed `diff`, read). A `rejected` finding still owes a verifying round, since `channel` refuses it whatever `read_at_head` answers (`chain_check.py:1035-1036`, read).

What matched: no confirmation is accepted for a pass that is not small, among the cases this round could construct. `held` is the count's `small` alone, and the confirmation only answers `CONFIRMATION_OWED`, which the arm owes only under `held` (`chain_check.py:1766-1810`, read). The work item's directory is excluded by `:(exclude,literal)<item>`. A probe committed 100 lines under the sibling directory `agentory/threads/1-xy` and excluded `agentory/threads/1-x`: git counted the sibling's lines, so the exclusion does not reach a directory whose name the work item's name prefixes (executed). A merge's own resolution is not counted, which S7 states and AgenticSeal does too, and `follows` left such a resolution unread before this work too. The key is read from `agentory/config.json` at the pull request's head, as every key of that file is, so a pull request can widen its own bound. That change shows in the diff the inspector reads before it writes a `confirms:` line.

What matched: the acceptance rows each have a case that ran and passed: S5, S6, S8 and S10 in `apps/desktop/test/pr-check.test.ts`, S7 in `apps/desktop/test/pr-check-small-change.test.ts`, S9 in `apps/desktop/test/pr-check-body.test.ts`, and S1 to S4 in `apps/desktop/test/record-blocks.test.ts` (executed: five files, 63 cases, exit 0). That each case can fail rests on the phase 2 record's claim: with `chain_check.py` put back to `2eadcad8`, 10 cases failed, and 18 mutants of the arm and the count ran with 17 red. The survivor is `--no-merges`, which the record shows equivalent, since `diff-tree` prints no path for a merge commit (read as a claim, not re-run). S11 and S12 are read rows with no case, as the frame gives them. S13 is held by `apps/desktop/test/records-place-workflow.test.ts`, which the phase 2 record claims passed at 0.3.3. The version and the three pin lines read 0.3.3 at the target (read).

What matched: each subject stands where the frame placed it. The count, its key grammar and its git reads are in `pr-check/lib/small_change.py` (*Scope* item 4). `chain_check.py` gains the records arm's use of the count, `config_at` (where a notice names the config) and `confirmations` (which reads the newest block's lines). Both helpers stand in the plugin's `chain_check.py` too, and neither counts anything (read). The daemon reader's `placed` flag is the reader's own grammar (*Scope* item 2).

What matched: the body's copy keeps the lines. `apps/desktop/src/daemon/github.ts:502` takes the verdict block's lines whole, from its opener to its end, so a `confirms:` line reaches the body in its place. `inspection-records.ts#inspectionText` inserts the daemon's six lines before the closing fence, after any `confirms:` line (read).

Two cases of the new tests overlap others, and neither is a finding. S5's case in `apps/desktop/test/pr-check.test.ts:323-332` runs the path that the second case of `apps/desktop/test/pr-check-small-change.test.ts` runs with more excluded paths. It differs in asserting that no line names a round. The S6 case at `apps/desktop/test/pr-check.test.ts:335` is named as also showing that "a line that names the finding passes", which its body does not assert. S5's case holds that fact.

The check and the window can also answer apart where no `confirms:` line stands. S10 passes a small commit after a last record with no `fixed` finding. `apps/desktop/src/daemon/chain/step.ts:307-308` owes a round for any path outside the work item's directory. So a work item that a pane's AgenticSeal session ran in that state clears the check while the window shows it lapsed. S10 states the check's side, and the row *lapsed* of `docs/iadd.md` *The three states, as Owlery reads them* already gives the daemon a step the check does not read. The added rule text of `## Rule changes` names only the confirmed case, and the settle may name this one beside it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The result of phase 2's `OWLERY_BACKGROUND=1 pnpm run test:app`, which its change to `apps/desktop/package.json` owes under `Check inputs`, and of its last run of the set. The phase record says both are "in the hand-back", and no record holds them. | `agentory/threads/1796195983-the-check-refuses-an-inspection-that-confirms-a-small-fix-pass/trail/phases/phase-2.md` | the orchestrator, who holds phase 2's hand-back |
| The whole suite, the repository-wide lint, the typecheck and the broad gate: `unverified` by this round, as contract rule 2 leaves them | the branch at `73d3e0c0` | the orchestrator, at its broad run, after its runs on the real path and before the inspector's spawn |
| The check's run on GitHub's runner for this pull request, whose workflow clones the release branch's reader from before this work | `.github/workflows/owlery-inspection.yml` | the orchestrator, at the pull request |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pr-check-small-change.test.ts test/record-blocks.test.ts test/pr-check-body.test.ts test/pr-check.test.ts test/pr-check-post.test.ts` in `apps/desktop` | 5 files, 63 cases passed, exit 0 |
| `test_tmp_census.py`: every `inspection.md` and `trail/gate.md` blob `git log --all` reaches, read by the base's and the target's `pr-check/lib/fields.py` | 136 blobs; 133 read alike, 3 read by the target alone, 0 refused by the target alone |
| the same probe: a commit of 100 lines under `agentory/threads/1-xy`, counted by `git diff-tree --numstat` with `:(exclude,literal)agentory/threads/1-x` | the sibling's 100 lines are counted |
| `GITHUB_EVENT_PATH=<payload, draft false> python3 -B -I <target>/pr-check/skills/code-review/scripts/chain_check.py --baseline eec1b711 --root <clone at 6ff258f2>` | exit 0; no line names that work item's records |
| the same with `<base e57c5483>/pr-check/skills/code-review/scripts/chain_check.py` | exit 1; refuses `inspection.md:43` and `inspection.md:49` at `confirms: round-1#1` |
| `diff` of the `records` function in the plugin's `skills/code-review/scripts/chain_check.py` and in `pr-check/skills/code-review/scripts/chain_check.py` | differs in its docstring, Owlery's `reader` argument, the `git` handed to the count, the `behind` list and the name of the inspection file's constant |
| `node apps/desktop/scripts/tests-reading.mjs pr-check/lib/small_change.py` | `apps/desktop/test/citations.test.ts`, `apps/desktop/test/pr-check-small-change.test.ts` |
