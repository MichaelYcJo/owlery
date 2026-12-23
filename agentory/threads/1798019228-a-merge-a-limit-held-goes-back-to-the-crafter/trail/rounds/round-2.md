# Review round 2: 1798019228-a-merge-a-limit-held-goes-back-to-the-crafter

```aicd
target: 3270a529a, fixes fe66942d3..3270a529a
```

## Findings

### 1. A lock of the index that stands for a moment ends the rest for good, and the merge is left to the person though only the limit stopped the pass

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-merge-pass.ts:138`, `apps/desktop/src/daemon/daemon-merge-pass.ts:94`, `apps/desktop/src/daemon/daemon-chain-run.ts:283`, `docs/architecture.md`, `docs/architecture.ko.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_second.test.ts` with the case of the first row of *Probes*, and `git grep -n "no reset changes either\|한도가 다시 채워져도 둘 다\|merge was taken back" 3270a529a -- apps docs`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `runMergePass`, which the fix of round 1's first finding changed and which both findings share. The frame lets the chain stop in place of the rest where git refuses to take back a merge over an edited file. The fix stops it wherever a merge still stands under way after `git merge --abort`, whatever made the abort fail. The defect came from that wider condition.

`git merge --abort` also fails where another git holds `index.lock`. Owlery itself takes that lock: `git status` in `commit-reads.ts#uncommittedPaths` runs without `--no-optional-locks`, so it can write the refreshed index back. A person's editor or a `git status` in a terminal does the same. In the probe a lock stood for four seconds at the end of a pass that a limit ended. The chain stopped with "Unable to create … index.lock: File exists". After the lock had gone and the limit had reset, nothing started, and the pull request said that the merge is the person's. Before the fix the chain rested, and its start after the reset took the merge back. So this is the issue's own defect again, from a cause that is gone within seconds.

An error of git in `underWay` ends the rest in the same way, since it leaves `runMergePass` in place of the hold. That half was read and not run.

The sentence "since no reset changes either" stands in the docstring, in the comment and in both editions, and a lock breaks it. The docstring of `runChain` says that the chain rests where "the merge was taken back". A pass that aborted the merge itself and rewrote a commit breaks that, since the chain then stops.

The snippet reads the state that makes the refusal last: a file that differs from the index where the index differs from `HEAD`. Every other failure rests the chain, whose next start takes the merge back or is refused with git's words. The fix pass owes a case with a lock that goes.

```ts
/** Whether the worktree holds a file edited after it was staged, by a person's hand, a session's or git's own merge, over which git refuses to take a merge back. False where git cannot say, since the chain's next start asks again. */
async function editedPastIndex(worktree: string): Promise<boolean> {
  const printed = await git(worktree, ["--no-optional-locks", "status", "--porcelain=v1", "-z", "--no-renames", "--untracked-files=no"]).catch(() => "");
  return printed.split("\0").some((entry) => /^[MAT][MDT] /u.test(entry));
}

    if (error instanceof UsageHeld) {
      // A branch whose commit was rewritten, and a merge git will not take back over a file edited after it was staged, are the person's to put right, and no reset changes either, so the chain stops. A take-back that failed for another reason, such as a lock another git held, is asked again at the chain's next start, so the chain rests.
      const stays = judgment?.case === "under way" && (await underWay(item.worktree).catch(() => null)) === "a merge" && (await editedPastIndex(item.worktree));
      if (judgment !== null && (judgment.case === "rewritten" || stays)) throw new ChainStop(judgment.says);
      throw error;
    }
```

For both editions, the docstring and *Scope*, Out 3: "Where git refuses to take the merge back because a file was edited after it was staged, or the head no longer holds the head before the merge, the chain stops and says so in place of the rest, since no reset changes either. Where the take-back failed for another reason, the chain rests, and its next start takes the merge back." For `runChain`: "or rests it where a usage limit that names its reset time held or ended the pass, but for the two ends `runMergePass` stops it on".

```aicd
verdict: fixed 4b1d1f404
answer: The chain stops in place of the rest only where git refused the take-back over what the worktree holds, or the branch was rewritten, and a take-back that failed otherwise rests it. The snippet's reading of `git status` was replaced: on git 2.54.0 `git merge --abort` also refuses, with no line the snippet matches, over an untracked file at a path the merge or the pass deleted, over a file added with `--intent-to-add` and over a file only touched, and the snippet matches a file deleted from the worktree, over which git does not refuse. What tells them apart is the line git ends a refusal with, `fatal: Could not reset index file to revision`, which a lock does not give, so `afterMergePass` reads that line, under the C locale, into `refused`. The index is refreshed before each take-back, so a file only touched no longer keeps git from it. A second try after a wait was weighed and not taken, since a lock can outlast any wait and the two causes would still have to be told apart. Where git cannot say where the branch stands, the chain rests. The ends of `runMergePass` and the case of each: a merge made, a ruling, an answer with no merge, a session that failed with no answer and a stage held before its session, `daemon-merge-pass.test.ts`; a stop that is no stage's failure, a daemon that closed, a prompt not written, a limit with the merge taken back, with a rewritten branch, with a merge made and no account, with a loose change, with no merge and with a branch git cannot read, `merge-pass-stages.test.ts`; a limit with a refused take-back and with a lock, `daemon-merge-pass-left.test.ts`; a limit that names no reset, `daemon-merge-pass-limit.test.ts`. No mutant survived. The finding's command prints one line at HEAD, the Korean sentence, which now names what the worktree holds as the cause. cf8e8e6d5 words both editions, and a7f3b4167 adds the case of the refresh in `takeBackHanded`.
location: `apps/desktop/src/daemon/merge-pass-stages.ts`, `apps/desktop/src/daemon/daemon-merge-pass.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/take-base.ts`, `apps/desktop/src/daemon/worktree-git.ts`, `apps/desktop/test/daemon-merge-pass-left.test.ts`, `apps/desktop/test/daemon-merge-pass-limit.test.ts`, `apps/desktop/test/merge-pass-stages.test.ts`, `apps/desktop/test/merge-pass-world.ts`, `apps/desktop/test/take-base.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/changelog.md`
```

### 2. A base that moves destroys the resolution a person staged in the merge Owlery left them

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:435`, `apps/desktop/src/daemon/take-base.ts:159`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md:22`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_second.test.ts` with the case of the second row of *Probes*
```

Why it matters: where git refused the take-back, the chain is stopped, the pull request says "the merge of the base is yours", and *Scope*, Out 3 now says that the merge "stays under way for the person". The obvious act is to finish it in that worktree. Once the person has staged their resolution, git no longer refuses the abort. If the base then moves before their commit, the watch's next read asks for a start with no act of theirs. `beginChain` calls `takeBackHanded`, which reads the merge as Owlery's own by its message, and aborts it.

The probe did this. The person's text in `feature.txt` was replaced by the branch's, the worktree was clean, no merge stood under way, and nothing held a copy.

The take-back at a start is older than this work, and a pass that failed for another reason reaches the same state. This work now sends a pass that a limit ended there at once, and its frame promises the person that merge. A daemon that ended in the middle of a pass does not need the take-back at this place: `resumeCut` starts that chain and takes the merge back there. So a start the watch makes can leave a merge under way alone. The snippet was not run.

A person's own press of a start, with a staged resolution and no commit, still aborts it. That is an act of theirs, and the fix pass decides whether to refuse it as well.

The fix pass owes a case of the probe's state, and the sentence of the rule in both editions. The one that reads "A daemon that starts a chain on a merge under way that its hand-over started takes that merge back first" takes after it: "A start the watch makes for a moved base takes none back, since a person may be resolving it, and the pull request says that a merge stands under way."

```ts
// daemon-chain-start.ts, startBringUp, before beginChain, with underWay from "./worktree-stands"
    // A merge that still stands under way here is one git refused to take back, which the pull request told the person is theirs, so a read of the watch never aborts what they may have resolved since.
    if ((await underWay(held.item.worktree)) === "a merge") throw new Error("A merge stands under way in the worktree, so Owlery merges nothing into the branch. Finish the merge with a commit, or take it back with `git merge --abort`.");
```

```aicd
verdict: fixed 4b1d1f404
answer: `beginChain` takes back a merge the hand-over left under way only at a start after a rest (`startResting`) and at the start of a chain the daemon's end cut (`resumeCut`). Every other start, the watch's and a person's press among them, leaves it and is refused with a sentence that says how to finish it or take it back. The read stands in the worktree's turn, and not before `beginChain` as in the snippet, so no act of the person's falls between it and the start. No rule or case needed the press to take the merge back. While the chain rests on the limit, the sentence says that Owlery takes the merge back once the limit lets the chain go on, since the start after the rest does. One case of `daemon-merge-pass-left.test.ts` holds the press and the probe's state, and another the sentence during the rest. The first was red with the take-back given again to every start, to the press alone and to the watch alone, and the second with its sentence taken out. The start after a rest and the start of a cut chain were each red with their take-back taken out.
location: `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/test/daemon-merge-pass-left.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: in both states of the finding the chain stops at once with git's words and the pull request says that the merge is the person's, as the two cases of `apps/desktop/test/daemon-merge-pass-limit.test.ts` hold and this round's probe saw again. A pass whose merge git took back still rests, as the case of `apps/desktop/test/merge-pass-stages.test.ts` holds. After the person cleared the worktree and started the chain with the limit still holding, the chain rested again and the pull request carried H1. The new finding 1 is about what else the fix stops on.

```aicd
confirms: round-1#2
```
What holds: `mergeStage` leaves out each path inside the work item's directory (`apps/desktop/src/daemon/merge-pass-stages.ts:160`), so a person's notes there are not named. A person's file outside it is named as one that may be theirs, to leave as it stands, and `noChangeOutside` then stops the chain on it. A tracked file is to be undone and not removed. H3, both editions, the docstrings and the changelog say the same. How a real crafter follows the words is under *Not judged*.

```aicd
confirms: round-1#3
```
What holds: the Korean edition says a later read, and both editions say that a daemon started between the two runs holds the next one. The changelog and the docstring of `forgetsStart` follow.

What matched: whether the change does what the issue asks and what worked before still works, but for the two findings. The resolution of the merge of the base changed nothing by hand, since `git show --remerge-diff 3270a529a` prints nothing, and what the base brought, a pane's output, meets no unit of this work.

What matched: the fix touches the seam between the pass's judgment and the hold, and its close block names a break of each side with the case that turned red, so the round ran no break of its own.

Each item of `## Rule changes` was applied to the two documents as the base holds them. Each `from` stands there once, and the result is the text of the target in both editions.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is a candidate to judge.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the run of one work item's chain from its records until it rests; the fix changed one sentence of a docstring in it.

## Nits

| What differs | Location |
|---|---|
| Out 4 says that the merge is handed over at the watch's next read after the chain's start. The build and both editions say a later read, since another work item can hold the base's turn | `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md` *Scope* |
| A4 excepts a commit that adds a file at a path the ended pass left. Git refuses to begin the merge as well where the commit changes a tracked file the pass edited, which the rule in both editions covers | `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real crafter and a real proofer take the merge after the rest, and whether a real crafter leaves a person's file as the prompt says | `gaps.md` *Not verified* | the orchestrator, by `pnpm --filter @owlery/desktop run role:run:merge`, whose world holds no uncommitted file, so the second half needs one written into it |
| Whether the desktop suite, the repository-wide lint and the typecheck pass: `unverified` | the target | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_second.test.ts`, a pass a limit ended while `index.lock` stood, which went four seconds later | the chain stopped, since Owlery could not take the merge back: "Unable to create" the lock, "File exists"; after the lock had gone and the limit had reset, the chain still read `stopped`, the merge stood under way, the crafter had been handed the merge once, and the pull request said that it is the person's |
| the same run, a pass a limit ended on a resolution edited after it was staged; the person then wrote and staged their resolution, and the base gained a commit | after the next read `feature.txt` held the branch's text and not the person's, the worktree was clean and no merge stood under way |
| the same run, the person cleared the worktree and started the chain while the limit still held | the chain rested on the limit and the pull request carried H1; the case's own wait for a finished merge ran out, since the probe never moved the clock past the reset |
| a script that applies each item of `## Rule changes` to the documents at `3a665b1ea` | each of the 12 `from` texts found once, and both documents equal to the target's |
