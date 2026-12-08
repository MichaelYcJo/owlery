# Changelog: an issue holds work one pull request finishes

Issue #1046. #1020 and #1030 each held work that several pull requests would have merged in turn, so their finished phases waited off the release branch for the last one, and work that needed only an early phase waited with them.

- **Work whose parts merge in turn is cut into issues of their own.** Where another work item waits on an early part, or the early part would reach the release branch long before the late one, each part takes an issue and a pull request that merges once it clears, and the next part is cut from the release branch after that merge.
- **Any unit of work stays small enough to merge before what it stands on moves.** The same holds for a frame's phases, an agent's spawn, a pull request and a mechanism built for a saving: the framer gives no phase more than one spawn closes, the orchestrator has a probe measure a mechanism's saving before it is built, and the orchestrator cuts work that grows during the run where it stands, its finished part merged first.
