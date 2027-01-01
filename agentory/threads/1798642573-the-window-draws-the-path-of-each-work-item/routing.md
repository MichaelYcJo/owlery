# Routing: 1798642573-the-window-draws-the-path-of-each-work-item

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/724-the-path-counts-the-runs-of-a-check |

Answered 2026-12-30 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-27: "그다음 0.22.0, 0.23.0, 0.24.0, 0.25.0, 0.26.0도 차례로 태그까지 쭉 진행해줘. 방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마." (then take 0.22.0, 0.23.0, 0.24.0, 0.25.0 and 0.26.0 through their tags one after another; the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). And of 2026-12-30: "23.0 마일스톤 핸드오프랑 테스트 때문에보류한거 다시진행하고 역시 완성된 마일스톤 26.0까지 쭉 이어서 진해앟자" (take up again the hand-over of milestone 0.23.0 and what was held back over the tests, and go straight on through milestone 0.26.0). The orchestrator reads them as the mode `agentic` for release 0.24.0, the merge of the cleared pull request into `release/next` by the orchestrator, and the merge of the release into `main` and its tag.

- **The issues:** #724, #1005 and #1004. A work item's path through its chain is read nowhere, the approval line draws four roles, and a release's work items are seen nowhere as one picture. One frame holds the three, since the line and the board draw the path the first one reads.
- **Planning** `framer`: what is drawn, and from which records, is a design the three share.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: a picture that says something false about the state of the work misleads the person who acts on it.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). Nothing of this work merges before `v0.23.0` is tagged. The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.69.9.

**The later part.** Phases 1 to 3 merged as #2246 and #2259. This part holds phases 4 and 5: after the last step the path says what happens now, such as the stage at work, what the work waits for or the pull request and its checks, with how often a check ran where Owlery read that, and the crafter's place counts the phases of the plan. The owner's words that carry it on, verbatim, of 2026-12-30: "23.0 마일스톤 핸드오프랑 테스트 때문에보류한거 다시진행하고 역시 완성된 마일스톤 26.0까지 쭉 이어서 진해앟자" (take up again the hand-over of milestone 0.23.0 and what was held back over the tests, then run on through milestone 0.26.0).
