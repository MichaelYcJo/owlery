# Implementation Plan: 1797389208-finders-read-the-artifact-list (#1338)

## Technical context

The tree as read at `91f689363`. In this file, `G<n>` names a row of `frame/design.md` *Grounding*, `A<n>` a row of its *User scenarios & acceptance*, and `H<n>` a handover of its *Data & interfaces*.

- `apps/desktop/scripts/shards.mjs` and its cases in `apps/desktop/test/shards.test.ts`: the deal's finder reads a window of 20 runs (G1), which the structural assumption of G2 shows too narrow.
- `apps/desktop/scripts/slowdowns.mjs` and its cases in `apps/desktop/test/slowdowns.test.ts`: the same window, under the reading's deadline (G1). `scripts/gate-course.mjs` imports it (G11).
- The repository's artifact list, which the new module `apps/desktop/scripts/artifact-runs.mjs` reads (G5, G6, G7), with its cases in `apps/desktop/test/artifact-runs.test.ts`.
- `.github/workflows/check.yml`, which runs both scripts and is not changed (G4, H1).
- `docs/testing.md` and `docs/testing.ko.md` *`check` on GitHub*, which the operations of `frame/design.md` `## Rule changes` change.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Both finders find the earlier runs that kept records through the repository's artifact list (*Scope* items 2 and 3) | The list keeps 90 days of artifacts (G7), so after a pause of 90 days with no run into `main` the deal falls back to vitest's slices, as it does today where no record is read, and fails nothing | chosen: its premise, checked, is G2. The window of 20 runs already misses the earlier release, while the list names each run that kept a record whatever stands after it |
| Keep the window, and accept that the release's pull request deals by vitest's slices and lists no slowdowns | The run every release waits on runs its largest slice about six minutes longer (`docs/testing.md` *`check` on GitHub*, 1,291 s of files against 938 s dealt), and the hosted list of slowdowns names nothing (G2) | rejected: it keeps the fix of the symptom alone, and what produces the symptom is the window in the repository (G3) |
| Widen the window from 20 runs to enough runs to reach the earlier release | G2's gaps reach 144 runs, and each run read costs a call of `gh` inside the same two minutes; no count bounds the runs between two releases | rejected: it moves the bound and keeps it |
| Remove the deal of the shards and the hosted mode of `slowdowns`, since a hosted run of the suite now comes once a release | The release's pull request, the run every release waits on, runs vitest's slices, and the hosted list of slowdowns, which costs no run of its own, is gone | rejected |
| Select the runs into `main` by their head branch `release/v<version>` | A draft into `main` from a work item's branch keeps records the finder would skip, and the selection binds the finders to the naming of branches in `docs/roadmap.md` | rejected |
| Select the runs into `main` by their pull request's base | GitHub lists no pull request for a run of a merged pull request (#1334's frame, its G9, executed there on 2026-12-16) | rejected |
| Filter the list by an exact `name`, as `test-times-unit-1-1` | A run whose latest attempt of a shard is not its first keeps that record under another name, so one call misses it, and a call for each attempt's name has no bound (G6) | rejected |
| The reading of the list is a module of its own, `apps/desktop/scripts/artifact-runs.mjs`, which both finders import (*Scope* item 1) | `slowdowns.mjs` gains an import, and the job `slowdowns` installs nothing; H2 has the module import Node's own modules alone, so the job runs it as it runs `slowdowns.mjs` | chosen: the list is one kind of input with one rule of pages, of order and of what is passed over (A10, A11), so it is a subject of its own (`agents/framer.md` *A new subject lives in a module of its own*); in each finder the rule would stand twice, and a change of the bound of pages would be made twice |
| Each finder reads the list in its own file, as #1334's *Scope* item 5 had it | The same paging, ordering and passing over stand in two files, and the two can drift apart | rejected: the two finders differ in what they take from the runs, not in how they read the list |
| Each finder reads the list in pages of 100 from page 1, until a page holds fewer than 100 artifacts or it has read 10 pages, and orders the runs the pages name by run id, highest first, itself | Where the list holds more than 1,000 artifacts, a finder reads only the first 10 pages. G5 saw those hold the artifacts of the highest ids, which no document promises, so an earlier release's run could stand past them; the deal then falls back to vitest's slices and fails nothing, and A10 has each finder say it stopped. Today a finder reads 8 pages where one page would serve once the older artifacts expire (G6, G7) | chosen: 10 pages hold the whole list of 2026-12-16, 721 artifacts, with room (G6), and the list only shrinks until 2027-03-16 (G7). The limits outside the repository bound it (G9): the 10 pages cost each finder at most 10 of the 1,000 calls an hour GitHub allows the workflow's token for the repository, shared by every workflow, and a run into `main` makes at most about 40 calls with both finders' downloads and jobs, fewer than the 70 or so the window of 20 runs could make. At G8's times 10 pages take about 6 s, inside the deal's two minutes and `slowdowns`' 120 s. Reading every page up to the bound makes the order of the runs independent of the list's order, which no document gives (G5) |
| Stop at the first page that names a run holding what the finder seeks | One run's artifacts stand apart in the list and may straddle two pages (G5), so a run seen whole on page 1 need not be the run of the highest id, and the stop leans on an order no document promises | rejected |
| Read the list with `gh api --paginate` | It reads every page with no bound. Had the runs into release branches kept records for 90 days at G6's rate, about 90 artifacts a day, the list would have held about 80 pages | rejected |
| Read only completed runs, as `--status=completed` did, by a call for each run's status | Each run named costs one more call, and a run in progress gains nothing from it: the deal passes over a run lacking a shard's record, and `slowdowns` compares by member (A12) | rejected: each finder reads a run in progress by the records it has kept (A12) |
| How the deal establishes the shards of a run the list names: by its jobs `unit (<n>)`, as at `91f689363`, or otherwise | | left to the build: A7 states the result and the cases of `apps/desktop/test/shards.test.ts` hold it, so no person, program or later phase breaks on either way |
| Each further place outside the policy root that states the window of 20 runs, beyond those G10's search printed | | left to the build: the reader that stands on it is the proofer of phase 1's round, which reads each such place the build met in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The deal of the shards and the list of slowdowns find the earlier runs that kept records through the repository's artifact list, so the release's pull request deals its shards by the earlier release's times and lists its slowdowns against earlier runs. *Scope* items 1, 2, 3 and 4; H1 and H2. | `node scripts/test-in-electron.mjs test/artifact-runs.test.ts test/shards.test.ts test/slowdowns.test.ts` in `apps/desktop`, with the files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/shards.mjs apps/desktop/scripts/slowdowns.mjs apps/desktop/scripts/artifact-runs.mjs` prints; `pnpm run typecheck` in `apps/desktop`; `node scripts/documents-check.mjs`. The search `git grep --no-color --no-line-number -e RUNS_READ -e 'newest 20' -e '--limit=20' -- apps/desktop docs .github`, run from the repository's top, prints nothing and exits 1; at `91f689363` it printed nine lines, each in a file of *Scope* items 2 and 3 and each named by G10. Each *Done when* item of #1338 on the real path: the first, one run of `node apps/desktop/scripts/shards.mjs --deal --count=3 --records=<scratch>/records --out=<scratch>/out --root=apps/desktop --repo=<owner>/<repo> --run=<the newest run of check>` with GitHub's own `gh`, whose output names the earlier run it dealt by (A7), and one run of `node apps/desktop/scripts/slowdowns.mjs --hosted --current=<scratch>/current --records=<scratch>/earlier --repo=<owner>/<repo> --run=<that run>`, with `<scratch>/current` holding that run's artifacts as `gh run download` leaves them, whose list names the earlier runs it read (A8); `<scratch>` is the crafter's scratch directory. The second, the operations of `frame/design.md` `## Rule changes` standing in `docs/testing.md` and `docs/testing.ko.md`, read by the round. The third, the two runs above. No promise turns on GitHub's runner: the two runs above take the finders' real path, with GitHub's own `gh` against the repository's own list. The time of a page on the runner (G8) is read by the orchestrator in the log of `changes` on the release's pull request into `main`, and no draft into `main` is opened for it, since it would ask for four macOS jobs to read a time no result depends on. | 7d9e1a095 |

The whole work is one phase. It changes two scripts and their two test files, adds one module and its test file, and writes four operations into two documents, which one crafter spawn closes. A crafter on Sonnet closes it: the work is not large, and every rule it builds to is stated in the frame.

## Overlap with the release

The open issues of the milestone `release: 0.9.0` read on 2026-12-16 are #1338, #1334, #1327, #1324, #1107, #1100, #1098, #1082, #918, #74, #72 and #71; #1334 (#1339), #1327 and #1324 had merged into the release branch, as `git log origin/release/v0.9.0` read that day. The branches of the others, read with `git diff --name-only origin/release/v0.9.0...origin/<branch>` that day, change none of `.github/workflows/check.yml`, `docs/testing.md`, `docs/testing.ko.md`, `apps/desktop/scripts/shards.mjs`, `apps/desktop/scripts/slowdowns.mjs` or their cases, and none reads what this work changes, so none meets this work.

## Operational impact

- The finders read the artifact list from the first run of `check` on a pull request into `main` whose base holds this work: the release's pull request, once this work merges into the release branch.
- No dependency, environment variable, permission of the workflow or configuration key is added or removed: the list is read with the token and the `actions: read` the jobs already hold (G4).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
