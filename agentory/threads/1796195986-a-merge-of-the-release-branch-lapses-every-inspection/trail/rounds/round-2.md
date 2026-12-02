# Review round 2: 1796195986-a-merge-of-the-release-branch-lapses-every-inspection

```iadd
target: 269656cb, fixes 0da64f5c..269656cb
```

The round read the range `0da64f5c..269656cb` in three parts. The first is the branch's own commits: the fold `a04ccce0`, the fix pass `6a740962`, `87decc77` and `539aac27`, the closes `deb140bc` and the coordinate `269656cb`. The second is the resolution of the base merge `d189c561`, read with `git show --remerge-diff --ignore-submodules=none d189c561`, which names `pr-check/skills/code-review/scripts/chain_check.py` alone. The third is the records a later step acts on, read against the merged tree. What the merge brought from the base, #579's work, was not reviewed. The round carried these from round 1 as coordinates: where each reader lives (`chain_check.py#since_cleared`, `#follows`, `#records`, `commit-reads.ts#pathsSinceCleared`, `chain/standing.ts`, `chain/step.ts`) and what the agreement case is for. It re-established each verdict below. The fix pass's mutation runs and its runs on the real path were carried as claims and not run again.

## Findings

### 1. After a small last fix pass, a merge whose resolution wrote a path makes the check say both that a verifying round is owed and that none is

```iadd
severity: should
kind: handover mismatch
location: `pr-check/skills/code-review/scripts/chain_check.py:1899-1906`, `pr-check/skills/code-review/scripts/chain_check.py:1942-1956`, `pr-check/skills/code-review/scripts/chain_check.py:1847-1858`, `apps/desktop/test/pr-check-small-change.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_held_merge.test.ts` in `apps/desktop` of the round's clone at `269656cb` (see `## Probes`); executed `git grep -n -F "whatever the count"` at `269656cb`; read `pr-check/skills/code-review/scripts/chain_check.py:1888-1958`, `git show --remerge-diff d189c561`, `apps/desktop/test/pr-check-cases.ts:160` (via `chain-roles.ts#commitInspection`, whose round record holds no finding)
regression: round-1
```

Why it matters: the unit is `chain_check.py#records`. The fix pass changed it to walk the merges after a small tail of commits of one parent (`chain_check.py:1901-1904`). H3 says that a merge whose resolution changed a path outside the work item's directory, or cannot be read, owes a verifying round "whatever the count of the commits after `T`". S12 says the check's rounds arm then owes that round, as the daemon's order does. The fix pass replaces `found` with the merge's answer, but it leaves `held` true. So `records` still treats the last pass as small and the inspection's to confirm. The defect has two sources:

- The merge's resolution at `d189c561` took the base's side of the confirmation hunk. That covers a merge with no commit of one parent before it.
- The fix pass did not clear `held` after the walk. That covers S12's history.

The probe built a last round record with one `fixed` finding and a fix pass of 3 lines at `x`. A merge followed whose resolution wrote `x`, with no `confirms:` line in `inspection.md`. The check printed both of these lines at `round-1.md`:

- `the last round's target: is behind HEAD: the resolution of merge ... after it changed x, outside the work item's records; a verifying round is owed`
- `### 1. A symptom — reads verdict: fixed ... in the last record, and the commits after it are small by count, so no verifying round is owed: the inspector's confirmation is owed, a confirms: round-1#1 line in the newest verdict block of inspection.md`

It printed the same pair where a small commit of one parent stood between the record and the merge, which is S12 as the frame states it. The daemon's order answered `round` in both histories. The two readers agree that a round is owed. But the check also tells the orchestrator to have the inspector confirm the finding in place of a round. An orchestrator that acts on the second line would get an inspection that the first line still refuses, and would spend that inspection before the round.

No case holds this history. S12's *Given* is "a work item whose last round left a finding `fixed`". The row of the agreement case for S12 (`apps/desktop/test/pr-check-gate.test.ts:171`) builds its history through `commitInspection`, whose round record holds no finding. So `judged` is empty, and the confirmation loop prints nothing there. `git grep -n -F "whatever the count"` printed the rule's statements: `chain_check.py:1113`, `chain_check.py:1858`, `chain_check.py:1903`, the comment of that row at `pr-check-gate.test.ts:171`, H3, A15, the overlap row of #544 and the changelog's bullet. Each says a merge owes the round whatever the count, and the code keeps that for the round line alone. The search is a sample: a statement in other words escapes it.

The replaced lines decide three inputs, and the fix keeps each:

- A small tail with no merge that owes a round keeps `held`, so the inspector's confirmation is owed as #579 states.
- A tail that is not small leaves `held` false, and its count is said as before.
- A merge that owes the round is the one input this changes. The finding is then refused by `channel` as owing a verifying round, with no count, since the tail is small, and the round line names the merge.

```python
# chain_check.py#records, in place of the lines from `held = ...` to the `channel` call
    held = tail is not None and tail.small
    if held and found is not None and found[0] == "after":
        # The tail of one-parent commits is small by count, which owes no
        # round, and a merge after them whose resolution wrote a path still
        # owes one whatever the count (`follows`).
        found = follows(root, last.target, base, item, merges_only=True)
    count = "" if tail is None or held else small.said(tail)
    if found is not None and found[0] in ("merge", "unreadable"):
        # The merge owes the verifying round whatever the count, so no `fixed`
        # finding of the last record is the inspector's to confirm.
        held = False
    problems.extend(channel(rounds, lambda f: in_records(f) or held, count))
```

```python
# chain_check.py#records, docstring: the sentence after `CONFIRMATION_OWED`
    `CONFIRMATION_OWED`. A merge whose resolution changed a path outside
    the work item's directory, or cannot be read, owes a verifying round
    whatever the count, and then no finding of the last record is owed a
    `confirms:` line.
```

```ts
// pr-check-small-change.test.ts: a case beside the others, with PASS and `answer` as the file has them
it("owes the verifying round, and no confirmation of the inspector's, where a merge whose resolution wrote a path outside the work item's directory follows a pass small by count, with or without a small commit before the merge (S12, #536 H3)", async () => {
  const resolved = (repo: string): void => mergeMain(repo, (r) => write(r, "base.txt", "base\n"), [], (r) => write(r, "x", "x, edited in the merge\n"));
  for (const pass of [{ ...PASS, confirms: [], between: resolved }, { ...PASS, confirms: [], tail: [{ x: manyLines(4) }], between: resolved }]) {
    const said = await answer(pass);
    expect(said.exit, said.output).toBe(1);
    expect(said.output).toMatch(/round-1\.md:0 {2}the last round's `target:` is behind HEAD: the resolution of merge `[0-9a-f]{8}` after it changed `x`, outside the work item's records; a verifying round is owed/u);
    expect(said.output).toContain(`${ROUND}`);
    expect(said.output).not.toContain(OWED);
  }
});
```

The case is to be seen red against the code at `269656cb`, where it fails on `not.toContain(OWED)`. The fix pass also owes the comment of the S12 row at `pr-check-gate.test.ts:171` only if it changes what that row builds. The row may stay as it is, since the new case holds the history S12's *Given* names.

```iadd
verdict: fixed a987940a
answer: The finding held and was fixed as the record's direction gave it, with the snippet's lines in `chain_check.py#records`: after the re-walk the count is set, and where `found` is `merge` or `unreadable`, `held` becomes False, so `channel` refuses the finding as owing the verifying round with no count and the confirmation loop prints nothing; the docstring's sentence now says no finding is then owed a `confirms:` line. What the replaced lines decided, each kept or changed: a small tail with no merge that owes a round keeps `held` and owes the inspector's confirmation (kept, held by the cases of `pr-check-small-change.test.ts` that reach `under` and the `confirms` cases); a tail not small leaves `held` False and says its count (kept, the `two`, `lines`, `binary` and `edge` runs of the first case); a merge that owes the round is the one input changed. The case is the new one in `pr-check-small-change.test.ts`, with a `fixed` finding in its record, a pass of 3 lines at `x` and a merge whose resolution wrote `x`, with and without a small commit before the merge; seen red against `269656cb`'s code on `not.toContain(OWED)`, the confirmation line, in the first history, and its two mutants are red: `held = False` replaced by `pass`, and the guard `if found is not None and found[0] in ("merge", "unreadable")` replaced by `if False`; none survived. The S12 row of the agreement case stays as it is, since the new case holds the history S12's Given names. `git grep -n -F "whatever the count"` after the fix prints the statements of the rule at `chain_check.py:1113`, `:1858`, `:1904` and `:1908`, the comment at `pr-check-gate.test.ts:171`, the records of the frame, changelog and rounds, and five comments of `view-*.test.ts` about #570's count, which state another fact; each of mine states that the merge owes the round whatever the count and, where it concerns the confirmation, that none is then owed. Suites: the files `tests-reading.mjs` prints for the paths plus the changed test, in the launcher with `OWLERY_BACKGROUND=1`: 8 files, 86 cases passed. No broad gate, no `test:app`, since no path of `apps/desktop/src` changed. The pass is small by count under `pr-check/lib/small_change.py`'s rule, read by `git show --numstat` of the commits after `269656cb`, and not by running the module: one counted path, `pr-check/skills/code-review/scripts/chain_check.py`, with 6 lines added and 1 deleted, 7 in all, under the bound of 50; the test file lies under a `test/` glob and the records under the work item's directory, so neither counts.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: both readers now lapse the inspection where the head holds the base's content at a path the inspected commit changed, and a commit of the branch's own or a resolution after it wrote that path. The check's loop at `pr-check/skills/code-review/scripts/chain_check.py:1303-1315` and the daemon's at `apps/desktop/src/daemon/commit-reads.ts:501-510` take the same four steps in the same order (`read`). Round 1's two probes were run again against the check at `269656cb` (`executed`). The resolution to the base's side now answers `resolved` at `shared.txt`, where it answered `None`. The commit of the branch's own that writes the base's line, then a merge git made, now answers `differs` at `shared.txt`, where it answered `None`. The content of its own and the branch's side answer as before, `resolved` and `dropped`. The close's list of what the replaced condition handled is whole: a path the base never moved (kept), a path the base moved by git's own merge (kept), and a path the base moved that a party wrote (changed). The *inspected* test keeps a cherry-pick of the base's own file. The rows at `apps/desktop/test/pr-check-gate.test.ts:152`, `:159` and `:166` and the cases `theirs`, `taken-back` and `cherry` of `apps/desktop/test/commit-reads.test.ts:397-412` hold all of this, and they ran green (`executed`).

```iadd
confirms: round-1#2
```
What holds: the case at `apps/desktop/test/pr-check-gate.test.ts:248` puts a git that refuses `--remerge-diff` ahead of the real one on the `PATH` both readers run git by. It expects the check's round line and lapse line, the daemon's sentence and the order's `round`. It ran green (`executed`). The close's red run, with `merge_resolution.py#read`'s failed branch made to return no reason, was carried as a claim.

```iadd
confirms: round-1#3
```
What holds: `apps/desktop/src/daemon/chain/standing.ts:264` no longer gives `[]` where the cleared commit is `inspected`, and `apps/desktop/src/daemon/chain/step.ts:324` no longer reads `cleared === inspected` as kept (`read`). The remaining readers of `sinceCleared` and `clearedCommit` in `apps/desktop/src` hold no other such shortcut (`executed`: `grep -rn "clearedCommit ===\|=== inspected\|cleared === \|sinceCleared" apps/desktop/src`). The close's list holds four inputs: nothing after the cleared commit, closing records alone after it, an unreadable merge after it, and a head that does not hold it. The case at `apps/desktop/test/pr-check-gate.test.ts:234` and the new line of `apps/desktop/test/chain.test.ts:142-143` hold the history of the finding, and both ran green (`executed`).

What matched: the merge's resolution at `d189c561` keeps both rules in the rounds arm's round line. A commit of one parent after the last round's target still carries #579's count, and a merge or an unreadable merge owes the verifying round with no count (`pr-check/skills/code-review/scripts/chain_check.py:1907-1925`, `read`). The docstring states both. The confirmation hunk is finding 1.

What matched: the cost of the removed shortcut. A cleared head now pays `pathsSinceCleared` at each read of its inspection (`apps/desktop/src/daemon/inspection-state.ts:100`) and of the order (`apps/desktop/src/daemon/daemon-chain-run.ts:286`). Those reads happen when the head moves, and not on a timer. The walk lists the commits after the cleared commit. At a head the shortcut covered, those are commits of the closing records, or merges that changed no path outside them. So a remerge is paid only for such a merge, which is the history finding 3 named. Every other cleared head already paid this walk. Both readers also pay one `git diff` for *inspected* at each read (`chain_check.py:1303`, `commit-reads.ts:501`), which plan row L2 leaves to the build (`read`).

What matched: #365's change and revert lapses nothing new. The new fourth condition reads only a path outside *still*, where the head holds the base's content. A path that a commit changed and a later commit took back, where the base never moved it, is not in *moved*. Where the base moved it by git's own merge and the inspected change still stands, the path is in *still* and the first condition reads it, as at round 1's target (`read`: `chain_check.py:1283-1315`).

What matched: the fold's H2, S6, S12 and A15–A17, and the `## Removes` coordinate at `269656cb`. The coordinate names the case title of `apps/desktop/test/commit-reads.test.ts:339` as the head holds it (`read`).

The S12 row of the agreement case covers less than S12's *Given*, and finding 1 holds the history it leaves out.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide documents' leg and the typecheck at the head the inspection reads; the round ran four test files only (contract rule 2), so the suite stands `unverified` | `gaps.md` `## Not verified`, row 1 | the orchestrator, by `node scripts/gate.mjs` once the rounds end |
| The check's answer at GitHub's own test merge | `frame/questions.md` Q1 | the orchestrator, from the first pull request into the release branch after this work and #579 merge |
| The fix pass's mutation runs and its runs on the real path at `b60979ed`, `6ce447fb` and `5df4c8d0`, carried as claims and not run again | `trail/rounds/round-1.md`, the close of finding 3 | the orchestrator, by its runs on the real path |
| `OWLERY_BACKGROUND=1 pnpm run test:app`, which the fix pass reports and this round did not repeat | `trail/rounds/round-1.md`, the close of finding 1 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_held_merge.test.ts` in `apps/desktop` of the round's clone at `269656cb` | Four histories built with `fixPassBuild`, one `fixed` finding at `x` and a pass of 3 lines. A resolved merge with no `confirms:` line: the check printed the round line naming the merge and the line saying no verifying round is owed and the inspector's confirmation is owed; the daemon owed `round`. The same with `confirms: round-1#1`: the round line alone; the daemon owed `round`. A small commit then a resolved merge, no `confirms:` line: both lines, as in the first history; the daemon owed `round`. No merge (control): the confirmation line alone; the daemon owed `round`, which is A15's known difference. The file ran three times. The first run stopped at the guard of `runsTheCheck` before any case. The second left the check's path unset, so the check did not start. The third printed what this row states |
| `PYTHONDONTWRITEBYTECODE=1 python3 test_tmp_resolution_sides.py` and `PYTHONDONTWRITEBYTECODE=1 python3 test_tmp_own_takeback.py`, round 1's probes copied into this round's scratch directory, against the check at `269656cb` | Content of its own: `resolved`, `merge`. The base's side: `resolved` at `shared.txt`, `merge`. The branch's side: `dropped`, `merge`. The commit of the branch's own that writes the base's line, then a merge git made: `differs` at `shared.txt`, `after` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pr-check-gate.test.ts test/commit-reads.test.ts test/chain.test.ts test/pr-check-small-change.test.ts` in `apps/desktop` of the round's clone at `269656cb` | exit 0: 4 files, 69 cases passed |
| `git grep -n -F "whatever the count"` at `269656cb` | the statements finding 1 lists, and five comments of `view-*.test.ts` about #570's count of commits, which state another fact |
