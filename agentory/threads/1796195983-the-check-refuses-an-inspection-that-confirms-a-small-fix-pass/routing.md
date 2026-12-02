# Routing: 1796195983-the-check-refuses-an-inspection-that-confirms-a-small-fix-pass

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/579-the-check-refuses-an-inspection-that-confirms-a-small-fix-pass |

Answered 2026-12-02 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-02 in the one batch of release 0.3.3's request, which named #579, #636, #536, #538, #544, #51, #56, #539, #550 and #57:
- to question 1, the mode: "agentic (Recommended)";
- to question 3, the merge of each work item's pull request into `release/v0.3.3` once the inspector cleared it and every check on its head passed: "release 브랜치에 머지", which delegates that merge; the merge into `main` stays the owner's;
- to whether a frame or a verification may run short real `claude` sessions on a real login: "짧은 실제 세션 허용". The end-to-end hand-over of #550 and the walk of #57 stay the owner's.

The milestone `release: 0.3.3` (number 21) holds this issue, with each issue's grounds in its description; the owner asked of the proposed set on 2026-12-02: "미리 만들어놓을까? 0.3.3이되는건가?".

- **Planning: a framer**: the issue leaves open whether Owlery's daemon takes a small last fix pass confirmed by the inspection or states in `docs/iadd.md` why it does not, and the rule stands in `docs/iadd.md`, `pr-check/` and the daemon.
- **Implementation: a crafter**: the change reaches the pull request check's field reader and its `channel`, with cases in `test/pr-check.test.ts`.
- **Review: the review chain**: the change alters a format a check reads, so it is not small by *A small change*.
- **Version move:** this work item is first in the milestone's order and carries the version's move to 0.3.3 and `owlery-inspection.yml`'s pin to `v0.3.3`, as #585 did for 0.3.2 (the milestone's description, row 1); it merges before every other item of the release (`skills/implement/merge-order.md`).
- **Destination: a pull request into the release branch**; **Automation: yes**, as *Under agentic* gives every item; **Merge: the orchestrator**, from the owner's answer on the merge.
- **Branch:** cut from `origin/release/v0.3.3` at `e57c5483` on 2026-12-02.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.47.1.
