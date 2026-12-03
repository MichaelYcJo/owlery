# Routing: 1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | docs/707-the-roadmap-sets-the-first-goal-and-the-phone-connection |

Answered 2026-12-03 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-03:
- the first goal and the order of platforms and agents: "우선 codex나 gemini는 후속으로 관리하고 우리가 가장 많이쓰는 claude, ios, ios-store, android 를 먼저고려할까?", "ios는 아이패드로 확인해보려고해 내폰이 android인건맞는데 지금 ios mac먼저 develop인증해서 테스트할꺼라면 appStore도 그게더 낫지않나 싶어서", "단기목표는 2번까지를 일차로 잡자 나머지는 하나의 완성된 product뒤에서 확장해도되는개념이니까";
- the phone's connection: "LAN이나 Tailscale만 둔다면 어떨꺼같아?", "대신 우리는 돈을 안내잖아", "relay도 구현은 해놓되 공개는 안하는걸 지향하면 필요할때 바로 오픈되지않을까싶은데";
- this work, now: "LAN이나 Tailscale 조합도 다시한번 검토하고, 전반적으로 이야기한 문서 필요한곳에 업데이트하자 일단".

The delegation of release 0.3.3's batch holds for it (2026-12-02): "agentic (Recommended)"; "release 브랜치에 머지", the merge into `main` staying the owner's; "짧은 실제 세션 허용"; and "알아서 끝나는데로 머지까지해" (2026-12-03).

#707 stood in the milestone `after launch: first findings and conveniences`. The orchestrator takes it into release 0.3.3 on the owner's last words above, so that the policy documents state the decisions of 2026-12-03 before another session plans by the old order. The issue and its comments of 2026-12-03 hold the decisions and their grounds: Orca's and Paseo's phone connections read from their code, the relay's cost, and the LAN and embedded Tailscale choice.

- **Planning: a framer.** It weighs the LAN and embedded Tailscale choice again against sources, as the owner asked, and states every document change as `## Rule changes`. The settle writes them into the policy documents (`docs/`), as #539 did in this release.
- **Implementation: a crafter**, for the cases that pin the sections the rule changes touch, where any does. No code of the app changes.
- **Review: the review chain.** The change is the roadmap's goal and the architecture of the phone's connection, read by every later frame.
- **Destination: a pull request into `release/v0.3.3`.** **Merge: the orchestrator.**
- **Branch:** cut from `origin/release/v0.3.3` at `12a516f8` on 2026-12-03.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.47.1.
