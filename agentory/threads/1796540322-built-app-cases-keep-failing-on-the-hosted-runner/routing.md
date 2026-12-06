# Routing: 1796540322-built-app-cases-keep-failing-on-the-hosted-runner

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/970-built-app-cases-keep-failing-on-the-hosted-runner |

Answered 2026-12-06 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work. In this session on 2026-12-05, in the one batch of release 0.5.0's request, which the owner opened with "그럼 다음 마일스톤 할까하는데 어떻게 만들어서 진행하는게 좋을까?":
- to the question of the release and its scope: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯";
- to the question of the mode: "agentic (Recommended)";
- to the question of who merges a cleared pull request: "오케스트레이터가 merge (Recommended)".

And on 2026-12-06, after asking "왜이렇게 계속 실패가 많아지는거지?" and reading the orchestrator's recommendation to build #970's first two items in 0.5.0 before #67: "ㅇㅇ #970 먼저 0.5.0에서 해".

- **The issue:** #970, moved into the milestone `release: 0.5.0` on 2026-12-06 from the owner's words above. Its scope in this release is the recommendation the owner answered: `BuiltApp#click` and its keyboard presses wait for the element to stand, be enabled and hold still before they press; a helper waits for a condition the daemon sets in place of polling git on a short deadline; and the changed built-app files run once with the renderer slowed before a pull request. The texts of the proofer and the inspector, the issue's last item, are weighed by the framer and may stay for a later work item.
- **Planning: a framer**: the issue leaves open where the slowed run stands (the broad gate, `Check inputs`, or a work item's set), how slow it runs, and what "holds still" reads, and it changes a rule `docs/testing.md` states.
- **Implementation: a crafter**: the work changes the built-app harness every built-app file uses, and the gate's inputs.
- **Review: the review chain**: it changes the harness of every built-app case and the gate, so it is not small by *A small change*.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer above.
- **Order:** before #67, by the owner's words; #963 and #969, which fix single cases of the class, merge before it where they are ready first, and this work then merges the base.
- **Branch:** cut from `origin/release/v0.5.0` at `a66c29e41` on 2026-12-06.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.51.0.

## The hosted runs, 2026-12-06

At `c92d7b068` the draft pull request's `app` job failed `new-inspection-view.test.ts` in its first attempt of three, after five earlier runs had passed. The orchestrator proposed fixing that failure in this work, merging once the `app` job passes one run at the final head, and leaving the hosted failures that follow to #977 and #981. The owner answered "그렇게하자", and then: "977에서 전체적으로 지금까지발생했던 원격러너와 테스트관련 이슈들을 기반으로 리팩토링하는게 우선일거같아".
