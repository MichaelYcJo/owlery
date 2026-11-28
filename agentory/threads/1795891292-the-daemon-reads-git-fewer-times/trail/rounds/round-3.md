# Review round 3: 1795891292-the-daemon-reads-git-fewer-times

```iadd
target: a02b8c35 against origin/release/v0.2.2
```

This round reads the repair that the inspector's withheld verdict at `3ac031ba` asked for (`inspection.md`, its block at line 32). The code it reviews is `git diff 3ac031ba..a02b8c35` on the branch `perf/377-the-daemon-reads-git-fewer-times`. In `apps/`, `pr-check/` and `scripts/` that diff changes one case of `apps/desktop/test/worktrees.test.ts` (`fa1d5007`) and nothing else (`git diff --stat 3ac031ba a02b8c35 -- apps/ pr-check/ scripts/`, executed). It also holds `trail/phases/phase-1.md` (`da4cd8d3`), `gaps.md` (`05a2a70a`), the inspector's `inspection.md` (`7ed392ba`) and the orchestrator's fold of `frame/design.md:109` (`a02b8c35`). The round read the work item's records whole at `a02b8c35`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `inspection.md`, `trail/gate.md`, the three phase records, and rounds 1 and 2. No `pr.<lang>.md` stands, since `Commit and pull request language` is English, and no `agentory/parity.json` is declared. The base `origin/release/v0.2.2` stands at `0805e8de`, as it stood in rounds 1 and 2, and the range holds no merge.

The target is written `a02b8c35 against origin/release/v0.2.2`. The spawn offered `release/v0.2.2`, but no local branch of that name resolves in the worktree (`git rev-parse --verify --quiet release/v0.2.2`, exit 1), so the round names the base as round 1 did. The form `<sha>, fixes <a>..<b>` names a fix pass of a round's findings. These commits answer the inspection, which `skills/code-review/orchestration.md` says is no finding, so the round takes the finding form on the new range and holds its review to the diff above.

In this record, `<scratch>` means the scratchpad that `frame/design.md` *Grounding* names. `<round>` means `<scratch>/1795891292-the-daemon-reads-git-fewer-times/round-3`, and `<fix>` means `<scratch>/1795891292-the-daemon-reads-git-fewer-times/fix-inspection`, the fix pass's folder. `<round>/clone` is a `git clone --no-local` of the worktree, checked out at `a02b8c35`, and its two `node_modules` folders are links to the worktree's. Every run below ran there in `apps/desktop`, one command at a time, with one test file to a command, by `node scripts/test-in-electron.mjs` with the spawn's `ELECTRON_OVERRIDE_DIST_PATH`.

The round carried these facts from earlier records and did not re-establish them. The coordinate of the swap is `worktrees.ts:342`, from `inspection.md:13`. The fallback is what reads a branch that is gone, from `trail/phases/phase-1.md:12` and its *Seen red* row of the fallback removed. The other outputs of the fix pass in `<fix>` were read and not run again. Every verdict below is this round's own.

## Findings

### 1. The folded acceptance row says a base renamed is read through the fallback and `distanceBetween`, but `readBranches` reads it in its one process, as the base gone that the comparison case already holds

```iadd
severity: should
location: `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/design.md:109`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_base_renamed.test.ts` in `<round>/clone` at `a02b8c35` (`<round>/renamed.json`); executed `git grep -n -i -F "renamed" a02b8c35 -- agentory/threads/1795891292-the-daemon-reads-git-fewer-times` and `git grep -n -F "distanceBetween" a02b8c35 -- agentory/threads/1795891292-the-daemon-reads-git-fewer-times apps/desktop/measurements`; read `apps/desktop/src/daemon/worktrees.ts:287-292`, `:326-362`, `:912-925`, `apps/desktop/test/worktrees.test.ts:967-997`, `:1037-1057`, `frame/design.md:28`
```

Why it matters: the row's last sentence, which `a02b8c35` folded, reads "A base renamed is a state of `baseDistance`'s cases, whose read the fallback and `distanceBetween` keep". The inspector and the settle read this row to learn which case holds which state. The sentence sends them to the fallback, a path a renamed base does not take, and it leaves the state with no case of `readBranches` named. A reader who acts on it would look for a fallback case that holds a renamed base, find none, and could ask for a case the build does not need.

The grounds. `readBranches` names a base's refs only as patterns of its `for-each-ref`, and its atoms only name base commits and the branches (`worktrees.ts:330-333`). A pattern that matches nothing prints no line and does not fail the process (`frame/design.md:28`). So the fallback runs only where the process fails or a branch holds `)` (`worktrees.ts:331-346`), and a renamed base causes neither. In `baseDistance`'s case the base is renamed when the remote's `main` is renamed and a fetch prunes it (`worktrees.test.ts:986-989`). After that, the base's old name lists no ref, `baseRefIn` gives null (`worktrees.ts:287-292`), and `readBranches` gives a null distance at `:342` without starting `distanceBetween`. That is the input of the comparison case's ask `baseBranch: "gone"` (`worktrees.test.ts:1041`), which expects `distance: null` at `:1052` and compares it with `oneByOne` at `:1057`. The case's ask `origin/HEAD` (`:1040`) holds the remote's `HEAD` that `baseDistance`'s case then points at the new name (`:991-993`).

The probe showed it. A clone had a remote base `origin/main` and a local base `trunk`. The remote's `main` was renamed to `renamed` and pruned by `fetch --prune`, `origin/HEAD` was set to `renamed`, and `trunk` was renamed to `trunk-2`. `readBranches` then started one process, a `for-each-ref` with the two `%(ahead-behind:` atoms, and gave `distance: null` for both asks, equal to what `branchHead`, `newCommits` and `baseDistance` gave. Before the renames the same asks gave `{ ahead: 2, behind: 1 }` and `{ ahead: 2, behind: 3 }`. So a base renamed needs no case of `readBranches` that the build lacks. The comparison case's ask `gone` already holds the state on the path the read takes, and the row should say that.

The first `git grep` printed this line alone among the work item's records. The second printed it alone in the records and the measurements. Both searches are a sample under contract rules 12 and 19, since a statement in other words escapes them. Neither the case's name nor its comments at `worktrees.test.ts:1024-1036` say how a renamed base is read, so the snippet covers the row alone.

```markdown
| The read of the branches gives what the commands of today give | Given a repository with work items whose branches and bases stand in each state the cases of `newCommits`, `branchHead` and `baseDistance` read (a branch that moved, a local base and a remote's base each with ahead and behind that differ, a base that is a remote's `HEAD`, a base gone, which is also what a base renamed leaves, since its old name then lists no ref, a branch that names another, a remote base `origin/main` beside a local branch `origin/main/x`, since git refuses local branches `feat` and `feat/x` side by side, and two work items with different bases), when `readBranches` reads them, then each work item's head, count and distance equal what `branchHead`, `newCommits` and `baseDistance` give for it in that state. A branch gone is held by its own case of `readBranches`, through the fallback | a new case of `apps/desktop/test/worktrees.test.ts` that compares the two for each state, seen red with the reader's ahead and behind swapped, and again with its lines compared by prefix |
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: at `a02b8c35`, `frame/design.md:175` names `3e983ae4` as the commit whose `apps/`, `pr-check/` and `scripts/` are those of `c7e907cf`, and it names `c7e907cf` as the commit that closed phase 2. That matches phase 2's *Status* at `frame/plan.md:56` and `trail/phases/phase-3.md:11` (read). The diff of this round leaves the cell as `d5ab1baf` wrote it, and the inspector re-ran its check (`inspection.md:18`).

What matched: the comparison case now holds the order of ahead and behind by itself. Run alone at `a02b8c35` with `-t "as branchHead, newCommits and baseDistance give them, for a local base"`, it passed, with 1 case passed and 118 skipped (executed). With `worktrees.ts:342` made `{ ahead: baseLine.counts[at]!, behind: baseLine.counts[at + 1]! }` through the `Edit` tool and nothing else changed, the same command exited 1 at `worktrees.test.ts:1048`. It received `{ ahead: 3, behind: 2 }` where `{ ahead: 2, behind: 3 }` is expected for the local base `trunk` and for the branch `alias`, and `{ ahead: 2, behind: 1 }` where `{ ahead: 1, behind: 2 }` is expected for the remote's base (executed). The failing line is the expectation of the distances, which names the guard of the order. The source was then restored with `git checkout -- apps/desktop/src`, and `git status --short` showed only the two `node_modules` links. The setup in `fa1d5007` gives the case what the frame's row asks for. The remote's base `origin/main` stands two commits on from `start`, against `owlery/two` one commit on. The local base `trunk` stands three commits on, against `owlery/one` two commits on. So no distance has ahead equal to behind (read, `worktrees.test.ts:1026-1036`). The comment at `:1027` says this and claims nothing more.

What matched: `trail/phases/phase-1.md:71` and `:83` now state what happened at `6105b963` and at `fa1d5007`, and the round checked them. `git grep -n "readBranches(" 6105b963 -- apps/desktop/test/worktrees.test.ts` prints eight calls, in the six cases at lines 1063, 1083 to 1090, 1101, 1115, 1127 and 1150 (executed). The values at `:71` are those of `<fix>/mutate-swap.txt` and of this round's own run (read, executed). The rows at `:72`, `:76` and `:77` match `<fix>/mutate-prefix.txt`, `<fix>/mutate-head.txt` and `<fix>/mutate-branchofhead.txt`. Each of those outputs says it is red on the cases its row names, and only on them: one case, two cases and one case (read). The swap at `6105b963` was red on the one-process case alone, as `:71` says, because the four other cases that call `readBranches` read through the fallback. That is the gone-branch case, the pruned base commit, the `)` name and the old git (read, `worktrees.test.ts:1060-1140`; `inspection.md:13`).

What matched: the new row of `gaps.md` *Not verified* at line 13 says the pass changed one case and no code, ran `worktrees.test.ts` alone at `fa1d5007`, and typechecked that file alone. `git diff --stat 3ac031ba a02b8c35 -- apps/ pr-check/ scripts/` names that file alone (executed). `<fix>/file-run.txt` reads 119 cases passed. `<fix>/tsconfig.json` names `test/worktrees.test.ts` alone, and `<fix>/tsc.txt` is empty (read).

What matched: in the rest of the folded row, the states listed in parentheses each stand as an ask of the comparison case (`worktrees.test.ts:1037-1046`). The local base and the remote's base differ in ahead and behind, as the confirmation above shows. The sentence "A branch gone is held by its own case of `readBranches`, through the fallback" names the case at `worktrees.test.ts:1060`. Its branch `feat` is gone, so the atom `%(ahead-behind:refs/heads/feat)` fails the one process (`frame/design.md:28`), and the fallback's removal turned that case red (`trail/phases/phase-1.md:75`, read). The cell *Verifiable how*, seen red with the swap and with the prefix, now holds for both, by this round's run and by `<fix>/mutate-prefix.txt`.

The changed case covers a state its group did not cover before: a distance with ahead and behind unequal, on the one-process path, for a local base, a remote's base and a branch that names another. Of the other cases in the group, only *reads the branches of a repository's work items with one git process* (`worktrees.test.ts:1077`) also holds the order, and it holds it for one local base. The fix pass added no new case.

```iadd
verdict: fixed 85c2a9e2
location: `agentory/threads/1795891292-the-daemon-reads-git-fewer-times/frame/design.md:109`
answer: The orchestrator's `85c2a9e2` replaces the row with the one this finding gives: a base renamed stands beside a base gone in the states the comparison case reads, held by its `gone` ask in the one process with a `null` distance, and the sentence about the fallback and `distanceBetween` is gone. Only the work item's records change, so the inspector is the first reader of this fix.
```

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at `a02b8c35`, which no agent runs (contract rule 2). The runs above are `executed` and narrow, and the suite is `unverified` | `gaps.md` *Not verified*, line 13 | the orchestrator |
| The work item's code outside `git diff 3ac031ba..a02b8c35`, which rounds 1 and 2 reviewed and which this round did not review again, as the spawn scoped it | `trail/rounds/round-1.md`, `trail/rounds/round-2.md` | the inspector, at its next run |
| Q1, whether Owlery requires git 2.41 | `frame/questions.md`, Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/worktrees.test.ts -t "as branchHead, newCommits and baseDistance give them, for a local base"` at `a02b8c35` | exit 0, 1 passed and 118 skipped (`<round>/green.txt`) |
| the same command with `worktrees.ts:342` made `{ ahead: baseLine.counts[at]!, behind: baseLine.counts[at + 1]! }` | exit 1 at `worktrees.test.ts:1048`, three distances received with ahead and behind swapped (`<round>/swap.txt`). The source was then restored, and `git status --short` showed only the two `node_modules` links |
| `PROBE_OUT=<round>/renamed.json node scripts/test-in-electron.mjs test/test_tmp_base_renamed.test.ts`, a probe that renames a remote base and a local base and then calls `readBranches` inside `traced` | exit 0, 1 passed. One `for-each-ref` started, `distance: null` for both asks, equal to what `branchHead`, `newCommits` and `baseDistance` gave. Before the renames, `{ ahead: 2, behind: 1 }` and `{ ahead: 2, behind: 3 }` (`<round>/renamed.json`). The probe file stays in `<round>/clone`, under the round's scratch folder |
