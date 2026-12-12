# Routing: 1797057457-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | docs/1082-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions |

Answered 2026-12-12 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-12: "다음 마일스톤 정리해서 세팅해서진행ㄴ살까". The opening batch of release 0.7.0 was answered that day: "agentic (Recommended)" for the mode, with the orchestrator merging each cleared work item into the release branch; "오케스트레이터가 함 (Recommended)" for the settle, the merge of the release into `main` and its tag; and, for the framers, after the owner asked that Fable be kept for what matters most to the product ("그만큼 우리프로덕트에 중요하면이라는전제가있던거같은데 그관점에선어때?", "단순히 판단이맜은거말고"), Fable for #1082 and #1083 and Opus for #180 and #135, answered "그렇게하자". The same answer took #350 out of the release ("우리 다른사람이 워크플로만들고 공유하는건 후순위로가자아니었어?").

- **The issue:** #1082: Monaco measured against CodeMirror 6 for the memory it adds, the time to open one file and Korean input on macOS, and the rows "Editor component" of `docs/architecture.md` *Open decisions* and "The light editor" of `docs/roadmap.md` *Open decisions* written as decisions. Its pull request carries `Closes #1082` where every *Done when* item is met.
- **Planning: a framer**, on Fable, on the owner's word of 2026-12-12: the component chosen is the base #180 and #1083 build on, and changing it later rebuilds both.
- **Implementation: a crafter**; **Review: the review chain**: the measurement adds code and its numbers decide a policy row.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**. It was to move the version to 0.7.0 and the inspection workflow's pin to v0.7.0 unless #135's pull request opened first; #135's opened first, as #1200, and carries the move (`frame/plan.md` *Judgments of the run*, 2026-12-12).
- **Order:** first of track 1; #180 frames once this work item's measurement decides the component. #135 runs beside it.
- **Branch:** cut from `origin/release/v0.7.0` at `374d3fd0` on 2026-12-12, the branch cut that day from `main` after release 0.6.1 merged.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.58.0.
