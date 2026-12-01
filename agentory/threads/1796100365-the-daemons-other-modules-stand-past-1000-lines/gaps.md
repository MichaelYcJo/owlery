# Closing memo: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## Not verified

- nothing
  why: phase 1 ran every run its *Verified by* cell gives the build, C1, C2, C3 and C4, on the real path the cell names.

## Not done

Phase 1 left the `check:` lines of `docs/architecture.md`, `docs/iadd.md` and their Korean editions that name `apps/desktop/test/decision-record.test.ts` as they stand. That file now holds the cases of the work item's directory and of the record on disk. The cases of the rules those lines state, a record's blocks and states, its batch, the words no commit holds, and a work item's route, moved to `apps/desktop/test/decision-record-text.test.ts` and `apps/desktop/test/routing-declaration.test.ts`. Each line still names a file that stands and holds cases (H4), and `frame/design.md` *Scope* puts pointing the lines at the new files out of this work item's scope.

Phase 1 left as they stand the `decision-record.ts#<unit>` citations in `apps/desktop/src/daemon/chain.ts`, `daemon.ts`, `stage-records.ts`, `record-blocks.ts`, `stage-models.ts` and `chain-command.ts` that name a unit which now stands in `decision-record-text.ts` or `routing-declaration.ts`. `git grep -noE 'decision-record\.ts#[A-Za-z_]+'` lists them. The old path still exports each such unit (H1), and `frame/design.md` *Scope* leaves pointing them at the new modules to a later work.
