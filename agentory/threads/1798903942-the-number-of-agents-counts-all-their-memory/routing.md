# Routing: 1798903942-the-number-of-agents-counts-all-their-memory

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/2239-the-number-of-agents-counts-compressed-memory |

Answered 2027-01-01 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-27: "그다음 0.22.0, 0.23.0, 0.24.0, 0.25.0, 0.26.0도 차례로 태그까지 쭉 진행해줘. 방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마." (then take 0.22.0, 0.23.0, 0.24.0, 0.25.0 and 0.26.0 through their tags one after another; the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). And of 2027-01-01: "0.26까 쭉진행해 앞에서 그랬던거처럼" (go on through 0.26, as you did before).

- **The issue:** #2239. The number of agents Owlery proposes rests on a figure that leaves out the memory macOS has compressed, so a Mac with little room can be proposed more agents than it holds. It was left by #402.
- **Planning** `framer`: whether the figure is wrong by enough to matter, and what it costs to read the right one, is settled by a measurement first.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: the number is one a person acts on.

**What the branch holds.** This branch holds the whole work item, for #2239: the number of agents Owlery proposes counts the memory macOS has compressed.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.69.9.
