# Phase 1: 1797389208-finders-read-the-artifact-list

## What this phase found

### Judgment of the frame

The frame holds, and `frame/plan.md` *Judgments of the run* holds no correction row. The coordinates it states were read at the head of the branch before the build: the window's spellings stood where G10 lists them, the importers of `slowdowns.mjs` where G11 lists them, and the workflow's comments in `.github/workflows/check.yml` still state what the scripts do. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

### Choices taken from `left to the build` rows

- **How the deal establishes the shards of a run the list names** (`frame/plan.md` *Alternatives considered*): by its jobs `unit (<n>)`, as before, read only for a run whose artifacts in the list include a `test-times-unit-` name, so a run of built-app records alone costs no call. The cases of `apps/desktop/test/shards.test.ts` hold the result: a run lacking one shard's record is passed over (A12), each shard's latest attempt is taken. Judged against A7 and A12.
- **Further places outside the policy root that state the window of 20 runs:** the search of phase 1's *Verified by* cell printed nothing after the build. The sentence of `docs/testing.md` and `docs/testing.ko.md` that opens the paragraph, "in the newest earlier run of `check` that kept its records", is not an operation of `frame/design.md` `## Rule changes` and still stands; the run of the highest id is the newest by id, so it holds. The same holds for the two comments of `.github/workflows/check.yml` that the frame leaves unchanged (*Scope*, "Unchanged"). The proofer reads these, and no other place was met.

### Gaps of the frame, filled

- **The wording of the line that says the list was cut** (A10 asks that the log or the summary say it read 10 pages and stopped, and gives no words). The deal writes "The list of artifacts holds more than 10 pages, and only the first 10 were read." as the first of its lines, ahead of the line that names the run or says why it dealt none. `slowdowns` ends its reading with "it read 10 pages of the list of artifacts and stopped", in its line "The reading of earlier runs ended after N runs that kept records, since <why>, so the list compares against those.", where no timeout gave a reason of its own. The reader is the person who opens the log of `changes` or the summary of `slowdowns`, and the round.
- **When the list counts as cut.** The module reads a page of 100 and the next, up to 10, and stops where a page holds fewer than 100 artifacts or where it has read as many artifacts as the list's `total_count` says. The list is cut where it stops at 10 pages with fewer read than `total_count`, or with no `total_count` to compare. A list of exactly 1,000 artifacts is not cut. The frame says "a list of more than 10 pages" and leaves this edge; the reader is the module's case.
- **The return shape of `newestRecords`** is `{ found, cut }`, where it returned the run and its records or null. It is no handover of H1 (`main` is the entry), so the deal's own case reads it as the new shape. Likewise `ARTIFACT`, the pattern of a record artifact's name, moved from `slowdowns.mjs` to the module, which exports it, so the two finders and the list read one pattern.

### Departures from the frame

- **The real-path run of `slowdowns.mjs --hosted` took run 49692072911 as `--run`, not the newest run of `check`.** The newest run (49704505888) kept no artifact, since it is not a run into `main`, so `gh run download` found none and the command printed "This run kept no record of its times, so nothing is compared." Run 49692072911 is the run the deal found in A7 and is a run of the draft of #1334's branch into `main` (#1340), which ran the hosted suite, so it kept records. A8's wording "that run" meant the run holding records. Judged against A8 and G7.

### Seen red

The cases of `shards.test.ts` and `slowdowns.test.ts` that this work changes, shown red against the scripts as the commit before the work holds them, which read a window of 20 runs and call `gh run list`:

```
agentic red --from fe452e4da --tests "node scripts/test-in-electron.mjs test/shards.test.ts test/slowdowns.test.ts" scripts/shards.mjs scripts/slowdowns.mjs
agentic red: red (exit 1 with the paths as fe452e4da holds them, exit 0 at HEAD cf2677fd6; 0 of 2 paths did not stand at fe452e4da, and 0 files of HEAD's were taken out; 2.5s)
```

Nine cases failed there: five of `shards.test.ts` and four of `slowdowns.test.ts`, the ones that read the list. The cases of `artifact-runs.test.ts` are shown red by the mutation claims below, since a case of a unit that did not stand fails at its import.

### Mutation claims

`agentic mutate` over `apps/desktop/scripts/artifact-runs.mjs` with 13 mutants, run under the cases of `artifact-runs.test.ts`, `shards.test.ts` and `slowdowns.test.ts`. The mutants break the order of the runs, the passing over of the current run, of an expired artifact, of a name outside the four kinds and of an artifact that names no run, the bound of pages, the stop at a short page and at `total_count`, the reading of the cut, the sort of the names, and the page number of each call. Mutant 10, the sort of a run's names, survived because the cases listed them in sorted order. The fix is the second commit of the phase, which lists them out of order, and the mutant is red under it.

```
agentic mutate scripts/artifact-runs.mjs --replace "sort(([a], [b]) => b - a)" "sort(([a], [b]) => a - b)" --replace "run === runId || " "" --replace " || expired === true" "" --replace " || !ARTIFACT.test(name)" "" --replace "if (pages === PAGES) {" "if (pages === PAGES + 1) {" --replace "if (artifacts.length < PER_PAGE || (total !== null && seen >= total)) break;" "if (total !== null && seen >= total) break;" --replace "if (artifacts.length < PER_PAGE || (total !== null && seen >= total)) break;" "if (artifacts.length < PER_PAGE) break;" --replace "cut = total === null || seen < total;" "cut = false;" --replace "cut = total === null || seen < total;" "cut = total === null;" --replace "names: [...names].sort()" "names: [...names]" --replace "typeof run !== \"number\" || " "" --replace "if (typeof page.total_count === \"number\") total = page.total_count;" "" --replace "&page=${String(pages)}" "&page=1" --tests "node scripts/test-in-electron.mjs test/artifact-runs.test.ts test/shards.test.ts test/slowdowns.test.ts --bail=1"
agentic mutate: 13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (15.2s)
agentic mutate scripts/artifact-runs.mjs --replace "names: [...names].sort()" "names: [...names]" --tests "node scripts/test-in-electron.mjs test/artifact-runs.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (1.3s)
```

The seams of the two finders to the module, each broken in `scripts/shards.mjs` by `path#unit` `newestRecords` and in `scripts/slowdowns.mjs` by `earlierRuns`: the line that says the list was cut, the current run's id passed to the module, the skip of a run with no unit record in `newestRecords`, the cut handed back with a found run, the skip of a run lacking a shard, the cut kept in `earlierRuns`, the stop at `EARLIER_RUNS`, and the call the module is given. The run is under the cases of the module and of both finders' files and of `gate-reruns.test.ts`, which imports `SHARES`. In `newestRecords` the break of the cut handed back with a found run survived the first run, since no case read a cut list with a run found; the case "says that it read the first pages of the list alone where the list holds more" of `shards.test.ts` gained that half, and the break is red under it.

```
agentic mutate scripts/shards.mjs --replace "if (cut) write(" "if (false) write(" --replace "artifactRuns({ call: gh, repo, runId })" "artifactRuns({ call: gh, repo, runId: 0 })" --replace "if (!names.some((name) => name.startsWith(\"test-times-unit-\"))) continue;" "" --replace "return { found: { run, records }, cut };" "return { found: { run, records }, cut: false };" --replace "if (latest.some((name) => name === undefined)) continue;" "" --tests "node scripts/test-in-electron.mjs test/artifact-runs.test.ts test/shards.test.ts --bail=1"
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (4.1s)
agentic mutate scripts/shards.mjs --replace "return { found: { run, records }, cut };" "return { found: { run, records }, cut: false };" --tests "node scripts/test-in-electron.mjs test/shards.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (1.6s)
agentic mutate scripts/slowdowns.mjs --replace "cut = listed.cut;" "" --replace "artifactRuns({ call, repo, runId })" "artifactRuns({ call, repo, runId: 0 })" --replace "if (found.length === EARLIER_RUNS) break;" "" --replace "artifactRuns({ call, repo, runId })" "artifactRuns({ call: gh, repo, runId })" --tests "node scripts/test-in-electron.mjs test/slowdowns.test.ts test/gate-reruns.test.ts --bail=1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (13.4s)
```

### Suites and runs

- **Executed:** `node scripts/test-in-electron.mjs` over the 12 files that `node apps/desktop/scripts/tests-reading.mjs` prints for the three scripts and the three test files, with `test/check-workflow.test.ts`, which the `check:` line of the operation names and the printed list leaves out: 12 files, 145 cases passed. `pnpm run typecheck` in `apps/desktop` exited 0. `node scripts/documents-check.mjs` exited 0 ("8 documents, each with its Korean twin"). The search `git grep --no-color --no-line-number -e RUNS_READ -e 'newest 20' -e '--limit=20' -- apps/desktop docs .github` printed nothing and exited 1. `agentory/config.json` holds no `Fast checks` key, so no run over the tree was made and no lint or format command stands in the repository's configuration.
- **Executed, on the real path with GitHub's own `gh`, reads only (A7):** `node apps/desktop/scripts/shards.mjs --deal --count=3 --records=<scratch>/records --out=<scratch>/out --root=apps/desktop --repo=<owner>/<repo> --run=49704505888`, the newest run of `check` on 2026-12-16. It exited 0 and printed "The files of the layers before the built app are dealt by their times in run 49692072911 of check, each longest first into the shard whose files' times sum least:" with three shards of 923.5 s, 923.6 s and 923.5 s, and `<scratch>/out` held `shards={...}`. The run of the highest id that kept a record for each shard is a run on the branch of #1334, which stood at index 9 among the runs of `check` newest first, so the window of 20 runs held it and the run did not show the defect.
- **Executed, on the real path (A8):** `node apps/desktop/scripts/slowdowns.mjs --hosted --current=<scratch>/current --records=<scratch>/earlier --repo=<owner>/<repo> --run=49692072911`, with `<scratch>/current` holding that run's eight artifacts as `gh run download` leaves them. It exited 0, printed "slower than usual on hosted, past a share of 116 %, against 8 earlier runs" and seven lines of slower members, and `<scratch>/earlier` held eight runs, from 49605388061 to 49690567292, among them 49617068492, the earlier release's. The first try with `--run=49704505888` printed "This run kept no record of its times, so nothing is compared." (see the departure above).
- **Unverified:** the time of a page of the list on GitHub's runner (G8), which `gaps.md` hands to the orchestrator.
