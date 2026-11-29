# Routing: 1795966756-the-question-rule-names-the-policy-root

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Planning | the session |
| Implementation | the session |
| Automation | yes |
| Branch | fix/463-the-question-rule-names-the-policy-root |

Answered 2026-11-30 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #463 is in milestone 3, *hand over an issue*. It was found by #453's phase 4, and waited for #453 to merge, since both change `apps/desktop/role-bundle/agents/orchestrator.md`; #453 merged as `cfaf1490`.

The owner's words that delegate the work:
- "그럼 재조정하고 너가 결정내려서 분류및 갱신완료하고 지금하는 0.2.0? 이 끝나면 마일스톤3 알아서 이어서 계속 진행하는걸로 된거지? agentic모드로" and "그렇게하자" (2026-11-28), which hand milestone 3 to the orchestrator in agentic mode, with no 0.3.0 release;
- "마일스톤단위는 머지해야하지않을까싶은데" (2026-11-29), which delegates the merge of this work's pull request into `release/v0.3.0`; the merge into `main` stays the owner's;
- "마일스톤 3 ("hand over an issue")을 agentic 모드로 이어서 진행한다. 위임 범위는 이전과 같다." and "알아서 마일스톤3까지 agentic모드로 끝내" (2026-11-29), which hand the rest of milestone 3 to the orchestrator under the same delegation.

Judged against `skills/implement/orchestration.md` *Under agentic*:
- **Planning: the session, with no frame.** The issue fixes the change at its coordinate: the rule **A question is first decided from the code and the policy** names the policy as the documents under `docs/`, and `skills/implement/SKILL.md` *Document layout* names the policy root as `docs/` unless `agentory/config.json`'s `Policy root` names another.
- **Implementation: the session.** One sentence of an agent's definition and one case that pins it.
- **Review: straight to the PR.** The change is small, specified by the issue and held by a test, so the inspector's reading of the diff against the issue is enough.
- **Automation: yes.** No question the orchestrator foresees needs a person.
- **Destination: a pull request into `release/v0.3.0`.** The pull request's title takes `fix:`: the rule read the wrong folder, or none, in a repository whose policy root is not `docs/`.
- **Branch:** cut from `origin/release/v0.3.0` at `cfaf1490`, read on 2026-11-30. The version stays as the release branch names it.
