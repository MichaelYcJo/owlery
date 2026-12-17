# Closing memo: 1797483315-merge-offered-while-the-pull-request-stage-stopped

## Not verified

| Item | Who must answer |
|---|---|
| The *Done when* item on the real path (S1 and S3 of `frame/design.md`): in the built app, a probe work item routed to a pull request reaches a cleared head, its pull request stage stops where `gh pr edit` fails after the push reached GitHub with the person's `gh` behind a wrapper that refuses that one call, the view shows "Merge" disabled with the sentence of the stopped stage and "Retry pull request" above it, and one press of "Retry pull request" rests the chain and offers "Merge" enabled. The run spawns agents, which this build's machine does not take under the phase's *Verified by* cell. | the orchestrator, which takes the run as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| A window of an earlier build against this daemon (S8 of `frame/design.md`), and this window against a daemon of an earlier build that sends no `chain`: the daemon's press and the offer are held by cases with stand-ins, and no run put two builds side by side. | the orchestrator, who reads whether the cases of `apps/desktop/test/daemon-merge-pull-request.test.ts` and `apps/desktop/test/merge-offer.test.ts` stand for it |
| The slowed run (`OWLERY_TEST_SLOW=1`) of `apps/desktop/test/screenshots.test.ts`, the one file of the layers `process`, `daemon`, `pty` and `app` phase 2 changes: the file skips without `OWLERY_SCREENSHOTS=1`, so the slowed run skipped, and the screenshot run that executes it was taken unslowed. | the orchestrator, who reads whether the screenshot run at the gate stands for it |

## Not done

The follow-up draft of `frame/design.md` *What the daemon could do beyond the issue*, a failed rewrite of a body that only the watch's log says, is not taken: it is beyond the issue's scope.
