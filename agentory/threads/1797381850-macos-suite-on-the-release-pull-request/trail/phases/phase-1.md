# Phase 1: 1797381850-macos-suite-on-the-release-pull-request

## What this phase found

### Judgment of the frame

The frame holds as its correction rows correct it. The first spawn found `frame/design.md` at `afe8de323` cut short, with no `## Data & interfaces`, no `## Rule changes` and no *Removes* rows, and handed back without building. The orchestrator's `c61fe589c` restored them and this phase built to that file. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

### Choices taken from `left to the build` rows

- **How the condition of H1 is written** (`frame/plan.md` *Alternatives considered*): `github.base_ref == 'main'` in the `if` of `unit`, `app` and `slowdowns` and of the step `deal`, beside the existing `decision == 'suite'`, and no output of `changes`. The jobs already read `github.base_ref` in `changes`, and each case reads either form. Judged against H1.
- **The full text of the job `check`'s line**: the step computes `kind` as `main` or `release` from `BASE`, matches `"$CHANGES $DECISION $kind $UNIT $APP"`, and on failure prints `changes`, the decision, its base, `unit` and `app`, as H2 asks. The `documents` pattern takes either kind, since H2 passes a documents change on either base. Judged against H2 and row A4.
- **Further places that state which runs `check` makes**: the header comment of `check.yml`, which this work rewrites (Scope item 1), and `.github/workflows/rerun-unstarted.yml` line 4, which says only that it cancels a macOS job no runner took and stays true. A search of `.github`, `scripts`, `apps/desktop/scripts` and `CLAUDE.md` for "each push", "every push", "every pull request" and "macos job" found no other. It is a sample, as the frame's row says.

### Departures from the frame

- **A reader module and a second test file.** The frame's *Scope* item 3 and row A4 put the cases in `apps/desktop/test/check-workflow.test.ts`. The case that runs the step of `check` under a shell starts a process, which the guard refuses in a `logic` file ("A case of a `logic` file started a process with spawnSync"). The workflow reader (`jobsOf`, `jobOf`, `stepOf`, their types and `CHECK`) moved unchanged into `apps/desktop/test/check-workflow-reader.ts`, and the H2 case stands in `apps/desktop/test/check-workflow-result.test.ts` with `// layer: process`. `check-workflow.test.ts` keeps its cases and the H1 case, and imports the reader. Judged against `docs/testing.md` *The layers*.
- **`scripts/suite-reads.mjs`** gains the reader and the new file among the readers of `.github/workflows/check.yml` (`PATH_READERS`), since the suite stops where a file reaches a path that list does not name. Frame overlap row #74 allows this change where a new case reads a path that file must name.

### Gaps of the frame, filled

None.

### What this phase delivers on the real path

- **Executed:** the case that runs the step of the job `check`, as the tree's `check.yml` holds it, under `bash` for 4 results of `changes` x 3 decisions x 2 bases x 4 results of `unit` x 4 of `app`, and takes exactly the four combinations of H2 as passing.
- **Executed:** the H1 case reads the tree's `check.yml` for the four conditions.
- **For the orchestrator's drafts on GitHub's runner (Q1's default):** on the draft into the release branch, read that the run's jobs `unit (1)`, `unit (2)`, `unit (3)`, `app` and `slowdowns` conclude `skipped`, that the step `deal the shards by the times of an earlier run` of `changes` is skipped, that `changes` runs its documents' leg and the notice step, and that `check` concludes `success` with the line "The change into a release branch runs no suite here". On the draft into `main`, read that `changes` runs the deal, that `unit` (three shards) and `app` run on `macos-latest`, that `slowdowns` runs after them, and that `check` concludes `success` with the line "The change runs the suite into main". Close the draft into `main` unmerged. Rows A1 and A2. The change must be a code change (a path that is no document), or both drafts read as `documents` and run no suite.
- **Unverified:** row A5 and row A6 apply first at later acts (`frame/plan.md` *Phases*).

### Seen red

Each break was made in the tree's `check.yml` after the commit, the two test files were run, and the file was restored from a copy taken before the breaks (`node scripts/test-in-electron.mjs test/check-workflow.test.ts test/check-workflow-result.test.ts`, in `apps/desktop`; each run ended with `Tests  1 failed | 9 passed (10)`):

| Break | Case that failed |
|---|---|
| `unit`'s `if` without `github.base_ref == 'main'` | the H1 case, on the four conditions |
| the step `deal`'s `if` without the base | the H1 case, on the four conditions |
| the pattern for `success suite release` read `success success` in place of `skipped skipped` | the H2 case, on the set of passing combinations |
| the `documents` pattern read `"success documents "*` | the H2 case, 34 passing combinations against 4 |
| the failure line without `its base: ...` | the H2 case, on the line's text |

The edited case of `slowdowns` fails against the old `if` by its `toEqual`, read, not run.

### Not done

- **`agentic mutate`** was not run: the phase adds no unit of TypeScript or script code, only a workflow's conditions, a shell step and cases. The breaks above are the seen-red of each case.
- **The 516 files `tests-reading.mjs scripts/suite-reads.mjs` lists**, which is the whole suite. They belong to the broad gate. The files `check.yml`, the reader and the new file list (5) ran and passed, with the typecheck and `node scripts/documents-check.mjs`.
- **`Fast checks`**: `agentory/config.json` declares no such key, so no command ran.
- **A Korean read of `docs/testing.ko.md`** by a person: the operations were applied as the frame wrote them, and `documents-check.mjs` passed.

### What a later party needs

- `docs/testing.md` and `docs/testing.ko.md` still hold the deal's paragraph whose `from` opens "Where no run's records can be read": it is #1338's.
