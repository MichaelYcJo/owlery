# Routing: 1798349685-a-pull-request-without-a-work-item-is-tested

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | ci/1651-a-pull-request-with-no-work-item-runs-its-tests |

Answered 2026-12-27 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

The first part (#1318) merged from the branch `ci/1651-a-pull-request-without-a-work-item-is-tested` as #2120 on 2026-12-28. The row `Branch` names the second part's, cut from `release/next` after it, as `frame/plan.md` *Phases* has it.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-27: "그다음 0.22.0, 0.23.0, 0.24.0, 0.25.0, 0.26.0도 차례로 태그까지 쭉 진행해줘. 방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마." (then take 0.22.0, 0.23.0, 0.24.0, 0.25.0 and 0.26.0 through their tags one after another; the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). The orchestrator reads them as the mode `agentic` for release 0.22.0, the merge of the cleared pull request into `release/next` by the orchestrator, and the merge of the release into `main` and its tag. The orchestrator chose the release's issues, on the owner's word of 2026-12-25: "0.21.0 끝나면 다음 마일스톤도 태그까지 쭉 진행해줘".

- **The issues:** #1651, #1318. Both are about what the checks tell of the suite: a small pull request merges with no test run, and a run fails after its cases passed.
- **Planning** `framer`: what produces the fault, and what the choice costs a person, has to be read in the tree before the work is chosen.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: the change is to what the app does on a person's machine, or to what its checks hold.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.69.6.
