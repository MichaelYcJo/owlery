# Review round 6: 1798184517-a-role-sessions-findings-reach-the-person

```aicd
target: 1e9941550, fixes d8b46e5de..1e9941550
```

The verifying round over the pass that closed round 5, the two texts after it and the merge `d7f358518` of the release branch. `<clone>` is the round's own clone at the target, and `<scratch>` is the round's scratch directory. The close holds and the round leaves nothing open.

## Findings

## Confirmations

```aicd
confirms: round-5#1
```
What holds: `apps/desktop/role-bundle/agents/orchestrator.md:524-529` tells apart a finding Owlery put off itself, whose block refuses nothing, and a weighing, whose block that does not read refuses the answer. The head of `apps/desktop/src/daemon/chain/put-off-costs.ts`, S17 and H5 of `frame/design.md` and the row of `frame/plan.md` say the same. The code is unchanged, and round 5's three rows are refused in a weighing as the texts now say.

What matched: the new paragraph of `changelog.md` on the budget. `budget-hold.ts#launchHold` refuses the session with a clause that names the budget and what was spent, the chain stops with it, and the work item's line shows the chain's words. The window calls the budget "Each work item" and offers "Continue chain" on a stopped chain of a route with no inspection. The row of `gaps.md` says that nothing of the round is recorded until then, which is so: the refusal comes before the decision is written.

What matched: `user-flow.md` against the code. A stop by a person, a time limit or a budget, a budget with nothing left, and a failure of a session that judged more than the costs stop the chain. A session asked the costs alone that failed by itself goes on to the step that files. The words "Steps for you", "Kept findings", "Show", "Copy issue", "Mark taken" and "Taken" are the window's, the list stands after the decisions with its count, and a row of a round's findings has no "Copy issue" (`apps/desktop/src/renderer/view/kept-findings.ts#findingIssue` gives none). A session that ends at the usage limit is not drawn: the chain goes on by itself at the reset, and asks nothing of the person.

What matched: the merge. It resolved nothing by hand, and `git show` prints no change of its own. Both sides changed `docs/architecture.md` and its Korean edition alone, in paragraphs apart, and this work's lines there are the same before and after. What came in is the reading of a refused file once a folder is back, the naming of a keep-out line that keeps nothing out, and the version's marker. It touches no unit this work calls, and contradicts no sentence of the frame, of `gaps.md` or of `changelog.md`.

Cases that drive another program: none in `apps/desktop/test/role-bundle-findings.test.ts`: a sentence of the bundle's text, read from the file

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` The range changes nothing of it, and it holds the run of a chain's judgments, as round 5 says.

One subject: `apps/desktop/src/daemon/github.ts` The range changes nothing of it, and it composes the body the costs are taken off.

One subject: `apps/desktop/src/daemon/record-blocks.ts` The range changes nothing of it, and it holds the kinds of block and their reader.

One subject: `apps/desktop/test/chain-judgments.test.ts` The range changes nothing of it, and its cases run a chain's judgments through the daemon.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` The range changes nothing of it, and it holds the sentences of the bundle's texts.

`case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole and the lint at the merged tree | `gaps.md` row 1 | the broad run |
| Whether an orchestrator of the built bundle sorts a loss and a convenience apart (S20) | `gaps.md` row 3 | the orchestrator, before the preflight |

## Probes

| Command | Result |
|---|---|
| round 5's probe at the target, `node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` in `<clone>` | a cost on two lines, a blank line above `costs:` and `costs:loses` are each refused in a weighing |
| the added and removed lines of `docs/architecture.md` and `docs/architecture.ko.md` against the release branch, before the merge and after it | the same lines |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the five files of round 5; no line |
