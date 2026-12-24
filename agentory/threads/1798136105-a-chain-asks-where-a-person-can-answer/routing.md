# Routing: 1798136105-a-chain-asks-where-a-person-can-answer

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1978-a-chain-asks-where-a-person-can-answer |

Answered 2026-12-25 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-25: "다음 마일스톤 만들고 이거 끝나면 다음꺼까지 알아서 계쏙 진행해" (make the next milestone, and once this one is done go on with the next one too by yourself). The orchestrator reads them as release 0.19.6's hand-over was read: the mode `agentic`, the merge of the cleared pull request into `release/next` by the orchestrator, and the merge of release 0.19.7 into `main` and its tag. The orchestrator chose the release's issues under the same words.

The work item takes #1978 and #1982 together: each is a question or a stop of the chain that leaves the person no way on. It was framed with #1969 too, which was cut into a work item of its own on 2026-12-25, since it takes as much work as the rest and leans on none of it.

- **Planning** `framer`: what produces each defect has to be found in the tree before its fix is chosen.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: the change is to what the app or a check does, or to a case that holds it.

The frame is drawn while release 0.19.6 has its last work item under review. Nothing of this work merges into `release/next` before `v0.19.6` is tagged.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).
