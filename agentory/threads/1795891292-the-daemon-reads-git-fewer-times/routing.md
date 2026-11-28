# Routing: 1795891292-the-daemon-reads-git-fewer-times

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | perf/377-the-daemon-reads-git-fewer-times |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #377 cuts the git processes Owlery's daemon starts to read where a worktree stands and what its branches hold. #200's measurements found them: about 178 git processes for one chain, and `worktrees.ts#baseRef`, `#basesOf` and `Daemon#readBranch` among the most started. The owner's words:
- "0.2.2에 같이 넣어" (2026-11-28), which put the daemon's own git work into release 0.2.2;
- "ㄴㄴㄴ 이슈단위로" (2026-11-28), which made it this issue, split from #200;
- "그렇게하자" (2026-11-28, the answer to whether the run goes on into milestone 3 once 0.2.2 ends, in agentic mode), the run to the end of 0.2.2 and on into milestone 3.

- **Planning: a framer.** It is product code that must change no behaviour of the app, apart from the one exception #200's reframe named. The design of the reads, and what holds their parity, comes before any build. #200's `frame/design.md` *The daemon's reads of git*, at its merge `0805e8de`, is the starting design.
- **Implementation: a crafter.** **Review: the review chain.** **Destination: a pull request.**
- **Automation: yes.** Under `agentic` the run does not stop to ask the person.
- **Models:** every role on Opus, the default. The owner set Fable for #200's framer alone.
- **Branch:** cut from `origin/release/v0.2.2` after #200 merged (`0805e8de`).
