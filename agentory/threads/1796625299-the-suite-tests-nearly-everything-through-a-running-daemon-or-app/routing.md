# Routing: 1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1011-the-suite-tests-nearly-everything-through-a-running-daemon-or-app |
| Models | framer: Fable, at the owner's word |

Answered 2026-12-07 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-07: "흩어진 셋은 하나의 이슈로 합치고 해당 본문넣고 fable로 framer 지금 진행하자", after "이걸 977에서 하길기대한건데 977도 근본적인 리펙토링과 개선이라해놓고 왜 이과정이 빠진거야?". The owner's earlier words on the subject are quoted in #1011's body.

- **The issue:** #1011, which takes in #1007 and #986, in `milestone 10: tests, measurements and cost`. The frame cut it into six work items; this is work item (1). On 2026-12-07 the owner answered `frame/questions.md` Q1 and Q2 with "권장대로하자": work items (1) and (2) build in release 0.5.0 and merge into `release/v0.5.0`, and (3) to (6) in the next release. This work item's pull request carries `Part of #1011`. On 2026-12-07 the owner also took the orchestrator's recommendation to move the measured runs that choose the suite's share of the cores into a work item of their own in release 0.5.0, after this one merges: "그렇게 해 그럼 권장대로".
- **Planning: a framer on Fable**, at the owner's word: the issue asks for a reading of every case of three layers and a judgment of each against what it checks, where a wrong call drops a case that pins a rule.
- **Implementation: a crafter**; **Review: the review chain**: it changes the broad gate's scripts (`scripts/gate.mjs`, a new `scripts/gate-course.mjs` and `scripts/gate-record.mjs`, and the removal of `scripts/gate-reruns.mjs` and `scripts/gate-slowed.mjs`), the suite's launcher and configuration (`apps/desktop/scripts/suite-turn.mjs`, `test-in-electron.mjs`, `layers.mjs`, `apps/desktop/vitest.config.mts`), the daemon's keeper of a check's second run (`apps/desktop/src/daemon/machine-turns.ts`, `turn-socket.ts`), their cases, and two rules of `CLAUDE.md`; the changes to `docs/testing.md` and `docs/architecture.md` stand in `frame/design.md` `## Rule changes` for the settle. A wrong course of the gate passes a break into the release, so each change is read by the review chain.
- **Destination: a pull request**; **Automation: yes**; **Merge: the orchestrator**, as release 0.5.0's answers give.
- **Order:** the frame reads only; it starts beside #869, #619 and #67, whose builds it does not touch.
- **Branch:** cut from `origin/release/v0.5.0` at `4d092f20` on 2026-12-07.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.51.4.
