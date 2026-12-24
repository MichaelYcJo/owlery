# Review round 1: 1798075788-a-shared-commit-lapses-a-cleared-inspection

```aicd
target: 92290a546 against origin/release/next
```

`<scratch>` is this round's scratch directory. Its probes ran the target's `commit-reads.ts` and `shared-state.ts`, bundled, and the target's `chain_check.py`, on real git 2.54.0.

## Findings

### 1. In a repository that git trusts only by the person's own `safe.directory`, the daemon finds no shared commit, and an inspection stands over a dropped change of the base

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/shared-state.ts:79`, `apps/desktop/src/daemon/shared-state.ts:52`, `apps/desktop/test/shared-state.test.ts:127`
evidence: executed `HOME=<scratch>/home2 GIT_TEST_ASSUME_DIFFERENT_OWNER=1 node daemon.mjs o.jsonl`, with `<scratch>/home2/.gitconfig` holding `safe.directory = *`, against the target and against `origin/release/next`; and `pathsDroppedSince` over the same history
```

Why it matters: this happens with one shared commit, where row N3 of `frame/design.md` promises the answers of today.

`sharedState` runs `git merge-base --all` under `MERGE_ENV`, which takes the person's global configuration away. Git reads `safe.directory` from that configuration and the system's alone. So in a repository whose folder another user owns, such as one on an external volume, which the person has trusted with `git config --global --add safe.directory`, `git merge-base` exits 128 with "detected dubious ownership". `sharedState` reads every failure as "the two share none". Before this work the same question ran under the daemon's own environment and was answered.

The probe's history has one shared commit. The base changes `k` after the cleared commit, and the branch merges the base with `-s ours`.

| Reader | Answer |
|---|---|
| the daemon at the base of this branch | lapsed: the merge's resolution cannot be read, and the base's `k` changed |
| the daemon at the target | the inspection stands, with no path |
| the pull request check at the target | lapsed: the base's `k` changed |

`treesSince` returns early where it finds no shared commit, so the merge whose resolution cannot be read is not listed either. Three other answers fall with it:

- `pathsDroppedSince` gave `k` before and gives nothing now, so the broad gate's older run holds over the drop.
- `runnerChanges` returns at its first line, so the inspector's prompt names no change of a workflow (read, `apps/desktop/src/daemon/test-runner-changes.ts:48`).
- `runnerBrought` gives null, so a name in `Test runner` that a merge brought lapses nothing (read, line 80).

Where the route has review rounds, the merge that cannot be read still owes one. Where it has none, nothing in the daemon's order asks for a new inspection.

No configuration changes what `merge-base` prints, so it can run under the daemon's own environment, and only the merge and its commit need `MERGE_ENV`. The replaced line handled no shared commit, one, more than one, and a name that is no commit, and the snippet keeps each. With this change the probe gave the unread merge and `k` again. The fix pass owes a case beside the one at line 127 of the test file: `GIT_TEST_ASSUME_DIFFERENT_OWNER=1`, a global configuration that trusts the folder, and the one shared commit as the answer.

```ts
import { BRANCH_OUTPUT_BYTES, gitIn } from "./worktree-git";

// in `sharedState`: asked under the daemon's own environment, since git reads `safe.directory` from the person's configuration, and no setting changes the answer.
const asked = await gitIn(worktree, ["merge-base", "--all", one, other]);
const commits = asked.failed ? [] : [...asked.printed].sort();
```

```aicd
verdict: fixed d38589190
answer: `git merge-base` runs under the daemon's own environment, and a merge git refuses gives the shared commits with no state, never none shared.
```

### 2. A person's own attributes file changes the daemon's merge of the shared commits, so the daemon says the inspection stands where the check says it lapsed

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/merge-resolution.ts:26`, `apps/desktop/src/daemon/shared-state.ts:13`, `apps/desktop/test/shared-state.test.ts:127`
evidence: executed `HOME=<scratch>/home node daemon.mjs u.jsonl`, with `<scratch>/home/.config/git/attributes` holding `f merge=union`, and the check over the same histories; `git grep -n -E "merge driver|merge\.\*" -- apps/desktop/src/daemon/shared-state.ts apps/desktop/src/daemon/merge-resolution.ts docs/aicd.md docs/aicd.ko.md`
```

Why it matters: H1 says the daemon and the check have to give one answer.

`RESOLUTION_ENV` takes away git's global and system configuration files. Git reads a person's attributes from `~/.config/git/attributes` even when no configuration file names it, and `union` is a driver git holds itself, so no configuration has to define it. The merge then ends with no conflict and with both sides' lines. The pull request's runner has no such file.

In the probe, the shared commits conflict in one line of `f`, the base resolves it by keeping both lines, and the branch's merge keeps its own line. The check says the inspection lapsed at `f`. Without the attributes file the daemon says the same in all four histories. With it, the daemon says the inspection stands in three of the four.

The sentence at `shared-state.ts:13`, that a merge driver of the person's own "changes nothing of it", is false there. So are the same sentences the search printed at `merge-resolution.ts:12`, in `docs/aicd.md` and in `docs/aicd.ko.md`, which stood before this work. The change below makes all of them hold, because `merge-drops.ts`, `merge-resolution.ts` and `shared-state.ts` share the constant. The search is on the sentence's words and is a sample.

Run on the probe's shared commits, the two added variables gave the conflict at `f` again. An attributes file or a `merge.*` setting inside the clone's own `.git` folder still counts, and this does not reach it. The fix pass owes a case with such an attributes file.

```ts
/** The environment git reads a resolution under, on top of the daemon's own: no global and no system configuration file, and no attributes file of the person's or the system's, which git reads from `$XDG_CONFIG_HOME/git/attributes` where no configuration names one. */
export const RESOLUTION_ENV = { GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1", GIT_ATTR_NOSYSTEM: "1", XDG_CONFIG_HOME: "/dev/null" } as const;
```

```aicd
verdict: fixed f85a9da24
answer: the shared environment takes away the attributes files of the person and of the machine.
```

### 3. An inspection stands after the branch's own commit moves a submodule that `.gitmodules` marks `ignore = all`

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/commit-reads.ts:420`, `apps/desktop/src/daemon/commit-reads.ts:230`, `apps/desktop/src/daemon/commit-reads.ts:249`, `apps/desktop/src/daemon/commit-reads.ts:433`, `apps/desktop/src/daemon/round-commits.ts:71`, `pr-check/skills/code-review/scripts/chain_check.py:1347`, `pr-check/skills/code-review/scripts/chain_check.py:1181`, `pr-check/skills/code-review/scripts/chain_check.py:1101`, `pr-check/skills/code-review/scripts/chain_check.py:2218`
evidence: executed `python3 -B test_tmp_special.py` (history `sub-ignore`), `node daemon.mjs sp.jsonl`, `chain_check.follows` over it, and `git diff`, `git diff-tree` and `git log` at that commit with and without `--ignore-submodules=none`
```

Why it matters: this is a second history, beside #1948, in which an inspection stands where it must lapse. It stood before this work, and this work does not change it.

`.gitmodules` in the tree can hold `ignore = all` for a submodule. `git diff`, `git diff-tree` and `git log` then print nothing for a commit that moves the submodule's pointer. In the probe the branch's own commit after the cleared one moved the pointer. The daemon gave no path. The check's inspection arm and its rounds arm each gave none. The gate's arm compares trees with the same `git diff`, so it should miss it too (read). A branch can add that setting itself. A submodule without it lapses as it must, in both readers.

`--ignore-submodules=none` printed the pointer in all three commands. `merge_resolution.py` and `merge-resolution.ts` pass it for this reason. The places above are the readers of a lapse, a round and a gate's input that this round found by listing the `diff`, `diff-tree` and `log` calls of the three files, and the check's other `diff` calls in `since_cleared` and `dropped_unmerged` need it as well. A deferral to an issue would fit, since the defect is older than this work.

```ts
return nulPaths(await git(worktree, ["diff", "--ignore-submodules=none", "--name-only", "--no-renames", "-z", from, to, ...(pathspecs.length === 0 ? [] : ["--", ...pathspecs])], BRANCH_OUTPUT_BYTES));
```

```aicd
verdict: deferred #783
answer: the miss is older than this work, and #783 holds it with the readers this round listed.
```

### 4. No case holds what the inspector's prompt names of a workflow or of `Test runner` where the shared commits conflict

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/test-runner-changes.ts:50`, `apps/desktop/src/daemon/test-runner-changes.ts:54`, `apps/desktop/test/chain-test-runner.test.ts`
evidence: executed in the clone, with line 50 reading `shared.commits.slice(0, 1)` and line 54 ending `.slice(0, 0)`, `node scripts/test-in-electron.mjs test/chain-test-runner.test.ts test/test-runner.test.ts`
```

Why it matters: the change gives `runnerChanges` two new behaviours. Where the shared commits conflict at `config.json` or git cannot merge them, it reads the branch against each of them, "so a change against any of them is named". It also names a workflow path at which their merge conflicts. The inspector judges from these lines whether the branch weakened the check that runs the suite.

With both behaviours taken out at once, all 28 cases of the two files passed. The build's mutation run of this file broke `settledAt` and `runnerBrought`, and neither of these lines. The two missing cases can stand on the file's own `sharing` world:

```ts
// 1. Shared commits that conflict at `config.json` (the `clash` of the case above), where the branch differs from
//    only the second of them by id: `runnerChanges(repo, CONFIG, "HEAD", "main")` names the key's change.
//    It takes both orders of the two ids, as `built` of `pr-check-shared-commits.test.ts` orders them.
// 2. Shared commits that add one workflow file with two contents, a binary one so git writes one side whole,
//    where the branch holds that side: `runnerChanges(...).workflows` names the file.
```

```aicd
verdict: fixed 803852f4e
answer: two cases, each in both orders of the two ids.
```

## Confirmations

What matched: the change does what #1907 asks. In histories where a second branch's commit reached the base by a merge commit, both readers keep the cleared inspection, and a path the base moved lapses it: 800 histories made at random around two branches that hold one commit, 528 of them with more than one shared commit and 105 with a conflict between those, and the handmade ones under `## Probes`. The daemon's own merge of the second work item (S4) was read in `apps/desktop/test/daemon-shared-commit.test.ts` and not run again.

What matched: what worked before still works with one shared commit. The daemon's list was the same at the base and at the target in all 1786 such histories of the first random set. Finding 1 is the exception, and it needs a repository another user owns.

What matched: the tests protect the seams of the four walks and of both readers. The build's claims in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` hold those breaks. Finding 4 names the one seam no claim held and no case holds.

What matched: the two readers named the same first path, or none, in each of the 2600 random histories. They hold renames, deletions, mode changes, binary files, reverts, conflicts resolved to either side, and up to three shared commits.

What matched: no miss beside #1948 and finding 3 came out of the random histories. A script listed each path that the pull request changes at the head and did not change when it was inspected, in each of the 2600 histories where the inspection stood. It found 61. At 18 the branch had taken a shared commit back before its inspection, which is #1948. At 42 the base had brought the path under a new name while a file of the inspected tree was gone, as where git's merge carries the branch's edit to the base's new name. At 1 the head held the base's own content.

What matched: the walks that leave out what the base's name holds hide no commit a round owes. With one shared commit the commits left out are the same as before, whether the name is behind, was moved back or is the branch's own remote-tracking name, since a commit both names hold is one their shared commits hold. A name moved back leaves out fewer, which owes more. With more than one, what is newly left out stands in the base, as in the check's walk (read: `commit-reads.ts:247`, `round-commits.ts:33`, `chain_check.py:1160`).

What matched: with one shared commit a reading of a lapse starts 7 git processes at the base and at the target. With two at the cleared commit it starts 11 in place of 7, wrote one loose object at the first reading, and none at the second.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so neither leaves one to judge.

One conflict falls outside the sentence that both readers read each conflicting path as moved: where one shared commit adds the file `p` and the other the folder `p/`, git names `p~<commit>` as the conflict, and neither `p` nor `p/x` counts. In the probe the inspection stood, and the pull request's change at both paths was the one the inspector had seen, so nothing was let through.

Each sentence of `pr.md` holds at the target but "With one shared newest commit, both readers answer as before", which finding 1 breaks for the daemon and whose fix makes it hold. The same sentence stands in `changelog.md` *What stays*.

## Nits

| What differs | Location |
|---|---|
| Rows S1 and S2 name `pr-check-gate.test.ts` as the file of their cases, and the cases of S1 to L6, N1 and N2 stand in `pr-check-shared-commits.test.ts` | `agentory/threads/1798075788-a-shared-commit-lapses-a-cleared-inspection/frame/design.md` *User scenarios & acceptance* |
| The *Verified by* cells of both phases name `pr-check-gate.test.ts` for the same cases | `agentory/threads/1798075788-a-shared-commit-lapses-a-cleared-inspection/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether another version of git on the pull request's runner merges the shared commits as this machine's 2.54.0 does | `pr-check/lib/shared_state.py` | the orchestrator, by the check's result on the pull request |
| Whether a submodule that is checked out in the daemon's worktree and absent on the runner gives the two readers different merges of a moved pointer. The probes held pointers alone | `apps/desktop/src/daemon/shared-state.ts:59` | the orchestrator, with finding 3 |

## Probes

| Command | Result |
|---|---|
| `python3 -B test_tmp_fuzz.py` over seeds 0 to 1799, then `node daemon.mjs` and `node daemon-old.mjs` | 1800 histories, 14 with more than one shared commit; the check and the daemon agreed in each; the daemon at the base and at the target agreed in all 1786 with one |
| `python3 -B test_tmp_multi.py` over seeds 0 to 799, then `node daemon.mjs` | 800 histories, 528 with more than one shared commit, 105 with conflicts; the check and the daemon agreed in each |
| `python3 -B test_tmp_special.py`, then `node daemon.mjs sp.jsonl` | a mode change, a rename, a submodule pointer and a rename to two names lapse where the merge drops the base's side; a rename in one shared commit with an edit in the other stands; shared commits of unrelated roots give no merge, and a merge with `-s ours` lapses there at the base's path; `ignore = all` hides the pointer (finding 3) |
| `python3 -B test_tmp_attr.py`, then `node daemon.mjs u.jsonl` with and without a person's attributes file | the readers part in three of four histories with it, and in none without it (finding 2) |
| `python3 -B test_tmp_owner.py`, then the daemon under `GIT_TEST_ASSUME_DIFFERENT_OWNER=1` | the target says the inspection stands, the base says it lapsed; the target with finding 1's fix says it lapsed |
| `python3 -B cost.py` | 7 processes at the base and at the target with one shared commit; 7 and 11 with two; one loose object more after the first reading, none more after the second |
| the break of finding 4 in the clone | no case failed |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root "$PWD"` | exit 0; it names the records not yet written |
