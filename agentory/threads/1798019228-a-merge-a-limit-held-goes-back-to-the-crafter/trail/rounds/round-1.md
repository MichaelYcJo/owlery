# Review round 1: 1798019228-a-merge-a-limit-held-goes-back-to-the-crafter

```aicd
target: fe66942d3 against origin/release/next
```

## Findings

### 1. A limit that ends the pass while the crafter edits a file the merge staged leaves the merge under way, and the pull request says for the whole rest that the crafter will take it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-merge-pass.ts:134`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md:22`
evidence: executed `git merge --abort` in the four states of the first row of *Probes*, and `node scripts/test-in-electron.mjs test/test_tmp_limit.test.ts` with the case of its second row
```

Why it matters: `git merge --abort` refuses where a file differs from the index and the index differs from `HEAD`. Two ordinary states of a crafter in the middle of its work are that one:

- It staged a resolution and edited the file again.
- It edited, without staging anything, a file that the base changed and git merged by itself. A crafter that adds a case to an existing test file the base also changed does this.

A usage limit ends a session at an arbitrary moment, so it can meet either. `runMergePass` judges the branch, reads that Owlery could not take the merge back, and then drops that judgment, because `if (error instanceof UsageHeld) throw error;` throws the hold alone.

On a daemon, the probe showed what the person then gets. The chain rested on the limit with the merge still under way. The pull request said "The merge goes to the work item's crafter once the usage limit its chain waits for lets the chain go on." After the reset the chain stopped with "Owlery could not take back its merge of `origin/release/x` left under way in the worktree", and the crafter was never handed the merge again. So the person waits hours for something that cannot happen, and Owlery knew it when the pass ended.

`frame/design.md` *Scope*, Out 3 leaves the refused take-back out, with the first of the two states as its example. It says the next start is refused "today, whatever ended the pass". Two facts are missing there. The second state needs no staging. And H1, which this work adds, is false while such a merge stands. The fix below leaves the take-back itself out of the work, and only stops the chain at once with the reason, as it stops after every other pass. The attempt then stands, and the pull request carries the conflict sentence.

The same line drops the judgment `rewritten`. `docs/architecture.md` says the chain stops there and names the commit, "however its session ended". The snippet keeps that sentence true as well; this half was read and not run.

The fix pass owes a case for each of the two states in `apps/desktop/test/daemon-merge-pass-limit.test.ts`, the exception in the docstring of `runMergePass`, in both editions of the document's rule and in *Scope*, Out 3.

```ts
    // A merge git would not take back, and a branch whose commit was rewritten, are the person's to put right, and no reset changes either, so the chain stops on them and does not rest.
    if (error instanceof UsageHeld) {
      const stands = judgment?.case === "under way" && (await underWay(item.worktree).catch(() => "a merge")) === "a merge";
      if (judgment !== null && (stands || judgment.case === "rewritten")) throw new ChainStop(judgment.says);
      throw error;
    }
```

For `docs/architecture.md`, after "the chain rests on the limit in place of the stop": "Where git refuses to take the merge back, or the head no longer holds the head before the merge, the chain stops and says so in place of the rest." The Korean edition takes the same sentence in its place.

```aicd
verdict: fixed fd11ed47f
answer: Where a usage limit ended the pass, `runMergePass` now stops the chain with the judgment's sentence if git refused to take the merge back or if a commit of the branch was rewritten, and rests it otherwise. The snippet was taken but for its `.catch`: where git cannot say whether a merge is under way, its own words stop the chain. Two cases of `daemon-merge-pass-limit.test.ts` hold the two states of the refused take-back on a daemon, and one of `merge-pass-stages.test.ts` holds the rewritten branch, and that a merge git took back still rests the chain. The daemon cases were red with the stop on a merge still under way taken out, since the chain then rested on `usage`, and the other case was red with the stop on `rewritten` taken out, and again with a merge git took back judged as one it did not. The mutant that took out the stop on a merge still under way survived the run of `merge-pass-stages.test.ts` alone, and the two daemon cases turn that break red. The exception stands in the docstring of `runMergePass`, in that of `runChain`, in both editions of the rule, in *Scope*, Out 3 and in the changelog. Commit 2006bfb5c adds to the docstring of `runChain` and to the rule that a start is refused where git refuses the take-back.
location: `apps/desktop/src/daemon/daemon-merge-pass.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/test/daemon-merge-pass-limit.test.ts`, `apps/desktop/test/merge-pass-stages.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/changelog.md`
```

### 2. The prompt gives the crafter a person's uncommitted files as an earlier stage's draft, to commit or to remove

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-pass-stages.ts:108`, `apps/desktop/src/daemon/merge-pass-stages.ts:159`, `docs/architecture.md:574`, `docs/architecture.ko.md:574`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md:63`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_limit.test.ts` with the case of the third row of *Probes*, and `git grep -n -i "draft no party has read: read each\|commit or to remove\|commit it with its work or remove\|커밋하거나 지우게\|commit with the pass's work or to remove\|commits it or removes" fe66942d3 -- apps docs agentory`
```

Why it matters: `mergeStage` names every path the worktree held uncommitted, but for `decisions.md`, and the prompt says of all of them that an earlier stage left them. That is not known, and three cases break it.

- **A file in the work item's own directory, at the first pass, with no limit and no earlier stage.** `chain-start-refusal.ts#whyNoStart` lets a start go on with uncommitted files there. The probe wrote `my-notes.md` into that directory by hand, and the crafter was told to "commit it with your work" or "remove it". An uncommitted edit of `routing.md` or of a file of `frame/` reads the same. The same prompt also says "Write no file of" that directory, so its two instructions contradict each other. The reason it gives does not hold there either, since the chain stops only on a change outside the directory.
- **A file a person writes outside the directory while the chain rests.** `whyNoStart` lets every such file pass where the newest stage is a fix pass the limit ended (`chain-start-refusal.ts:164`). The person's file is then committed into the branch, or an untracked one is deleted with no copy left.
- **A tracked file the ended pass edited.** The fourth row of the first probe shows that such an edit outlives the take-back. "Remove it" then reads as deleting the file, where undoing the edit is meant. The prompts of the fix pass and of the build say "keep or undo each".

H3 fixes the words "a draft of an earlier stage" and "commit it with its work or remove it", so the frame's row changes with the build. What the change is for stays: a file outside the directory that would stop the chain is still named. A file the crafter leaves stops the chain with its path, which is the safe end for a person's work.

The command printed H3 and A8 of `frame/design.md`, the phase record, the changelog's bullet, the prompt and its docstring, the case of `apps/desktop/test/merge-pass-stages.test.ts` and the rule in both editions, beside `comment-send.ts` and its case, which are about another refusal. It is a sample, since a statement in other words escapes it. The fix pass owes each of them but the phase record.

```ts
// merge-pass-stages.ts, mergePrompt
    ...(given.drafts.length === 0 ? [] : ["These paths outside the work item's own directory held a change no commit holds before this merge began. An earlier stage of this chain may have left them, and so may the person, and no party has read them. Read each. Commit the change where it belongs to this merge, in the merge commit or in a commit after it, and undo it where it is plainly a stage's draft you do not keep. Leave any other as it stands, delete no file you cannot tell is a stage's, and name it in your final message: the chain then stops on it for the person.", ...given.drafts.map((path) => `- \`${path}\``), ""]),

// merge-pass-stages.ts, mergeStage, with inFolder from "./chain/step"; decisions.md stands in the directory, so its own filter goes
  return { prompt: mergePrompt({ worktree, directory, merge, sides, drafts: drafts.filter((path) => !inFolder(path, directory)).sort(), stopped }), merge };
```

For `docs/architecture.md`: "and the prompt names each file outside the work item's directory that no commit holds, such as one the ended pass left, for the crafter to commit or to undo where it is a stage's, and to leave where it may be the person's." The Korean edition takes the same sentence.

```aicd
verdict: fixed fd11ed47f
answer: The prompt says H3 as the frame now holds it, by the record's words, and names no path inside the work item's directory. The case of the prompt was red with the filter narrowed to `decisions.md` again, and red with `undo` changed back to `remove`. The docstrings of `mergePrompt`, `mergeStage` and `LeftMerge`, A8 and the first row of *Rule changes*, both editions of the rule and the changelog's bullet follow. The rule also says that the chain stops with git's words where git refuses to begin the merge over an uncommitted change, which is A4's state, and the changelog says it under *What stays*. The finding's command, run again at 2006bfb5c, prints `trail/phases/phase-1.md`, whose words of H3 are what the phase built at its own commit and HEAD holds others, and three lines of this record.
location: `apps/desktop/src/daemon/merge-pass-stages.ts`, `apps/desktop/test/merge-pass-stages.test.ts`, `apps/desktop/test/daemon-merge-pass-limit.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/changelog.md`
```

### 3. Two sentences of the document say more than the daemon does

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.ko.md:574`, `docs/architecture.md:177`, `docs/architecture.ko.md:177`
evidence: executed `git grep -n -o "감시의 다음 읽기가[^.]*\.\|a later read of the watch hands[^.]*\.\|the press ends with that run\.\|누름의 효력은 그 실행과 함께 끝납니다\." fe66942d3 -- docs`, and read `apps/desktop/src/daemon/daemon-bring-up.ts:139`, `apps/desktop/src/daemon/daemon-chain-stage.ts:93`
```

Why it matters: both sentences are rules an agent builds on, and each has a case that breaks it.

- The Korean edition says that after the chain has started again **the watch's next read** hands the merge over. The English edition says "a later read", which holds. The next read hands nothing over where another work item took the base's turn during the rest, which this work makes possible: `onTip` then answers with the sentence of the work item ahead.
- Both editions say that the chain's next run reads no hold either, whoever starts it. The press stands in the daemon's memory alone, as `pastHold` says and as H2 fixes. A daemon that starts again between the two runs has lost it, so the next run is held.

The command prints each of these sentences once in each edition that holds it. It is a sample, as a search on words is.

```text
docs/architecture.ko.md, the rule on the merge:
체인이 다시 시작한 뒤에는 감시의 이후 읽기가, head와 base의 커밋이 그대로여도 머지를 넘깁니다.

docs/architecture.md, *Reading usage limits*, after "and the press ends with that run":
The daemon keeps the press in memory alone, so one that starts again between the two runs holds the next run as any other.

docs/architecture.ko.md, 「사용량 읽기」, after "누름의 효력은 그 실행과 함께 끝납니다.":
데몬은 이 누름을 메모리에만 두므로, 두 실행 사이에 다시 시작한 데몬은 다음 실행을 여느 실행처럼 붙잡습니다.
```

```aicd
verdict: fixed fd11ed47f
answer: The Korean edition says a later read, and both editions say that the daemon keeps the press in memory alone. The same two statements stood in the changelog, which now says that the merge can wait for another work item of the base and that a daemon's start between the two runs ends the press, and in the docstring of `forgetsStart`, which now says a later read. The daemon's comment on `pastHold` already said that it stands in memory alone. Commit 2006bfb5c adds to both editions that the merge is handed over where it is still owed. The finding's command, run again at 2006bfb5c, prints the sentence on the press's end once in each edition, each followed by the new sentence, and the English sentence on a later read, which holds. The nit is answered too: *Rule changes* has a row for the list of when a work item frees its base's turn.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/src/daemon/daemon-bring-up.ts`, `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/changelog.md`
```

## Confirmations

What matched: the change does what the issue asks, but for the state of finding 1. A resting chain is handed no merge that needs the crafter (`apps/desktop/src/daemon/base-bring-up.ts:213`), and every start of a chain that rested forgets the attempt first (`apps/desktop/src/daemon/daemon-chain-start.ts:406`). The round read both with the code they call.

What matched: what worked before still works. A pass that fails for a reason that is no limit leaves the chain `stopped` and its attempt kept, and neither the hold's turn nor "Start now" starts a stopped chain, so no loop follows from one. After a limit, each new hand-over needs a start that the hold's turn or a person gives. Two hand-overs at once are refused by `chain-start-refusal.ts#whyNoStart`, which reads the running chains inside the worktree's turn. A daemon that starts again reads the rest from the store. A second account lets the chain go on through the same turn. Read at `apps/desktop/src/daemon/daemon-usage-hold.ts:171`, `apps/desktop/src/daemon/daemon-chain-start.ts:270` and `apps/desktop/src/daemon/daemon-bring-up.ts:114`.

What matched: one base's turn has one holder, since `BaseTurns` keeps one id for each base. A read of a resting work item frees it, and where two work items rest on one account's limit, each frees it at its own read, so neither keeps the other out. Read at `apps/desktop/src/daemon/base-bring-up.ts:170` and `apps/desktop/src/daemon/daemon-bring-up.ts:138`.

What matched: the tests protect the change. Each seam the diff touches has a break in `trail/phases/phase-1.md` whose replaced text is the seam and whose command runs the cases that cross it, so the round ran no break of its own.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the run of one work item's chain from its records until it rests; the seven lines it gained read the drafts before the merge and end the press, and the decision on the press stands in `apps/desktop/src/daemon/usage-hold.ts`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is a candidate to judge.

The comment on `startPastHold` in `apps/desktop/src/shared/protocol.ts` is true as it stands, and an edit of it does select the `screenshots` entry of `Check inputs`, as `gaps.md` says. Leaving it is no finding. The sentence the build added to the rule on the base's tip, on a read that finds the merge waiting for the usage limit, holds in both editions.

Of `apps/desktop/test/role-session-merge.test.ts`, the round read what the change could make fail on the real path. The value the case writes is replaced by no session's, since the adapter drops each `limit` event, and nothing but a person's press refreshes an account's values. Two things can still end the run for a reason that is not the change's. Where the login is really at its limit, the session fails and its value is dropped, so the chain reads `stopped` and not a rest. And the case waits for the rest, for H1 and for the end of the route with the suite's bound for a state, which a loaded machine can pass.

## Nits

| What differs | Location |
|---|---|
| The row on when a merge is tried again does not name the change of the list of when a work item frees its base's turn, which the build wrote into both editions of the same rule | `agentory/threads/1798019228-a-merge-a-limit-held-goes-back-to-the-crafter/frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real crafter and a real proofer take the merge after the rest | `gaps.md` *Not verified* | the orchestrator, by `pnpm --filter @owlery/desktop run role:run:merge` |
| Whether the desktop suite, the repository-wide lint and the typecheck pass: `unverified` | the target | the orchestrator, by the broad run |
| Whether it is accepted that a base which gains, during the rest, a file at a path of the ended pass's draft stops the chain after the reset, with git's words, and leaves the merge to the person. A4 says the crafter is handed the commit the base then holds. The fourth row of *Probes* shows it. Nothing is lost and the chain says why, and the round found it too rare to call a finding | `frame/design.md` *User scenarios & acceptance*, A4 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git merge --abort` in a scratch repository, after a merge that stopped in conflict at one file and merged another by itself, in four states | exit 0 with the conflicted file edited and not staged; exit 128, "Entry 'feature.txt' not uptodate. Cannot merge.", with a resolution staged and edited again; exit 128, "Entry 'shared.test.txt' not uptodate. Cannot merge.", with a file the base changed edited and not staged; exit 0 with a file the base did not change edited, whose edit stayed |
| `node scripts/test-in-electron.mjs test/test_tmp_limit.test.ts`, a pass that staged `feature.txt`, edited it again and was ended by a limit | the chain rested on `usage` with the merge under way and the pull request carried H1; after the reset the chain stopped, since Owlery could not take back its merge, and the crafter had been handed the merge once |
| the same run, a file `my-notes.md` written by hand into the work item's directory before the first pass | the crafter's first prompt named it under "An earlier stage left these paths uncommitted" |
| the same run, a pass that left `meeting.txt` and a base that gained `meeting.txt` during the rest | after the reset the chain stopped with "The following untracked working tree files would be overwritten by merge", and the pull request said that the merge is the person's |
