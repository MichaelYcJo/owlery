# Routing: 1798184517-a-role-sessions-findings-reach-the-person

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/2015-a-put-off-finding-is-sorted-by-its-cost |

Answered 2026-12-25 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, all of 2026-12-25: "0.20.0 끝나면 다음 마일스톤도 만들어서 계속 진행해" (when 0.20.0 ends, make the next milestone too and go on), "0.20.0 다음 마일스톤도 태그까지 쭉 진행해줘" (take the milestone after 0.20.0 through to its tag too), and "다음 마일스톤 지금 미리 만들고 설계부터 시작해" (make the next milestone now, ahead, and start with the design). The orchestrator reads them as release 0.20.0 was handed over: the mode `agentic`, the merge of the cleared pull request into `release/next` by the orchestrator, and the merge of release 0.21.0 into `main` and its tag. The orchestrator chose the release's issues under the same words.

- **Planning** `framer`: what produces the fault, and what the choice costs a person, has to be read in the tree before the work is chosen. The framer runs on Fable. The owner, on 2026-12-25: "마일스톤중에 fable르해야하는거있으면 그렇게해", then "일요일까지하는 작업까지는 그렇게해도돼". This design is core: it changes what every role session hands back and what the daemon does with it.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: the change is to what the app does on a person's machine, or to what its checks hold.

The frame is drawn while release 0.20.0 is built and reviewed. Nothing of this work merges into `release/next` before `v0.20.0` is tagged.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*).

## The second part

The first part, phases 1 to 4, merged into `release/next` as pull request #2068 for release 0.21.0. Phases 5 and 6 go on in release 0.22.0 on the branch the table names, with the same answers. The owner's words that hand it over, verbatim, of 2026-12-27: "그다음 0.22.0, 0.23.0, 0.24.0, 0.25.0, 0.26.0도 차례로 태그까지 쭉 진행해줘. 방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마." (take 0.22.0 to 0.26.0 through their tags one after another; the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). Nothing of it merges into `release/next` before `v0.21.0` is tagged.
