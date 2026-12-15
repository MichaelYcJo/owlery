# Closing memo: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

## Not verified

| Item | Who must answer |
|---|---|
| closed `apps/desktop/test/korean-input.test.ts` > "stays in the background: no Dock icon, and no focus of the system's" fails at `e1ca77111` and at `0319eeb34` on a machine running macOS 27.3, where `lsappinfo info -only ApplicationType` prints a form the case does not read (`trail/phases/phase-1.md`). The built app's absence from the Dock is not shown by any run of this work item. | `5b1929705`, merged from the base into this branch by `0685f1211`, changed the case to read the form macOS 27.3 prints. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` in `apps/desktop` at `ec0a93eb4`, phase 2's boundary run, printed `✓ \|app\| test/korean-input.test.ts (19 tests \| 1 skipped)` on the same machine (`trail/phases/phase-2.md`). |
| A1 on GitHub itself: a release opened at a person's press on a repository on GitHub, whose run pushes `release/v<version>`, makes or takes the milestone, moves the picked issues into it and hands them over, which phase 2's cases show only against a bare remote and a stand-in for `gh`. The run leaves the machine and starts framers, so no party of the run takes it. | the owner, as `frame/questions.md` Q4 names: by its default, after the merge, with an issue in the milestone `owner: by hand` holding the run until then |

## Not done

- Phase 1 leaves the comments that say a merge is granted "in the form or in the view" as they stand. `frame/design.md` *Scope* item 11 gives them to the phase that makes the dialog grant the merge, phase 4.
