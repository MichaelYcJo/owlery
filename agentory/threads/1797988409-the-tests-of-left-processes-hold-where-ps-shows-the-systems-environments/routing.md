# Routing: 1797988409-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1848-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments |

Answered 2026-12-23 by the person for how far this run goes and who merges, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim: "다음 마일스톤도 main 병합이랑 태그까지 쭉 진행해줘" (take the next milestone straight through too, up to the merge into main and the tag), of 2026-12-22, for release 0.17.1, and "알아서 framer는 fable필요하면 꺼내다쓰고 agentic모드로하면돼 다" (run all of it in agentic mode), of 2026-12-23. The orchestrator reads them as the mode `agentic` and as the merge of the cleared pull request by the orchestrator.

The work item takes #1848, whose cases failed in the hosted job of release 0.17.1's pull request into `main`. The release waits for it. A case that fails on the hosted runner for a reason of the repository's own takes its own work item, as #1751 did.

It has no row for the planning and no frame, because the issue fixes the change: it names what produces the failure, each place, and what stands there after. The session builds it, since it is one phase over a few lines. It goes through the review chain, because it changes existing cases, by the **Review** bullet of AgenticSeal's `skills/implement/agentic-route.md` *Under agentic*. The proofer and the inspector run on Opus.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). The hosted jobs run on a pull request into `main` alone, so the branch is read there on a draft pull request, which is closed unmerged, before the inspection (`docs/testing.md`).
