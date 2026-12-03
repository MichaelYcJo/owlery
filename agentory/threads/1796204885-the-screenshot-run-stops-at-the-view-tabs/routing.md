# Routing: 1796204885-the-screenshot-run-stops-at-the-view-tabs

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/560-the-screenshot-run-stops-at-the-view-tabs |

Answered 2026-12-02 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-02 in the one batch of release 0.3.3's request, which named #579, #636, #536, #538, #544, #51, #56, #539, #550 and #57:
- to question 1, the mode: "agentic (Recommended)";
- to question 3, the merge of each work item's pull request into `release/v0.3.3` once the inspector cleared it and every check on its head passed: "release 브랜치에 머지", which delegates that merge; the merge into `main` stays the owner's;
- to whether a frame or a verification may run short real `claude` sessions on a real login: "짧은 실제 세션 허용".

The owner on 2026-11-29, in `CLAUDE.md` *Work items across sessions and machines*, of work items that can start: "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?".

#560 stood in the milestone `hardening: boundaries and edge cases`. The orchestrator takes it into release 0.3.3 because #539's work item cannot clear without it: #539 changes what the window draws and commits shots, and the screenshot run over the whole list of views stops at the view `tabs` at #539's head as at the base (run at `ce25c200` on 2026-12-02: "the window never showed the blue tab's menu"), so its inspection was withheld on that row alone (#539's `inspection.md`, `ce25c200`).

- **No frame**: the issue's *Done when* is the plan: find the cause by a run, and have the screenshot run pass the view `tabs` and every view after it under load.
- **Implementation: a crafter**, who finds the cause by a run and changes the case, or the app where the cause stands in it.
- **Review: straight to the PR**: the change is expected in a test file and the view's steps; where the cause stands in `apps/desktop/src/`, the orchestrator reads the build's account and routes a round.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on the merge.
- **Branch:** cut from `origin/release/v0.3.3` at `5f460565` on 2026-12-02.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.47.1.
