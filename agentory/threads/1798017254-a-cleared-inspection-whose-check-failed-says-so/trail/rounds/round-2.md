# Review round 2: 1798017254-a-cleared-inspection-whose-check-failed-says-so

```aicd
target: b5eeb6a87, fixes d14a7a46d..b5eeb6a87
```

## Findings

### 1. A waiting run that the cut list does not hold still reads as failed, with one other failure and a large workflow

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/view/inspection-apart.ts:64`, `apps/desktop/test/inspection-apart.test.ts`, `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/design.md:92`, `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/plan.md:9`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts` (the first row of `## Probes`)
reopens: round-1#1
recurs: round-1#1
```

Why it matters: the close holds for a list that holds the run. Where the list does not, the function falls back on `pullRequest.checks`, the reading round 1 found wrong, and the same false answer stands. The close says that this needs 50 or more failed checks and that "the daemon sends nothing that tells it". Neither holds. `apps/desktop/src/daemon/pull-request-checks.ts#checksOf` lists the failed checks first and then the pending ones, and keeps 50 of both together. So one failed check and 50 or more waiting ones cut the run out, as where a workflow of more than 50 jobs waits for its rerun, since every failed job of that workflow run then reads `pending`.

The probe gave the daemon's readers such a rollup: 55 jobs and `inspection` in one waiting run, and one failed `build`. The list held one failed check and 49 pending ones, and the line said "Check failed: inspection, though Owlery reads it cleared". S16 and the docstring say that no surface does.

The daemon's order does tell it. Every failed check stands before every pending one, so a run the list lacks can be a failed one only where the last check the list holds failed too. `inspectionApart` is the function both findings share.

The snippet keeps what the fallback handles: a list of failed checks alone that lacks the run says that it failed, and a cut list while nothing failed says nothing. What stays ambiguous is a list of 50 failed checks. The case is red without the change, and the file passes with it. The state needs a repository whose own job is named `inspection`, a workflow of that size, a runner that took no job and another failure at once, so a home of its own is a fair close where the orchestrator prefers it, with H1 and the docstring then saying what stays.

```ts
// apps/desktop/src/renderer/view/inspection-apart.ts, inspectionApart
  // A failed run that waits for a rerun reads failed in `inspectionCheck` and pending in the list. The list holds the failed checks first, so where it is cut before the run, the run can have failed only where the last check it holds did.
  const listed = pullRequest.list.find((each) => each.name === INSPECTION_CHECK && each.link === check.link);
  if ((listed ?? pullRequest.list.at(-1))?.state !== "failed") return null;

// its docstring, in place of "The list is cut to its first checks, so where it does not hold the run, the pull request's checks together read failed in its place.":
// The list is cut, with its failed checks first, so where it does not hold the run, the last check it holds reads failed in its place.
// H1 of frame/design.md and the row of frame/plan.md that opens "H1 also asks" take the same sentence.

// apps/desktop/test/inspection-apart.test.ts, the list `others`, after the item of the cut list while no check reads failed
      item({ list: [BUILD, { ...BUILD, name: "unit", state: "pending" }], listCount: 51 }, {}, [BUILD_EVENT]),
```

```aicd
verdict: fixed 103a03203
answer: `inspectionApart` reads the last check the list holds where the list lacks the run, by the record's line, and the record's case is planted. Each path into the reading of the run has a case of `inspection-apart.test.ts`. A listed run that failed, and one that reads pending with no other failure or with one, stand in the cases of S1 and S2 and of S9, S16 and S17. Two listed runs of the name, and a list of failed checks alone that lacks the run, stand in "reads the newest run by its address among the listed ones". A list that lacks the run and ends in a pending check, with nothing failed and with one other failure, stands in the case of S9, S16 and S17. What the replaced reading of the checks together handled is the last two paths, and the fix drops only its answer for a cut list that ends in a pending check. Three breaks of the line are red, the old reading among them, which the new item of that case turns red. One state stays, a list of 50 failed checks that lacks the waiting run, and the docstring, H1 and S16 of `frame/design.md`, the row of `frame/plan.md` and both editions of `docs/architecture.md` say it.
location: `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. Both editions say that no sentence on a refused press names the check, and GitHub's refusal of "Merge" does

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:398`, `docs/architecture.ko.md:398`
evidence: read `apps/desktop/src/daemon/daemon-merge-pull-request.ts:223`, `apps/desktop/test/daemon-merge-pull-request.test.ts:128`
regression: round-1#4
```

Why it matters: the unit is the sentence the fix pass added, "Nor does a sentence that says why a press is refused, or what "Retry pull request" runs". Read after "none of the three names the check", it says that such a sentence never names the check `inspection`. The frame has a press that GitHub refuses show GitHub's reason under the button (S12), and the fix widened round 1's wording from why "Merge" is refused for another reason to every refused press. The daemon passes on what `gh` printed, as in the test's `Required status check "inspection" is expected.` That is the usual refusal in a repository that requires the check, which is the one state the paragraph is about.

```text
docs/architecture.md, in place of "Nor does a sentence that says why a press is refused, or what "Retry pull request" runs, though it may name the cleared commit: the foot of the same view says both answers.":
A sentence that says why a press is refused, or what "Retry pull request" runs, may name the cleared commit without the check: the foot of the same view says both answers.

docs/architecture.ko.md, in place of "누름을 왜 거절하는지 말하는 문장과 "Retry pull request"가 무엇을 돌리는지 말하는 문장도 합격한 커밋을 말할 수 있지만 검사는 말하지 않습니다.":
누름을 왜 거절하는지 말하는 문장과 "Retry pull request"가 무엇을 돌리는지 말하는 문장은 검사를 말하지 않고 합격한 커밋만 말할 수도 있습니다.
```

```aicd
verdict: fixed 103a03203
answer: Both editions take the record's words. A sentence on a refused press may name the cleared commit without the check, and GitHub's own refusal, which names the check, no longer contradicts it.
```

### 3. Sentences on the line and the summary leave out that the pull request is open, and a merged one is finished and counted as cleared

```aicd
severity: should
kind: unforeseen defect
location: `docs/product.md:55`, `docs/product.md:114`, `docs/product.ko.md:55`, `docs/product.ko.md:114`, `apps/desktop/src/renderer/view/line.ts:326`, `apps/desktop/src/renderer/view/summary.ts:31`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts` (the first row of `## Probes`); read `apps/desktop/src/renderer/view/inspection-apart.ts:59`, `apps/desktop/test/inspection-apart.test.ts:226`
```

Why it matters: "Merge" stays pressable over the failed check, so a merged pull request whose stored check `inspection` failed at the cleared head is a state this work keeps reachable, and the case of S14 stores it. The two answers do not stand apart there, since H1 asks for an open pull request. The probe gave for it the line "Merged", finished, and the summary "1 cleared" with "Cleared at 3f2a9c1."

`docs/product.md` line 55 says that a work item whose check Owlery reads failed at that head "is counted and stands by its line's state instead". Line 114 says that where Owlery reads the check failed at a head it reads cleared, "the work item's line waits for the person". Both name the condition and leave out the open pull request, which `docs/architecture.md` and `docs/design.md` name. The docstring of `lineText`, which lists the rows `merged` and `closed` beside the condition, and that of `Change.inspectionSince` leave it out too. Round 1 read these sentences and missed it. The code is right, and no code changes. The docstring of `inspectionSaid` in the same file, "where GitHub's check `inspection` failed at that head", is one more statement the fix owes.

```text
docs/product.md, line 55, in place of "but whose check `inspection` Owlery reads failed on GitHub at that head,":
but whose check `inspection` Owlery reads failed on GitHub at that head while the pull request is open,

docs/product.md, line 114, in place of "Where Owlery reads the check failed at a head it reads cleared,":
Where Owlery reads the check failed at the head of an open pull request that it reads cleared,

docs/product.ko.md, line 55, in place of "그 head에서 Owlery가 GitHub의 `inspection` 검사를 실패로 읽는 작업은":
PR이 열려 있고 그 head에서 Owlery가 GitHub의 `inspection` 검사를 실패로 읽는 작업은

docs/product.ko.md, line 114, in place of "Owlery가 합격으로 읽는 head에서":
Owlery가 합격으로 읽는 열린 PR의 head에서

apps/desktop/src/renderer/view/line.ts, lineText, in place of "failed at a head Owlery reads cleared,":
failed at an open pull request's head that Owlery reads cleared,

apps/desktop/src/renderer/view/summary.ts, Change.inspectionSince and inspectionSaid, in place of "failed at that head":
failed at that head of an open pull request
```

```aicd
verdict: fixed 103a03203
answer: The sentences the record names take the open pull request, and every line the work item adds to the documents and to the comments was read once more for it. That read found the same gap in the changelog, two sentences of the approval line's row in `docs/design.md`, the sentence on the line in `docs/architecture.md` line 478, two rows of `## Rule changes`, the row of phase 1 and five more docstrings, which take it too. The sentences left name the condition by the row "The inspection's place", by `inspectionApart`, or by the "Merge" that stands on an open pull request alone. The same read, with a waiting run in hand, had `docs/product.md` tell of each failure that Owlery reads, and commit 407570674 has the changelog say what the window says while the check waits for a rerun.
location: `docs/design.md`, `docs/design.ko.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/changelog.md`, `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/design.md`, `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/plan.md`, `apps/desktop/src/renderer/view/inspection-words.ts`, `apps/desktop/src/renderer/view/approval-line.ts`, `apps/desktop/src/renderer/view/notifications.ts`, `apps/desktop/src/shared/line-state.ts`
```

## Confirmations

```aicd
confirms: round-1#2
```
What holds: S5, both editions of `docs/product.md`, both editions of `docs/architecture.md` line 478, the docstring of `apps/desktop/src/renderer/view/notifications.ts` and the comments of `apps/desktop/test/view-line.test.ts` and `apps/desktop/test/view-line-state.test.ts` say what `apps/desktop/src/renderer/renderer.ts` does: `ready` takes the lists and raises nothing, and `takeLists` compares with them. "Where `before` holds no pull request of the work item" is the condition `newFailures` and `newWriting` read.

```aicd
confirms: round-1#3
```
What holds: the opening of `changelog.md` says what each surface said before, by F1 of `frame/grounding.md`, and "Merge" named the cleared head and never the word "Cleared".

```aicd
confirms: round-1#4
```
What holds: the exceptions stand in the paragraph, the preview's approval line is named with its condition, and `docs/design.md` line 689 says what the four shots show. Finding 2 is on the words one exception took.

```aicd
confirms: round-1#5
```
What holds: `inspectionShown` names the head where the inspection holds, and the comments of `VIEWS` and `APART_SAYS` place the sentence under the head of the foot.

What matched: whether the change does what the issue asks, over the fix diff. The judgment reads the run itself, so with a waiting run that the list holds and another failure, no surface says that `inspection` failed.

What matched: whether what worked before still works. A listed run that failed makes `checks` read failed, since `checksOf` derives both from one list, so the line's row and the judgment agree. Two runs of one name are told apart by the address. A run with no address never waits for a rerun, which needs a job's address, and the failed ones stand first in the list, so a null link finds a failed run wherever the newest one failed (the first row of `## Probes`).

What matched: whether the tests protect the change. Reading `checks` alone, dropping the fallback, making it always failed and finding the run by its name alone are each red. Finding it by its address alone stays green, and no reading the daemon sends tells the two apart: only runs with no address, or posted at one address, share a link, and the first of them listed is a failed one.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the one line of round 1, the export `VIEWS` of `apps/desktop/test/screenshots.ts`, which stands for the reason round 1 gives.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck. This round ran the logic file of the change alone. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/gaps.md` | the broad run |
| The words on a real pull request whose check failed at a cleared head. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/gaps.md` | the orchestrator, before the preflight |
| Whether "Merge" stays pressable, which Q1 leaves to a person with this build as its default. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/questions.md` | a person |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts`, in `apps/desktop` of a clone at the target. The file gave `checksOf` and `inspectionCheckIn` five rollups and printed what `inspectionApart`, the line and the summary say of a cleared work item at that head: a waiting run of 55 jobs and `inspection` beside one failed `build`; two runs of `inspection` with no address, the newer failed and then the newer passed; an older run that waits beside a failed one of another workflow run; and a merged pull request whose check failed. | The first: 57 checks, the list one failed and 49 pending and without `inspection`, and the two answers said to stand apart. With no address: apart where the newer run failed, and not where it passed. The older waiting run: apart, by the failed one. Merged: not apart, the line "Merged", the summary "1 cleared". |
| `node scripts/test-in-electron.mjs test/inspection-apart.test.ts`, in the clone, with the case of finding 1 added, once with its fix and once without | With the fix the 18 cases passed. Without it one failed and 17 passed. |
| `agentic mutate apps/desktop/src/renderer/view/inspection-apart.ts --tests "node scripts/test-in-electron.mjs test/inspection-apart.test.ts --bail 1" --cwd apps/desktop`, with five `--replace` pairs on the two lines that find the run and read its state | 5 mutants, 4 red, 1 survived: the run found by its address alone, which *What matched* on the tests answers |
