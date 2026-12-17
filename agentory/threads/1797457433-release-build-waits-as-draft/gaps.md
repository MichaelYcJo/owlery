# Closing memo: the release the daemon opened says that its build waits as a draft (#1261)

## Not verified

| Item | Who must answer |
|---|---|
| closed The broad gate: the whole suite, the repository-wide lint and the documents' leg of `node scripts/gate.mjs` | answered: `trail/gate.md` holds the broad gate's passing run at `417c0bd6c` against `42fc84549`, which ran the typecheck and every test file the change reached, with the documents' leg; on pull request #1399 `check` passed, with the suite's jobs skipped as for every pull request into a release branch, which takes its broad gate as its run of the suite; the repository has no lint command |
| closed Q1 of `frame/questions.md`: that the count of the work items merged since the last published release stays out of the dialog | answered: the default **Out, as a follow-up** stands, and the count is its own open issue, #1393, which the orchestrator filed with the inbox's side of the same join (`## Not done`); a person who overturns the default takes #1393 into a release |

## Not done

- The count of the work items merged since the last published release (`frame/questions.md` Q1, default **Out, as a follow-up**) is not built. The orchestrator filed it as #1393, with the inbox's side of the same join.
- No row for the dialog "Open a release" was written in `docs/design.md` (`frame/plan.md` D8, `frame/design.md` *Scope* item 9). The orchestrator wrote it on #837 as a comment widening that issue, on 2026-12-17.
- The press itself was pressed by no run on the real path, since a press opens the person's browser. The case of `apps/desktop/test/draft-releases-view.test.ts` presses it against the suite's opener and reads the address handed to it.
