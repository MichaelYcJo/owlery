# Grounding: 1798364828-a-pull-request-says-what-moves-it

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *A work item's route*, "Owlery merges a pull request only where the person's own answer in Owlery's window" | H1's first condition. That answer is the consent the push stands on, and no file of the branch gives it |
| `docs/aicd.md` *What holds for every workflow* 7 | Owlery merges only at a head it sent with the body and whose checks passed, so the mark's commit has to be sent and checked. The same rule lets a pull request open without a cleared inspection on a hotfix branch alone, which keeps S12 to S15 to sentences |
| `docs/aicd.md` *A work item's directory*, "A step left for the person counts as a closing record in two changes of `decisions.md` alone" | The bound of H1's second condition. "The daemon and the pull request check read bytes and not authors", so who made the commit is not asked |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "After a cleared inspection the daemon pushes" | Never by force, by the commit's id, to the branch the pull request is of. The send keeps all three |
| `docs/architecture.md` *Overall layout*, and the limits of `scripts/file-sizes.mjs` | The judgment of the unsent commits stands in a module of its own |

## Facts

- **F1, what produces #2097.** `apps/desktop/src/daemon/daemon-word.ts` commits the mark and then asks for one thing alone: the restart of a daemon's chain that rests at the end of its route. `apps/desktop/src/daemon/chain-restart.ts` starts no other chain. So a work item whose chain a pane ran, one whose chain stopped, and one whose daemon ended before that restart keep the commit on the Mac. The world of the review that reported the issue stores no chain. `apps/desktop/test/chain-pull-request.test.ts` holds the case of the rested chain, which merges today.
- **F2, what sends a branch's head today.** The chain's pull request stage and the press "Open pull request" or "Retry pull request" do, through `sendHead` of `apps/desktop/src/daemon/pull-request-send.ts`, and the person's own push does. This is a reading of the code. No document gives it as a decision, and the owner said nothing of it.
- **F3, a commit of marks lapses nothing.** `apps/desktop/src/daemon/left-steps.ts` and `pr-check/lib/left_steps.py` each read, for every commit after the verdict, whether its change of `decisions.md` marks steps taken and nothing else. `apps/desktop/test/left-steps.test.ts` holds both to the same examples. GitHub judges each head anew, so the checks run again at the new one, and no reading of ours can spare that run.
- **F4, the commits Owlery makes on a work item's branch, whole.** The method: every call of `commitPaths` and `commitRecords` under `apps/desktop/src/daemon`, which every commit of a record goes through.

  | The commit | What it does to a cleared inspection | Does it part a handed-over pull request in silence |
  |---|---|---|
  | One or more steps marked taken, alone | nothing | yes, F1. This work |
  | An answered question, a reversal, or a mark beside either | lapses it | no. The line reads "Inspection lapsed" and the view offers a new one, whose chain ends in the push |
  | The routing after a renamed branch or a changed route | lapses it | no, the same |
  | What a cut stage left | lapses it | no, the same, and the hold names it |
  | A batch of line comments, a start without the awaited work, a declaration of the directory | lapses it, or stands before any inspection | no. Each starts or goes on with a chain |
  | A stage's own record, a put-off finding or a step it kept among them | the chain judges it next | no. The chain ends in the push |
  | A reversal carried to an issue | made only after the merge | no pull request is open |
  | A settle's and a records migration's | made on branches of their own | no |

  A heavy decision that was read makes no commit. The daemon keeps the read in its own store (`apps/desktop/src/daemon/heavy-reads.ts`).
- **F5, the order of the holds.** `mergeOwed` of `apps/desktop/src/daemon/chain/pull-request.ts` judges the two heads before the inspection, the checks, the steps left and a release's close. So with one of two steps marked, it names the heads and not the step that is left.
- **F6, what produces #2064.** `apps/desktop/src/shared/pull-request-offer.ts` words every refusal from the inspection at the head, and never from whether the route takes one. The sentence is the same on three routes: the person's direct one, a route the orchestrator judged direct, and the review alone. `apps/desktop/src/shared/merge-offer.ts` does the same for an open pull request on both direct routes, and on the review alone until its rounds hold.
- **F7, the three routes without an inspection.** The person's direct route has a stored route with no destination, no directory, and commits that declare no work item. The check passes its pull request as not judged. A judged direct route and the review alone keep their directory, and the check fails their pull requests with "Not cleared: the work item's route takes no inspection" (`docs/aicd.md` *A work item's route*, `pr-check/skills/code-review/scripts/chain_check.py`).
- **F8, a merge can be given on a route without an inspection.** The orchestrator's judgment of a route left to it keeps the destination the person chose. `mergeOwed` then holds for an inspection that no stage makes, with no value the line reads.
- **F9, the words of the direct route.** The form says under "Direct, no records": "Its pull request is not judged, and the pane's agent opens it." (`apps/desktop/src/shared/protocol-route.ts`).
- **F10, room in the files.** On #2017's branch `apps/desktop/src/daemon/daemon-pull-request.ts` stands within twenty lines of the 1,000 that `scripts/file-sizes.mjs` allows.
- **F11, when the watch reads.** It reads a pull request whose head on GitHub is not the commit Owlery last sent every 30 seconds, and every five minutes otherwise. After a mark GitHub's head is still that commit, so the next read can be five minutes away.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Tell the person that the branch is not pushed, and push nothing | The person does the step, is called back, opens the view and pushes one commit Owlery made | It answers the symptom. Owlery makes the commit that parts the heads, so the repository's own code produces it |
| Start the daemon's chain after every mark, whatever ran the chain | A daemon that ends between the commit and the start leaves the merge waiting. A pane's chain gets a second one beside it | The start is asked once and is lost with the daemon. A read of the pull request asks again each time |
| Push in the act that commits the mark | The same loss, and one push and one run of the checks for each of several steps | The same ground |
| Merge at the old head, without the mark | The base holds a step that reads left, for work whose step was done | The merge has to carry the record of the act |
| Push whatever closing records part the heads, such as an `inspection.md` | A pane's session that has not finished has its commits sent by Owlery | The person's choice of the merge covers what they did in Owlery's window, and no more than the marks is needed |
| Tell the commit of a mark by its author or its message | Owlery commits as the person, and a hook of theirs may rewrite the message | Neither tells who made it, and `docs/aicd.md` reads bytes |
| Push while another hold stands | A release closes, the base moves, and the checks ran for a head that is replaced | One run of the checks is spent for nothing |
| Tell the person at the first failed send | A Mac that lost its network for a minute calls the person | The next try ends it with nobody |
| A value of `personHold` of this work's own beside `head` | Two values say one thing in two sentences | #2016's value says it |
| Open the direct route's pull request from the window | A pull request opens with no cleared inspection off a hotfix branch, against `docs/aicd.md` *What holds for every workflow* 7. On a judged direct route it opens and fails its check | It needs the owner to change a rule they settled, for a press that saves one command of the pane's agent. The issue takes a true sentence as an answer |
| Keep the button on those routes and let the daemon refuse | A main button that can only answer no | It is what the issue reports, one step later |
| The same sentence for the three routes | The person's direct route is told of a failing check it does not have | F7 |
