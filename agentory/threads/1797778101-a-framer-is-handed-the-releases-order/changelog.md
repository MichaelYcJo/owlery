# Changelog: a framer of a release's work item is handed the order the person gave the release

Issue #1250: a person who opens a release writes, in its order, which issues run in which track and which wait for which. A framer of one of the release's work items judged which other work its build waits for, but it was never handed that order, so a dependency the person wrote there and no issue states could not reach its judgment.

- **The frame stage's prompt carries the release's order.** Each work item of a release, whatever its issue, now gets one paragraph before the ask for the `build-after:` block. It names the order as the one the person gave the release, quotes it whole in a fence that no line of it can close, and lists the release's issues in the release's order. Where the person gave no order, the paragraph says so and still lists the issues. The daemon builds the paragraph from the release it keeps at each frame stage, so an order that changed since the release opened reaches the next frame as it stands then. A work item of no release gets the prompt it got before, unchanged.
- **The framer's definition reads the order as one more source and no prerequisite.** The rule *A frame names the work its build waits for* in the role bundle's `agents/framer.md` says that the order is one more source of the `build-after:` block, since a dependency no issue states may be written there. It also says that an order alone holds no build back, because the tracks of a release run beside each other, so the framer names an issue of the order only where the build cannot start without its work.
- **The documents say it.** `docs/architecture.md` *Code runs the order, the orchestrator judges*, with its Korean edition, states what the framer reads and what the frame stage's prompt of a release's work item carries.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-21 | A framer of the Owl Chain judges a work item's `build-after:` block from the order the person gave the release too, where its prompt carries one, and names an issue of that order only where the build cannot start without its work. | The order is where a person writes a dependency between a release's issues that no issue states, and a framer that never read it could not name that dependency. | Issue #1250, commit 4e6bcbe2a |
