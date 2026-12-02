# Review round 1: 1796195986-a-merge-of-the-release-branch-lapses-every-inspection

```iadd
target: 0da64f5c against origin/release/v0.3.3
```

The round read the branch from `e57c5483` to `0da64f5c`: the code of phase 1 (`c7565f95`) and phase 2 (`46ce2d5a`, `2ccb0195`, `4b4a0b46`), and the records a later step acts on at `0da64f5c`. This is the first round, so no fact was carried from an earlier round. The phase records' mutation runs and their runs on the real path were carried as claims. They were not run again, and the confirmations below say which of them the round checked by its own run.

## Findings

### 1. A path whose inspected change a hand resolution or a commit of the branch's own took back to the base's content keeps the inspection

```iadd
severity: must
kind: promise not shown
location: `pr-check/skills/code-review/scripts/chain_check.py:1272`, `apps/desktop/src/daemon/commit-reads.ts:495`, `apps/desktop/test/pr-check-gate.test.ts:99`, `agentory/threads/1796195986-a-merge-of-the-release-branch-lapses-every-inspection/frame/design.md:92`, `agentory/threads/1796195986-a-merge-of-the-release-branch-lapses-every-inspection/frame/design.md:112`, `README.md:56`, `README.ko.md:56`, `pr-check/README.md:5`
evidence: executed `PYTHONDONTWRITEBYTECODE=1 python3 test_tmp_resolution_sides.py` and `PYTHONDONTWRITEBYTECODE=1 python3 test_tmp_own_takeback.py` in the round's scratch directory against the check of a clone at `0da64f5c`; executed `git grep -n -F "base never moved"` at `0da64f5c`; read `pr-check/skills/code-review/scripts/chain_check.py:1264-1274`, `apps/desktop/src/daemon/commit-reads.ts:479-496`, `apps/desktop/src/daemon/chain/step.ts:322`
```

Why it matters: S3 promises that a merge whose resolution changes a path outside the work item's directory lapses the inspection at that path, in the check and in the daemon. S6 promises that a commit of the branch's own after the inspection, followed by a merge git made into the same file, lapses it at that file. The changelog claims that "A commit of the branch's own after the inspection still lapses it at any path outside the closing records". Neither reader keeps these promises where the head ends up holding the base's content at the path.

Two histories show it. In both, the branch changed line 1 of `shared.txt` before the cleared commit C, and the base then changed line 1 too.

- A conflict resolved by hand to the base's side. `git checkout --theirs shared.txt`, then the merge commit. The remerge command lists `shared.txt`, so the resolution wrote it. `since_cleared(C)` answered `None`, and the inspection holds. `follows(C)` answered `("merge", <merge>, "shared.txt")`, so the rounds arm owes a round.
- A commit of the branch's own after C writes the base's line 1, then a merge git made of the base. `since_cleared(C)` answered `None`. `follows(C)` answered `("after", <commit>, "shared.txt")`.

The daemon answers the same way. `commit-reads.ts:495` keeps a path of *moved* that *still* does not hold wherever *based* holds it, as the check's loop at `chain_check.py:1272` does. So `stepOwed` reads the inspection as kept once a verifying round has passed (`chain/step.ts:322`). The inspector cleared a pull request that changed `shared.txt`. At the head the pull request no longer changes it, and no inspector is asked again. Where the route takes no rounds, nothing reads the dropped change but the broad gate.

The cause is H2's third condition, "a path of *moved* that neither *still* nor *based* holds" (`frame/design.md:92`). It does not consult *written*. The `## Rule changes` row *cleared* (`frame/design.md:112`) carries the same rule into `docs/iadd.md`. The rule stood before this work. #536 now reads *written* and promises S3 and S6, so the gap is this work's to close. The `-s ours` row of the agreement case pins the mirror case, where the branch's side is kept. No row pins the base's side.

What `git grep -n -F "base never moved"` printed, each a statement of this rule: `README.md:56`, `pr-check/README.md:5`, `chain_check.py:89`, `chain_check.py:1267`, `chain_check.py:2130`, `commit-reads.ts:494`, the test titles at `commit-reads.test.ts:339` and `pr-check-gate.test.ts:169`, and the frame's `## Removes` row and plan row A4. `README.ko.md:56` states it in Korean ("베이스가 바꾼 적 없는 경로 가운데 머지가 PR의 변경을 되돌린 경로"). The search is a sample: a statement in other words escapes it.

The fix lapses the inspection at a path that the inspected change held, that the head no longer changes, and that a commit of the branch's own or a resolution after C wrote, even where the base moved it. Testing against the inspected change keeps #365's case intact: a commit that changed a path and took the change back lapses nothing where the inspection never changed that path. It also keeps a cherry-pick of a base commit, whose content is the base's own. The replaced condition handles three inputs. A path the base never moved lapses, and the snippet keeps that. A path the base moved where git's own merge gave the base's content keeps the inspection, and the snippet keeps that too, since *written* does not hold it. A path the base moved where a party wrote the head's content is the one input the snippet changes.

```python
# chain_check.py#since_cleared, in place of the last loop
    inspected = set(nul_paths(git(root, "diff", "--name-only", "--no-renames", "-z", left, full)))
    kept = set(still)
    for path in moved:
        if path in allowed or path in kept:
            continue
        if path not in based:
            return ("differs", full, path)
        # The base moved it too and HEAD holds the base's content: a commit of the
        # branch's own or a resolution after `sha` took the inspected change back.
        if path in inspected and path in own:
            return ("differs", full, path)
        if path in inspected and path in resolved:
            return ("resolved", full, path, resolved[path])
    return None
```

```ts
// commit-reads.ts: treesSince also gives `inspected`, the paths `git diff <left> <cleared>` names,
//   inspected: new Set(await pathsBetween(worktree, left, cleared, pathspecs))
// and pathsSinceCleared's last part becomes:
const takenBack = moved.flatMap((path): LapsedPath[] => {
  if (kept.has(path)) return [];
  if (!based.has(path)) return [{ path, on: "head" }];
  if (!inspected.has(path)) return [];
  if (own.has(path)) return [{ path, on: "head" }];
  const merge = resolved.get(path);
  return merge === undefined ? [] : [{ path, on: "resolution", merge }];
});
return [...unread.map(({ merge, why }): LapsedPath => ({ path: null, on: "unread", merge, why })), ...lapsed, ...takenBack];
```

```ts
// pr-check-gate.test.ts#MERGES, two rows beside the `-s ours` row
["a merge whose conflict in a file the branch changed is resolved to the base's side, with a run of the gate at the merge", ({ repo }) => {
  mergeMain(repo, (at) => write(at, "shared.txt", nine("one, on the base", "nine")), ["-X", "theirs"]);
  gatedAtHead(repo);
}, (gate, merge) => [ROUND_MERGE(merge, "shared.txt"), RESOLVED_AT("shared.txt", gate, merge)], (gate, merge) => RESOLVED_SAYS("shared.txt", gate, merge)],
["a commit of the branch's own that writes the base's coming change of a file after the inspection, then a merge git made of that change, with a run of the gate at the merge", ({ repo }) => {
  write(repo, "shared.txt", nine("one, on the base", "nine"));
  commitAll(repo, "fix: the base's line ahead of the base");
  mergeMain(repo, (at) => write(at, "shared.txt", nine("one, on the base", "nine")));
  gatedAtHead(repo);
}, (gate, merge, { repo }) => [ROUND_BEHIND(git(repo, "rev-parse", `${merge}^1`).trim(), "shared.txt"), LAPSED_AT("shared.txt", gate)], (gate) => CHANGED_AFTER("shared.txt", gate)],
```

The snippets do not cover the statements of the rule outside the code. The fix pass owes the docstrings and comments the search printed, and the three READMEs (contract rule 14). H2's third condition and the `## Rule changes` rows *cleared* of `docs/iadd.md` and `docs/iadd.ko.md` (`frame/design.md:112` and `frame/design.md:117`) are the framer's fold. Each must name the path the base moved where a commit of the branch's own or a resolution after the cleared commit took the inspected change back.

```iadd
verdict: fixed 6a740962
answer: Read against `frame/design.md` H2 as folded at `a04ccce0` and the code at `d189c561`, the finding held and was fixed to the fold, not to the snippet word for word. The check's `since_cleared` takes `inspected`, the paths `git diff <sha's fork> <sha>` names, and its last loop lapses a path of *moved* outside *still* that *based* holds only where *inspected* holds it too and a commit of the branch's own (`differs`) or a resolution (`resolved`, naming the merge) wrote it; the daemon's `commit-reads.ts#pathsSinceCleared` does the same through `treesSince` giving `left`, and its sentences are the existing ones. What the replaced condition handled, each kept or dropped: a path the base never moved lapses (kept, the `removed` and `-s ours` rows of the agreement case and `removed` in `commit-reads.test.ts`); a path the base moved where git's own merge gave the base's content keeps the inspection (kept, the clean-merge rows S1 and `clean` in `commit-reads.test.ts`); a path the base moved and a party wrote (dropped, the defect). Rows added, each seen red against the code at `a04ccce0` by `git stash push -- apps/desktop/src pr-check`: the resolution to the base's side and the commit of the branch's own that writes the base's coming change, both in `pr-check-gate.test.ts#MERGES`, and `theirs`, `taken-back` and `cherry` in `commit-reads.test.ts`; the cherry-pick of a file the inspected commit did not change keeps the inspection, in both. The agreement rows for a commit of the branch's own after the round write `padded` content, 62 lines at one counted path, which is past the bound of `Small change` (A15), so the check's round line carries its count sentence, and the row for a small commit before a resolution is S12's. Mutants, each one command of `agentic mutate`, all red: the check's `if path not in inspected` removed, `if path in own` removed, `if path in resolved` removed, `inspected = set(moved)` (the cherry-pick row), and the daemon's four counterparts in `commit-reads.ts` (4 red, 0 survived); none survived, so none is open. Statements: `git grep -n -F "base never moved"` after the last fix commit prints `README.md:56`, `chain_check.py:98`, `chain_check.py:1297`, `chain_check.py:2261`, `commit-reads.ts:500`, `commit-reads.test.ts:339`, `pr-check-gate.test.ts:204`, `pr-check/README.md:5` and the changelog's first bullet, each now stating both inputs (the fork's content where the base never moved the path, the base's content where it did and the inspected commit changed it); `README.ko.md:56` states it in Korean and was rewritten the same way. It still prints the frame's `## Removes` row (`frame/design.md:180`), which quotes the title of the case `commit-reads.test.ts#gives where a merge of the base after a cleared commit lapses its inspection, ...`, and plan row A4 (`frame/plan.md:22`), and the round's own lines: the title of that case changed, so the quoted coordinate in `## Removes` row 4 is the framer's to rename, and A4 states a rejected alternative that stands. `docs/iadd.md` and `docs/iadd.ko.md` print none; their `## Rule changes` rows are the settle's. Suites: `pnpm run typecheck` exit 0; the files `node scripts/tests-reading.mjs` prints for the changed paths and the files of the changed tests, run in the launcher with `OWLERY_BACKGROUND=1`: 14 files, 183 cases passed; `OWLERY_BACKGROUND=1 pnpm run test:app`: 23 files, 258 cases passed. No broad gate was run.
```

### 2. No case holds the check's answer for a merge whose remerge fails, the second half of S5

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/pr-check-gate.test.ts:146`, `pr-check/lib/merge_resolution.py:99`
evidence: executed `grep -n "remerge\|older-git\|older than 2.36\|unrecognized argument" apps/desktop/test/*.ts` and `git grep -n "merge_resolution" -- ':!agentory'` at `0da64f5c`; read `pr-check/lib/merge_resolution.py:92-115`, `apps/desktop/test/merge-resolution.test.ts:82-96`, `apps/desktop/test/pr-check-cases.ts:244`
```

Why it matters: S5 promises that a merge after the inspection whose resolution cannot be read lapses it and owes a round, "or the reading of its resolution fails". It also promises that each reader names the merge and why. Its *Verifiable how* names "the cases of the two resolution modules". Only the daemon's module has cases. The search for a failing remerge printed only `apps/desktop/test/merge-resolution.test.ts`. No test file names `pr-check/lib/merge_resolution.py`. The agreement case holds the check only for a merge of three parents, which returns before the remerge command runs. So `_failed` and the two `returncode` branches of `read` are held by no case. A change there that reads a failed command as an empty resolution keeps the inspection on a guess, which plan row A6 rejected, and nothing fails. This is the history that the *Operational impact* line on git older than 2.36 rests on. Phase 1's one mutant of the check's module tested only the count of parents (`trail/phases/phase-1.md`).

The check's helper passes `process.env.PATH` to the check (`pr-check-cases.ts:244`). So the stand-in git of `merge-resolution.test.ts:87`, put on `PATH`, reaches both readers in one row of the agreement case.

```ts
// pr-check-gate.test.ts: a case beside the agreement case; the file already imports execFileSync, mkdirSync, join and standIn
it("lapses the inspection and owes a round, in the check and in the daemon, after a merge whose remerge fails, as under a git older than 2.36, naming the merge and git's first line (S5)", async () => {
  const made = await clearedHistory();
  mergeMain(made.repo, (at) => write(at, "other.txt", "Another file\n"));
  gatedAtHead(made.repo);
  const merge = newestMerge(made.repo);
  const head = git(made.repo, "rev-parse", "HEAD").trim();
  // The folder the check's helper gives as HOME (`pr-check-cases.ts:117`); precondition: the case may write in it.
  const bin = join(made.base, "older-git");
  mkdirSync(bin);
  const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
  standIn(join(bin, "git"), [`for a in "$@"; do [ "$a" = "--remerge-diff" ] && { echo "fatal: unrecognized argument: --remerge-diff" >&2; exit 128; }; done`, `exec '${real}' "$@"`].join("\n"));
  const path = process.env.PATH;
  process.env.PATH = `${bin}:${path ?? ""}`;
  try {
    const why = "fatal: unrecognized argument: --remerge-diff";
    expect(await workItemInspection(made.item, head)).toEqual({ state: "lapsed", commit: made.gate, why: UNREAD_SAYS(made.gate, merge, why) });
    expect(stepOwed(await standingOf(made.repo, join(made.repo, "agentory/threads/1-x"), head, "main", "head")).is).toBe("round");
    const printed = check(made, "ready", false, false).output.split("\n").filter((said) => said.startsWith("agentory/threads/1-x/"));
    expect(printed).toEqual([ROUND_UNREAD(merge, why), UNREAD_AT(made.gate, merge, why)]);
  } finally {
    if (path === undefined) delete process.env.PATH;
    else process.env.PATH = path;
  }
});
```

The case is to be seen red with `if done.returncode:` in `merge_resolution.py#read` made to return `Reading((), None)`.

```iadd
verdict: fixed 6a740962
answer: The finding held: no case held the check's reading of a merge whose remerge fails, and `merge_resolution.py#read`'s `done.returncode` branch was held by none. The case is the one the round gave, with one change: the stand-in git is put ahead of the real one on the `PATH` for the daemon's reading and the check's run alike, in a `try` that restores `PATH`, and the expectations are the check's two lines (`ROUND_UNREAD`, `UNREAD_AT`), the daemon's sentence (`UNREAD_SAYS`) and the order's `round`. Red: with `return Reading((), _failed(done, COMMAND))` of `merge_resolution.py#read` made `return Reading((), None)`, run by `agentic mutate` over `test/pr-check-gate.test.ts`, the case failed on the check's printed lines, `expected [] to deeply equal [ ... ]`, and the other ten cases held; that is the finding's mutant, red, and none survived. It is a case beside the agreement case, not a row of its table, since the stand-in changes the environment of the whole run.
```

### 3. After a merge of three parents that leaves the tree as the gate read it, the daemon reads the inspection as cleared where the check lapses it

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/chain/step.ts:322`, `apps/desktop/src/daemon/chain/standing.ts:264`
evidence: read `apps/desktop/src/daemon/chain/standing.ts:262-264`, `apps/desktop/src/daemon/chain/step.ts:322`, `pr-check/skills/code-review/scripts/chain_check.py:1248-1251`
```

Why it matters: S5 and S8 promise that both readers lapse the inspection after a merge whose resolution cannot be read, with one answer. The daemon has a shortcut that skips the reading. `standing.ts:262` makes `inspected` the gate's commit where only closing records differ between it and the head. `standing.ts:264` then sets `sinceCleared` to `[]` where the cleared commit is `inspected`. `step.ts:322` reads `cleared === inspected` as kept before it looks at `sinceCleared`. So the daemon reads no merge after the cleared commit when the gate ran at that commit and the trees outside the closing records did not move. The check's `since_cleared` walks every commit after the cleared one and refuses at an unread merge (`chain_check.py:1248-1251`).

Here is a history that reaches it. The route takes no rounds, the gate ran at the cleared commit C, and a merge of three parents that changes no path follows C, such as an octopus merge of a base and a branch already merged. The daemon answers `cleared`, and the check fails `inspection` at `inspection.md`. Where a round record stands, the round that merge owes adds a record outside the closing records, so `inspected` moves off C and the two agree. The reach is narrow. The fix is still one line in each file.

```ts
// standing.ts:264: read the lapse at the cleared commit too, so a merge after it that cannot be read is seen
const sinceCleared = clearedCommit === null || gateCommit === null ? null : (await holdsCommit(worktree, head, clearedCommit)) ? await pathsSinceCleared(worktree, clearedCommit, head, against, from(directory)) : null;
// step.ts:322
const kept = cleared !== null && standing.sinceCleared !== null && standing.sinceCleared.every(({ path }) => path !== null && closingRecord(path, standing.directory));
```

This fix makes a cleared head pay a walk of the commits after C. That walk reads each commit's paths and remerges each merge. The fix pass owes the doc comment of `Standing.sinceCleared` ("None where it is `inspected`", `step.ts:143`). It also owes the cases of `apps/desktop/test/chain.test.ts` that build a cleared `Standing` with `sinceCleared` null and `clearedCommit` equal to `inspected`, which then need `sinceCleared: []`. It owes a row of the agreement case for the history above.

```iadd
verdict: fixed 6a740962
answer: The finding held. `standing.ts` no longer reads `sinceCleared` as `[]` where the cleared commit is `inspected`, and `step.ts#kept` no longer reads `cleared === inspected` as kept; the doc comment of `Standing.sinceCleared` says that a cleared head reads the commits after the cleared commit as any other head does, and the `Standing` literals of `chain.test.ts` that built a cleared head with `sinceCleared` null now give `[]`. The lines removed handled these inputs, each kept or dropped: a cleared head with nothing after the cleared commit (kept: `pathsSinceCleared` gives `[]`, held by `chain.test.ts` "is cleared at the gate's commit ..." and the agreement case's rows that answer cleared); a cleared commit followed by closing records alone (kept: the records are listed and `step.ts` leaves them out, held by `chain.test.ts` with `lapsedAt(...CLOSING)`); a merge after the cleared commit that cannot be read, which the shortcut hid (dropped, the defect, held by the new case in `pr-check-gate.test.ts` on the route `inspection`, seen red against `a04ccce0` as `expected { is: 'cleared', ... } to deeply equal { is: 'inspection', ... }`, and by the new `chain.test.ts` line with an `unread` entry, red the same way); and a cleared commit the head does not hold, where `sinceCleared` is null and the inspection is owed, which the shortcut kept as cleared (dropped: `inspected` is the gate's commit or a commit on the head's line, so a head that does not hold it reaches the shortcut in no history I built, and the check lapses it as `off`). The cost is a walk of the commits after the cleared commit at each read of a cleared head, which is the walk a lapsed head already pays. Mutants, each one command: `kept` with `cleared === inspected ||` put back, red in `chain.test.ts`; `clearedCommit === inspected ? [] :` put back in `standing.ts`, red in `pr-check-gate.test.ts`; none survived. The mutants of the pass's other units: 7 of the check in `chain_check.py` (the three conditions of the last loop, `inspected`, `merges_only` in `follows`, the re-walk and its guard in `records`) all red, 4 of `commit-reads.ts` all red, and one of `merge_resolution.py` red. S12 and the S6 rows: the agreement case's row for a small commit of one parent then a hand-resolved merge was seen red against the check at `d189c561`, where `follows` stops at the first commit and `records` skips the line (the row lacked the round line `the resolution of merge ... after it changed `x``); `follows(..., merges_only=True)` is called in `records` where the tail is small and the first answer is `after`, and the S6 rows hold commits at one counted path of 62 lines, past the bound of `Small change`, so both readers owe the round there (A15). On the real path, the check at `b60979ed`, `6ce447fb` and `5df4c8d0` in the phase-1 clone, with `--baseline 77c9999f` and the framer's payloads, printed what phase 2 recorded (exit 1 with the round line naming merge `b60979ed` and `apps/desktop/test/chain-gate.test.ts`, exit 1 with no round line, exit 0); the chain command built by `pnpm run build`, `owed` through the Electron, printed `"step":"round","round":3` at `b60979ed` and `"step":"cleared","round":3` at `5df4c8d0`; and the scratch repository of `test_tmp_resolution_probe.sh` printed round 2 for a conflict resolved by hand and the gate for a merge git made. Account of the read of the range: I ran `agentic range agentory/threads/1796195986-a-merge-of-the-release-branch-lapses-every-inspection --from a04ccce0 --out <scratch>/fix-1-range.txt`, which wrote 1768 lines, and the pass's own commits are the only ones after `a04ccce0`; I listed its files with `grep -n "^==>"`, read the changelog, plan and gaps sections whole, and read each changed line of the source and the check with `sed -n 67,460p <range> | grep -n "^[+-][^+-]"` and `sed -n 1039,1437p <range> | grep -n "^[+-][^+-]"`; I did not re-read the test hunks line by line, which are held by the runs above. Statements `git grep -n -F "base never moved"` prints are named under finding 1. Not verified and with whom: the broad gate and the repository-wide documents' leg (the orchestrator, `node scripts/gate.mjs`), and GitHub's own test merge (`frame/questions.md` Q1, the orchestrator).
```

## Confirmations

What matched: S1 and S2. A merge git made of a file both sides changed keeps the inspection and owes no round, in the check and in the daemon, and it owes the gate where no run follows it. This is the agreement case's rows at `apps/desktop/test/pr-check-gate.test.ts:130-135` and the S2 case at `apps/desktop/test/pr-check-gate.test.ts:190`, which the round ran green (`executed`, see `## Probes`). The probe's control history, a resolution writing content of its own, answered `resolved` in the check's inspection arm and `merge` in its rounds arm (`executed`).

What matched: S3 for a resolution that writes content of its own or keeps the branch's side, S4, S5 for a merge of three parents, and S6 as its row builds it. Each answer comes from both readers in one row of `apps/desktop/test/pr-check-gate.test.ts#MERGES`, which compares the daemon's sentence and step with the check's lines (`read`, and `executed` green). Finding 1 names the side of S3 and S6 that no row holds.

What matched: S7. The case at `apps/desktop/test/pr-check-gate.test.ts:199` builds GitHub's test merge with the base's tip as first parent and expects only the gate's line (`executed` green). The run on GitHub is `frame/questions.md` Q1, which `gaps.md` gives to the orchestrator.

What matched: S9 and H1's environment. `apps/desktop/src/daemon/merge-resolution.ts` sets `GIT_CONFIG_GLOBAL=/dev/null` and `GIT_CONFIG_NOSYSTEM=1` on both of its commands and on `resolutionDiff`, and the S9 case defines a merge driver in a global file only (`apps/desktop/test/merge-resolution.test.ts:98`, `read`, `executed` green). The check runs git as its other readers do, a choice the phase 1 record states and grounds on the runner's `safe.directory`. The frame's H1 asks the environment of the daemon alone, so this is no departure.

What matched: S10 and H4. `apps/desktop/src/daemon/build-stages.ts#roundStage` gives `round-commits.ts#roundChanges` where a merge follows the target, and the old two-tree diff otherwise. `roundChanges` takes `git log -p` over the commits of one parent that neither the target nor the shared commit holds, which prints no merge, then each readable resolution. The S10 case asserts that `base-only.txt` and its line are absent (`apps/desktop/test/round-commits.test.ts:112`, `read`, `executed` green). A merge that cannot be read is named with why and the instruction to read it with `git show -m`, as the fold at `0da64f5c` wrote into H4.

What matched: H3 in both readers. `chain_check.py#follows` reads a merge by its resolution and skips one whose paths all lie under the work item's directory. `chain/standing.ts` feeds `round-commits.ts#owingRound` into `Standing.resolved`, and `chain/step.ts:314` owes the round where it is not empty (`read`). The gate arm in the check (`follows` with pathspecs) and the daemon's `commit-reads.ts#pathsDroppedSince` read trees alone, as plan row A12 chose (`read`).

What matched: the subjects stand where *Scope* item 1 placed them. The reading of one merge is in `pr-check/lib/merge_resolution.py` and `apps/desktop/src/daemon/merge-resolution.ts`. `commit-reads.ts#writtenSince`, `round-commits.ts` and `chain_check.py#written_since` and `#follows` call it and repeat none of its logic (`read`).

What matched: the cost of a read. The daemon reads the inspection once for each move of a branch's head (`apps/desktop/src/daemon/daemon-reads.ts:228`) and the order once for each step of a run (`apps/desktop/src/daemon/daemon-chain-run.ts:286`). So a remerge for each merge after the last round's target, and for each merge after the cleared commit, is paid at those reads and not on a timer (`read`).

What matched: claimed in `frame/design.md` *Grounding* that no reader owed a round for a merge before this work. `chain_check.py#follows` at `e57c5483` listed commits with `--no-merges` (its line 1089), and the diff replaces that listing with `--parents` (`read`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide documents' leg and the typecheck at the head the inspection reads; the round ran three test files only (contract rule 2) | `gaps.md` `## Not verified`, row 1 | the orchestrator, by `node scripts/gate.mjs` once the rounds end |
| The check's answer at GitHub's own test merge | `frame/questions.md` Q1 | the orchestrator, from the first pull request into the release branch after this work and #579 merge |
| `OWLERY_BACKGROUND=1 pnpm run test:app` and the chain command's runs on the real path, which the phase records report and this round did not repeat | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | the orchestrator, by its runs on the real path |
| The phase records' mutation runs, carried as claims and not run again | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | the orchestrator, should a later round need them |

## Probes

| Command | Result |
|---|---|
| `PYTHONDONTWRITEBYTECODE=1 python3 test_tmp_resolution_sides.py` (round's scratch directory, the check of a clone at `0da64f5c`) | Three merges whose conflict at `shared.txt` was resolved by hand, each listed by the remerge command. Content of its own: `since_cleared` answered `resolved`, `follows` answered `merge`. The base's side: `since_cleared` answered `None`, `follows` answered `merge`. The branch's side: `since_cleared` answered `dropped`, `follows` answered `merge` |
| `PYTHONDONTWRITEBYTECODE=1 python3 test_tmp_own_takeback.py` (same place) | A commit of the branch's own after C wrote the base's line, then a merge git made: the remerge command listed nothing, `since_cleared` answered `None`, `follows` answered `after` at that commit and `shared.txt` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merge-resolution.test.ts test/round-commits.test.ts test/pr-check-gate.test.ts` in `apps/desktop` of the worktree at `0da64f5c` | exit 0: 3 files, 18 cases passed |
| `git grep -n -F "base never moved"` at `0da64f5c` | the statements finding 1 lists |
