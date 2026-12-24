# Review round 2: 1798075788-a-shared-commit-lapses-a-cleared-inspection

```aicd
target: 597a2c7b3, fixes 92290a546..597a2c7b3
```

`<scratch>` is this round's scratch directory. The probe scripts of round 1 ran again against the target's code, on real git 2.54.0. The issue, the frame and the records this range did not change are carried from round 1's reading.

## Findings

### 1. The comment on `git merge-base` says no setting changes its answer, and one does

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/shared-state.ts:81`
evidence: executed `git merge-base --all f main` and `git -c core.useReplaceRefs=false merge-base --all f main` in a repository with a `git replace --graft` of one commit; and `git grep -n -F 'no setting' -- apps/desktop/src/daemon/shared-state.ts pr-check docs/aicd.md`
regression: round-1#1
recurs: round-1#1
```

Why it matters: `sharedState` gained this comment in `d38589190`. The frame says nothing of where the question runs, the fix moved it to the daemon's own environment, and the false half of the sentence came from the snippet of round 1. The two commands above printed two different commits. So the ground the comment gives for reading `merge-base` under the person's configuration does not hold in every case, and a later reader would lean on it to move another read there.

The behaviour is right as it stands: the daemon's other reads of commits run under the same configuration, so they and this one agree. Only the sentence needs a change. The search printed this place and one unrelated line of `pr-check/lib/config.py`, and it is a sample.

```ts
  // Asked under the daemon's own environment, which holds the person's `safe.directory`: a refusal here would read as two names that share nothing. No setting of a merge and no attributes file changes which commits git prints, and one that does, as `core.useReplaceRefs`, changes the daemon's other reads of commits alike.
```

```aicd
verdict: fixed 2f5809007
answer: the comment names what changes the answer and what does not. `8a1929395` was the first try, and the inspection found it false.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: in a repository only the person's `safe.directory` trusts, the probe's history lapses again, at the unread merge and at `k`, as it did at the base of the branch. In 800 random histories read that way, the daemon never said an inspection stands where the check says it lapsed. In all 245 with one shared commit its list equals the one the daemon gave before this work. `merge-base` put back under `MERGE_ENV` fails the new case of `shared-state.test.ts`.

```aicd
confirms: round-1#2
```
What holds: with the attributes file in the home folder, and again where `XDG_CONFIG_HOME` names it, the daemon and the check name the same path in all four histories of round 1. In the 800 random histories, with `* merge=union` in the person's file, the daemon's whole list equals its list without the file, and its first path equals the check's. The daemon from before this work differed from the check in 115 of them. Each of the two variables taken out alone fails a case.

```aicd
confirms: round-1#4
```
What holds: reading only the first of the shared commits, only the last, or leaving out the conflicting workflow paths each fails one of the two new cases of `chain-test-runner.test.ts`.

Finding 3 of round 1 stands deferred to #783, whose comment of 2026-12-24 names the files and the arms that need the flag.

What matched: each git command of this reading errs toward a new inspection, or as it did before.

| Command | Environment | Where git refuses |
|---|---|---|
| `merge-base --all` | the daemon's own | read as no shared commit, as before this work. A folder no configuration trusts is refused here, and every other read of the daemon there is refused too |
| `merge-tree`, `commit-tree` | no global or system configuration, no attributes file but the repository's | the shared commits with no state, so each path that differs and each one a merge may have dropped lapses |
| `show --remerge-diff`, `rev-list --parents` for a resolution | the same | a merge that cannot be read, which lapses the inspection and owes a round |

What matched: the other modules that share the constant keep their answers. `merge-drops.ts` read a merge under the person's attributes file, and in a folder only the person trusts it gives git's refusal as why, as it did before the two variables (its commands are read in `merge-drops.ts:70`).

What matched: an attributes file that the repository's own configuration names, by a full path or by `~`, still counts, and the two readers then part in three of round 1's four histories. The comments, `changelog.md` and the pull request check's docstrings say so, and the runner's clone holds no such configuration.

One effect follows from finding 2's fix with one shared commit. Where a person's attributes file ends a conflict while the daemon merges the base, the daemon now reads that merge as resolved by a party, so the inspection lapses. The check said so already, and the daemon alone let it stand. `changelog.md` *What stays* and `pr.md` name the exception.

Each sentence of `pr.md` and of `changelog.md` holds at the target.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so neither leaves one to judge.

## Nits

| What differs | Location |
|---|---|
| H1 says the daemon merges with no global and no system configuration of git, and does not say that it also takes no attributes file of the person's or the machine's | `agentory/threads/1798075788-a-shared-commit-lapses-a-cleared-inspection/frame/design.md` *Data & interfaces* |
| N3 says the answers with one shared commit are those of today, and a merge the person's attributes file touched is now an exception, as `pr.md` says | `agentory/threads/1798075788-a-shared-commit-lapses-a-cleared-inspection/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether another version of git on the pull request's runner merges the shared commits as this machine's 2.54.0 does | `pr-check/lib/shared_state.py` | the orchestrator, by the check's result on the pull request |
| Whether a submodule that is checked out in the daemon's worktree and absent on the runner gives the two readers different merges of a moved pointer | `apps/desktop/src/daemon/shared-state.ts:64` | the orchestrator, with #783 |

## Probes

| Command | Result |
|---|---|
| `python3 -B test_tmp_multi.py` over seeds 2000 to 2799, then `node daemon.mjs` plain, with the attributes file, and in an untrusted folder | 800 histories, 555 with more than one shared commit, 100 with a conflict; plain and with the file, the check and the daemon agreed in each; in the untrusted folder the daemon lapsed in 315 where the check stands, and in none the reverse |
| `node daemon.mjs o.jsonl` under `GIT_TEST_ASSUME_DIFFERENT_OWNER=1`; `node daemon.mjs u.jsonl` with the file by `HOME`, by `XDG_CONFIG_HOME` and by the repository's `core.attributesFile` | lapsed; the same as the check by the first two, parted in three of four by the third |
| a base merged under the person's `merge=union`, one shared commit, read by both daemons and the check | the daemon before this work stands; the target and the check say the merge's resolution changed `f` |
| `python3 brk.py`, six breaks in the clone, one at a time: `shared.commits.slice(0, 1)`, `.slice(-1)`, no conflicting workflow path, `merge-base` under `MERGE_ENV`, no `XDG_CONFIG_HOME`, no `GIT_ATTR_NOSYSTEM` | each failed the case named for it |
| the two `merge-base` commands of finding 1 | two different commits |
