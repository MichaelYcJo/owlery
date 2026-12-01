# Closing memo: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## Not verified

- nothing
  why: phases 1 and 2 each ran every run their *Verified by* cell gives the build, C1, C2, C3 and C4, on the real path the cell names.

## Not done

Phase 1 left the `check:` lines of `docs/architecture.md`, `docs/iadd.md` and their Korean editions that name `apps/desktop/test/decision-record.test.ts` as they stand. That file now holds the cases of the work item's directory and of the record on disk. The cases of the rules those lines state, a record's blocks and states, its batch, the words no commit holds, and a work item's route, moved to `apps/desktop/test/decision-record-text.test.ts` and `apps/desktop/test/routing-declaration.test.ts`. Each line still names a file that stands and holds cases (H4), and `frame/design.md` *Scope* puts pointing the lines at the new files out of this work item's scope.

Phase 1 left as they stand the `decision-record.ts#<unit>` citations outside the files it split that name a unit which now stands in `decision-record-text.ts` or `routing-declaration.ts`. `git grep -noE 'decision-record\.ts#[A-Za-z_]+'` lists them. Phase 2 re-pointed the ones in `apps/desktop/src/daemon/stage-records.ts`, because it split that file. The old path still exports each such unit (H1), and `frame/design.md` *Scope* leaves pointing the rest at the new modules to a later work.

Phase 2 left as they stand the `stage-records.ts#<unit>` citations outside the files it split that name a unit which now stands in `stage-commit.ts`, `stages-before-build.ts` or `build-stages.ts`. `git grep -noE 'stage-records\.ts#[A-Za-z_]+'` lists them. The old path still exports each such unit (H1), and `frame/design.md` *Scope* leaves pointing them at the new modules to a later work. For the same reason, phase 2 left as it stands the sentence of `docs/architecture.md` *Records are committed to the repository* and of its Korean edition that names `stage-records.ts` as the one module that turns a stage's answer into a committed record. Both chains still import every stage's records through that path. The commit itself now stands in `stage-commit.ts#commitRecords`, and the work that takes the re-exports out of the old path owes that sentence.
