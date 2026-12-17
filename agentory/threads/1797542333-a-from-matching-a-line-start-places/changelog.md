# Changelog: an operation of Rule changes places only the text its from quotes

Issue #1146. The Owl Chain's skill said that a settle writes each section as the latest decision the released designs state, so a later design whose `from` quoted one sentence of a line, and whose `to` restated the line, could drop what an earlier design had added to it. The role bundle's texts now say how two operations on one line stand, and the proofer names, before the inspection, a later operation that places nowhere or writes an earlier addition again, or that removes only part of a line an earlier addition extends.

- **How an operation places.** The rule-change form states that an operation's `to` stands in place of the text its `from` quotes and of nothing else, and that where two unsettled designs' operations quote one text or one line the section keeps what each `to` adds.
- **The settle and the policy in force.** The skill's sentence no longer makes a section its latest decision. It says that released and unsettled designs' operations stand in merge order, each placed as the form places it.
- **The proofer.** A round reads each `change` and `remove` of the work item's `## Rule changes` against the other unsettled designs that name the same file and section, and names an operation whose `from` those designs' operations, placed first in merge order, took out of the section or left in it more than once, whose `to` writes again what one of their `to`s added, or that is a `remove` whose `from` quotes only part of a line one of their `to`s wrote.
- **What the pull request check reads.** The check's reader of `## Rule changes` no longer holds `apply_op` and its helpers, which nothing called. What the check parses, refuses and prints is unchanged.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-18 | The proofer of the Owl Chain reads each operation of a design's `## Rule changes` against the other unsettled designs on the same file and section, and the skill no longer makes a section its latest decision. | A later operation that quoted part of a line and restated it dropped what an earlier design added to that line, and the rule a proofer read for it called a pair a drop that the placement keeps whole. | Issue #1146, commit 469bf8801 |
