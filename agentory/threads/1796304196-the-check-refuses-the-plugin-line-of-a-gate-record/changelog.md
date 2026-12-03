# Changelog: the pull request check takes the plugin line of a gate record

Issue #734. AgenticSeal 0.50.0's broad gate ends a run block of `trail/gate.md` with a `plugin: <version>` line naming its release, and Owlery's pull request check refused the record, so no work item gated under that release could merge.

- **A run block takes at most one `plugin:` line**, a release's version as AgenticSeal 0.50.0 spells it, in the pull request check's reader (`pr-check/lib/fields.py`) and in the daemon's (`apps/desktop/src/daemon/record-blocks.ts`). A value with a `v`, a number that opens with `0`, or a fourth number is refused, and so is a second line.
- **The broad gate takes the newest run from a run block with a `plugin:` line** (`scripts/gate.mjs`), so a merge of the base that brought documents alone after a run AgenticSeal 0.50.0 recorded runs no suite.
