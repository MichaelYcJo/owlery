# Routing: 1798872483-the-release-session-reads-only-what-is-published

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/2247-the-release-session-reads-what-is-published |

Answered 2027-01-01 by the person for how far this run goes, and by the orchestrator for the other rows, before the first edit.

## Why this way

The owner's words that hand this work over, verbatim, of 2026-12-27: "그다음 0.22.0, 0.23.0, 0.24.0, 0.25.0, 0.26.0도 차례로 태그까지 쭉 진행해줘. 방식은 agentic이고, release/next 병합, 정리, main 병합, 태그까지 모두 맡길게. 이 범위는 다시 묻지 마." (then take 0.22.0, 0.23.0, 0.24.0, 0.25.0 and 0.26.0 through their tags one after another; the way is agentic, and the merge into release/next, the settle, the merge into main and the tag are all yours; do not ask again about these). And of 2027-01-01: "0.26까 쭉진행해 앞에서 그랬던거처럼" (go on through 0.26, as you did before).

- **The issue:** #2247. The session that proposes a release, or its number, can still read the clone's stashes and commits, and the main checkout's ignored files where it is let, and what it writes goes to GitHub. It was left by #2107.
- **Planning** `framer`: what such a session can reach is settled by runs of git and of the sandbox, and one way may have to stand and be told.
- **Implementation** `crafter`: the release's work items run beside each other, more than the orchestrator can build beside the run.
- **Review** through the review chain: it gives out what was the person's own.

**What the branch holds.** This branch holds the whole work item, for #2247: the agent that judges a release works in a repository that holds the main checkout's one commit, and macOS refuses its commands every other folder the person keeps in Owlery.

The base is the integration branch every release of this repository is built on (`docs/roadmap.md` *Releases and the tracker*). The rows are judged against the plugin's `skills/implement/agentic-route.md` *Under agentic*, AgenticSeal 0.69.9.
