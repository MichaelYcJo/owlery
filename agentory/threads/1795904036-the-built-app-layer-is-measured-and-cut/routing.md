# Routing: 1795904036-the-built-app-layer-is-measured-and-cut

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Branch | test/376-the-built-app-layer-is-measured-and-cut |

Answered 2026-11-29 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

Issue #376 finds where the built-app layer's time goes and cuts what that cause allows. It is the critical path of one whole verification after #200 and #377: in W1 (2026-11-29, `apps/desktop/measurements/suite-times.md`) the three other layers ended near 90 s, and the run took 279 s. The owner's words:
- "별도이슈로빼" (2026-11-28), which split it from #200;
- "0.2.2에 같이 넣어" (2026-11-28), which put #200's follow-ups into release 0.2.2;
- "그렇게하자" (2026-11-28), the answer to whether the run goes on to the end of 0.2.2 and into milestone 3, in agentic mode.

- **Planning: a framer.** The cause per file must come from a run before any cut, and whether the layer can run files in parallel again (#118) is a design question with a known failure behind it.
- **Implementation: a crafter.** **Review: the review chain.** **Destination: a pull request.**
- **Automation: yes.** Under `agentic` the run does not stop to ask the person.
- **Models:** every role on Opus, the default.
- **Branch:** cut from `origin/release/v0.2.2` after #377 merged (`647b901e`).
