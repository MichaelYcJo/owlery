# Review round 1: 1797704552-the-daemon-merges-the-base-into-open-work-items

```aicd
target: 1bf94a329 against origin/release/v0.13.0
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at the target. The breaks of `## Probes` ran in a clone of the branch at the target, written `<scratch>/clone` below, where `<scratch>` is this round's scratch directory.

Where this branch meets #918 (`origin/feat/918-the-daemon-merges-a-cleared-pull-request` at `1e9a1b64b`), for the later merge of #918 into this branch. `git merge-tree --write-tree` of the two heads stops in conflict at four paths, and the code of `daemon-pull-request.ts#mergeRead` merges with no conflict:

- In `apps/desktop/src/daemon/daemon-pull-request.ts`, only the docstring of `mergeRead` conflicts. This branch adds the sentences on the bring-up (`onTip`, `onRead`) after "gives it to `mergeOwed`", and #918 rewrites the next sentence, "Where the merge is owed, does not wait …", into its read of the base again. The resolution keeps both: this branch's sentences, then #918's rewritten one.
- In the body of `mergeRead`, git places this branch's two lines, `this.bringUp.onRead(item.id, found)` and the early return through `this.bringUp.onTip`, right after `const owing = mergeOwed(...)`. #918's `readBaseAgain` and its `if (!base.stands)` hold then follow `if (owing.owed !== true) return …`. So a hold on the base's tip returns through the bring-up before #918's read of the base. The bring-up merges the work item's stored base and asks GitHub for no merge, so it needs no such read. A holder whose read finds its checks passed frees its turn of the base at `onRead` before #918's read of the base. Where #918's read then finds the base moved and merges nothing, the turn stays free, which is H4's "a read of the watch finds its checks `passed` and ends without its merge".
- In `apps/desktop/test/watch-merge.test.ts`, the header comment and the helper `lacks` conflict. Both sides' header text is kept. The resolution keeps this branch's `lacks`, which appends `localBaseSays(BASE)`, and adds #918's `baseAgain` helper beside it. #918's new case that waits on `lacks(1)` then reads the merged helper, and that is right, since that world's base is a branch of the clone.
- In `docs/aicd.md` *What holds for every workflow* item 7 and its Korean edition, the paragraph is one line. #918 inserts its sentence, which opens "Before it asks GitHub to merge a work item's pull request", right after "since GitHub runs no check again when a base moves.". That is the sentence this branch extends with ", and the daemon merges the base into the branch of a work item that waits so, …". The resolution keeps this branch's extended sentence, then #918's sentence. #918 also adds `apps/desktop/test/base-again.test.ts` to the paragraph's `check:` line. `docs/architecture.md` and its Korean edition merge with no conflict.

## Findings

### 1. The run's decision that #918 merges first stands in a row that corrects no frame statement, so the frame and the routing still say #683 merges first

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/frame/plan.md:81`, `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/frame/plan.md:63`, `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/routing.md:23`
evidence: executed `git grep -n -F "#918" -- agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items`; read `frame/plan.md:63`, `frame/plan.md:81`, `routing.md:23`
```

Why it matters: the first row of `frame/plan.md` *Judgments of the run* (line 81) decides "Which of #683 and #918 merges first: #918". Its grounds say "a frame's *Overlap* row decides no merge order the orchestrator has already set by the run". So the row says that a frame sentence no longer holds. The row does not open with `Which frame statement this corrects:`, so by `skills/implement/SKILL.md` *Document layout* it corrects nothing. The frame's statement is still the *Overlap with the release* row of #918 at line 63: "Merges first: #683". Its grounds say "This work's routing places it before #918", and it predicts what "#918's frame reads". `routing.md:23` says the same: "**Order:** Before #918". The orchestrator merges and settles by these records, the inspector reads them, and the merge of #918 into this branch is read by them. A reader of either would merge this work first and expect #918 to resolve the meeting, where the run has #918 merge first and this branch take it by a merge of the base. The search above found the order stated at these three lines and nowhere else in the work item's records a later step acts on. Phase 1's and phase 3's records mention #918 too, and no later step acts on them. The search is a sample under contract rules 12 and 19, since it misses the order stated in other words.

The orchestrator corrects it. This is the row's statement as a correction row, which replaces line 81:

```markdown
| 2026-12-20 | Which frame statement this corrects: `frame/plan.md` *Overlap with the release*, the row of #918, whose `Merges first` cell reads #683 and whose grounds place this work before #918. #918 merges first. Its frame is one small phase, built now, and it reads the base once more right before the watch's merge call (`base-again.ts`). This work merges the base after it and keeps both, and its waiting merge reads #918's read where the two meet in `daemon-pull-request.ts`. Of *What the daemon could do beyond the issue*, parts 1 and 2 are this work's. Part 1 is noted on #1081, part 3 on #684 and part 5 on #1641, and part 4 is filed in `backlog: ideas`. | #918's frame names #918 first and its build has started. | `CLAUDE.md` *Work items across sessions and machines*, the bullet *The orchestrator keeps every work item that can start running* |
```

The same commit rewrites `routing.md:23` as `- **Order:** After #918, whose merges move the base this work follows; this branch takes #918 by a merge of the base.`

```aicd
verdict: fixed 9be112da1
answer: The first row of *Judgments of the run* now opens with `Which frame statement this corrects:` and names the *Overlap* row of #918; that row reads `Merges first` #918 with grounds rewritten in place, and `routing.md` *Order* reads after #918.
```

## Confirmations

What matched: whether the change does what the issue asks. The issue's body asks for a merge of the base into each open work item. The owner's comment on the issue narrows it: "#1081's queue supersedes this issue's rule of merging the base into every branch, so this issue's frame reads #1081 first and keeps only what the queue leaves to a merge of the base". The build brings one delegated work item of a base up to the base's tip at a time. It merges only where `git merge-tree` reports no conflict, leaves a conflict with a sentence naming its paths, runs the broad gate only where the merge brought a path of its input, and has a case for a clean merge and one for a conflicting merge. Executed `gh issue view 683 --comments` and `gh issue view 1081`; read `apps/desktop/src/daemon/daemon-pull-request.ts:640-645`, `apps/desktop/src/daemon/daemon-bring-up.ts:82-115`, `apps/desktop/src/daemon/merge-tree.ts:33-58`, and the cases at `apps/desktop/test/daemon-bring-up.test.ts:323-382`.

What matched: whether what worked before still works. `mergeOwed` keeps its order of holds and marks only the tip's hold that counted commits (`apps/desktop/src/daemon/chain/pull-request.ts:152-158`). A comparison that was not read keeps its sentence and asks no fetch (`apps/desktop/test/pull-request-owed.test.ts`). The watch reads no work item whose chain runs (`apps/desktop/src/daemon/pull-request-watch.ts:62-64`), so the holder's running chain is never read by the watch. The bring-up starts the chain inside the read's turn of the base, so another read of that base waits for it. `stepAct` takes the named base only at `cleared`, and the run drops it after its first step (`apps/desktop/src/daemon/daemon-chain-run.ts:361-363`). The merge `c4b157f2e` resolved `docs/aicd.md` and `docs/aicd.ko.md` item 7 by keeping the base's settle sentence and this work's clause both. `git show --remerge-diff c4b157f2e` and a word diff of `origin/release/v0.13.0` against the target show this work's clause as the one difference of each file. The other paths that both sides of that merge changed, `docs/architecture.md` and its Korean edition, merged with no conflict, and against the base they hold this work's rule alone. Executed.

What matched: whether the tests protect the change, with the seams the diff touches broken. The seams are: the watch's three calls of `onRead` in `mergeRead`; the start's word to the bring-up at a person's start, `beginChain`'s `personStarted`; the bring-up start's refusal of a pane's stage in `startBringUp`; and the watch's call of `onTip` and the wiring into the start and into the watch. This round broke four of them in `<scratch>/clone`, one at a time, and each break failed the case that holds it (`## Probes`). The build's claims of the other breaks, in `trail/phases/phase-1.md`, `phase-2.md` and `phase-3.md`, were read as claims, and the four this round ran agree with them. Executed.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the chain's run alone, since its five new lines carry the named base to the first step's act and drop it after that step.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's read of a pull request and its merge, since its 26 new lines call the bring-up and report what the read found, and the bring-up's logic stands in `daemon-bring-up.ts` and `base-bring-up.ts`.

The case at `apps/desktop/test/base-bring-up.test.ts:66` stands. `case-candidates.mjs` pairs it by shape with single-assertion cases of other subjects. It is the one case that pins the text of `behindSays`, since the daemon cases build their expectation from that function.

The cases at `apps/desktop/test/daemon-bring-up.test.ts:579` and `:590` stand as two. Each pins a different call of `onRead` in `mergeRead`. The first pins the call on a hold read before the turn, a check failed. The second pins the call in the turn, checks passed with the merge held on a workflow run. This round's break of the first call failed the case at `:579` alone (`## Probes`).

## Nits

| What differs | Location |
|---|---|
| H4 frees the turn where the holder's "stored pull request's checks read `failed`", and where "its inspection does not read cleared at its head". The build reads both at the holder's own read, through `onRead`, and reads no stored checks at another work item's read (`base-bring-up.ts#turnFreed`, `daemon-bring-up.ts#ahead`). The holder's read reports the checks it then stores, so no behaviour differs. | `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/frame/design.md:109` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target. The builder handed the suite over labelled `unverified` (`gaps.md` `## Not verified`, its second row), and that label is honest: this round ran four cases under breaks and no suite. | `agentory/threads/1797704552-the-daemon-merges-the-base-into-open-work-items/gaps.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` at `<root>` | exit 0; named `daemon-chain-run.ts`, 930 lines against 925 at the merge base, and `daemon-pull-request.ts`, 906 against 880 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` at `<root>` | exit 0; two `paired` lines, judged under `## Confirmations` |
| `git merge-tree --write-tree --name-only --no-messages HEAD origin/feat/918-the-daemon-merges-a-cleared-pull-request` at `<root>` | exit 1; conflict at `daemon-pull-request.ts`, `watch-merge.test.ts`, `docs/aicd.md`, `docs/aicd.ko.md`, whose conflict hunks are read above `## Findings` |
| Break: `if (byPerson) this.personStarted(workItemId);` made never true in `daemon-chain-start.ts#beginChain`; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t "takes back a merge a hook refuses"` in `<scratch>/clone/apps/desktop` | exit 1; the A7 case failed, waiting for the merge a person's start lets the next read try again; restored |
| Break: the call of `this.bringUp.onRead(item.id, found)` on a hold read before the turn taken out of `daemon-pull-request.ts#mergeRead`; `... test/daemon-bring-up.test.ts -t "the turn of a base among the delegated"` | exit 1; the case "frees the turn at the read that finds a check of the holder's merged head failed" failed, and the other four passed; restored |
| Break: the call of `this.bringUp.onRead(item.id, { given: false })` at a routing that delegates no merge taken out of `mergeRead`; `... test/daemon-bring-up.test.ts -t "routing no longer delegating"` | exit 1; that case failed; restored |
| Break: the pane's-stage refusal in `daemon-chain-start.ts#startBringUp` made never true; `... test/daemon-bring-up.test.ts -t "while a pane of the work item runs a stage"` | exit 1; the A10 case failed, waiting for the pane's sentence; restored, and `git status --porcelain` of the clone printed nothing |
