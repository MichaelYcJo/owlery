# Review round 3: 1798182929-a-stopped-chain-offers-a-way-on

```aicd
target: 84ba8902e6a6bdda769f02de2258a3bbaab14945, fixes e21fdc45e332e370978aba01562d514c4ad56757..84ba8902e6a6bdda769f02de2258a3bbaab14945
```

This round reads the fix pass over round 2 and phase 2, its shots and `user-flow.md`. The probes and the breaks ran in clones at the target.

**No chain of findings stands at its third finding.** Each finding of round 2 names `round-1#2`, so each stood at a chain's second, and all three are closed. No open finding below names an earlier one. Finding 2 stands in the work item's records alone, so it counts toward neither signal.

## Findings

### 1. Two of the work's cases pass only where the program is faster, or slower, than the case

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-new-inspection.test.ts:234`, `apps/desktop/test/daemon-new-inspection.test.ts:246`, `apps/desktop/test/new-inspection-view.test.ts:281`
evidence: executed B1 and B2 of *Probes*, each red; executed B3, the repair below under both delays, green
```

Why it matters: each fails right code on a loaded machine, and the failure names a sentence or a stored chain and not the wait. The broad gate, the inspection and the release's `check` run them under load. `docs/testing.md` *Waits* has a case wait for the state its next read stands on.

- **The case of W19 reads the rest that stood before the press.** The daemon answers `inspectionStarted` before it sends the lists that carry the running chain (`apps/desktop/src/daemon/daemon-chain-start.ts:260`). `c.chain(a.id, "rested")` takes the newest lists at once. Until those lists arrive the chain in them is the old one, which is `rested` too. So the case reads the sentence of the first judgment, and after the fourth press the sentence of the chain with no plan. `startChain` of `apps/desktop/test/chain-run.ts` waits for the running chain for this reason, and the case of W2 in `apps/desktop/test/chain-gate-failures.test.ts` tells the two states apart by the count of stages.
- **The built-app case gives itself the four seconds its gate sleeps.** It has to see the button gone and the store at `running` before `sleep 4` ends. After that the store holds three stages for good, and the wait for two runs out at 30 s.

The other cases the work adds or changes that press or read a program were read for the same: the rest of `daemon-new-inspection.test.ts`, `daemon-new-inspection-pane.test.ts`, `chain-gate-failures.test.ts` and `open-pull-request-view.test.ts`. Each waits for a state that only its own act brings.

```ts
// apps/desktop/test/daemon-new-inspection.test.ts, in the case of W19, after `readAt`
/** The chain at its rest after a press: the answer comes before the lists that carry the running chain, so the rest before the press is told apart by its stages. */
const restedPast = (before: Chain) =>
  c.until(() => {
    const chain = c.workItem(a.id)?.chain;
    return chain?.state === "rested" && chain.stages.length > before.stages.length ? chain : undefined;
  });
// line 234
expect((await restedPast(rested)).says).toBe(reviewedSays(0));
// line 242
const unplanned = await c.chain(a.id, "rested");
expect(unplanned.says).toBe(unplannedSays());
// line 246
const built = await restedPast(unplanned);
```

```ts
// apps/desktop/test/new-inspection-view.test.ts, the config's gate: it runs until the case lets it go, and the other cases, which hold nothing, keep their four seconds
"Broad gate": `while [ -e '${join(made.base, "hold")}' ]; do sleep 0.1; done; sleep 4`
// before the press that starts the chain
writeFileSync(join(made.base, "hold"), "");
// after the stored chain was read as running, in place of the comment on four seconds
rmSync(join(made.base, "hold"));
```

```aicd
verdict: fixed 4eb01b30dd1527a7c4f944e489b3e8dc348fe55a
answer: Both cases are repaired as the round gives them, with one departure. The hold is a helper of the built-app file, `holdGate`, and the gate's four seconds are gone, since a third case of the class stood in that file: the one of #66 that reads the bar's place while the gate runs and gave itself the same four seconds. With a wait of 2 s between the daemon's answer and its lists, and one of 6 s after the press in each of the two built-app cases, the cases as they stood failed, three of 16; the repaired ones pass, 16 of 16, and pass without the delays. Every other case the work adds or changes that presses, or reads a program, was read once for the class: `daemon-new-inspection.test.ts`, `daemon-new-inspection-pane.test.ts`, `chain-gate-failures.test.ts`, `open-pull-request-view.test.ts`, `records-place-checkout.test.ts` and the three files of the lists' fields. Each waits for a state only its own act brings, and the store is written before the lists are sent, so a read of the store after the window drew the state holds it.
location: `apps/desktop/test/daemon-new-inspection.test.ts`, `apps/desktop/test/new-inspection-view.test.ts`
```

### 2. Three sentences of the changelog say more than the tree holds

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md:9`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md:12`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md:13`
evidence: executed P1, its rows `unplanned, no frame`, `hold` and `no records, open PR`; read `git show fc2890d8a:apps/desktop/src/shared/new-inspection.ts` and `apps/desktop/src/daemon/chain-command-stages.ts#BUILD_IN_A_PANE`
```

Why it matters: the release's note takes these sentences, and a person reads them as what the app does. Each other sentence of the file, its title and its last paragraph were read against the code and hold.

- **"'New inspection' stands where it did."** At the base it stood over a lapsed inspection while the chain rested on a hold. It does not now, which is W6.
- **"The pull request's section names the pane's chain only where that chain is the way to an inspection."** Where the routing names a crafter and there is no frame, the section still says "The work item's pane takes the inspection through its chain.", and a pane there answers that it "hands no build". The item's second sentence is false under the review alone, where the section says nothing while the chain runs.
- **"'Retry pull request' and 'Merge' stay as they were."** The sentence beside a "Merge" that is off is new where the branch holds no place for records, as the item two above says.

```markdown
<!-- line 9 -->
- **"New inspection" stands after a commit that lapsed the inspection, and after a verdict that withheld it or stayed undecided,** as before, but no longer while the chain waits. It stands there in place of "Continue chain" when the chain stopped too.
<!-- line 12 -->
- **The pull request's section no longer names the pane's chain where Owlery's own chain runs or waits, or where the route takes no inspection.** While that chain runs or waits it says so on a route that takes an inspection, and on the others it says nothing of a chain.
<!-- line 13, its first sentence -->
- **"Retry pull request" and "Merge" stand where they did.**
```

```aicd
verdict: fixed 4eb01b30dd1527a7c4f944e489b3e8dc348fe55a
answer: Lines 9 and 13 stand in the round's words. Line 12 departs from them, because the code changed with it on the orchestrator's word: `wayElsewhere` now names no pane's chain where the routing names a crafter and nothing is built. A case of `apps/desktop/test/pull-request-offer.test.ts` holds it, with the running chain, the person's own session and a build beside it, and each condition of the arm was seen red on a mutant. The item lists that state with the other two. Its last sentence says that the section names no chain to go to, since under the review alone a branch with no records root still reads that no chain runs. Both nits on `user-flow.md` are taken, the first in the round's words and the second by the order of the arrows.
location: `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/changelog.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/user-flow.md`, `apps/desktop/src/shared/pull-request-offer.ts`, `apps/desktop/test/pull-request-offer.test.ts`, `docs/design.md`, `docs/design.ko.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/design.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/frame/plan.md`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: P1 gives the offer's own sentence for a running, a parked and a held chain under the whole Owl Chain and the inspection alone, and nothing under the other two routes. `wayElsewhere` in `apps/desktop/src/shared/pull-request-offer.ts` asks the direct route first, then the records, then the review alone, and `docs/design.md:499` and `docs/design.ko.md:499` give that order. The search of the finding was run again: outside the records it prints the constant, its use, and cases with no running or waiting chain.

```aicd
confirms: round-2#2
```
What holds: P1 gives "Continue chain" after the build and after the frame, and nothing before either. The case of W19 presses both: the route is judged again on the build and leaves the person's look, and the crafter builds to the frame. Finding 1 is on how that case waits and not on what it shows. The three departures from round 2's paste are right. The arm for the frame under the review alone is needed, since that route returns before the last arm. The pane's sentence names `owed`, which a pane's session runs, and no button of the view. "Build the work yourself" is what that answer means, and "First inspection" stands once the build does.

```aicd
confirms: round-2#3
```
What holds: P1 gives both sentences beside a "Merge" that is off, with no records root, under three routes, and the first alone under direct. "Records and check…" stands in the repository's menu (`apps/desktop/src/renderer/view/menus.ts#repositoryMenu`), and its dialog sets the records up, or moves a root in the earlier form (`apps/desktop/src/daemon/daemon-repositories.ts#planRecords`), so the sentence is true of both. Leaving direct out is right: no inspection follows there, and the hand-over of round 2 named the old words as a limit.

What matched: the walk of round 2 for the states the rule now takes, from P1 and P2. Every other row of that table stands but the three its findings closed.

| State | Whole and inspection alone | Review alone | Direct | Does the press do it, or does the view say why not |
|---|---|---|---|---|
| Judged with nothing built, before the build | nothing | nothing | nothing | The chain's sentence says to start it again once the work is built |
| The same, once built | First inspection | Continue chain | Continue chain | Yes. Under direct the route is judged again |
| Direct, judged again on the build | does not arise | does not arise | nothing | "Direct: your look decides it is done", with the step for the look |
| The same with an open pull request | First inspection | Continue chain | First inspection | Yes, the step the records owe |
| A crafter named, no frame | nothing | nothing | nothing | The chain's sentence says to commit a frame and start it again |
| The same, once the frame is committed | Continue chain | Continue chain | Continue chain | Yes, the build of phase 1 |
| A frame for the person's own session | nothing | nothing | nothing | The chain's sentence says to build it in a pane; once built, the second row |

What matched: the two limits `gaps.md` names are limits and no findings.

- **One file of a frame alone.** P2 committed each. The design alone gives "Continue chain", and the press rests again with the sentence that names `frame/plan.md`, so the person is told what is missing. The plan alone gives nothing, though the daemon's own start would build. The sentence asks for "a frame", which `docs/aicd.md` *A work item's directory* lists as the design, the plan and the questions, and the design's commit brings the button. To close it in words, the sentence can name both files: "Commit a frame, `frame/design.md` with `frame/plan.md`, and start the chain again".
- **A routing edited by hand to name a framer.** P2 read nothing offered. No sentence of the app asks for that edit, and the policy says a branch that holds its routing alone is offered nothing.

What matched: the shots. Of the 20 views, ten were opened, five in each appearance: `frame`, `took`, `conversations`, `parked` and `held` in dark, and `inspection-alone`, `workflow-edit`, `usage`, `judged-direct` and `direct` in light. Each shows what the row of `trail/phases/phase-2.md` says: the button at the foot, beside "Open pull request" and in the edited file's head, and each of the three sentences of a chain that runs or waits. By that table no view of the scene shows W17's sentence, beside "Open pull request" or "Merge". The built-app case of `apps/desktop/test/open-pull-request-view.test.ts` holds the first of the two in the page.

What matched: `user-flow.md` against `inspectionOffer`, `pullRequestOffer`, `mergeOffer` and `pressOffered`. Each branch of the drawing exists, and the two places it differs are nits.

What matched: the choices phase 2 took. One theme is enough, since the control takes its colours from tokens and no style changed.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a work item's chain and what refuses it, and this fix pass does not touch it.

One subject: `apps/desktop/src/daemon/records-place.ts` still holds the place for work records in a repository, and this fix pass does not touch it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case is owed a judgment.

## Nits

| What differs | Location |
|---|---|
| The drawing says "No button stands" while the chain waits for a hold to end. On the usage limit the view has "Start now" above the inspection's place, as `night-watch-dark-held.png` shows. Words for the box: "None of these buttons stands. Your answers, or the end of the hold, start the chain again. On the usage limit, 'Start now' starts it before the reset" | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/user-flow.md`, the box `waits` |
| "The first of these" lists the commit a rested chain waited for before "First inspection". With an open pull request and no verdict the code offers "First inspection" first. The arrow `state` to `first` goes before the arrow of the rested chain | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/user-flow.md`, the arrows from `state` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the head, labelled `unverified` in `gaps.md` | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| P1: `node scripts/test-in-electron.mjs test/test_tmp_927g.test.ts` in `apps/desktop` of a clone, one case that prints `inspectionOffer`, `placeShown`, `pullRequestOffer` and `mergeOffer` for 15 states under four routes | passed. The table above gives its rows |
| P2: `node scripts/test-in-electron.mjs test/test_tmp_927h.test.ts`, on a daemon and the fake adapter: the plan alone, the design alone, a routing that names a framer by hand, and direct with a crafter's frame | Plan alone: `framed` false, the press refused, and `Daemon#startChain` started, after which the fake build stopped on the probe's own files. Design alone: the press started, and the chain rested with the sentence that names `frame/plan.md`. Framer: the press refused. The fourth failed in the probe's own fixture, since the writer gives a chosen direct route no records, and it shows nothing |
| B1: a wait of 2 s in `daemon-chain-start.ts` between the answer `inspectionStarted` and the lists, then `node scripts/test-in-electron.mjs test/daemon-new-inspection.test.ts` | 12 passed in a run of the whole file. Red in a run of the W19 case alone, with a line that prints the lists held at the answer: they still held the old rest, and line 234 read the first judgment's sentence. So the case's result hangs on which message comes first |
| B2: a wait of 6 s in the case after the press that starts the chain, then `node scripts/test-in-electron.mjs test/new-inspection-view.test.ts` | red: "timed out after 30000 ms waiting for the chain stored with a second stage"; the file's other 3 cases passed |
| B3: both delays kept, with the repair of finding 1, then both files | 16 passed, with the old rest still in the lists at the answer |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the two files *One subject* names, 860 and 832 lines, as in round 2 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/documents-check.mjs` | passed: 8 documents, each with its Korean twin |
