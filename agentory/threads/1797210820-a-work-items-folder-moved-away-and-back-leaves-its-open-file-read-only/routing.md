# Routing: 1797210820-a-work-items-folder-moved-away-and-back-leaves-its-open-file-read-only

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Planning | the session |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1225-a-work-items-folder-moved-away-and-back-leaves-its-open-file-read-only |

Answered 2026-12-14 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work: on 2026-12-14, to the question whether #1225 joins release 0.7.0, "Add to 0.7.0 (Recommended)", the option that fixes #1225 first and then takes it into #1224's branch before #1224's broad gate runs again. The release's opening batch of 2026-12-12 was answered "agentic (Recommended)" for the mode and "오케스트레이터가 함 (Recommended)" for the release's close.

- **The issue:** #1225: a work item's folder moved away and back leaves its open file read-only, because the daemon's read every 3 s compares no folder's presence and so sends no list when the folder returns. Its pull request carries `Closes #1225` where every *Done when* item is met.
- **Planning: the session; Implementation: the session**: the issue names what produces the defect, `daemon-reads.ts#readCommits`, and what stands after, a list sent within one read of a folder going or coming back, so no design choice is left open.
- **Review: straight to the PR**: a case of the daemon moves the folder away, makes the daemon send the list, puts the folder back and reads `handHeld` null in the next list, and fails with the change taken out; the list's messages keep their form, and only when one is sent changes.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Branch:** cut from `origin/release/v0.7.0` at `04cfba32` on 2026-12-14.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and *A small change*, AgenticSeal 0.58.0.
