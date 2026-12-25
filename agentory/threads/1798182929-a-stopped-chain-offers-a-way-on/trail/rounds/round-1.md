# Review round 1: 1798182929-a-stopped-chain-offers-a-way-on

```aicd
target: 18b57820c against origin/release/next
```

Phase 1 of two is built. Phase 2, the shots and `user-flow.md`, is not read here. Probe P1 below is one file run once in a clone at the target.

## Findings

### 1. The rule's paragraph promises a way on where the view offers none, and gives the review alone two wrong starts

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:508`, `docs/architecture.ko.md:508`, `docs/architecture.ko.md:505`, `apps/desktop/test/view-new-inspection.test.ts:37`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md`
evidence: executed P1, its lines `STATE`; `git grep -n -F "has one way on" -- . ':!agentory'`; `git grep -n -F "나아갈 길이 하나" -- . ':!agentory'`
```

Why it matters: this paragraph is what the issue's *Done when* asks of the policy, and three of its statements are false in states a work item rests in without contrivance.

- **The lead.** "A work item whose chain does not run has one way on, and its view offers it." P1 reads nothing offered for a work item with no chain and no build, for one whose chain rested after its frame was committed, and for a built one on the direct route. The paragraph's own last sentence says that an archived and a merged one offer none.
- **"First inspection" where "its pull request is open".** Under the review alone, with the rounds holding and the pull request open, the paragraph offers "First inspection". `inspectionOffer` refuses there: "The work item's route takes no inspection." The clause "its route takes an inspection" stands on the second half of the condition only.
- **"New inspection" where the inspection lapsed.** Under the review alone, as after a change of the route, a lapsed inspection gives "Continue chain" while the rounds do not hold, and nothing once they do.

The code is right in each, and `apps/desktop/test/new-inspection.test.ts` holds the second. The sentences move. The text below keeps the English opening, which `apps/desktop/src/shared/new-inspection.ts:6`, `docs/architecture.md:505` and the case at `apps/desktop/test/view-new-inspection.test.ts:37` cite. The Korean opening changes, so `docs/architecture.ko.md:505` and that case's second string change with it, and so do the two `add` items and the Korean `change` item of `frame/design.md` *Rule changes*. The two searches are a sample: they find the opening's words, not a restatement in others.

```markdown
<!-- docs/architecture.md:508, the lead -->
**A work item whose chain does not run has one way on for that chain, or none, and its view offers the one it has.**

<!-- docs/architecture.md:508, in place of "It offers "New inspection" where ... its route takes an inspection." -->
Where the route is the review alone, it offers "Continue chain" where its chain stopped, or where its branch holds a build the rounds do not hold, and nothing otherwise. A route judged direct whose records owe nothing more offers "Continue chain" where its chain stopped, and nothing otherwise. Under every other route it offers "New inspection" where the inspection at its head lapsed or the newest verdict reads `withheld` or `undecided`. Otherwise it offers "Continue chain" where its chain stopped. Otherwise it offers "First inspection" where the branch holds no verdict, and either its pull request is open or it holds a build and its route is not direct.

<!-- docs/architecture.md:508, the last sentence -->
A work item that is archived, or whose pull request merged, offers none, and neither does one that none of these cases names, such as one whose branch holds no build and whose chain did not stop.

<!-- docs/architecture.ko.md:508, the lead. Line 505 cites it as **체인이 돌지 않는 작업에는 그 체인이 나아갈 길이** -->
**체인이 돌지 않는 작업에는 그 체인이 나아갈 길이 하나 있거나 없고, 있으면 작업 화면이 그 길을 내놓습니다.**

<!-- docs/architecture.ko.md:508, in place of "head의 검수가 효력을 잃었거나 ... "First inspection"을 내놓습니다." -->
리뷰만 받는 경로에서는 체인이 멈췄거나 브랜치에 회차가 아직 성립하지 않은 구현이 있으면 "Continue chain"을 내놓고, 그 밖에는 아무것도 내놓지 않습니다. 직접 하는 경로로 판단되었고 기록이 더 빚진 것이 없는 작업은 체인이 멈췄을 때 "Continue chain"을 내놓고, 그 밖에는 아무것도 내놓지 않습니다. 나머지 경로에서는 head의 검수가 효력을 잃었거나 가장 새 판정이 `withheld`나 `undecided`이면 "New inspection"을 내놓습니다. 그렇지 않고 체인이 멈췄으면 "Continue chain"을 내놓습니다. 그것도 아니고 브랜치에 판정이 없으며, PR이 열려 있거나, 브랜치에 구현이 있고 경로가 직접 하는 경로가 아니면 "First inspection"을 내놓습니다.

<!-- docs/architecture.ko.md:508, the last sentence -->
보관된 작업과 PR이 머지된 작업은 아무것도 내놓지 않습니다. 위의 어느 경우에도 들지 않는 작업도 그렇습니다. 브랜치에 구현이 없고 체인이 멈추지 않은 작업이 그런 예입니다.
```

```aicd
verdict: fixed 90461b429e8eb958983d4b0bc0d6f230db4d0107
answer: The paragraph names the review alone, a direct route whose records owe nothing more and every other case apart, and names the states that offer nothing. The paste is followed but for four places, each read against `inspectionOffer`. The lead says "one way on for that chain, or none" and no longer that the view offers it, since what ends a hold may stand elsewhere. "A route judged direct" reads "Where the route is direct", since the code reads the route and not who chose it. The sentence on the cleared head opens "There", since a cleared head under the review alone with a build its rounds do not hold offers "Continue chain". The last sentence names a branch Owlery has not read, and its example adds no verdict and no open pull request, since an open pull request alone offers "First inspection". One state read false in the code and not in the sentence: under the review alone, a chain stopped at its pull request stage at a cleared head offered both "Retry pull request" and "Continue chain", so the retry is now asked before the route, which W7 of the frame states. Cases of `apps/desktop/test/new-inspection.test.ts` hold the review alone, the direct route and that state; each was red on a mutant of its arm. Both searches of the evidence line print again the paragraph of each edition and its citation in the paragraph before it; the English one prints also the comment and the case that cite the opening, and each stands. In both editions of `docs/product.md`, the two sentences that promise the way back beside "Open pull request" and "Merge" now say "where the work item has one".
location: `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md`, `docs/product.ko.md`, `apps/desktop/src/shared/new-inspection.ts`, `apps/desktop/test/new-inspection.test.ts`, `apps/desktop/test/view-new-inspection.test.ts`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/plan.md`
```

### 2. In a repository that keeps no records, every built branch shows "First inspection", and every press is refused

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/new-inspection.ts:71`, `apps/desktop/src/shared/pull-request-offer.ts:46`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/shared/protocol-work-item.ts`
evidence: executed P1, its line `NORECORDS`
```

Why it matters: Owlery is used on a repository without the Owl Chain as well, and there the button stands on every work item from its first commit: at the view's foot, in the Changes tab's bar, in the head of an edited file and in the pull request section. P1 removed the records root in a commit of the branch and read the offer `first`, and the press refused with "The worktree holds no place for work records, so a round's record has nowhere to stand. Set up the records in the repository, and bring them onto this branch." Before this work the button stood there only once a pull request was open. `gaps.md` *Not done* names the limit and gives as its ground that no value of the work item says whether the repository keeps records. The ground is a missing value, and the daemon can send it.

It should be fixed here. This work puts the button on that branch, #1248 builds on the same function, and the fix is small: one optional field, one read of git at a moved head beside the ones the daemon already takes there, and one condition in the rule. That is about ten lines in five files, two cases and half a sentence in each edition.

`route` is no substitute for the field. A work item carries none in a repository off the chain, and also where it was made before routes were offered or in the case `Cleared work` of `apps/desktop/test/daemon-new-inspection.test.ts`, which W3 promises an offer.

With the field, a worktree whose root stands in the earlier form reads as one with no records. A press there no longer reaches the start's sentence that names the migration. The repository's row in the sidebar still holds the button of that migration.

```ts
// shared/protocol-work-item.ts, a member of WorkItem
// NAME NOT IN TREE: `noRecords` is this fix's own.
/** True where the branch's head holds no records root, read with the other facts of the head. Absent otherwise, where the daemon holds no reading of the branch, and from a daemon of an earlier build, which a client reads as a branch that may hold one. */
noRecords?: true;

// daemon/daemon-reads.ts, one more read in the Promise.all at a moved head, kept in the BranchReading as `rootless`
// Precondition: `moved` is a commit of `repo`; a path git does not hold gives null, which opensWithMarker reads as no root.
fileAt(repo, moved, `${ROOT}/README.md`).then((text) => !opensWithMarker(text))

// daemon/daemon-work-items.ts#workItemOf
...(read?.rootless === true ? { noRecords: true as const } : {}),

// shared/new-inspection.ts, after the merged pull request; `noRecords` joins the function's Pick
if (workItem.noRecords === true) return { refused: "The work item's branch holds no place for work records, so no chain runs for it. Set up the records in the repository, and bring them onto this branch." };

// shared/pull-request-offer.ts: its refusal then ends with that sentence and not with PANE_TAKES_IT, since no pane's chain runs there either
```

```markdown
<!-- docs/architecture.md:508, after "A work item that is archived, or whose pull request merged," -->
or whose branch holds no records root,
<!-- docs/architecture.ko.md:508 -->
보관된 작업, PR이 머지된 작업, 브랜치에 기록의 자리가 없는 작업은
```

```aicd
verdict: fixed 90461b429e8eb958983d4b0bc0d6f230db4d0107
answer: Built as the round gives it, on the orchestrator's word, with H3 and W17 added to the frame. `WorkItem.noRecords` is read from git at a head that moved, and at a creation too, since no read asks again while the head stays there. The read uses `fileReadAt` and not `fileAt`, because `fileAt` gives null where git fails, which would have said that a branch holds no records on a failed read: a failed read says nothing and the log names it. The pull request section's refusal ends with the same sentence and no longer names the pane's chain. It names no pane's chain under the direct route or the review alone either (W18), where no chain gives an inspection. A daemon of an earlier build sends no field and its work items offer what they did; a window of an earlier build shows the button, and this daemon refuses the press with the sentence. Cases of `logic`, of `daemon` (the root taken away and brought back) and of `process` (`rootlessAt`, committed in `af5059a653ad4128312fc251403dbcc20a83af28`) hold it, each seen red on a mutant. The built-app case "keeps the control pressable beside the refusal's sentence" of `apps/desktop/test/open-pull-request-view.test.ts` runs on a repository with no records root, so it now reads this sentence and no control. So the phase record's sentence that this case reads "First inspection" is false of HEAD.
location: `apps/desktop/src/shared/new-inspection.ts`, `apps/desktop/src/shared/pull-request-offer.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/src/daemon/records-place.ts`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/daemon-creation.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md`, `docs/design.ko.md`, `apps/desktop/test/daemon-new-inspection.test.ts`, `apps/desktop/test/pull-request-offer.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts`, `apps/desktop/test/records-place-checkout.test.ts`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md`
```

### 3. A press is refused for as long as a live pane keeps a stage its session left, and the sentence tells the person to wait

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-start-refusal.ts:245`
evidence: executed P1, its lines `LEFT` and `CLOSED`; read `docs/architecture.md:538`, `apps/desktop/src/daemon/daemon-work-items.ts:744`
```

Why it matters: the daemon drops a pane's stage at the pane's close, at the end of its process and at the chain command's own word, and at nothing else. `docs/architecture.md:538` says so of a stage that a live pane's session leaves without calling the command again. A person who interrupts a round in a pane and turns to the window meets "Press again once that stage has ended", and no stage runs that could end. P1 told a stage, sent nothing more and was refused. It closed the pane, and the next press started the chain. Before this work the press of "New inspection" and of "First inspection" started the chain there, so the new refusal takes a way on and does not name the one that is left. The refusal itself is right: the daemon cannot tell a stage that was left from one a background agent runs.

It does not refuse for ever after the pane died or the daemon restarted. The exit of the pane's process drops the stage, and the daemon stores none.

`PANE_STAGE_RUNS` is read by name in both cases that hold it, so the text moves in one place.

```ts
/** Why a press is refused while a stage of a pane's chain stands in the work item (`WorkItem.paneStage`), which the reads of a start do not see: both chains would run the branch's next step. A stage that a live pane's session left stands until the pane closes, so the sentence names that too. */
export const PANE_STAGE_RUNS = "A pane of the work item runs a stage of the chain, so Owlery starts no second chain beside it. Press again once that stage has ended. If the pane's session left the stage, close the pane first.";
```

```aicd
verdict: fixed 90461b429e8eb958983d4b0bc0d6f230db4d0107
answer: The sentence and its comment stand as the round gives them. The case of `apps/desktop/test/chain-start-refusal.test.ts` now holds the sentence's words, committed in `af5059a653ad4128312fc251403dbcc20a83af28`.
location: `apps/desktop/src/daemon/chain-start-refusal.ts`, `apps/desktop/test/chain-start-refusal.test.ts`
```

### 4. The changelog says the pull request section holds the button until the inspection is cleared, and it holds it after that too

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md:12`
evidence: read `apps/desktop/src/renderer/open-pull-request.ts:67`, `apps/desktop/src/renderer/view/merge-pull-request.ts:98`, `apps/desktop/src/shared/new-inspection.ts:66`
```

Why it matters: the sentence goes into the release note. At a cleared head whose chain stopped at another stage than the pull request's, the offer is `chain`. The section draws the control beside "Open pull request" whatever that press offers, and beside a "Merge" that takes no press. So "until the inspection is cleared" is false in both.

```markdown
The button stands at the foot of the view, in the Changes tab's bar, in the head of a file you edit, and in the pull request's section beside "Open pull request" or beside a "Merge" that is off or that merges a hotfix branch. Where the chain cannot start, the reason stands under the button. That is so while the worktree holds a change you have not committed, and while a pane of the work item runs a stage of its own chain.
```

```aicd
verdict: fixed 90461b429e8eb958983d4b0bc0d6f230db4d0107
answer: The sentence on where the button stands is the round's. The fragment also gains two items for what findings 1 and 2 changed: a branch with no work records shows no such button, and the section names no pane's chain on a route that takes no inspection.
location: `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md`
```

## Confirmations

What matched: the change does what the issue asks of the view. The states of `Chain` in `apps/desktop/src/shared/protocol-chain.ts` were each read against `inspectionOffer` and against the step a start runs in `apps/desktop/src/daemon/chain/step.ts`. A chain that is parked, or that rests on its request, on the work it is built after or on the usage limit, offers nothing. A wait for the machine leaves the chain `running`. A stopped chain with a question open is refused by the start with "Answer them first", and nothing is written. The policy half of the *Done when* waits for finding 1.

What matched: no press starts a run beside a stage the daemon knows of, merges, or throws an answer away. `whyNoStart` refuses while the daemon's chain runs or a session works, a press's start takes back no merge under way, and the chain's run merges no pull request. At a cleared head whose pull request carries it, a press rests at once.

What matched: what worked before still works. "Retry pull request" and "Merge" read no value this work changed, and "New inspection" keeps its place before the stopped chain.

What matched: the tests protect the change. The seams the diff touches are the pane's stage handed to `pressOffered`, the words by the offer, and the commit bar's place, and `trail/phases/phase-1.md` holds a red mutant for each. The offer's new value on the protocol is compared whole in `apps/desktop/test/daemon-new-inspection.test.ts`. This round ran no further break.

What matched: the rule stands in one place. `inspectionOffer` is called by the daemon's press, the control, its place and `pullRequestOffer`, and `apps/desktop/src/shared/pull-request-retry.ts` decides the one stage the rule yields to. No other unit decides what starts a stopped chain for a person.

What matched: two builds side by side. An older window reads nothing of `inspectionStarted.offered`, and its presses are judged by this daemon's rule. This window beside an older daemon shows the new starts, and that daemon refuses them with its own sentence. The comment of `inspectionOffer` says that a daemon of an earlier build sends no `buildCommits`; the one of release 0.20.0 does send it, so that window shows "First inspection" there too, which `frame/plan.md` *Operational impact* already says.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a work item's chain and its refusals alone; the two lines it grew by are the pane's stage in the press's comment.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case is owed a judgment.

## Nits

| What differs | Location |
|---|---|
| Says that three places draw the control, where `frame/design.md` *Scope* 2 and the tree have four | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/grounding.md` *Facts*, F6, and *Policy clauses*, the row of `docs/product.md` item 2 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a press should be refused while an agent that a pane's session runs in the background builds the branch. The session's turn has ended and no build is a stage the pane tells, so neither read of the press sees it, and "First inspection" now stands from the first commit of a build | `apps/desktop/src/daemon/chain-start-refusal.ts#pressOffered` | the orchestrator |
| The suite, the repository-wide lint and the typecheck at the head, labelled `unverified` in `gaps.md` | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| P1: `node scripts/test-in-electron.mjs test/test_tmp_927.test.ts` in `apps/desktop` of a clone at the target, one file of three cases that print what they read. The first copies the case of `test/daemon-new-inspection-pane.test.ts`, leaves the told stage with no further word for three seconds, presses, closes the pane and presses again. The second removes `agentory/` in a commit of the built work item's branch, reads the offer and presses. The third calls `inspectionOffer` on six states | 3 passed. `LEFT`: refused with `PANE_STAGE_RUNS`, no session started. `CLOSED`: `inspectionStarted`, `first`. `NORECORDS`: the offer is `first` with no route and no pull request, and the press is refused with "The worktree holds no place for work records". `STATE`: the review alone with its rounds holding and an open pull request is refused; with a lapsed inspection it offers `chain` while its rounds do not hold and is refused once they do; no build and no chain, a chain rested after the frame, and a built direct route are each refused |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/src/daemon/daemon-chain-start.ts`: 851 lines, 849 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
