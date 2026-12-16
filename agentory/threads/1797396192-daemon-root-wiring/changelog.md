# Changelog: the daemon's root builds its parts through one builder for each group of subjects

Issue #1345: the daemon's root wrote out the construction of every part and every use it handed one. Each new subject grew it, and on 2026-12-16 three branches of release 0.9.0 each stood at its limit of 1,000 lines or within five lines of it.

- **The daemon's root holds no part's wiring.** It holds every part in one record, whose type stands in `apps/desktop/src/daemon/daemon-parts.ts`. It builds the parts through eight builders, `apps/desktop/src/daemon/daemon-wiring-<group>.ts`, one for each group of subjects, and calls them in the order the parts were built before. Each part is built with the same uses, in the same order. The daemon does what it did, and an app or a run folder of an earlier build meets no difference.
- **`docs/architecture.md` *Overall layout* says where a new subject's wiring stands**, with its Korean edition. It stands in its group's builder, with its name and description in the record's type, and the root changes only where the root's own methods call the subject.
