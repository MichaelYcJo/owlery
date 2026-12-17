# Closing memo: 1797542312-merge-offered-on-a-body-without-the-inspection

## Not verified

| Item | Who must answer |
|---|---|
| The adopted pull request's body on the real path (scenario *A pull request found open at a cleared head*): in the built app of this branch, a probe work item routed with `Destination` `stop before the pull request` reaches a cleared head; its branch is pushed and its pull request opened with `gh pr create` and a body of one line a person wrote. The run must observe that once the daemon's look adopts it, `gh pr view <number> --json body` holds the inspection section (the line `<!-- owlery:inspection -->` first) with the person's line kept, the sheet's section, and that the work item's view offers "Merge" at that head; and that the check `inspection` runs again on the edit. The probe's pull request is closed unmerged after the run. | the orchestrator, `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, which spawns the role sessions that clear a head and takes the run |
| The scenario *The rewrite fails or cannot go* on the real path: the same probe with the person's `gh` behind a wrapper that refuses `gh pr edit`. The run must observe "Merge" disabled with the sentence that the head is not a commit Owlery sent with the body, `gh pr view` showing the body as the person wrote it, a press refused with the same sentence, and, where the person delegated the merge, the pull request's `held` reading H2's sentence with no merge. | the orchestrator, same section |
| The cost of the 30-second read of a pull request found open until its body is written (G7): how many points of the person's GitHub limit one `gh pr view` of the watch charges. The run should read `gh api rate_limit` before and after a known number of reads of the probe's pull request. | the orchestrator, where the real-path run shows reads held by the limit |
| The screenshot run owed by `Check inputs` (`screenshots` selects `apps/desktop/src/shared/`, whose comments changed): the work item changes nothing the window draws and commits no shot. | the orchestrator, `docs/testing.md` *The runs of a work item* |
| The broad gate: the whole suite, the repository-wide lint and the typecheck at HEAD. Over the 317 files the phase's paths reach, one run had `test/chain-pull-request.test.ts` (the case of the stage's short wait, #1351) and `test/archive-dialogs.test.ts` fail, and a second run of those two files passed, and `OWLERY_BACKGROUND=1 pnpm run test:app` had `test/machine-dialog.test.ts` fail once and pass alone: each reads `failing in one run of two`. | the orchestrator |

## Not done

- `user-flow.md` is not written: `frame/design.md` `## User flow` says the work owes it, and the orchestrator resumes the builder for it once the rounds end.
- The comparison that sends no `gh pr edit` where the composed body equals the body GitHub holds (*What the daemon could do beyond the issue*, item 1) is not built: `frame/design.md` *Scope* lists it under *Out*, so an adopted pull request whose body a pane's session composed from the same sections is edited once more and starts the check `inspection` again.
- A pull request an earlier build adopted keeps its stored `pushed` as the head it was found at, and its offer, until its head moves (`frame/design.md` *Out*).
- The version is not moved, and `docs/product.md` and `docs/design.md` on the merge button are not changed: issue #1466 rewrites them (`frame/plan.md` *Overlap with the release*).
