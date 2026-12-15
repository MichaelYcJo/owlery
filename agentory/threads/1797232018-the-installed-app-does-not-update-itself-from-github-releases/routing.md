# Routing: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | feat/266-the-installed-app-does-not-update-itself-from-github-releases |

Answered 2026-12-14 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work, in this session on 2026-12-14: "다음 마일스톤해보자 agentic모드로하긴할건데 일단 framer까지만 하고 stop". The opening batch of the run was answered that day: "merge into the release branch" for the merge of each cleared work item into `release/v0.8.0`; "Fable 4 + track 1" for what this session frames before it stops (#919, #917, #147 and #266 on Fable, #1228 and #1230 on Opus); and, for #135's open question, "지금 방식 대비로 판단". The release milestone #33 records the owner's earlier words on the four Fable framers, "4개다 하는걸로하고 일단 다른세션에서할꺼니까 다음 버전 마일스톤만드는거까지만", and this session asked again and was answered "다 fable로 가".

- **The issue:** #266: an installed app finds a newer release on GitHub Releases, downloads it and installs it on the person's word, with a running agent left as #36's study says; the update needs #78's signature, and a build without one offers none; #133 and #132 hold for an app that updated itself. Its pull request carries `Closes #266` where every item is met.
- **Planning: a framer**, on Fable, on the owner's word above: an updater that ships wrong cannot deliver its own fix, so a wrong frame is the hardest of the release to undo.
- **Implementation: a crafter**; **Review: the review chain**: the app gains an update path, with the daemon kept alive across the restart.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, on the batch's answer above. This session stops once the frames are committed and pushed, on the owner's words above; the build, the rounds and the pull request follow in a later session from this routing.
- **Order:** track 3, framed beside #919 and #147. A *Done when* line that needs a signed build, GitHub Releases or a person's install is a row the frame gives to a person, since the run cannot sign or publish.
- **Branch:** cut from `origin/release/v0.8.0` at `7914d165` on 2026-12-14.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.59.0.
