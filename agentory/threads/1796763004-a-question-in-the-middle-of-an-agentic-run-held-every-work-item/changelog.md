# Changelog: a framer names the outside limits on a number a frame sets from runs

Issue #1070. Twice in release 0.6.0 the orchestrator asked the owner a question during an `agentic` run, and every work item waited until the answer came. `docs/architecture.md` *Code runs the order, the orchestrator judges* already has such a question decided without asking, so this work adds no rule for it; one of the two questions came from a frame whose number met a limit the frame never named.

- **A framer names the limits outside the repository that bound a number it sets from runs**, such as a hosted runner's jobs at once, so a review does not meet them first and turn the conflict into a question.
