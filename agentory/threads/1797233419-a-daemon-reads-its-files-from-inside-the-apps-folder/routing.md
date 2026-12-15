# Routing: 1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1242-a-daemon-reads-its-files-from-inside-the-apps-folder |

Answered 2026-12-14 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-14: "다음 마일스톤해보자 agentic모드로하긴할건데 일단 framer까지만 하고 stop". The opening batch of the run was answered that day: "merge into the release branch" for the merge of each cleared work item into `release/v0.8.0`; "Fable 4 + track 1" for what this session frames before it stops. #266's frame cut this issue from its work, and the owner, asked whether it joins release 0.8.0, answered on 2026-12-14: "넣자 그리고 fable로 framer진행하자".

- **The issue:** #1242: the packaged app starts its daemon from files of the daemon's own build that stand outside the app's folder, so a daemon kept through an update opens panes and launches role sessions of its own build after the folder is replaced; the copies of builds no daemon runs from are removed. Its pull request carries `Closes #1242` where every item but the owner's run is met.
- **Planning: a framer**, on Fable, on the owner's word above: the daemon's files and the update path stand on where they live, and a wrong frame breaks every session the person keeps through an update.
- **Implementation: a crafter**; **Review: the review chain**: the app's start of its daemon, the packaging and its verification change.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, on the batch's answer above. This session stops once the frames are committed and pushed, on the owner's words above.
- **Order:** track 3, merged before #266's run on the real path; #266's frame (2701ba6a) names `apps/desktop/src/main/main.ts` as the file they share.
- **Branch:** cut from `origin/release/v0.8.0` at `7914d165` on 2026-12-14.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.59.0.
