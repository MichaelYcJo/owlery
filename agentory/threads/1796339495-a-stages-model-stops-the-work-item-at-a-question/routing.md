# Routing: 1796339495-a-stages-model-stops-the-work-item-at-a-question

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/699-487-a-stages-model-stops-the-work-item-at-a-question |

Answered 2026-12-04 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-04 in the one batch of release 0.4.0's request, which the owner opened with "다음 마일스톤 만들어서 진행하려하는데 어떤거할 차례야?" and then "진행해":
- to the question of the mode: "agentic (Recommended)";
- to the question of who merges a cleared pull request: "release 브랜치로 merge", which the question stated as the session merging each cleared work item into `release/v0.4.0` with `agentic pr-merge`, a squash pinned to its head;
- to the question of the release: "0.4.0, 태그까지 위임", which the question stated as release 0.4.0 cut from `main` at `6cfd2936`, and the settle, the merge of the release pull request into `main` and the tag `v0.4.0` by the orchestrator;
- to the question of the scope: "15개, real은 내가", which the question stated as the milestone `workflows: a person's own, and shared` with #508 and #542, where every run on a real login is the owner's: #493 and #699's last Done-when line (split out as #742) stand in `owner: by hand`, and no agent of this release runs a real `claude` login session.

The milestone `release: 0.4.0` (number 24) holds this work item's issues, with the release's tracks in its description.

- **The issues:** #699 and #487, taken as one work item: both decide when the orchestrator's model for a stage is applied and when it is asked, #699 for a route the orchestrator judged and #487 for a route the person chose in the form, so one frame decides both against one record. The pull request closes both. #699's last Done-when line, the run on a real login, is #742's, in `owner: by hand`, from the owner's scope answer above.
- **Planning: a framer**: where the range is stored beside the stage's default and the workflow file, how a model outside it is brought in, and what the form offers for a route the person chose are open in the issues.
- **Implementation: a crafter**: the Settings dialog, the daemon's application of a model and the form change, with cases and screenshots.
- **Review: the review chain**: it changes a stored setting the daemon reads and the questions a work item stops at, so it is not small by *A small change*.
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer above. It merges after the work item of #545, which carries the version move, and its frame states its order against the work item of #418, #419 and #420, which changes the same record of stages' models.
- **Branch:** cut from `origin/release/v0.4.0` at `6cfd2936` on 2026-12-04.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.50.2.
