# Review round 3: 1798019228-a-merge-a-limit-held-goes-back-to-the-crafter

```aicd
target: 57cbf865b, fixes 3270a529a..57cbf865b
```

## Findings

### 1. The refused start tells the person to run `git merge --abort` in the state where git has just refused that command

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:310`, `apps/desktop/test/daemon-merge-pass-left.test.ts:38`
evidence: executed `git merge --abort` in a scratch repository, in the states of the first two rows of *Probes*, and `git grep -n "merge --abort" 57cbf865b -- docs apps`
regression: round-2#2
```

Why it matters: the unit is `ChainStartSubject.takeBackHanded`, which the fix of round 2's second finding changed. This is the second finding of that chain, not the third.

The new sentence reads "Finish it with a commit, or take it back with `git merge --abort`, and the chain can start again." It is most often read after a limit ended a pass and git refused Owlery's own `git merge --abort`, since that refusal is what stops the chain. A person who takes the second way there runs the same command on the same files and gets the same refusal: "Entry 'feature.txt' not uptodate. Cannot merge." The first way holds, so the person is not stuck.

`git add` of the file git names makes the abort succeed. The probe saw this for a file edited after it was staged, for a file git merged by itself and a hand edited, and for a file removed from the index and written again. In the last state `git add --update` is not enough, so the sentence speaks of each file git names.

The case's constant `YOURS` holds the sentence and changes with it. Neither edition of the rule quotes the command, so neither changes. The snippet was not run as code; its commands were.

```ts
"Finish it with a commit, or take it back with `git merge --abort`, and the chain can start again. Where git refuses to take it back over a file, run `git add` on each file it names first."
```

```aicd
verdict: fixed 297cc266e
answer: The sentence takes the record's wording: where git refuses the take-back over a file, it tells the person to run `git add` on each file git names first. The case's constant changed with it, and the case failed with the new sentence in the code and the old one in the case, then passed.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `runMergePass` stops in place of the rest only for a rewritten branch and for a take-back git refused over what the worktree holds (`apps/desktop/src/daemon/daemon-merge-pass.ts:144`). `afterMergePass` reads the second from git's own line under the C locale (`apps/desktop/src/daemon/merge-pass-stages.ts:239`). In the probe git ended each refusal over a file with that line, and gave another under a held lock. The finding's command was not run again, since its probe file is gone; the case of a lock in `daemon-merge-pass-left.test.ts` holds the same state and was read. No finding is open in `runMergePass`, so the chain from round 1's first finding ends at its second.

Another spelling of git's line would leave `refused` false. The chain would then rest, and the start after the rest would be refused with git's words and stop it. So the error is on the safe side: the pull request would say, until the reset, that the merge goes back to the crafter, and nothing the person wrote would be lost.

The refresh before each take-back can fail, as it did under a held lock with exit 128, and its result is not read; the abort after it then decides. It takes the index's lock for the time of the refresh and writes back only what git keeps of each file's state on the disk. It changes no content and no staged change a person sees.

```aicd
confirms: round-2#2
```
What holds: `beginChain` takes a merge back only where `takesBack` is given, which `startResting` and `resumeCut` alone do. A read of the watch and a person's press of a start leave the merge and are refused (`apps/desktop/src/daemon/daemon-chain-start.ts:307`). The case of `daemon-merge-pass-left.test.ts` holds the press and the moved base with the person's resolution staged; it was read and not run.

What matched: each refused start tells the right one of its two states. While the chain rests on the limit, Owlery does take the merge back at the start after the rest, with no act of the person's. In every other state the merge is the person's, and once it is committed or taken back a later read or a press starts the chain. The one fault is the command of finding 1.

What matched: "Start now" during the rest still takes the merge back, a staged resolution with it, and the words before that press are enough. The state needs a take-back that failed on something that passed, such as a lock, and a person who resolves the merge although the pull request says that it goes back to the crafter. Both editions and the changelog say that the start after the rest takes it back. The start at the reset does the same with no press, so a warning at the press alone would not guard the resolution.

What matched: each changed sentence of both editions, the changelog, the frame and the docstrings was read against the code, and none but the sentence of finding 1 was found false. The two nits of round 2 are corrected. The merge of the base changed nothing by hand, since `git show --remerge-diff 9bf6f72cd` prints nothing.

Each item of `## Rule changes` was applied to the two documents as `633f055f8` holds them. Each `from` stands there once, and the result is the target's text in both editions.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is a candidate to judge.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts`, 986 lines, still holds the run of one work item's chain from its records until it rests; the fixes changed a docstring in it.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a git other than 2.54.0 ends the refusal with the same line. Only that version is on the shell's path here | `apps/desktop/src/daemon/merge-pass-stages.ts:239` | the orchestrator, where another version is at hand; the paragraph on another spelling under *Confirmations* says what the code does then |
| Whether a real crafter and a real proofer take the merge after the rest, and whether a real crafter leaves a person's file as the prompt says | `gaps.md` *Not verified* | the orchestrator, by `pnpm --filter @owlery/desktop run role:run:merge` |
| Whether the desktop suite, the repository-wide lint and the typecheck pass: `unverified` | the target | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `git merge --abort` with a staged file edited again, and with a file git merged by itself edited | exit 128 in both, "Entry … not uptodate. Cannot merge.", then `fatal: Could not reset index file to revision 'HEAD'.`; exit 0 after `git add --update` |
| `git merge --abort` with a file removed from the index and written again | exit 128, "Untracked working tree file … would be overwritten by merge.", with the same last line; still 128 after `git add --update`, and 0 after `git add` of the named file |
| `git merge --abort` and `git update-index -q --refresh` while `index.lock` stood | exit 128 each; the abort printed "Unable to create … index.lock: File exists" and no line about the index file's reset |
| a script that applies each item of `## Rule changes` to the documents at `633f055f8` | each of the 12 `from` texts found once, and both documents equal to the target's |
