# Changelog: a question in the middle of an agentic run no longer holds every work item

Issue #1070. Twice in release 0.6.0 the orchestrator asked the owner a question during the run, and every work item waited until the answer came.

- **Under `agentic`, a question after the opening batch never holds the run.** The orchestrator answers it by the row's default or its own judgment, records it with its grounds, names it in its report with how to reverse it, and folds the owner's later answer. Under any other routing answer the orchestrator still asks.
- **A frame names the outside limits on a number it sets from runs**, such as a hosted runner's jobs at once, so a review does not meet them first.
