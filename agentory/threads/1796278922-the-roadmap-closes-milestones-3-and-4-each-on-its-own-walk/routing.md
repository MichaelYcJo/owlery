# Routing: 1796278922-the-roadmap-closes-milestones-3-and-4-each-on-its-own-walk

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | docs/722-the-roadmap-closes-milestones-3-and-4-each-on-its-own-walk |

Answered 2026-12-03 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-03 in the one batch of release 0.3.4's request, which the owner opened with "다음 마일스톤 진행하자":
- to the question of how the work runs: "0.3.3과 같게 (Recommended)", which the question stated as the mode `agentic`, the orchestrator merging each pull request into `release/v0.3.4` once its checks pass, and short real `claude` sessions allowed for a frame or a verification;
- to the question of the release's close: "태그까지 맡김 (Recommended)", the settle, the merge of the release pull request into `main` and the tag `v0.3.4`.

The decision this work item writes down, given by the owner in this session on 2026-12-03 after the batch: "직접해보는건 별오 마일스톤으로 빼두자(그 직접하는 그거) 마일스톤4까지하고 한번에 해보는게 어떤가싶은데 508 542도 여차하면 마일스톤4에서 하던지 지금 AgenticSeal 0.50.0까지는 가야 가능할듯(여기서 대규모 에이전트 레펙토링 예정되어있어서)". The orchestrator filed #722 for it into the milestone `release: 0.3.4` (number 23), and moved #57 and #550 to `owner: by hand` and #508 and #542 to milestone 4 the same day.

- **No frame**: the issue's *Done when* fixes the change: the roadmap's sentences on how milestones 3 and 4 close, in both editions, and the two milestones' descriptions on GitHub.
- **Implementation: the session**: a few sentences of one policy document in two editions.
- **Review: straight to the PR**: a documentation pass that writes down the owner's decision, which *Orchestrator: how the work is routed* sends straight to the PR.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on how the work runs. It merges after #495, which carries the version move.
- **Branch:** cut from `origin/release/v0.3.4` at `e71a17ad` on 2026-12-03.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.49.0.
