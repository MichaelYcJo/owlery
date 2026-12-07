# Routing: 1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | the session |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | docs/922-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied |

Answered 2026-12-07 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work. In the one batch of release 0.5.0's request, on 2026-12-05: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯"; "agentic (Recommended)"; "오케스트레이터가 merge (Recommended)", which the question stated as the session squash-merging each cleared work item into `release/v0.5.0` once every check passed; and to the question of the release's close: "오케스트레이터가 함". The triage #922 follows, on 2026-12-05: "마일스톤 7 8 을 하더라도 좀 분류가필요할듯 너무 백로그로 많이쌓여있어", then "알아서 분류하고 마무리하고 계속 작업진행해". In this session on 2026-12-07: "여튽 977먼저하고 그거되면 922하는걸로 난 알고있어", then "병렬로 할수있는거있으면 해도되고".

- **The issue:** #922, in the milestone `release: 0.5.0`.
- **Planning: the session**, which writes `frame/plan.md` alone: the issue names the file, the two places in it and what each says after the change, and the milestones' goals stand in their GitHub descriptions; no design choice is left open, and the rule is stated in one document, kept in two languages.
- **Implementation: a crafter**: the session holds #977's run at the same time, and both editions of the policy document a crafter rewrites are what the review chain reads.
- **Review: the review chain**: it changes `docs/roadmap.md` and `docs/roadmap.ko.md`, which every orchestrator reads to sort an issue, so it is not small by *A small change*.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, from the owner's answers above.
- **Order:** the owner put #977 first. This work changes, in `docs/roadmap.md` *Releases and the tracker* and its Korean edition, the milestones' table, a sentence after it, the sorting list, and the sentences on issues #73, #279 and #280, none of which another work item of the release changes on its branch; #977's `## Rule changes` change another bullet of the same section at the settle. So it is built beside #977 and merges when it is cleared.
- **Branch:** cut from `origin/release/v0.5.0` at `85dab025b` on 2026-12-07.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.51.4.
