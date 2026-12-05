# Routing: 1796477375-no-rule-says-another-product-is-never-named

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | the session |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | docs/888-no-rule-says-another-product-is-never-named |

Answered 2026-12-05 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-05:
- to the question of the release and its scope: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯", then "진행해" and "ㅇㅇ 진행해"; to the question of the mode: "agentic (Recommended)"; to the question of who merges a cleared pull request: "오케스트레이터가 merge (Recommended)", which the question stated as the session squash-merging each cleared work item into `release/v0.5.0` once every check passed; to the question of the release's close: "오케스트레이터가 함";
- to the question of the names: "제품명(타사)는 쓰지말자하지않았나", then "2" (leave the names out everywhere) and "ㅇㅇ" to the rule's text #888 quotes;
- to the question whether #888, its scope grown to the names in `docs/` and a test fixture, goes into 0.5.0 or later: "1 넣어"; to the question whether the three quoted owner remarks keep `[다른 도구]` in place of a name: "다른곳으로 바꾼걸로둬"; to the question whether #34 drops "vscode-pets": "이건 내비둬도돼".

- **The issue:** #888, in the milestone `release: 0.5.0` (number 25) as its fourth track.
- **Planning: the session**, which writes `frame/plan.md` alone: the issue states the rule word for word and names each file; what is left is wording each name out by the job a person does there, which the crafter does and the review chain reads.
- **Implementation: a crafter**: the rewording spans both editions of three policy documents and a fixture, and a read of the role bundle's texts, which name no product (phase 1).
- **Review: the review chain**: it changes `CLAUDE.md` and policy documents every party reads, so it is not small by *A small change*.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, from the owner's answer above.
- **Branch:** cut from `origin/release/v0.5.0` at `0f038009` on 2026-12-05.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.51.0.
