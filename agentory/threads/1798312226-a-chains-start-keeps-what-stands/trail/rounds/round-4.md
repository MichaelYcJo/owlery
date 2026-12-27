# Review round 4: 1798312226-a-chains-start-keeps-what-stands

```aicd
target: e5a9f384ded03f0bf3d86919d6be5a65aef04329, fixes 1b6a6c8574923eae9609c2fdfa37dd4a828e3127..e5a9f384ded03f0bf3d86919d6be5a65aef04329
```

The verifying round over the texts that answer the first inspection, which was withheld on sentences the code contradicts in a neighbouring state, by the proofer that ran rounds 1 to 3. The branch's own commits in the range are `783115c04` and `e5a9f384d`. `fe21efeb8` merges the base at `51caadb8e`, which brought #2112. No line of code changed but the comment at the head of `apps/desktop/src/daemon/pane-agents.ts`.

## Findings

### 1. Three sentences of the release note are untrue in a state beside the one they name

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798312226-a-chains-start-keeps-what-stands/changelog.md:8`, `agentory/threads/1798312226-a-chains-start-keeps-what-stands/changelog.md:9`, `agentory/threads/1798312226-a-chains-start-keeps-what-stands/changelog.md:10`, `agentory/threads/1798312226-a-chains-start-keeps-what-stands/changelog.md:20`
evidence: read `apps/desktop/src/daemon/comment-send.ts:151`, `apps/desktop/src/daemon/daemon-word.ts:733` and `apps/desktop/src/daemon/daemon-word.ts:295`; executed `node <scratch>/out.cjs`, the bundle of `<scratch>/test_tmp_offer.ts`, where `<scratch>` is this round's scratch directory
```

Why it matters: the release note is what a person acts by, and the first inspection was withheld on sentences of this kind.

- Line 20 says that two starts wait. A third does. Where the person marks a step as taken on a work item whose merge Owlery makes, Owlery commits the mark, and that commit starts a chain that rests at the end of its route (`daemon-word.ts:733`). The commit waits for the agent, as the commit of a changed route does. The line also says that the chain starts after a change of the route. A chain that stopped, or that rests before the end of its route, does not (`chain-restart.ts#restartsFrom`).
- Line 8 says that "Send comments" is refused only over a file at the comments' own place. The send is also refused while an agent works, as line 19 says, while the chain runs, over a loose file outside the work item's directory and while an earlier batch stands open. "Only" is meant of the loose records, and the sentence does not say so. Its last sentence is untrue of a record that Owlery's own cut stage left: the chain does start then and takes the record up.
- Line 9 says that the commands of a pane's session are refused over a record that a cut stage left. Two of them are, `start` and `owed`. The commands that record an answer are not, as `docs/architecture.md:528` says, and "too" reads as if the refusal hung on the copy.

Line 10 is not untrue in the same way, but it leaves out the state a person sees most: while the chain runs or waits, the view offers neither control. Its text below says so.

```md
- **The commands with which a pane's session starts the chain and asks for its next step refuse the same thing.** Of such records, "Send comments" is refused only over a file that already stands where it would write the comments, and your comments stay pending then. Beside any other, such as a verdict of yours that nobody committed, the comments are sent and committed. Where Owlery runs the work item's chain, the chain does not start over that verdict, and Owlery says why.
- **A record that a stage of Owlery's own left behind when it was cut short is taken up again at the next start in Owlery**, as before. Where the copy Owlery kept of that stage no longer reads, the start can be refused over the record. In a pane, the commands that start the chain and ask for its next step are refused over such a record, whether that copy reads or not.
- **The work item's view shows the verdict your branch holds.** A verdict that stands only as an uncommitted file is not shown. While the chain neither runs nor waits, the view offers what comes next. On a route that takes an inspection, where the branch holds a build and no verdict, that is "First inspection", or "Continue chain" where the chain stopped. Once you commit a verdict that withholds, or that is undecided, it is "New inspection", and the new verdict is written after the one that stood.

- **A chain that was to start by itself, such as a build whose wait has just ended or a chain whose questions you just answered, stops instead and says why.** Start it again from the work item's view once the agent has ended. A start that follows a commit of Owlery's waits instead, since that commit waits for the agent. Such a start comes after you change the route of a chain that had reached the end of its route, and after you mark a step as taken where Owlery makes the merge. A merge of the base into your open pull request's branch waits too: Owlery tries it again at its next read of the pull request, which says meanwhile why it waits.
```

```aicd
verdict: fixed c20d2c734
answer: Lines 8, 9, 10 and 20 of `changelog.md` say the cases the finding names, or no longer say what the code contradicts. Lines 8, 9 and 20 are shorter than the texts proposed: they give up "only" and the count of the starts that wait, so no unnamed state makes them untrue.
```

### 2. The flow sends a branch that is cleared as it stands to "First inspection"

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798312226-a-chains-start-keeps-what-stands/user-flow.md:5`
evidence: executed `node <scratch>/out.cjs`, the bundle of `<scratch>/test_tmp_offer.ts`, where `<scratch>` is this round's scratch directory
```

Why it matters: the question now names a verdict that lapsed, and its "no" still takes in a verdict that cleared and has not lapsed. The view then offers nothing, and says that the inspection is cleared at the branch's head. Where the chain stopped, it offers "Continue chain", and the inspector's place does show a verdict. The "no" box says "First inspection" and that no verdict is shown. A route that takes no inspection goes wrong in the same box. The flow starts at a work item that still owes an inspection, so its first box can say that, and the question can stay as it is.

```mermaid
    view["You open a work item whose route takes an inspection and whose branch holds a build that no verdict clears as it stands"]
```

```aicd
verdict: fixed c20d2c734
answer: The flow starts at the work item the finding describes, with the text proposed.
```

## Confirmations

Round 3 left no finding to confirm.

What matched: the texts put in for the inspector's other reasons, each read against the code in the states beside its own.

- `docs/architecture.md:49`, on what ends a hold whose end no event told. The script gave: an agent left in the background still counts after an interruption and after a turn that an API error ended, and counts no more after a finished turn whose list does not name it. An agent dropped when the session was cleared counts again at its next tool call. A finished turn whose event holds no list changes nothing, a state the sentence leaves out and does not deny.
- `docs/architecture.md:528`, on a kept commit that does not read. `apps/desktop/src/daemon/loose-records.ts#ownLeft` still takes up the records of a gate that did not finish and a round's record that a settlement or a weighing closes, since neither asks for the kept commit. The records of a fix pass and those of the commit itself are refused.
- `docs/architecture.ko.md:49` and `:528` say the same as the English edition, sentence for sentence.
- The comment at the head of `apps/desktop/src/daemon/pane-agents.ts`, and A5 of `frame/design.md`: both hold in the same states.
- `changelog.md:22`, each sentence, by the same script and by `apps/desktop/src/daemon/daemon-panes.ts`. An agent that itself ended on an API error counts as ended.
- The rest of `changelog.md:20`: a build whose wait ended, a chain whose questions were answered, a chain that rested on the usage limit and a request's turn each store the chain `stopped` with the reason. A refused merge of the base is tried again at the next read, with the reason on the pull request.

What matched: whether the merge of the base holds with this work. Both sides changed the two editions of `docs/architecture.md` and of `docs/product.md` and no file of the code. No sentence that either side added is lost, and none stands that neither side holds.

What matched: the one line `case-candidates.mjs --new` prints, `paired` for `apps/desktop/test/chain-judgments.test.ts:103`. The case stands, as rounds 1 to 3 judged: its pair writes back a batch's record by another path of the stage.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|
| The cost cell says that an end no event tells holds the start "until the session's next turn ends". A5 of `frame/design.md` now says "until the session finishes a turn", which is what the code does | `agentory/threads/1798312226-a-chains-start-keeps-what-stands/frame/plan.md:14` |
| "끝나지 않은 전체 검사의 기록과 지적을 정리하거나" can be read as a decision that settles the gate's record. A comma after "기록과" leaves one reading: "끝나지 않은 전체 검사의 기록과, 지적을 정리하거나 저울질한 결정이 닫을 회차의 기록만 이어받고" | `docs/architecture.ko.md:528` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The view `file-held` of the screenshot run, which runs now | `agentory/threads/1798312226-a-chains-start-keeps-what-stands/gaps.md`, block 5 | the orchestrator, before the preflight |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/out.cjs`: `inspectionOffer`, `tryHeld`, `agentsTold` and `PaneAgents` of the target, bundled with esbuild | With a build and no verdict: `first`; stopped, `chain`; running or parked, refused. Cleared at the head: refused; stopped, `chain`. Lapsed: `new`. Withheld and stopped: `new`. A word's commit is held beside an agent. The holds as the first item of *Confirmations* gives them |
| A comparison of each sentence of the four documents both sides of `fe21efeb8` changed with both parents | none lost, none that neither parent holds |
