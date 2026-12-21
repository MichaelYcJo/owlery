# Routing: 1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | none |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/1751-the-number-cases-run-out-their-waits-on-the-hosted-runner |

Answered 2026-12-21 by the orchestrator, before the first edit.

## Why this way

The owner's words that run this release, as typed: on 2026-12-20 "ㅇㅇ 병합태그까지 다 알아서해" (yes, do the merges and the tags yourself), and on 2026-12-21 "ㅇㅇ 끝까지 병합까지 진행해" (yes, carry it through to the merge). The orchestrator takes these as the mode `agentic` for this work item, its merge into `release/next` by the orchestrator, and the release's merge into `main` and its tag by the orchestrator once this work item has merged.

- **The issue:** #1751: test: two cases of a release's number at its close run out their waits on the hosted macOS runner
- **Planning: none**, since the work is one test file's waits and what they wait on, found by the release's pull request; the crafter names what produces the symptom before it changes anything, as `CLAUDE.md` *Framing and research* asks of a fix of a symptom.
- **Implementation: the session**, and **Review: the review chain**, since the cause may stand in the daemon's close. A crafter was spawned first to diagnose; it named the cause, measured it, and built nothing, since a crafter builds a phase of a frame and this work item holds none (`agents/crafter.md` *Order of work*, step 4), so the orchestrator builds the change, which is three cases' waits in one file.
- **Destination: a pull request into `release/next`**, **Automation: yes**, and **Merge: the orchestrator**, on the words above. It merges inside release 0.15.0's freeze, since the release's pull request #1750 cannot merge while its `unit` job fails on this file.
- **Branch:** cut from `origin/release/next` at `6de507e1c` on 2026-12-21.

The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.65.0.
