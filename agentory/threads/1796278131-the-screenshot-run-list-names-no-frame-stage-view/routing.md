# Routing: 1796278131-the-screenshot-run-list-names-no-frame-stage-view

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | docs/495-the-screenshot-run-list-names-no-frame-stage-view |

Answered 2026-12-03 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-03 in the one batch of release 0.3.4's request, which the owner opened with "다음 마일스톤 진행하자":
- to the question of the release's scope, which proposed #545, #700 and milestone 3's remaining agent issues: "아직 AgenticSeal가져오는건 나중에 지금 좀 대대적으로 수정중이라", which leaves out #545, #700, #508 and #542 and keeps #495, #543, #528 and #566;
- to the question of how the work runs: "0.3.3과 같게 (Recommended)", which the question stated as the mode `agentic`, the orchestrator merging each pull request into `release/v0.3.4` once its checks pass, and short real `claude` sessions allowed for a frame or a verification;
- to the question of the release's close: "태그까지 맡김 (Recommended)", the settle, the merge of the release pull request into `main` and the tag `v0.3.4`.

The milestone `release: 0.3.4` (number 23) holds this issue, with each issue's grounds in its description.

- **No frame**: the issue's *Done when* fixes the change at its coordinate: both editions of `docs/design.md`'s list of the screenshot run's views name every view `test/screenshots.ts` takes and no other.
- **Implementation: the session**: two paragraphs of documentation and the version move.
- **Review: straight to the PR**: a documentation pass and a release chore, which *Orchestrator: how the work is routed* sends straight to the PR.
- **Version move**: this work item carries the move to 0.3.4 and the inspection workflow's pin to the release, as the first pull request into the release branch, and merges before every other item of the release (`skills/implement/merge-order.md`).
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on how the work runs.
- **Branch:** cut from `origin/release/v0.3.4` at `e71a17ad` on 2026-12-03.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.49.0.
