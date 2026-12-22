# Review round 2: 1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back

```aicd
target: 35c69d16a, fixes 7826a9b5b..35c69d16a
```

`<clone>` in this record is the round's depth-1 clone of the branch at the target, in the round's scratch folder.

## Findings

No finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/role-bundle/skills/verify/SKILL.md:220` now has a crafter commit a repair only outside the work item's directory. The records it may correct inside that directory are ones Owlery commits after its session, read for each stage:

- **A build.** Its *Job* gives it the phase's record, `gaps.md`, `changelog.md` in the last phase, the keep files and the shots. `recordBuild` commits each of them from the worktree. The frame's three files, `issue.md`, `routing.md` and an earlier phase's record are named and left, so the refusal at `apps/desktop/src/daemon/build-stages.ts:237` is no longer reached by following the rule.
- **A fix pass, a pass on line comments and a pass on a failed check.** Each runs at the stage `fix-pass`, whose launch carries `skills/implement/fix-pass.md`. *Job* also names the phase record, which `commitRecords` would leave uncommitted after a pass (`apps/desktop/src/daemon/stage-commit.ts:110`). `fix-pass.md` says that a pass edits no phase record, so a crafter names that failure and does not repair it. What is left to correct is `gaps.md`, `changelog.md`, the shots, the keep files, and a frame line that states a fact a finding corrects, and `commitRecords` commits each. The record the pass answers is refused to it by its prompt.

The two editions of `docs/architecture.md`, the frame's row S4, row S5 and `## Rule changes`, `changelog.md` and the pinned sentences of `role-bundle-texts.test.ts` say the same. The search of the finding's `evidence:` line, run again at the target, prints the places the close names. It stays a sample.

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/test/chain-prompts.test.ts:401` asserts that the prompt of a pass on line comments ends with the whole block. With the block taken out of `comments-prompt.ts`, the case fails at that line.

Finding 3 of round 1 stands deferred to #1682, which is open and holds the comment of 2026-12-22 on the reader this work adds.

What matched: whether the change does what the issue asks, and whether what worked before still works. The fix range changes one paragraph of the bundle, its statements in the documents and the records, and two test files. No code under `apps/desktop/src` changed.

What matched: whether the tests protect the change. The fix range touches no seam of the code. The three new sentences of the rule are pinned whole, and the close's claim that the case was seen red is read as a claim.

The case-candidates command prints the one line it printed at round 1, and the judgment there stands.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` grew by two lines since round 1, both sentences of the rule its case already pinned, so it still holds what the bundle's texts tell each role.

## Nits

| What differs | Location |
|---|---|
| The open row on S8 after the fix pass asks for a hand-back "with the last exit 0", and does not ask for what the fix added: a failure on a record the crafter does not write is named and left. A run whose check also fails on the frame ends with a code other than 0 when the crafter follows the rule | `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real crafter follows the settled rule: it repairs its own path, and names the failure on the frame without repairing it | `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/gaps.md` *Not verified* | the orchestrator, whose second run is under way |
| The desktop app's whole suite at the target | `agentory/threads/1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain-prompts.test.ts` in `<clone>/apps/desktop`, with `...heavyRunsLines(given.runs),` taken out of `src/daemon/chain/comments-prompt.ts` | exit 1, 1 case failed and 42 passed: the case on the `closes:` form of a batch of line comments, at `chain-prompts.test.ts:401` |
| `git grep -n -c -E 'on a path the branch changed\|브랜치가 바꾼 경로에서 실패하면' 35c69d16a -- .` | `changelog.md`, `frame/design.md`, `phase-1.md` and `round-1.md` of the work item, `role-bundle-texts.test.ts` and `docs/architecture.md` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, the three files of round 1; `role-bundle-texts.test.ts` at 906 lines and the other two unchanged |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, the one `paired` line of round 1 |
| `node scripts/documents-check.mjs` | exit 0 |
