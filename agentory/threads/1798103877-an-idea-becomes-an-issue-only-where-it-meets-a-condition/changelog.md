# Changelog: an idea becomes an issue only where it meets a condition

Issue #1965: a session that ran a work item filed every idea its frame named and every minor defect, and 703 such issues stood open with 28 a person needed among them.

- **An idea or a minor defect is filed only where one of three conditions holds**: it was met and cost something, the code at a named place shows what it would cost, or the owner asks.
- **The rest is one line of the orchestrator's report**, and is filed once the owner says so.
- **A review's `should` that is put off meets the same conditions.** One that meets none is closed to the orchestrator's report and becomes no issue.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-24 | An issue only `backlog: ideas` or `backlog: later` would take is filed where it meets a condition of `docs/roadmap.md` *Releases and the tracker*, and is otherwise a line of the report. | What is needed went out of sight among what was only proposed. | Issue #1965, commit 7b85f9cba |
