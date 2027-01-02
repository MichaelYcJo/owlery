# Routing: 1798752124-the-window-says-what-is-so-now

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/2196-a-late-answer-closes-no-form |

Answered 2027-01-01 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-27: "그다음 0.22.0, 0.23.0, 0.24.0, 0.25.0, 0.26.0도 차례로 태그까지 쭉 진행해줘. 방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마." (then take 0.22.0, 0.23.0, 0.24.0, 0.25.0 and 0.26.0 through their tags one after another; the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). And of 2026-12-30: "23.0 마일스톤 핸드오프랑 테스트 때문에보류한거 다시진행하고 역시 완성된 마일스톤 26.0까지 쭉 이어서 진해앟자" (take up again the hand-over of milestone 0.23.0 and what was held back over the tests, and go straight on through milestone 0.26.0). The orchestrator reads them as the mode `agentic` for release 0.25.0, the merge of the cleared pull request into `release/next` by the orchestrator, and the merge of the release into `main` and its tag.

- **The issues:** #2192, #2193, #2203, #2196, #2117, #2116 and #2216. The window goes on saying what was so, closes what the person writes, or loses a press. One frame holds the seven, and they merge in as few parts as their files allow.
- **Planning** `framer`: each issue names one place, and the same cause may stand in others, so the places are listed whole before anything is built.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: a person acts on what the window says, and what they typed is not kept anywhere else.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). Nothing of this work merges before `v0.24.0` is tagged. The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.69.9.

**Phase 1.** This branch holds phase 1 of the work item, for #2196, #2117 and #2302: an answer to something a person asked before closes and clears nothing they type now, and a repository chosen anew drops the issues picked for the one before. It goes into release 0.24.2 and merges after `v0.24.1` is tagged. The owner's words that carry it on, verbatim, of 2027-01-01: "0.26까 쭉진행해 앞에서 그랬던거처럼" (go on through 0.26.0, as before).
