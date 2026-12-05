# Closing memo: a person cannot stage one hunk, commit or push from the view (#63)

## Not verified

| Item | Who must answer |
|---|---|
| A hunk's act on a registered submodule's path. No case makes a submodule, and the build read no output of git's for one. A whole-file stage of a repository inside the worktree that is not registered is refused and executed. | The proofer of round 1, from `apps/desktop/src/daemon/index-acts.ts#changeIndex` and git's diff of a submodule; otherwise a case added in a later phase. |
| The staging controls of a change of mode alone, and of a path whose kind changed: the file's control alone for the first, and a hunk found in its own part of git's diff for the second. Both are read from `apps/desktop/src/daemon/index-acts.ts` and `apps/desktop/src/renderer/diff-view.ts`, and no case runs them. | The proofer of round 1. |
| Acceptance row 17's second half: a daemon whose `ready` holds no `answersUnknown`, where the window's wait (`apps/desktop/src/renderer/view/connection.ts#answerWaits`) ends a control's request and the bar says `NOT_ANSWERED_SAYS`. The route is read through `apps/desktop/src/renderer/shared.ts#whenUnanswered` into the renderer's `error` handler, and no case runs it. | The proofer of round 1. |

## Not done

- Acceptance row 6's last sentence, "Given `.env` edited on a cleared work item, its `inspection` reads `cleared` at the same commit after the daemon reads the work item again", has no phase. Phase 1's cell gives row 6 for staging, and phase 2's gives it for the commit and the push. That sentence is neither, and phase 1 adds nothing that reads the inspection. The orchestrator gives it a phase, phase 2's cell most likely, since its case belongs in `apps/desktop/test/daemon-hand-git.test.ts`, which phase 2 extends.
- The screenshot run. Phase 1 changes paths the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, but the work item commits no shot yet, and `frame/plan.md` gives the scene and the run to phase 2 (acceptance row 18).
