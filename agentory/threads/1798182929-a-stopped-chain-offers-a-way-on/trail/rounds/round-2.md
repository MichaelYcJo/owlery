# Review round 2: 1798182929-a-stopped-chain-offers-a-way-on

```aicd
target: e21fdc45e332e370978aba01562d514c4ad56757, fixes 18b57820c..e21fdc45e332e370978aba01562d514c4ad56757
```

This round reads the fix pass over round 1, the two merges of the base in its range, and the rule once more over each state and route. Phase 2, the shots and `user-flow.md`, follows and is not read here. Probes P1 to P3 ran once each in a clone at the target.

## Findings

### 1. "Open pull request" sends the person to the pane while the daemon's own chain runs, is parked or waits

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/pull-request-offer.ts:50`, `apps/desktop/test/pull-request-offer.test.ts:51`, `docs/design.md:499`, `docs/design.ko.md:499`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md:193`
evidence: executed P2, its rows `running`, `parked` and `rested waits usage`; `git grep -n "takes the inspection through its chain\|PANE_TAKES_IT" -- . ':!agentory/threads/*/trail'`
recurs: round-1#2
```

Why it matters: under a route that takes an inspection, the section reads "The work item's pane takes the inspection through its chain." in each of these three states. A person who follows it starts a second chain in a pane beside the daemon's, or looks for a pane that a handed-over work item never had. The sentence is older than this work. This work rewrote the condition it stands under, and settled it for a branch with no records and for a route with no inspection, so these three states are what is left. The function shared with round 1's finding 2 is `pullRequestOffer`.

The offer already holds a true sentence for each state, so the refusal ends with that one:

- Running: "The work item's chain is running already."
- Parked: "The work item's chain waits for the answers to its questions. Answer them first."
- Resting on a hold: "The work item's chain waits, and what it waits for starts it again."

One case pins the old words: line 60 of `apps/desktop/test/pull-request-offer.test.ts`, a running chain, whose title says "as while the chain runs". `apps/desktop/test/pull-request-press.test.ts:29`, `apps/desktop/test/view-open-pull-request.test.ts:31` and the other rows of `pull-request-offer.test.ts` hold no chain and stand. No case holds a parked or a waiting chain here. The search finds the sentence's own words, so it is a sample of the places that say the same in others.

```ts
// apps/desktop/src/shared/pull-request-offer.ts, in pullRequestOffer
const way = inspectionOffer(item);
const wayBack = "offers" in way ? way.offers : null;
const uninspected = Boolean(item.reviewed) || item.route?.route === "direct" || item.route?.route === "review";
// While the daemon's chain runs or waits, the way to an inspection is that chain, so the offer's own sentence says it.
const { chain } = item;
const chainGoes = chain?.state === "running" || chain?.state === "parked" || (chain?.state === "rested" && chain.waits !== undefined);
const otherwise = "offers" in way || uninspected ? null : chainGoes ? way.refused : PANE_TAKES_IT;
const ends = item.noRecords === true ? NO_RECORDS : otherwise;
```

```ts
// apps/desktop/test/pull-request-offer.test.ts, in place of the two lines on `running`; the title's last clause then reads
// "and says the chain's own state where it runs, is parked or waits"
for (const [chain, says] of [
  [{ state: "running" }, "The work item's chain is running already."],
  [{ state: "parked" }, "The work item's chain waits for the answers to its questions. Answer them first."],
  [{ state: "rested", waits: "usage" }, "The work item's chain waits, and what it waits for starts it again."],
] as const)
  expect(pullRequestOffer({ ...lapsed, chain: { says: "", stages: [], since: 1, ...chain } }), chain.state).toEqual(refused(`The inspection cleared at \`ccccccc\` lapsed at \`ddddddd\`, so the pull request does not open. ${why} ${says}`));
```

```markdown
<!-- docs/design.md:499, and the `to:` of that item in frame/design.md *Rule changes* -->
nothing where the route takes no inspection, what the daemon's chain does where it runs, is parked or rests on a hold, and otherwise that the work item's pane takes the inspection through its chain
<!-- docs/design.ko.md:499, and its item -->
경로가 검수를 받지 않으면 아무것도 덧붙이지 않고, 데몬의 체인이 돌거나 답을 기다리며 멈춰 있거나 붙잡기에서 쉬면 체인이 어떤 상태인지 말하며, 그 밖에는 작업의 패인이 그 체인으로 검수를 받는다고 말합니다.
```

The comments of `PANE_TAKES_IT` and `pullRequestOffer` and the row W18 of `frame/design.md` name the same condition and move with it.

```aicd
verdict: fixed 551124762cd4abb93cbe35389ca2ea6a43ddc817
answer: While the daemon's own chain runs, is parked or rests on a hold, the refusal ends with the offer's own sentence for that state. A resting chain with no hold still names the pane. A private helper, `wayElsewhere`, holds the condition in place of the round's nested expression, since the direct route now says nothing of records either, and direct is asked first. The unit's paths, each held by a case of `apps/desktop/test/pull-request-offer.test.ts`: running, parked, resting on a hold, resting with none, direct, direct with no records root, no records root, the review alone, and a start offered. The three states were seen red on mutants. The evidence's search still prints the constant, the arm that uses it, the policy row in both editions, the frame, and cases whose work item stores no chain or a chain that rests with no hold: in each the pane is the way.
location: `apps/desktop/src/shared/pull-request-offer.ts`, `apps/desktop/test/pull-request-offer.test.ts`, `docs/design.md`, `docs/design.ko.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md`
```

### 2. Two chains that rested for the person's next commit offer nothing after that commit, while the view says the chain goes on

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/new-inspection.ts:75`, `docs/architecture.md:517`, `docs/architecture.ko.md:517`, `apps/desktop/src/daemon/chain/judgments.ts:564`, `apps/desktop/src/daemon/chain/says.ts:297`, `apps/desktop/test/new-inspection.test.ts`
evidence: executed P1, its lines `A direct`; executed P3, its lines `UNPLANNED`
recurs: round-1#2
```

Why it matters: in both states the person does what the view asks, nothing follows, and no control stands.

- **A route left to the orchestrator and judged direct with nothing built.** A work item made from an issue with a pane gets that judgment right after its creation. The view then says "The orchestrator judged the route: direct, and your look decides that the work is done. The chain goes on once the work is built." The person commits the build. P1 read the offer refused, the place "Direct: the route takes no inspection", the same chain sentence, and beside "Open pull request" no way at all. The records do owe a step: `docs/architecture.md`, in the paragraph on a route left to the orchestrator, has such a judgment made again once the branch holds a build. P1 then started the chain with the daemon's own call, and it judged the route again. The step for the person's look, which is how a direct route ends, is written at that second judgment, so it never appears.
- **A routing that names a crafter, with no plan.** The chain rests with "Commit a frame, or answer `Implementation` with `the session` in the routing, and the chain goes on." P3 committed the frame and read the offer refused, with the same sentence still standing and "The work item's pane takes the inspection through its chain." beside "Open pull request". A pane cannot build it: its chain command says "the daemon's chain builds the plan's phases, and a pane hands no build. Start the work item's chain in Owlery". A person comes here only by an edit of `routing.md`, so this one is rarer.

Nothing in the daemon starts either chain, since `chain-restart.ts#restartsFrom` starts a rested chain only at the end of its route. The states with a build under the inspection alone and the review alone offer a start, and P3 pressed both. Under direct, "Route…" is a way out that the view does not name. A chain that rested because its routing names the person's own session as the builder is offered "First inspection" once the build stands. The function shared with round 1's finding 2 is `inspectionOffer`.

The fix is one more case of the rule, read from values the work item carries already. It narrows W3's "whose route is direct, offers this no more than today" to a direct that is final.

```ts
// apps/desktop/src/shared/new-inspection.ts, before the last return; `roles` joins the function's Pick
// A chain that rested for a commit the branch now holds: a build under a judgment of direct made with nothing built, which is made again, and the frame a named crafter builds to.
const judged = route?.left?.judged ?? null;
const judgesAgain = built && route?.route === "direct" && judged !== null && judged.read === null;
const planned = !built && recorded?.framed === true && workItem.roles?.implementation === "crafter";
if (verdict === null && (judgesAgain || planned)) return { offers: "chain" };
return { refused: NOTHING_TO_OFFER };
```

```ts
// daemon/chain/judgments.ts#routeJudgedSays, and says.ts#unplannedSays: neither chain goes on by itself.
" Once the work is built, start the chain again."
"... Commit a frame, or answer `Implementation` with `the session` in the routing, and start the chain again."
```

```markdown
<!-- docs/architecture.md:517, after the sentence on "First inspection" -->
Otherwise it offers "Continue chain" where the branch holds no verdict and came to hold what its chain rested for: a build, after the orchestrator judged the route direct with nothing built, or a frame, where the routing names a crafter and nothing is built.
<!-- its last sentence -->
Neither does one that none of these cases names, such as one whose branch holds its routing alone and whose chain did not stop.

<!-- docs/architecture.ko.md:517, the same two places -->
그것도 아니고 브랜치에 판정이 없으며, 체인이 쉬면서 기다리던 것이 브랜치에 생겼으면 "Continue chain"을 내놓습니다. 아무것도 만들지 않았을 때 orchestrator가 경로를 직접 하는 경로로 판단했는데 구현이 생긴 경우와, routing이 crafter를 밝혔고 구현이 없는데 프레임이 생긴 경우입니다.
위의 어느 경우에도 들지 않는 작업도 그렇습니다. 브랜치에 routing만 있고 체인이 멈추지 않은 작업이 그런 예입니다.
```

The two `add` items of `frame/design.md` *Rule changes*, H1 and W3 move with the paragraph. The old words of the two chain sentences are pinned in `apps/desktop/test/chain-orchestrator.test.ts`, `apps/desktop/test/chain-judgments-route.test.ts`, `apps/desktop/test/chain-command-stages.test.ts` and `apps/desktop/test/chain-prompts.test.ts`. The chain command prints the judgment's sentence in a pane too, where the session goes on with `owed`, so the fix pass reads that the new words hold there.

```aicd
verdict: fixed 551124762cd4abb93cbe35389ca2ea6a43ddc817
answer: Both parts are taken, as W19, W3 and H1 of the frame now state. It departs from the paste in three places. Under the review alone a named crafter's committed frame offered nothing with the paste, because that route returns first; a case of `apps/desktop/test/daemon-new-inspection.test.ts` found it red, and the arm now reads the frame too. The judged route's sentence tells a pane to run `owed` again once the work is built and committed, since a pane has no start of the daemon's chain to press. The unplanned sentence ends its second path with "build the work yourself", since a start with nothing built and the session as builder offers no control until a build stands. The unit's paths, held by `apps/desktop/test/new-inspection.test.ts`: a build under a direct route judged with nothing built, the same judged on a built branch or chosen by the person, a frame with and without a named crafter, a frame beside a build, a frame under the review alone, and a verdict in the records. The daemon case commits each of the two and presses. Mutants of each condition are red; the one that took "nothing built" away from the frame's arm survived at first, and the case of a frame beside a build under direct, committed in `5524210309ce19e48a274846e4585411f6dd6960`, turns it red. What stays: the offer reads that `frame/design.md` stands and the build reads `frame/plan.md`, which `gaps.md` names.
location: `apps/desktop/src/shared/new-inspection.ts`, `apps/desktop/src/daemon/chain/judgments.ts`, `apps/desktop/src/daemon/chain/says.ts`, `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/test/new-inspection.test.ts`, `apps/desktop/test/daemon-new-inspection.test.ts`, `apps/desktop/test/chain-orchestrator.test.ts`, `apps/desktop/test/chain-judgments-route.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md`
```

### 3. A branch with no records root and an open pull request lost its button, and nothing in the view says why

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/merge-offer.ts:119`, `apps/desktop/src/shared/new-inspection.ts:60`, `docs/design.md:484`, `docs/design.ko.md:484`, `apps/desktop/test/merge-offer.test.ts`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md:10`
evidence: executed P2, its rows `no records, open PR`; read `apps/desktop/src/renderer/view/merge-pull-request.ts:98`
regression: round-1#2
recurs: round-1#2
```

Why it matters: `inspectionOffer` refuses a branch with no records root since the fix pass. The frame's W17 has the refusal's sentence stand in the pull request section beside "Open pull request". The fix put it there alone. Once the pull request is open, that control gives way to "Merge", which is off with "No inspection is cleared at the branch's head, so the pull request does not merge." P2 read no other word: the view's foot says "No inspection yet". Before the fix, "First inspection" stood there and its refused press gave the reason. So the one state that offered the button before this work is now the one state that explains nothing. The defect came from the fix, which followed round 1's paste. That paste named `pull-request-offer.ts` and not the merge.

The changelog says "Its pull request's section says that the records have to be set up first", and its next sentence speaks of an open pull request. That is false for an open one. The entry's lead also says "A branch that holds no work records", and a branch whose repository is set up and that holds no record of its own does show the button.

```ts
// apps/desktop/src/shared/merge-offer.ts: `noRecords` joins the function's Pick as optional, and NO_RECORDS is imported from ./new-inspection, which imports nothing of this module
if (item.noRecords === true) return { is: "refused", why: `${NO_INSPECTION_SAYS} ${NO_RECORDS}` };
return { is: "refused", why: typeof item.reviewed === "string" ? REVIEWED_SAYS : NO_INSPECTION_SAYS };
```

```markdown
<!-- docs/design.md:484, at the end of "and the sentence says why, as ..." -->
Where the branch's head holds no records root, the sentence goes on with that the records have to be set up.
<!-- docs/design.ko.md:484 -->
브랜치의 head에 기록 루트가 없으면 문장은 이어서 기록을 먼저 설정해야 한다고 말합니다.

<!-- changelog.md:10 -->
- **A branch with no place for work records shows no such button,** as in a repository you have not set up for the Owl Chain. Its pull request's section says that the records have to be set up first. Before, "First inspection" stood there once a pull request was open, and every press was refused.
```

A case of `apps/desktop/test/merge-offer.test.ts` holds it: `inspection: null` with `noRecords: true` gives both sentences, and a hotfix branch still merges. The two items of design.md are new items of `frame/design.md` *Rule changes*.

```aicd
verdict: fixed 551124762cd4abb93cbe35389ca2ea6a43ddc817
answer: "Merge" goes on with the reason where the branch holds no records root and the route is not direct. The direct route is the departure from the paste, on the orchestrator's word: no inspection follows there, so neither the merge nor "Open pull request" speaks of records. The sentence itself is new, since a root in the earlier form reads as none: it says that Owlery reads no place there, and that "Records and check…" sets the records up or moves the earlier ones, which is true of both. The unit's paths, held by `apps/desktop/test/merge-offer.test.ts`: no records root, the same under direct, a hotfix branch, which still merges, and a field no daemon sent. The earlier arms, a draft and a lapse, keep their own sentences. The two conditions were seen red on mutants. The changelog's item was rewritten to the round's lead, and narrowed again when phase 2 closed to where "Open pull request" or "Merge" waits for an inspection.
location: `apps/desktop/src/shared/merge-offer.ts`, `apps/desktop/src/shared/new-inspection.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/test/merge-offer.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts`, `docs/design.md`, `docs/design.ko.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the paragraph at `docs/architecture.md:517` and its Korean edition were read clause by clause against `inspectionOffer`, and P2 ran the rule over 23 states under the four routes. Each clause holds and both editions say one thing. Finding 2 adds a case the paragraph states as offering nothing, which the code does too, so it is no false sentence of this close. Both searches of the finding's evidence line were run again: they print the paragraph, its citation at line 514 of each edition, the comment of `new-inspection.ts` and the case, and each cites the opening that stands.

```aicd
confirms: round-1#2
```
What holds: P3 took the root away in a commit and read `noRecords` true, no offer, and a press refused with `NO_RECORDS`. The field is read wherever a reading of a branch is made: at a moved head and at a creation. The creation's read is held by three cases of `apps/desktop/test/daemon-creation-panes.test.ts`, which fail with the read broken. Finding 3 is what the close left unsaid beside "Merge".

```aicd
confirms: round-1#3
```
What holds: P3 left a told stage standing in a live pane and pressed. The refusal names the close of the pane. The pane was closed and the next press started the chain.

```aicd
confirms: round-1#4
```
What holds: the last paragraph of `changelog.md` names the places the control stands in as `open-pull-request.ts` and `view/merge-pull-request.ts` draw it. Finding 3 is on another entry of the file.

What matched: the change does what the issue asks. The policy says which heads offer a way on, and the view offers it where the policy says. This is the walk, one row for each state. `W` is the whole Owl Chain, `I` the inspection alone, `R` the review alone, `D` direct. "Foot" is the inspection's place with the chain's sentence under it, and "section" the pull request's.

| State | W and I | R | D | Does the press do it, or does the view say why not |
|---|---|---|---|---|
| Frame committed, nothing built, chain rested | nothing | nothing | nothing | The chain's sentence says what it rests for. False where the frame is what it asked for: finding 2 |
| Built, no chain or a rested one | First inspection | Continue chain | nothing | Yes, from round 1, or from the gate under I. D: the foot says the route takes no inspection. After a direct judged with nothing built: finding 2 |
| Built, pull request open | First inspection | Continue chain | First inspection | Yes. D with no records of its own: the press is refused and names "Route…" |
| Rounds hold, no inspection owed | does not arise | nothing | nothing | R: "Reviewed: the route takes no inspection". D: "Direct: your look decides it is done" |
| Stopped at the route's judgment, the frame, a build, a round, a fix pass, the gate or the inspection, with no verdict | Continue chain | Continue chain | Continue chain | Yes, at the step the records owe |
| Stopped at the pull request's stage, inspection cleared | Retry pull request | Retry pull request | Retry pull request | Yes, that stage alone |
| Stopped elsewhere, inspection cleared | Continue chain | Continue chain | Continue chain | Yes, and it rests with a sentence where nothing is owed |
| Running | nothing | nothing | nothing | The foot says the stage. The section under W and I names the pane: finding 1 |
| Parked | nothing | nothing | nothing | The foot says it waits for the answers. The section: finding 1 |
| Resting on a hold | nothing | nothing | nothing | The foot says the hold, and "Start now" stands for the usage limit. The section: finding 1 |
| Inspection lapsed | New inspection | Continue chain until the rounds hold, then nothing | New inspection until the records owe nothing, then nothing | Yes. The lapse's sentence stands under the foot's head |
| Verdict withheld or undecided | New inspection | Continue chain | New inspection | Yes. The verdict stands in the section's sentence |
| Cleared, no pull request | nothing; "Open pull request" | see below | nothing; "Open pull request" | Yes |
| Cleared, pull request open | nothing; "Merge" | see below | nothing; "Merge" | Yes |
| Archived, or merged | nothing | nothing | nothing | The view of an archived one takes no act, and a merged one offers "Archive" |
| No records root, no open pull request | nothing | nothing | nothing | The section says to set up the records |
| No records root, pull request open | nothing | nothing | nothing | Nothing says why: finding 3 |
| A pane runs a stage of its own chain | as above | as above | as above | The press is refused, and says when to press again |

What matched: the order of "Retry pull request" and "Continue chain" at a cleared head under the review alone. The inspection reads `cleared` only where the head's own routing takes one (`apps/desktop/src/daemon/inspection-state.ts#inspectionAt`). So the state exists only between a person's change of the route and the commit of that change. In that window the records still owe the step `cleared`, and the retry's press runs the pull request's stage as it says. Once the change is committed, the inspection lapses and the retry goes. "Continue chain" is offered in the same window where the chain did not stop there and the rounds do not hold, and its press rests with the cleared head's sentence.

What matched: two builds side by side. An older window drops `noRecords`, keeps "First inspection" where a pull request is open and the pane's sentence beside "Open pull request", and this daemon refuses either press with `NO_RECORDS`. This window beside an older daemon gets no field, so it shows "First inspection" on a built branch with no records and "Continue chain" on a stopped one, and that daemon refuses each with its own sentence. Nothing starts in any pair.

What matched: a repository that gains its records root later. The daemon reads the root at the branch's head, so the button comes at the read after a commit or a merge of the base brings it onto the branch, and a setup of the repository's main branch alone brings none. `NO_RECORDS` says both steps. A root in the worktree that no commit holds changes nothing, and the start would refuse it as a loose change. A read that git fails says nothing and logs it, so it hides no button.

What matched: the merges of the base. `7701ca82a` holds each line both parents added to `docs/architecture.md` and `docs/architecture.ko.md` and no line that neither has. `e21fdc45e` has the tree git makes alone from its parents.

What matched: a chain #470 stopped over a planted repository. P1 read "Continue chain" on it, and the stop's sentence ends with "Then continue the chain", which is this press. Where the repository is an untracked folder, the press is refused with "The worktree holds a change no commit holds, at vendor/x/." and the button stays; after the folder was deleted the next press ran the chain to its rest. Where the stage committed it as a gitlink, the press starts the chain with the repository standing, since #470 takes the person's start as their word on what still stands. The planted program ran in neither.

What matched: what worked before still works, and the tests protect the fix pass, but for the states the findings name. The seams of the fix are the root read at a moved head, the root read at a creation, and the field the offers read. The close of round 1's finding 2 claims a red mutant for the first and the last, and this round broke the second.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a work item's chain and what refuses it; this work adds two lines of comment.

One subject: `apps/desktop/src/daemon/records-place.ts` still holds the place for work records in a repository, and `rootlessAt` asks of a commit what its neighbour `rootOf` asks of a folder.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case is owed a judgment.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a press should be refused while an agent that a pane's session runs in the background builds the branch, carried from round 1 with no answer in the records | `apps/desktop/src/daemon/chain-start-refusal.ts#pressOffered` | the orchestrator |
| The suite, the repository-wide lint and the typecheck at the head, labelled `unverified` in `gaps.md` | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| P1: `node scripts/test-in-electron.mjs test/test_tmp_927b.test.ts` in `apps/desktop` of the clone, two cases on a daemon and the fake adapter. The first leaves the route to the orchestrator, has it judge direct with nothing built, commits a build, reads the offers and presses. The second has a fix pass plant a repository at `vendor/x`, once committed as a gitlink and once untracked, and presses | `A direct`: `buildCommits` 1, `judged.read` null, the offer refused with the sentence for nothing to offer, `wayBack` null, the press refused; `Daemon#startChain` then ran a second `route` stage. `B`: the offer is `chain` in both. Committed: the press gave `inspectionStarted` and the chain ran on to its inspection. Untracked: refused, naming `vendor/x/`, and started after the delete. The first case then failed on the probe's own answer for its next route, which P3 repeats |
| P2: `node scripts/test-in-electron.mjs test/test_tmp_927c.test.ts`, one case that prints `inspectionOffer`, `pullRequestOffer`, `pullRequestRetry`, `mergeOffer` and `placeShown` for each of 23 states under four routes | passed. The table above gives its rows |
| P3: `node scripts/test-in-electron.mjs test/test_tmp_927d.test.ts`, four cases: a told stage left in a live pane; the records root removed in a commit; a routing that names a crafter with no plan, then the frame committed; a route judged the inspection alone and the review alone with nothing built, then built | `LEFT` refused with `PANE_STAGE_RUNS`, `CLOSED` started. `NORECORDS`: the field is true, the offer and the press refused. `UNPLANNED`: rested; two seconds after the frame's commit still rested, `framed` true, `buildCommits` 0, the offer refused; `Daemon#startChain` then started, and the build's fake session failed on the probe's own files. `JUDGED`: `first` and `chain`, both started by the press |
| `daemon-creation.ts` with `rootless: false` at a creation, then `node scripts/test-in-electron.mjs test/daemon-creation-panes.test.ts -t "work items"` | red: 3 failed, each on `noRecords` |
| `git merge-tree --write-tree e21fdc45e^1 e21fdc45e^2` | the tree of `e21fdc45e` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/src/daemon/daemon-chain-start.ts`: 860 lines, 858 at the merge base. `apps/desktop/src/daemon/records-place.ts`: 832 lines, 821 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
