# Routing: 1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/811-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft |

Answered 2026-12-14 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-14: "다음 마일스톤해보자 agentic모드로하긴할건데 일단 framer까지만 하고 stop", then, once the first frames were in: "나머지들도 framer돌리자". The opening batch of the run was answered that day: "merge into the release branch" for the merge of each cleared work item into `release/v0.8.0`; and, for #135's open question, "지금 방식 대비로 판단".

- **The issue:** #811: the inbox, or the history, shows each release whose GitHub Release is still a draft. Its pull request carries `Closes #811`.
- **Planning: a framer**, on Opus: where the line stands, how the daemon reads drafts and how often leave a choice open; #266's frame commented on the issue that its own read of releases stays apart from this one.
- **Implementation: a crafter**; **Review: the review chain**: the daemon reads a repository's draft releases and the inbox shows them.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, on the batch's answer above. This session stops once the frames are committed and pushed, on the owner's words above.
- **Order:** track 2. #919's frame (91916e59) keeps the releases the daemon opens, which this work may read; #266's frame (2701ba6a) reads published releases without a login.
- **Branch:** cut from `origin/release/v0.8.0` at `7914d165` on 2026-12-14.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.59.0.
