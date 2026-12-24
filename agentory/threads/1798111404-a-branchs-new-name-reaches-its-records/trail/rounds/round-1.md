# Review round 1: 1798111404-a-branchs-new-name-reaches-its-records

```aicd
target: 7b42c7a58c092a3f65e4a0db6e2e7efac5a8398c against origin/release/next
```

## Findings

### 1. A work item that belongs to no request is parked on a route question nobody can answer, and its chain never starts again

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/stages-before-build.ts:504`, `apps/desktop/src/daemon/daemon-chain-run.ts:398`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts -t "request null"`, with and without the call of `commitRouteOwes`
```

Why it matters: `commitRouteOwes` writes the route question of the batch wherever the head holds a judged route and an `issue.md` and the record holds no batch. It does not read whether the work item stands in a request. A question of the batch is answered only through its request. The question screen lists requests alone (`apps/desktop/src/renderer/view/questions.ts:121`), and `answerBatch` takes a request's number.

A work item made by picking an existing branch, with no issue named, has no request (`apps/desktop/src/daemon/daemon-creation.ts:239`). Its branch can still carry the `issue.md` and the judged routing of the work item that made it. A work item stored by a build before the requests existed (#486) has none either. `trail/phases/phase-2.md` names the picked branch as a case the build chose to ask, and says that a question asked late costs less than one never asked. For these work items it is not asked late: it cannot be answered.

The probe ran such a work item. The chain committed the question and rested `parked`. After that, each way on was refused:

- a start of the chain: "The work item waits for the answers of its batch, on the question screen."
- `answerQuestions`: "Question 1 is asked in the batch, and is answered with the rest of its request on the question screen."
- `changeRoute`: "The work item's batch asks its route. Answer it there."
- `answerBatch`: "no request 0"

With the call taken out, the same work item ran its gate and its inspection and opened its pull request. So the change takes away something that worked, and only an edit of `decisions.md` by hand gives it back.

A work item made from an issue has a request from its creation, so a judgment of it that the daemon's end cut has one too. The condition below therefore drops no question that J1 or J2 promises. It leaves the step to look at the change as it is, since a step parks nothing. The round tried it in its clone: the work item with no request then opened its pull request, and the cases of `apps/desktop/test/chain-branch-name.test.ts` passed.

The same fact stands in these places, which the fix owes too. `git grep -n -F -e "made from an issue whose routing names no framer" -e "이슈로 만든 작업이고 routing이 framer를" -- docs agentory` prints the two editions of `docs/architecture.md` and the two items of `frame/design.md` `## Rule changes`. *Scope* item 6 and the doc comment of `commitRouteOwes` say it in other words. The search is a sample, since a statement in other words escapes it. The case the fix owes is a work item with no request, a judged route, an `issue.md` and no batch, whose chain goes on. It belongs in `apps/desktop/test/chain-branch-name.test.ts`. The helper `owes` of `apps/desktop/test/stages-before-build.test.ts` passes the new argument.

```ts
// apps/desktop/src/daemon/stages-before-build.ts, commitRouteOwes
// `requested`: whether the work item stands in a request, through which alone a question of the batch is answered.
export async function commitRouteOwes(place: Place, standing: Standing, skeleton: SkeletonName, requested: boolean, inTurn: InTurn = AT_ONCE): Promise<boolean> {
  // ...
  const asks = !requested || holdsBatch(readDecisionRecord(repositoryFileText(file) ?? "")) ? [] : await routeBatch(worktree, standing, skeleton, await atHead(ROUTING_FILE));

// apps/desktop/src/daemon/daemon-chain-run.ts, runChain
if (await commitRouteOwes(this.placeOf(held.item, directory), standing, skeleton, held.item.request !== null, this.turnOf(held.item))) continue;
```

```aicd
verdict: fixed 5923e2fdf
answer: `commitRouteOwes` takes whether the work item stands in a request, as the paste-ready fix has it, and writes no question for one in none; the step to look at the change is written as before. The case through the chain is "is asked nothing in a work item that stands in no request" of `apps/desktop/test/chain-branch-name.test.ts`, red with the condition broken in `daemon-chain-run.ts` (the chain rested `parked`), and a case of `apps/desktop/test/stages-before-build.test.ts` holds that the step alone is written, red with the condition taken out of `stages-before-build.ts`. The doc comment, both editions of `docs/architecture.md`, their two items of `## Rule changes` and *Scope* item 6 say it. `git grep` of the finding's words prints this record alone, which quotes them. The last item of `changelog.md` names the questions only for a work item handed over from an issue. `trail/phases/phase-2.md` says that the daemon's chain asks the route question of a work item on a picked branch; at HEAD it asks only one that stands in a request.
location: `apps/desktop/src/daemon/stages-before-build.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/test/chain-branch-name.test.ts`, `apps/desktop/test/stages-before-build.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798111404-a-branchs-new-name-reaches-its-records/frame/design.md`, `agentory/threads/1798111404-a-branchs-new-name-reaches-its-records/changelog.md`
```

### 2. A refused press on a hotfix branch whose head is cleared says that a new inspection is needed, and none is

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-press.ts:144`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts -t "hotfix"`
```

Why it matters: the sentence chooses what lets the pull request through by what the press offers. `pullRequestOffer` gives `cleared` before it reads the hotfix prefix (`apps/desktop/src/shared/pull-request-offer.ts`), so a hotfix branch with a cleared head gets the sentence for other branches: "that commit lapses the cleared inspection, so the pull request opens after a new inspection". Once the name is committed the inspection has lapsed, the offer is `hotfix`, and the next press opens the pull request with no inspection. The probe showed both: the sentence at the first press, and `pullRequestOpened` under `hotfix` at the second. A person who has a hotfix waiting is told to pay for an inspection that nothing asks for.

`git grep -n -E "so the pull request opens after a new inspection|after a cleared head a new inspection comes before the pull request|합격했던 head에서는 새 검수를 거쳐야 PR이 열립니다" -- apps docs agentory` prints the statements of the fact: the code, the two editions of `docs/architecture.md`, the two items of `frame/design.md` `## Rule changes`, and two test files, whose cases stand on a branch that is no hotfix branch and stay as they are. H4 of `frame/design.md` says it in other words. The search is a sample for that reason. The two editions and the frame owe the words "except on a hotfix branch, where the next press opens it". The case belongs in `apps/desktop/test/pull-request-press.test.ts`: a cleared head, a prefix the branch starts with, and a routing at the head that names another branch.

```ts
// apps/desktop/src/daemon/pull-request-press.ts, pressPlan: a hotfix branch needs no inspection, whatever the head held before the name's commit.
const lets = hotfixBranch(prefix, branch) !== null ? "press again once a commit holds it" : "that commit lapses the cleared inspection, so the pull request opens after a new inspection";
```

```aicd
verdict: fixed 73684d583
answer: The sentence is chosen by whether the branch is a hotfix branch under the base's prefix, and no longer by what the press offers. The replaced comparison handled a hotfix offer, a cleared head of another branch and a cleared head of a hotfix branch: the first two keep their sentences, held by the case of H4 in `apps/desktop/test/pull-request-press.test.ts`, and the third is the defect, held by a new case there, red with the old comparison put back. Both editions, the two items of `## Rule changes`, H4, the doc comment of `pressPlan` and `changelog.md` say it. The finding's `git grep` still prints the code and the two test files, whose words are for a branch that is no hotfix branch, the four rewritten sentences, which now name the exception after the words the search finds, and this record.
location: `apps/desktop/src/daemon/pull-request-press.ts`, `apps/desktop/test/pull-request-press.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798111404-a-branchs-new-name-reaches-its-records/frame/design.md`, `agentory/threads/1798111404-a-branchs-new-name-reaches-its-records/changelog.md`
```

### 3. No case fails where the chain ignores the answer that a session began to work, and runs a stage at the head that names the old branch

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-chain-run.ts:379`, `apps/desktop/test/chain-branch-name.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/chain-branch-name.test.ts test/word-commit.test.ts test/chain-start.test.ts` with `if (named.is === "turns") continue;` deleted: 46 of 46 cases passed
```

Why it matters: C6 of `frame/design.md` promises that a chain that meets a session starting at that moment neither stops nor runs a stage. The case in `apps/desktop/test/word-commit.test.ts` holds that `nameTurn` answers `turns`. Nothing holds that the chain acts on it. With the line deleted the chain goes on to read the step, and runs a stage at a head whose routing names the old branch, which is what #1959 is about. `trail/phases/phase-2.md` says that no run broke this line.

The case opens the window on purpose. The turn's first check of the sessions passes, then git answers `commitName`'s read of the head's routing while a session has begun to work.

```text
In apps/desktop/test/chain-branch-name.test.ts, beside C1:
- the work item of `declared()`, with a name that waits and its hook gone;
- a git that holds the read `show HEAD:<directory>/routing.md` (`chain-run.ts#heldGit`), reached once the chain started;
- while it is held, a session of the work item that begins to work; then the read is released;
- expect: no role session started, no commit of the name, and the chain `running`;
- the session ends; expect the name's commit first, and then the first stage.
```

```aicd
verdict: fixed 73684d583
answer: The new case of C6 holds git at the chain's read of the head's `routing.md`, after the turn's check of the sessions, starts a session of the work item meanwhile, and then lets git answer, which is the window. It expects no stage, no commit and a chain that runs, and after the session's end the name's commit before the first stage. It is red with `if (named.is === "turns") continue;` deleted, on the line that expects no stage started: a stage had started at the head that names the old branch. `trail/phases/phase-2.md` says that no run broke that line; this one did.
location: `apps/desktop/test/chain-branch-name.test.ts`
```

## Confirmations

What matched: the change does what #1959 asks. A chain commits a waiting name before its first stage, or stops with git's reason, and the cases C1, C2 and C7 of `apps/desktop/test/chain-branch-name.test.ts` hold it (read, and run in the clone). What the added comment asks, the questions and the look step at the next run, holds too, for a work item in a request (finding 1 is the rest).

What matched: the change does what #1936 asks, its second and third ways among them. The rename is refused before the branch moves, the write-back keeps the new name, and a rename without the folder is refused where the head holds the records (`apps/desktop/src/daemon/renamed-routing.ts:84`, `apps/desktop/src/daemon/route-change.ts#takenBack`).

What matched: a rename in an ordinary state still passes. At rest, on the direct route and off the Owl Chain, with the folder standing or gone, `routingFound` gives no refusal, since no directory names the branch or exactly one does. A running chain and a branch with an upstream, as one with an open pull request has, were refused before this work and are refused with the same sentences. An archived work item whose folder was removed is now refused only where its branch's head holds its records, and the sentence says to restore it. Each new refusal ends with what lets the rename through.

What matched: the tests protect the other seams the diff touches. The break of the call of `commitName`, of its stop, of the call of `commitRouteOwes`, of `nameWaits` and of the refusals of a rename each stand in the phase records with the cases that failed, and the round read each replaced text as the seam.

What matched: a person gets a pull request in the end. The press is refused only while the head names the old branch. On a hotfix branch the next press after the name's commit opens it, and elsewhere a new inspection does. With a hook that keeps refusing, the view names the hook's words, and a commit the person makes by hand lets the press through. The chain's own records would meet the same hook.

What matched: a name that waits beside a change of the route, a left judgment and a person's word reaches the head with nothing lost. The change's commit carries the name (C4), the name's commit carries a left judgment, whose questions the same turn writes (J1), and a word stays for the next stage's commit (C3).

What matched: what phase 1 filled in the frame's silence holds. A worktree on another branch is refused where the head holds the records, a detached `HEAD` is judged by its files, a linked `routing.md` is refused and never written through, a change tried again adds its line once and `commitPaths` returns where nothing differs, and a write with nothing left to write says nothing.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the person's words and the branch's new name that wait for a commit, with their tries and what the lists say of them, and `commitName` is one more try of the same commit, over the same readings and failed tries.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the run of one work item's chain, and the change adds two calls to that run's turn, whose decisions stand in other modules.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds how a chain starts, and the change rewrites one comment there.

The pair `case-candidates.mjs` names, `apps/desktop/test/word-commit.test.ts:64` and `:87`, stands: the first holds `wordTurn`, the try of the pass, and the second `nameTurn`, the turn of the chain, and a break of either function's guard leaves the other's case green.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a kept commit of a cut stage, a waiting name and the next stage keep their order (C9), since the finishing of a kept commit is not in this tree | `apps/desktop/src/daemon/daemon-chain-run.ts:377` | the orchestrator, in whichever of this work and #1940's merges second |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, a work item with no request, whose head holds `issue.md`, a judged routing of the inspection alone and no batch, whose chain is started | The chain committed "chore: record what the judgment of the work item's route asks the person" and rested `parked`. The start, `answerQuestions`, `changeRoute` and `answerBatch` were each refused, as finding 1 quotes |
| The same case with the call of `commitRouteOwes` deleted from `runChain` | The chain ran the gate and the inspection and rested with "Pull request #1 is open." |
| The same run, the same work item in request 41 | The chain parked on the question. `answerBatch` with the default answer was taken, and the chain went on to "Pull request #1 is open." with one commit more for the question and one for the answer |
| The same run, a cleared work item on a branch the prefix `owlery/` matches, renamed under a hook that refuses, the hook then gone, and two presses | The first press was refused with the sentence of finding 2, the name was committed and the inspection lapsed, and the second press opened pull request 1 under `hotfix` |
| `node scripts/test-in-electron.mjs test/chain-branch-name.test.ts test/word-commit.test.ts test/chain-start.test.ts` with `if (named.is === "turns") continue;` deleted from `apps/desktop/src/daemon/daemon-chain-run.ts` | No case failed: 46 passed |
| The probe file, and `test/chain-branch-name.test.ts` with `test/pull-request-press.test.ts`, with the fixes of findings 1 and 2 in the clone | The work item with no request opened its pull request, the hotfix press said "press again once a commit holds it", and the 26 cases of the two files passed |
