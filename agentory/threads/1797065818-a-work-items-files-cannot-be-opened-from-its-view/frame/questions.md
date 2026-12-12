# Questions for the planner: a work item's files cannot be opened from its view (#180)

The judgments the issue left open that the tree and the probes answered, each with where its grounds stand:

- Which a finding's place opens, the window's view or the person's own editor (#432): `plan.md` *Alternatives considered*, the row of the press of a finding's place.
- Which side the marks are read against: `plan.md` *Alternatives considered*, the row of the marks against the base.
- Whether files git ignores stand in the tree: `plan.md` *Alternatives considered*, the row of the ignored entries.
- Which file opens from a diff, and at which line: `plan.md` *Alternatives considered*, the rows of the worktree's file and of the selection's line.
- The bound on a file's size: `frame/design.md` G8 and G9, and `plan.md` *Alternatives considered*, the row of `DIFF_FILE_BYTES`.
- Whether the work fits one pull request: it does, in three phases of one spawn each (`plan.md` *Phases*), so no cut is proposed.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Does a folder of 20,000 entries list in a time a person waits for | The bound on one folder's entries is `DIFF_FILES_LISTED`, 20,000, the Changes tab's bound on its list. The only reading of a list that long in the window is `apps/desktop/measurements/diff-view.md`'s, 365 to 385 ms from a press on a branch of 2,003 changed files, and no run has drawn a tree folder past the 528 entries of this repository's largest (`frame/design.md` G7). Does the Files tab list a folder of 20,000 entries, from the press to its rows in the page, within what that measurement read for the Changes tab, on the owner's Mac? No reading of the tree answers it, and a probe of it needs the built tab, which phase 2 builds. | a measurement | **Bound stands**: the folder bound stays `DIFF_FILES_LISTED`, and nothing in the build changes. **Lower bound**: the Files tab takes a bound of its own, set from the run, stated in `apps/desktop/src/daemon/file-reads.ts`, and the refusal of S10 names it. | **Bound stands** | answered 2026-12-12: **Bound stands**, by phase 2's measurement in `trail/phases/phase-2.md` (a press of a folder of 20,000 entries to its rows in 357 to 399 ms, beside the Changes tab's 365 to 385 ms) |
