# Review round 2: 1796304196-the-check-refuses-the-plugin-line-of-a-gate-record

```iadd
target: d7c8a665, fixes 48b35402..d7c8a665
```

This round verifies the close of round 1's one finding. It reviews the diff `48b35402..d7c8a665`: `scripts/gate.mjs`, `apps/desktop/test/repository-gate.test.ts`, and the work item's `changelog.md`, `gaps.md`, `routing.md` and `trail/rounds/round-1.md`. The range holds no merge, and `origin/release/v0.3.4` still stands at `8c20a720`, the commit the branch was cut from.

Carried from round 1 and not re-derived: where the other two readers of a run block stand (`pr-check/lib/fields.py#RUN_BLOCK` and `apps/desktop/src/daemon/record-blocks.ts#RUN_BLOCK`), and that Owlery's `agentory/config.json` has no `File length` key, so no gate writes a `grew:` line here. This round re-read the second fact (`grep -n "File length" agentory/config.json` prints nothing at the target or at `origin/release/v0.3.4`). It also re-read the order of the lines in AgenticSeal 0.50.0's `skills/verify/scripts/gate_file.py#write_gate_file`: `run:` first, then `grew:` where one is given, then `plugin:` last.

## Findings

### 1. The broad gate's reader holds a run block to at most one `plugin:` line, and no case holds that count, so the guard can be lost without a red

```iadd
severity: should
kind: unforeseen defect
location: `scripts/gate.mjs:158`, `apps/desktop/test/repository-gate.test.ts:258`
evidence: read `scripts/gate.mjs:145-161`, `apps/desktop/test/repository-gate.test.ts:197-292`; executed `grep -n "RUN_AT\|ranAt(" apps/desktop/test/repository-gate.test.ts` and `grep -n "gate.md\|plugin" apps/desktop/test/gate-reruns.test.ts apps/desktop/test/documents-check.test.ts apps/desktop/test/own-repository.ts apps/desktop/test/tests-reading.test.ts`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `scripts/gate.mjs#lastRun`, which round 1's finding also named (at `scripts/gate.mjs:154` then). Issue #734's *Done when* 1 says a run block takes at most one `plugin:` line, and `routing.md` *Why this way* extends that field to the broad gate's reader. The fix in `37cf75c7` split the old guard `last.length !== 1` in two: `last.length > 2` at `scripts/gate.mjs:158` holds the count, and the `PLUGIN_LINE` test at `scripts/gate.mjs:159` holds the spelling. Round 1's paste-ready fix listed a history for the spelling and none for the count, and the fix pass applied it as written, so the defect came from that round's snippet.

Each shape of a last block that `lastRun` decides, and the case that holds it at the target:

- a run line alone: held, by the case at `apps/desktop/test/repository-gate.test.ts:214`;
- a run line with a valid `plugin:` line: held, by the new case at `:226`;
- a run line with a second line that is no field: held, by the history at `:254`;
- a run line with a `plugin:` line that names no release: held, by the history at `:258`;
- a fence left open: held, by the history at `:259`;
- a block of three lines or more, such as a run line with two `plugin:` lines: held by no case.

Every write of the gate record in the test file, listed by the first command on `evidence:`, holds two lines at most in its last block. The other files that run `scripts/gate.mjs` write no run block (the second command). So with `|| last.length > 2` deleted from `scripts/gate.mjs:158`, a block of three lines would read as a run, and every case would stay green. By reading, a block of the run line and two `plugin:` lines would then be taken as a run, and the gate would skip the suite where the pull request check refuses the same block. Today the check stops such a record at the pull request, so the release ships no wrong gate result through this. What it ships is a guard of the diff that nothing pins. Two shapes are left out on purpose: a `plugin:` line above the run line is held twice, by `RUN_LINE` at `:160` and by `PLUGIN_LINE` at `:159`, so a case for it would pin neither guard alone; an empty block is held by `RUN_LINE` alone, in code the diff did not change.

Add one history to the case at `apps/desktop/test/repository-gate.test.ts:246`, beside the one at line 258. It is red with only the `|| last.length > 2` guard taken out of `scripts/gate.mjs:158`, because the gate then names HEAD's run as the base and says the change is the record alone, a document:

```ts
      ["a run block whose plugin line stands twice", (repo) => {
        write(repo, RUN_AT, `# Broad gate: 1-x\n\n\`\`\`iadd\nrun: ${git(repo, "rev-parse", "HEAD").trim()} against ${git(repo, "rev-parse", RELEASE).trim()}\nplugin: 0.50.0\nplugin: 0.50.0\n\`\`\`\n`);
        commitAll(repo, "chore: a run block with two plugin lines");
      }],
```

The case's name at line 246 lists the histories in words, and it names none of the run block's own shapes, so it needs no change.

```iadd
verdict: fixed 3f47686d
answer: The class is the guards of `scripts/gate.mjs#lastRun` that the round-1 fix added, each with a case that fails without it: the count of the block's lines and the place of the `plugin:` line. `apps/desktop/test/repository-gate.test.ts` gains, among the histories that fall back to the nearest base, the round's history of a run block with two `plugin:` lines, and one whose `plugin:` line stands above its run line. With `|| last.length > 2` removed from `lastRun`, the case failed at the history of two plugin lines; with `lastRun` loosened to take a `plugin:` line and a run line in either order, it failed at the history of the plugin line above; both mutants were made in the working tree and taken back. At `3f47686d`, `node scripts/test-in-electron.mjs test/repository-gate.test.ts` in `apps/desktop` passed 20 cases. The spelling's guard already had its history, `v0.50.0`.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `scripts/gate.mjs#lastRun` (`scripts/gate.mjs:145-161`) now takes a last block that is a run line alone or a run line with one `plugin:` line below it. Claimed in the close: `PLUGIN_LINE` reads the line in the spelling of `record-blocks.ts#RUN_BLOCK`. Found: `scripts/gate.mjs:138` is the same pattern as `apps/desktop/src/daemon/record-blocks.ts:235-236` (`RELEASE_NUMBER` three times, joined by `\.`), anchored to the whole line. The header at `scripts/gate.mjs:17-19` and the docstring at `:140-144` say the same thing as the code. `git grep -n -F` on the old wording ("run block of one line", "is a run line", "holds a second line") at the target prints `scripts/gate.mjs:17`, which now names the `plugin:` line, and the case name at `apps/desktop/test/repository-gate.test.ts:254`, which is still right. The new case at `apps/desktop/test/repository-gate.test.ts:226` would be red against the old guard: with `last.length !== 1`, the two-line block is no run, the gate falls back to the release branch, and the change holds `apps/desktop/src/x.ts`, so the suite runs and the expected line does not print (read). This round ran the file through the suite's launcher, and it passed 20 cases (executed, `## Probes`). The changelog bullet names `scripts/gate.mjs` and what the fix does. `gaps.md` *Scope confirmation* and `routing.md` now name the three readers. The class the fix owed for the count is finding 1 above.

What matched: the range removes no row of `gaps.md` `## Not verified`; the only line of `gaps.md` it changes is the *Scope confirmation* sentence, rewritten in place (read, `git diff 48b35402..d7c8a665`).

What matched: `routing.md`, `changelog.md` and `gaps.md` at the target say nothing that would lead their reader to act wrongly. `routing.md:22` says issue #734's *Done when* fixes the change in three readers, and the issue's *Done when* names only `pr-check/lib/fields.py`. The same sentence says the third reader came from review round 1, and the inspector reads the issue itself, so no reader acts wrongly on it (read, `gh issue view 734`).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.4`, run from the worktree's top, names no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.4." Executed. So this round owes no one-subject line.

What matched: AgenticSeal 0.50.0's gate writes `plugin:` as the last line of the block (`skills/verify/scripts/gate_file.py:128-155`), so the order `lastRun` requires, the run line first, is the order the writer gives. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The other three files the listing names for `scripts/gate.mjs` (`test/citations.test.ts`, `test/file-sizes.test.ts`, `test/gate-reruns.test.ts`) and `pnpm run typecheck` at `37cf75c7`, which the close claims passed. This round ran `test/repository-gate.test.ts` alone | `apps/desktop/test` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck in one run, labelled `unverified` here | the broad gate | the orchestrator, after the rounds |
| Whether #733's `records` check passes once this merges into the release branch (issue #734, *Done when* 3) | PR #733 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `caffeinate -s -i node scripts/test-in-electron.mjs test/repository-gate.test.ts`, in `apps/desktop` of the branch worktree at `d7c8a665` | exit 0: 1 file, 20 cases passed. The worktree's `git status --short` printed nothing after the run |
