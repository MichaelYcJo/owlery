# Routing: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/2109-an-ended-run-of-the-suite-leaves-nothing |

Answered 2026-12-29 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-27: "그다음 0.22.0, 0.23.0, 0.24.0, 0.25.0, 0.26.0도 차례로 태그까지 쭉 진행해줘. 방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마." (then take 0.22.0, 0.23.0, 0.24.0, 0.25.0 and 0.26.0 through their tags one after another; the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). The orchestrator reads them as the mode `agentic` for release 0.23.0, the merge of the cleared pull request into `release/next` by the orchestrator, and the merge of the release into `main` and its tag. The orchestrator chose the release's issues, on the owner's word of 2026-12-25: "0.21.0 끝나면 다음 마일스톤도 태그까지 쭉 진행해줘".

- **The issues:** #2105, #2109, #620. All three are about runs of the suite that share one machine: which run goes next, what an ended run leaves behind, and load an agent makes beside other runs.
- **Planning** `framer`, on the definition's own model, since the owner bounded the use of the costlier one to work through 2026-12-27.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: the change is to what every work item's checks stand on.

Nothing of this work merges into `release/next` before `v0.22.0` is tagged.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.69.6.

**The later part.** The first part, phase 1 (#2105), merged as #2172. This branch goes on with phase 5 (#2170), which the first part's reviews and inspection found and which merges in a pull request of its own. Phases 2, 3 and 4 (#2109, #620) follow it. The owner's words that carry it on, verbatim, of 2026-12-30: "23.0 마일스톤 핸드오프랑 테스트 때문에보류한거 다시진행하고 역시 완성된 마일스톤 26.0까지 쭉 이어서 진해앟자" (take up again the hand-over of milestone 0.23.0 and what was held back over the tests, and go straight on through milestone 0.26.0).
