# Routing: 1796016630-the-role-bundles-texts-hold-what-it-ships

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | fix/489-499-500-the-role-bundles-texts-hold-what-it-ships |

Answered 2026-11-30 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issues #489, #499 and #500 are in milestone 3, *hand over an issue*, and each changes the texts of the role bundle Owlery ships (`apps/desktop/role-bundle/`): #489 the citations of AgenticSeal files the bundle does not ship, #499 the framer's definition and launch prompt, and #500 the typecheck rule a crafter's texts give. One work item holds the three, since they rewrite the same files and a split would have each part merge against the others' edits (`skills/implement/orchestration.md` *Under agentic*, the paragraph opening **An issue's parts may be routed as separate work items**).

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "내가 말하지않아도 알아서 연관구조 파악해서 병렬로 돌릴순없는거야?" (2026-11-29), which has the orchestrator start every frame as soon as the frames it stands on are written;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's.

The rows, judged against `skills/implement/orchestration.md` *Under agentic*:
- **Planning: a framer.** The work changes rules several of the bundle's texts state, and #500 leaves open which rule the typecheck takes.
- **Implementation: a crafter.** The texts are read by every role session, and the bundle's cases pin them.
- **Review: the review chain.** A defect shows as an agent that misreads its text in a later run.
- **Automation: yes.** Every question foreseen has a default the tree or the framer can give.
- **Destination: a pull request into `release/v0.3.0`.**
- **Models:** the framer on Fable, every other role on Opus.
- **Branch:** cut from `origin/release/v0.3.0` at `60b54542` on 2026-11-30. The frame is written now; the build waits for #54's squash merge, since #54 changes `role-bundle/agents/crafter.md` and `role-bundle/skills/verify/SKILL.md`, which this work also changes.
