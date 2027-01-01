# Routing: 1798667263-a-persons-act-holds-while-owlery-works

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/2218-owlery-merges-and-opens-only-after-a-look |

Answered 2026-12-31 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-27: "그다음 0.22.0, 0.23.0, 0.24.0, 0.25.0, 0.26.0도 차례로 태그까지 쭉 진행해줘. 방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마." (then take 0.22.0, 0.23.0, 0.24.0, 0.25.0 and 0.26.0 through their tags one after another; the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). And of 2026-12-30: "23.0 마일스톤 핸드오프랑 테스트 때문에보류한거 다시진행하고 역시 완성된 마일스톤 26.0까지 쭉 이어서 진해앟자" (take up again the hand-over of milestone 0.23.0 and what was held back over the tests, and go straight on through milestone 0.26.0). The orchestrator reads them as the mode `agentic` for release 0.24.0, the merge of the cleared pull request into `release/next` by the orchestrator, and the merge of the release into `main` and its tag.

- **The issues:** #2198, #2200 and #2194. A person renames a work item's branch, changes its route or removes its repository while Owlery is at work there, and Owlery goes on as if they had not. One frame holds the three, since each is a reading Owlery took before the person's act and relies on after it.
- **Planning** `framer`: which other acts of a person meet the same gap is a search the three share.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: a merge and a tag cannot be taken back, and a staged deletion loses a record.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). Nothing of this work merges before `v0.23.0` is tagged. The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.69.9.

**The later part.** Phases 1 to 3 merged as #2244, #2258 and #2260. This part holds phase 4: Owlery merges a work item's pull request, and opens one, only after a look at what the person did. The owner's words that carry it on, verbatim, of 2026-12-30: "23.0 마일스톤 핸드오프랑 테스트 때문에보류한거 다시진행하고 역시 완성된 마일스톤 26.0까지 쭉 이어서 진해앟자" (take up again the hand-over of milestone 0.23.0 and what was held back over the tests, then run on through milestone 0.26.0).
