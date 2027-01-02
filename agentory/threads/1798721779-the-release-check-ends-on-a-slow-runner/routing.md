# Routing: 1798721779-the-release-check-ends-on-a-slow-runner

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/2281-the-cases-read-the-lists-once-the-daemon-has-read-again |

Answered 2026-12-31 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-27: "그다음 0.22.0, 0.23.0, 0.24.0, 0.25.0, 0.26.0도 차례로 태그까지 쭉 진행해줘. 방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마." (then take 0.22.0, 0.23.0, 0.24.0, 0.25.0 and 0.26.0 through their tags one after another; the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). And of 2026-12-30: "23.0 마일스톤 핸드오프랑 테스트 때문에보류한거 다시진행하고 역시 완성된 마일스톤 26.0까지 쭉 이어서 진해앟자" (take up again the hand-over of milestone 0.23.0 and what was held back over the tests, and go straight on through milestone 0.26.0). The orchestrator reads them as the mode `agentic` for releases 0.23.0 and 0.24.0, the merge of the cleared pull request into `release/next` by the orchestrator, and the merge of the release into `main` and its tag.

- **The issue:** #2073, reopened on 2026-12-31, after two of the four shards of release 0.23.0's pull request were cancelled at their limit of 30 minutes with no case failed.
- **Planning** `framer`: what the shards spend their time on was read from file times alone, so what produces it is looked for before anything is built.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: a case made lighter can stop holding what it held, and nobody would see it.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). Phase 1 merges into release 0.23.0, whose check it takes time off (`frame/plan.md` *Judgments of the run*). Phases 2 to 4 merge after `v0.23.0` is tagged. The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.69.9.

**The later parts.** Phases 1, 2, 3 and 4 merged as #2238, #2252, #2264 and #2268. This part holds phase 5: a case of a chain reads the lists once the daemon has read the record again. Why the work merges in parts stands in `frame/plan.md` *Judgments of the run*. The owner's words that carry it on, verbatim, of 2026-12-30: "23.0 마일스톤 핸드오프랑 테스트 때문에보류한거 다시진행하고 역시 완성된 마일스톤 26.0까지 쭉 이어서 진해앟자" (take up again the hand-over of milestone 0.23.0 and what was held back over the tests, then run on through milestone 0.26.0).

On 2027-01-01 the owner said: "0.26까 쭉진행해 앞에서 그랬던거처럼" (go straight on through 0.26.0, as before).
