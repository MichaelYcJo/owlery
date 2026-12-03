# Routing: 1796304196-the-check-refuses-the-plugin-line-of-a-gate-record

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/734-the-check-refuses-the-plugin-line-of-a-gate-record |

Answered 2026-12-03 by the orchestrator, under the routing answer `agentic`, after the first edit: the case of `apps/desktop/test/record-blocks.test.ts` was written and seen red before this record.

## Why this way

The owner's words that delegate the work, each given in this session on 2026-12-03:
- in the one batch of release 0.3.4's request, to the question of how the work runs: "0.3.3과 같게 (Recommended)", which the question stated as the mode `agentic`, the orchestrator merging each pull request into `release/v0.3.4` once its checks pass; and to the question of the release's close: "태그까지 맡김 (Recommended)";
- to the question of how to answer the check's refusal of PR #733's gate record, which offered the check taking the `plugin:` line, a hand edit of the record, or a gate run from an older release: "pr-check가 plugin: 줄을 받게 (Recommended)".

The orchestrator filed #734 for it into the milestone `release: 0.3.4` (number 23) the same day.

- **No frame**: issue #734's *Done when* fixes the change: one field of the run block, in the spelling AgenticSeal 0.50.0 gives it, in the check's reader, in the daemon's reader that `apps/desktop/test/record-blocks.test.ts` holds to the same result, and in the broad gate's reader of the newest run, `scripts/gate.mjs#lastRun`, which review round 1 found.
- **Implementation: the session**: three readers gain one field each, with their cases.
- **Review: the review chain**: the change alters a field a check reads, so it is no small change by the second judged clause of *A small change*.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, from the owner's answer on how the work runs. It merges before #566 (#733) and #528, whose gate records carry the line.
- **The broad gate of this work item runs from AgenticSeal 0.48.0's copy**, whose gate writes no `plugin:` line: the pull request's check runs from `release/v0.3.4`, which refuses the line until this work merges.
- **Branch:** cut from `origin/release/v0.3.4` at `8c20a720` on 2026-12-03.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and *A small change*, AgenticSeal 0.50.0.
