# Review round 4: 1798364833-a-reversal-reads-applied-once-it-is

```aicd
target: adaad1b43a89b946a3e6457b0aac7910193ae596, fixes 6c7f0dcfa8567f507e8d56974eeb9e6e2338fc67..adaad1b43a89b946a3e6457b0aac7910193ae596
```

The round answers the two findings of round 3 and reviews the fixes of `62866b799` and `c193bdd43`, the drawing of `567af9081` and `a105dcf86`, and the closed row 5 of `gaps.md`. The range changes no file under `apps/desktop/src`.

## Findings

None. The round leaves nothing open.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `apps/desktop/role-bundle/agents/orchestrator.md:79` holds to `reversal:` for a decision that stands `reversed` or `applied`, and to `decided:` for one that stands `returned`. The case at `apps/desktop/test/role-bundle-texts.test.ts:437` pins that text, and the round ran its file whole.

What holds beside it: the four roles say one thing of each state. For `decided` all four hold to `decided:`. For `applied` the crafter, the proofer, the inspector and the orchestrator hold to `reversal:`, and for `returned` to `decided:`. For `reversed` the orchestrator holds to `reversal:`, and the crafter's fix pass does what the person says in it. The proofer's text and the inspector's name no party's reading of `reversed`, which is a state left out and no contradiction, since the next pass or the person answers it.

```aicd
confirms: round-3#2
```
What holds: `changelog.md:16` and `docs/architecture.md:499` with its Korean edition are true in each state of the merged commit, read against `apps/desktop/src/daemon/late-reversals.ts:60`. A decision that stands `reversed` there in the same words is the settle's. One `reversed` in other words, one `returned`, `applied` or as made, and a commit with no record give the view's carry, and so does a clone that lacks the commit, whose row says that Owlery cannot tell. The search of round 3 for "same words" printed no other statement of the old fact.

What matched: the drawing `user-flow.md` against the code. After the merge its question "Does the commit that merged hold these words with no fix pass's answer?" parts the settle from the carry as `late-reversals.ts` does, and a returned reversal said again in the settle's state goes through that question too. The three ways out of what the merged commit holds are those of the settle's rows. Before the merge, the two holds stand under the words of `apps/desktop/src/shared/merge-left.ts:59` and `:60`, and the two ways on from a route with no review are those of `apps/desktop/src/daemon/chain/says.ts:308`.

What matched: the closed row 5 of `gaps.md`. The round read the script it names and ran it on the evidence kept: each of its reads held. The round also read the session's transcript, the scratch repository's commits and two pictures of the window for itself. `owed` printed `fix-pass` with `reversals` naming 1. The answer the session handed in holds one block, `returned`, with why. `fix-pass` printed the decision as `returned` with that reason, and its commit holds the state, the reason and one step left. The session told the person that the reversal was not carried out, why, and both presses by name, and the view shows the row and the step. The app of that run was built at `6c7f0dcfa`. What the range changed since in the bundle is the orchestrator agent's one sentence, which no read of the row stands on.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the one line round 2 judged, `paired`, `apps/desktop/test/cut-commit.test.ts:425`, and both cases stand: each reaches another branch of what a cut commit landed as. The command `node scripts/file-sizes-notice.mjs --grew origin/release/next` named the files the earlier rounds named, each of which holds one subject, and the range grew none of them.

Carried from round 3: that the code, the frame and the orders of acts outside the range hold.

Cases that drive another program: none in `apps/desktop/test/role-bundle-texts.test.ts`, whose cases read the tree's texts.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | rows 1 to 4 of `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/gaps.md`, whose label `unverified` holds | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts` in `apps/desktop` of the round's clone at the target | 33 cases passed |
| `bash verify.sh`, the script row 5 of `gaps.md` names, on the evidence kept of the pane's run | exit 0, each of its 21 reads held |
