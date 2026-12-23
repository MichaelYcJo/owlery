# Review round 1: 1798062722-checks-that-never-come-free-the-bases-turn

```aicd
target: 64349391f against origin/release/next
```

The change does what the issue asks. What is left is one policy sentence the change makes false, one sentence a person can be shown that is not true, texts that lack the addition, one record that contradicts itself, and two calls no case holds. Paths below that open with `frame/` stand in the work item's directory.

## Findings

### 1. The architecture document still says that no merge reads what GitHub says of a pull request's merge

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:562`, `docs/architecture.ko.md:562`, `apps/desktop/test/daemon-bring-up.test.ts:448`, `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md:66`
evidence: executed `git grep -n -i -e 'no merge reads' -e '어떤 머지도 그것을 읽지' -- docs apps/desktop/src apps/desktop/test`
```

Why it matters: the rule that opens "A person's press of \"Merge\" in a work item's view" ends by saying that `mergeable` and `mergeStateStatus` are stored for the window "and no merge reads" them. `apps/desktop/src/daemon/chain/pull-request.ts:180` now reads both for the delegated merge. The change corrected the same sentence in `apps/desktop/src/shared/protocol-github.ts:257` and not in the document that outranks it, so the merged tree breaks its own policy clause. The next work on `mergeOwed` would be told to take the read out.

The command printed the two editions, the comment of one case, and `docs/architecture.md:529`, which speaks of the fast checks and stays. It is a search on words, so a statement of the fact in other words escapes it. `frame/design.md` *Rule changes* owes an item for each edition.

```text
docs/architecture.md, in place of "which the window says beside the button and no merge reads.":
which the window says beside the button. The press reads neither, and the merge Owlery makes for a work item reads from them only whether the pull request conflicts with its base, where GitHub lists no check that merge needs.

docs/architecture.ko.md, in place of "창은 그것을 단추 옆에서 말하며 어떤 머지도 그것을 읽지 않습니다.":
창은 그것을 단추 옆에서 말합니다. 누름은 그것을 읽지 않고, Owlery가 작업을 위해 하는 머지는 그 머지에 필요한 검사가 GitHub의 목록에 없을 때 PR이 base와 충돌하는지만 거기서 읽습니다.

apps/desktop/test/daemon-bring-up.test.ts:448, in place of "GitHub's word on the merge, which no merge reads, tells":
GitHub's word on the merge, which decides nothing here since the check passed, tells
```

```aicd
verdict: fixed d96d6e03a
answer: Both editions say that the press reads neither field, and that Owlery's own merge reads from them only whether the pull request conflicts, where GitHub does not list a check that merge needs. The proposed words said "lists no check", which reads as an empty list, and S2 has other checks listed. The case's comment takes the proposed words. The evidence command still prints `docs/architecture.md:529`, which speaks of the fast checks and stays. A search of `docs` and `apps/desktop/src` for `mergeable`, `mergeState` and "merge state" found no other sentence that states the old fact. The items of `frame/design.md` *Rule changes* are the orchestrator's.
```

### 2. A pull request that nobody waits behind says that the turn went on to the others that wait for it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/base-bring-up.ts:196`, `apps/desktop/src/daemon/base-bring-up.ts:182`, `apps/desktop/test/base-bring-up.test.ts:156`, `apps/desktop/test/daemon-stage-turn.test.ts:254`, `apps/desktop/test/daemon-stage-turn.test.ts:355`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_turn.test.ts`, the case "a lone holder after six hours"
```

Why it matters: `holderRead` passes a holder over after six hours of running checks whether or not another work item asked for the turn, which is what H2 of `frame/design.md` decides. The sentence is the same as in the other two ways. A probe with one work item of the base, and no other, gave its pull request "that turn went on from this one to the others that wait for it". A person with one work item is told that others passed it. The sentence is true for `none` and `unanswered`, which need an ask.

Words that hold in every case are the smaller fix, since H2 can then stay as it is. Freeing the turn of a lone holder costs nothing.

```ts
/** The sentence of a pull request whose work item its base's turn passed over, after its hold (S10 of #1903). It says nothing of who waits, since six hours of running checks free the turn whether or not another work item waits. */
export function passedOverSays(base: string, why: PassedWhy): string {
  return `Owlery brings one work item of ${base} up to its tip at a time, and it no longer holds that turn for this one, because ${PASSED_SAYS[why]}. Another work item that waits can take the turn, and Owlery goes on reading this pull request.`;
}
```

The fix owes the same words to the text at `apps/desktop/test/base-bring-up.test.ts:155` and `:156`. The two cases that look for "went on" (`apps/desktop/test/daemon-stage-turn.test.ts:254` and `:355`) assert that it is absent, so they would pass for nothing: they should look for "no longer holds that turn". S10 of `frame/design.md`, `changelog.md:10` and `pr.md:9` say that the turn went on, and take the new words too.

```aicd
verdict: fixed d96d6e03a
answer: The sentence changed and H2 did not. A lone holder that gives its turn up loses nothing, and a condition on who waits would keep the turn from a work item that comes to wait later for one more read. The sentence now says that this work item no longer holds the turn, and why. The proposed "Another work item that waits can take the turn" was left out, since it is false while a third work item holds the turn. The case that opens "is said to hold the turn no longer" has one work item of the base and pins the whole text. It and the text's case are red with `base-bring-up.ts` at 1ff419b8c. The two cases that look for the sentence's absence look for "no longer holds that turn", and each is red with its guard broken. `changelog.md` and both editions take the new fact. S10 of `frame/design.md` and `pr.md` are handed to the orchestrator as a patch.
location: `apps/desktop/test/base-turn-reads.test.ts`, `apps/desktop/src/daemon/base-bring-up.ts`, `apps/desktop/test/base-bring-up.test.ts`, `apps/desktop/test/daemon-stage-turn.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. The rule leaves out a read that ends the passed-over sentence, and a run that has listed no check

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:592`, `docs/architecture.ko.md:592`, `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md:72`, `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md:82`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_turn.test.ts`, the case "a read that cannot judge the merge ends the sentence"; read `apps/desktop/src/daemon/daemon-bring-up.ts:209`, `apps/desktop/src/daemon/daemon-pull-request.ts:685`, `apps/desktop/src/daemon/head-runs.ts:78`
```

Why it matters: the rule lists when the sentence goes, and the list reads as whole.

- **It lacks a read that cannot judge the merge.** Where the worktree's folder or the branch is gone, the records name no one directory, or an error ends the reads of the clone, `mergeRead` tells `onRead` `given: false`, and `clears` drops the sentence. The probe printed the bare hold after such a read. The rule names these states among the ends of the turn and not among the ends of the sentence.
- **It gives no end for a holder that lists no check while a workflow run of its head has not ended.** The two-read end excludes that state, and the six hours speak of "checks that a read finds still running" alone. The code counts such a run, and a list of runs it could not read, towards the six hours, as H1, H2 and S5 say. A reader of the rule finds a turn still kept with no end, which is the defect of the issue.

```text
docs/architecture.md, in place of "Checks that a read finds still running six hours after the first read that found them so at the same head end it too.":
Checks that a read finds still running six hours after the first read that found them so at the same head end it too, and a workflow run that has not ended while no check is listed, or a list of runs that could not be read, counts as checks that run.

docs/architecture.md, in place of "It says so until a read finds its checks passed or failed, its inspection no longer cleared or its merge no longer Owlery's, its chain stops,":
It says so until a read finds its checks passed or failed, its inspection no longer cleared or its merge no longer Owlery's, or cannot judge its merge from the clone, its chain stops,

docs/architecture.ko.md, after the sentence that ends "검사가 끝나지 않았으면 차례가 끝납니다.":
검사가 목록에 없는데 끝나지 않은 워크플로 실행이 있거나 실행 목록을 읽지 못했으면, 도는 검사로 셉니다.

docs/architecture.ko.md, in place of "또는 머지가 더는 Owlery의 일이 아님을 읽거나, 체인이 멈추거나,":
또는 머지가 더는 Owlery의 일이 아님을 읽거나, 읽기가 저장소에서 머지를 판단하지 못하거나, 체인이 멈추거나,
```

The `to` of each edition's item in `frame/design.md` *Rule changes* quotes these sentences and takes the same words.

```aicd
verdict: fixed d96d6e03a
answer: Both editions name a merge that cannot be judged from the clone among the ends of the sentence, and say that where no check is listed, an unended workflow run and a list of runs Owlery could not read count as a check that runs. The list of ends was read from `clears`, `heldAfter` and `takes` of `daemon-bring-up.ts`, which gave one more: another pull request in place of the one passed over. The sentence that opens the two rules said only that the checks do not come, and now names both rules. The items of `frame/design.md` *Rule changes* are the orchestrator's.
```

### 4. Comments that list who frees a turn, what is read and what `held` holds do not name the addition

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/base-bring-up.ts:98`, `apps/desktop/src/daemon/base-bring-up.ts:248`, `apps/desktop/src/daemon/base-bring-up.ts:6`, `apps/desktop/src/daemon/daemon-bring-up.ts:23`, `apps/desktop/src/daemon/daemon-bring-up.ts:80`, `apps/desktop/src/shared/protocol-github.ts:137`, `apps/desktop/src/renderer/view/facts.ts:235`
evidence: executed `grep -n -e 'or null where the turn' -e 'Who takes a turn' -e 'its checks do not come' -e 'until .clears. drops' -e 'PullRequest.held' apps/desktop/src/daemon/base-bring-up.ts apps/desktop/src/daemon/daemon-bring-up.ts apps/desktop/src/renderer/view/facts.ts`; read `apps/desktop/src/shared/protocol-github.ts:137`
```

Why it matters: the next agent that changes the turn works from these comments, and each is wrong in a case the change adds.

- `TurnHolder.read` is null "where the turn is judged at another work item's read". `onUnanswered` and `heldAfter` now pass null at the holder's own read.
- `BaseTurns` says that when a turn is freed is `turnFreed`'s. `holderRead` frees it too.
- The openings of `base-bring-up.ts` and `daemon-bring-up.ts` name checks that do not come or do not end, and not a pull request GitHub does not answer for.
- The comment on `passed` says that the pull request says so "until `clears` drops it". `takes` and `heldAfter` drop it as well.
- `PullRequest.held`, in the protocol and in the window's facts, is why the pull request did not merge or why GitHub refused. It can now also hold the passed-over sentence, after that or alone.

The list was made by reading each comment of the files the diff changes, and the uses of `held` in the window. It is a sample for the rest of the tree.

```text
base-bring-up.ts, TurnHolder:
`read`, what a read of the watch just found of it, or null where the turn is judged from the store alone: at another work item's read, at a read of its own that GitHub did not answer, and as its pull request is stored.

base-bring-up.ts, BaseTurns:
(`daemon-bring-up.ts#BringUpSubject`, `takesAtStage`, `turnFreed`, `holderRead`)

base-bring-up.ts, the opening:
when the reads of a holder whose checks do not come or do not end, or for which GitHub does not answer, pass it over,

daemon-bring-up.ts, the opening:
since its checks do not come or do not end, or GitHub does not answer for it

daemon-bring-up.ts, passed:
its pull request says so until `clears`, `takes` or `heldAfter` drops it.

protocol-github.ts, held, after "or why GitHub refused the merge,":
and after it, or alone, that its base's turn passed the work item over (`daemon/base-bring-up.ts#passedOverSays`),

facts.ts, held, after "or why its merge did not go through,":
and after it, or alone, that its base's turn passed the work item over,
```

```aicd
verdict: fixed d96d6e03a
answer: Each comment named takes the addition. `TurnHolder.read` also names another work item's stage, where `ahead` passes null. A search of `apps/desktop/src` for `BringUpSubject`, `BaseTurns`, `TurnRead`, the two files' names and `held` found one more, the comment on `PullRequestUses.bringUp`, which left out a call GitHub did not answer and the sentence after the hold. That search is a sample, and what it does not reach is a comment that names none of these. The comments on `mergeRead` in `daemon-pull-request.ts` repeated the text of `TurnRead` and now cite it, so the file stands at 989 lines. Of the evidence command's words, "its checks do not come" and `PullRequest.held` still print, each now with the addition beside it, and so do the first two lines of the comments on `TurnHolder` and `BaseTurns`, whose next lines hold it.
location: `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/base-bring-up.ts`, `apps/desktop/src/daemon/daemon-bring-up.ts`, `apps/desktop/src/shared/protocol-github.ts`, `apps/desktop/src/renderer/view/facts.ts`
```

### 5. No case fails where the holder's reads that ask GitHub for the merge count nothing, or ask for the runs of another commit

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-stage-turn.test.ts:336`, `apps/desktop/test/daemon-stage-turn.test.ts:292`, `apps/desktop/src/daemon/daemon-pull-request.ts:727`, `apps/desktop/src/daemon/daemon-pull-request.ts:712`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace 'owing.tip === true ? null : at);' 'owing.tip === true ? null : null);' --replace 'args), viewed.head) };' 'args), "0") };' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts test/daemon-merge-pass.test.ts test/daemon-bring-up.test.ts --bail 1'"`
```

Why it matters: both breaks survived, and each brings a state of the issue back or ends a turn that should stay.

- **The second call of `onRead`.** A pull request GitHub still calls conflicting, with no check and a head that holds the base's tip (S3), goes on to the reads of GitHub and is held on the missing check there. Only that call counts the read. With it broken the holder keeps the turn for good.
- **The commit whose runs are read.** The stand-in answers for any commit. With another one asked for, GitHub lists no run, so the turn goes on while a run of the real head is under way (S5).

The two edits below, in cases that stand, made both breaks fail and pass at the target.

```ts
// In the case "stays the holder's at a read with no check that hands it the merge of the base", in place of the line that unsets `conflicting-`:
    // GitHub still calls the merged head conflicting, so each read below goes on to the base's tip, which that head holds.

// At the end of the case "is kept while a workflow run of the holder's head that listed no check has not ended":
    expect(s.gh.calls()).toContain(`${basename(s.a.worktree)} api repos/{owner}/{repo}/actions/runs?head_sha=${s.at.a}&per_page=100`);
```

```aicd
verdict: fixed d96d6e03a
answer: Both edits are in. The case of S1 and H1 leaves the pull request conflicting after the merged head is pushed, so its later reads go through the second call of `onRead`. The case of S5 asks that the call for the runs names the holder's head. The two breaks the finding names are red, 2 of 2, each on the case written for it: the first fails on the missing sentence at the second read, the second on the missing call.
location: `apps/desktop/test/daemon-stage-turn.test.ts`
```

### 6. H1 counts a read that the build and the rule text do not count

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md:62`
evidence: read `apps/desktop/src/daemon/daemon-pull-request.ts:727`, `apps/desktop/src/daemon/daemon-bring-up.ts:209`, `docs/architecture.md:592`
```

Why it matters: H1 frees the turn at any second read with no check and no unended run. The build leaves out a read that hands the merge of the base over, and the rule text of the same file says that such a read "counts towards neither end". The two statements of one fact disagree, and H1 is the one the target contradicts. The build is right: counted, a holder would be named as passed over at the read that brings it up. An inspector who holds the build to H1 would refuse it.

```text
Added to H1, before "Any other read of the holder starts the count again.":
A read whose merge is held on the base's tip counts for nothing, since the bring-up follows it in the same turn of the base, and takes the turn anew or frees it.
```

```aicd
verdict: fixed b4603011e
answer: The build stands and the frame changed. H1 says that a read whose merge is held on the base's tip counts for nothing, and names the read that starts the count again, one that finds the checks running or counts as one. H2 says that an unanswered read leaves the row standing, that a read which finds no check and no unended run ends it, and that it holds whether or not another work item asked. S10 says that the work item no longer holds the turn.
```

## Confirmations

What matched: the change does what the issue asks. A holder in conflict with no check has the merge of the base handed over (`apps/desktop/src/daemon/chain/pull-request.ts:187`), and the other states end by the two reads or the six hours, read in the code with the daemon cases that hold each.

What matched: what worked before still works. Nothing merges that could not merge before: a missing check is kept in `missing`, which holds after the tip and before the only answer that owes a merge, whatever the reads give (`apps/desktop/src/daemon/chain/pull-request.ts:207`). A pull request in conflict whose checks passed earlier takes the path it took.

What matched: the tests protect the change, except where finding 5 says so.

The orders the round walked, and what it found:

- **Two work items passed over in turn.** The first asks for the turn as the second did, and each stands passed over with its own sentence until it takes a turn. A turn is freed for its holder alone, since `frees` names the work item, and freeing it again does nothing.
- **A waiting work item whose own read fails.** It asks for nothing, so the holder keeps the turn, and nobody could have used it. Its first answered read asks, and the holder's next read passes it over.
- **A new head between two reads that find no check.** The count is not tied to a head, so a hand-pushed commit that leaves the inspection cleared can be passed over at its first read. A push by the chain's stage starts the reads from none. This is the early end that a `chosen` row of `frame/plan.md` accepts, at the cost of one more bring-up.
- **A clock set back.** The six hours then last longer by the jump, and a new head or a read that finds nothing running ends that. It is H2's own "by the machine's clock", and the watch's waits stand on the same clock. A sleep of the machine counts, which is right for a check on GitHub.
- **`UNKNOWN`** holds before any read of GitHub, and the next read judges again.
- **A stale `CONFLICTING` after a push** starts nothing where the head holds the tip, seen with the edit of finding 5. Each hand-over needs a commit of the base the head lacks, and `tried` refuses a second start at the same head and commit, so a series of merges ends with the base's own commits.
- **The sentence after its reason is gone.** It stays while checks that came late still run. It speaks of the past there and holds, but for finding 2.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's reads of a pull request and the merge around them, and the change adds only the calls that tell the bring-up what a read found, whose rule, memory and sentence stand in the bring-up's two files. It has four lines left, so the next work that adds to it has to move a part out.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so there was no case to judge.

## Nits

| What differs | Location |
|---|---|
| The body says that once its checks have passed the work item "then waits for the turn as any other does". Where its head holds the base's tip it merges and waits for nothing, as `changelog.md` has it | `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/pr.md:9` |
| H2 says "the first read in the row" and not that an unanswered read leaves the row standing and one with nothing running ends it, which the rule text says | `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether GitHub itself lists no check for a pull request in conflict and the hand-over then starts, since every run used a stand-in | `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/questions.md` Q2 | the owner |
| The full suite, the repository-wide lint and the typecheck | `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_turn.test.ts`, one file of four cases on `BringUpSubject` and `holderRead` | A lone holder after six hours carried the sentence that names others that wait. Two reads with no check at two heads passed the holder over. With the clock set back by 100 hours after the first read, the holder was passed over 106 hours after the jump and not before. Two work items passed over in turn each carried the sentence, and a read that could not judge the merge took it off the first |
| `agentic mutate` of finding 5, on the three files of daemon cases | 2 mutants, 0 red, 2 survived: no case failed |
| The same two mutants with the two edits of finding 5 in place, `test/daemon-stage-turn.test.ts -t "S1, H1\|S5"` | The cases passed with no break, and 2 mutants, 2 red |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | One line, `apps/desktop/src/daemon/daemon-pull-request.ts` at 996 lines, 989 at the merge base |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root>`, `<root>` being the repository's path | Exit 0, and it named only the round, gate and inspection records still to come |
