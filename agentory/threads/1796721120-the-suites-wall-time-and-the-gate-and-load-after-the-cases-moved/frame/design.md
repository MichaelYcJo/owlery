# Design: what sets the suite's wall time, and the gate and the load after the cases moved (#1030, #1011 work item (6))

## Grounding

The tree as read at `58eb4eb0`. #1020's branch was read at `3e95a046` and #1026's at `e31be63e`, both on 2026-12-08 after `git fetch origin`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The budget* | No file is split to pass its budget, since the layers before the built app end at the sum of their files' times. The account of *Scope* item 2 extends that reading to both groups of a run (G1), and the measured runs of *Scope* item 12, and of #1045's item 10, are read against the run before them, as the rule under the table states. |
| `docs/testing.md` *How a run is measured* | A run that measures runs alone with the load read before and after, and its figures go to `apps/desktop/measurements/suite-times.md`. *Scope* items 3, 4 and 12, and #1045's item 10, stand on it, and H3 makes "alone" hold against the suite's other runs. |
| `docs/testing.md` *The runs of a work item* | The share of cores is changed only from runs of those layers alone (*Scope* item 5); the broad gate's course, its rerun of failed files and its reading of the load (G7, G8); the launcher's slots (H3, H4). |
| `docs/testing.md` *The layers* | The built-app files run a fixed count at a time after the other layers, and `dist/` is built once before them. *Scope* item 5 changes where the count comes from and nothing of the build. |
| `docs/testing.md` *`check` on GitHub* | The shards are vitest's slices, no file of the repository stores a duration, and the shard count is the smallest that keeps every shard under the built-app job. *Scope* item 7 and its operations of `## Rule changes` stand on it (G2), and one of them rewrites the count's rule to weigh GitHub's limit on macOS jobs at once (G13). |
| `CLAUDE.md` *Framing and research* | What sets the wall time is named before any fix (G1, G2), the part headed *What the daemon could do beyond the issue* stands below, `frame/questions.md` Q3 offers the narrowing to the issue's own items, and no other product is named. |
| `CLAUDE.md` *Work items across sessions and machines* | The frame reads #1020's and #1026's branches with `git show`. The build waits for the squash merge of #1020's work item and for no other work, by the owner's decision of 2026-12-08 (`routing.md` *Why this way*, `frame/plan.md` *Overlap with the release*). Its sentence on the launcher's slots changes in place (*Scope* item 3), since `CLAUDE.md` stands outside the policy root. |

**G1. What sets a whole run's wall time on the owner's Mac (read, and executed as arithmetic over the figures read).** A run has two groups of files, and the second starts when the first ends.
- `apps/desktop/vitest.config.mts` gives the projects of the layers before the built app the `groupOrder` 0 and `filesAtOnce(cores)` files at once, and the project `app` the `groupOrder` 1 and `APP_AT_ONCE` files at once (read). vitest 4.1.12, as `apps/desktop/node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js` reads in the main checkout (its `groupSpecs` and the loop over task groups), runs each `groupOrder` as one task group, after the one before it has settled. On 12 cores `apps/desktop/scripts/layers.mjs#filesAtOnce` gives 8, and `APP_AT_ONCE` is 3.
- The two runs #1011's comment of 2026-12-08T04:00 compares (read): at `c4d0adea` the first group's files summed 1,721.6 s and the built-app files 472.8 s, in 401.4 s; at `4b14a150` 1,603.5 s and 461.0 s, in 384.9 s. Each group's sum divided by its count gives 215.2 s plus 157.6 s, 372.8 s, and 200.4 s plus 153.7 s, 354.1 s, so each run spent about 30 s beyond those bounds. The change those bounds predict is 118.1 s fewer in the first group over 8, 14.8 s, and 11.8 s fewer in the built-app group over 3, 3.9 s, 18.7 s in all. The runs measured 16.5 s.
- `apps/desktop/measurements/suite-times.md` *The layers* (read) reads the first group the same way from whole run M2 on: "the sum of the files' times, and no longer the longest file, sets when the three layers end". The longest file of the run at `4b14a150`, `chain-pull-request.test.ts` at 90.8 s (#1030's body), stands under half the first group's 200 s.

So the wall time is held by each group's summed file time divided by the files it runs at once, and not by a longest file. A second taken from a built-app file shortens the run by a third of a second, and a second taken from a file of the first group by an eighth. This is why 130 s of case time was worth 16 s of wall time, and it is what the issue's items 2 and 3 alone cannot change. No run read records the CPU a group used, so whether a larger count shortens a group is a measurement, which H5 takes and H6 reads.

**G2. What sets `check`'s wall time (executed).** `gh run view 47987448349 --json jobs` and `gh run view --job <id> --log` for its four macOS jobs, the run of `4e055f39` on 2026-12-08, read with a probe that takes each file's end from its line's time and its length from the reporter's figure (`<scratchpad>/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/frame/test_tmp_spans.py`):
- The shards' files summed 1,291 s, 859 s and 664 s and ran in 669 s, 453 s and 348 s, about 1.9 files at once in every tenth of each span. `filesAtOnce` gives 2 only on 3 cores (executed: it gives 1, 2 and 3 for 2, 3 and 4 cores), so the runner has 3 cores. From the last file's start to each shard's end stood 8 s, 13 s and 11 s. So each shard is held by its sum over 2, and `unit (1)` by its 1,291 s.
- The `app` job's 40 files summed 992 s in 365 s at about 2.9 at once, and its last tenth ran 1.04 at once: `built-app-navigation.test.ts`, 66 s, started at 299 s. The runner holds no vitest cache, so vitest ordered the built-app files by size (G4), and that file holds 89 lines.
- A second probe (`<scratchpad>/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/frame/test_tmp_deal.py`, over the same logs and each file's size at `4e055f39`) reproduces vitest's three slices exactly from the SHA-1 of each path. Dealt by time, longest first into the emptiest shard, the same 316 files hold 938 s in each of three shards and 704 s in each of four. Dealt by size, the largest of three holds 1,172 s, since size and hosted time correlate at 0.50. vitest's four slices hold up to 1,103 s.
- The two runs whose `app` job started 12 and 15 minutes after their shards, 47978399811 and 48008402268, are second attempts that `rerun-unstarted.yml` started (executed: `gh run list`), so no queue for a runner was read.

So `check`'s wall time is held by the slice that happens to hold the heaviest files, which the repository's own slicing makes. The structural assumption of *Scope* item 7 is that a later run's `changes` job can read an earlier run's records. GitHub keeps a run's artifacts for later runs to download, whatever other work keeps there. #1026's H2 keeps its own records as artifacts of each run (read at `e31be63e`). H7 keeps this work's, and needs none of #1026's.

**G3. The import time and the slots (read and executed).** #1030's body gives 30.9 s of import across the run's workers, a figure this frame did not open; H5's runs answer it. Over 8 workers that is about 4 s of the wall. The hosted `unit (1)` printed `import 21.99s` (executed: its log), about 11 s over 2 at once. No change of the import is framed. The launcher takes its slots before vitest starts (`apps/desktop/scripts/test-in-electron.mjs`, read), so vitest's own duration leaves out a run's wait for slots, and no record holds it (`apps/desktop/scripts/test-times.mjs`, read). H1 records it.

**G4. How vitest orders a group's files (read).** The class `BaseSequencer` in `apps/desktop/node_modules/vitest/dist/chunks/coverage.DM_a_rWm.js` of the main checkout sorts by `groupOrder`, then by project name, then, where both files have a result in vitest's own cache, failed first and longest first, and otherwise by file size. The cache is `node_modules/.vite/vitest/<hash>/results.json` under `apps/desktop` of each worktree (read in the class `ResultsCache` of `cli-api.B0Pz1_R7.js`; `ls` shows one in two other worktrees of the clone). A new worktree's first gate reads the times of only the files its phases ran, and a hosted job reads none.

**G5. A reporter can stamp each file's start and end (read).** The reporter type of vitest 4.1.12 holds `onTestModuleQueued`, `onTestModuleCollected`, `onTestModuleStart` and `onTestModuleEnd`, and each module's diagnostic its setup, collect and import durations (`dist/chunks/reporters.d.DtoKVV2s.d.ts`). This is the structural assumption of H1.

**G6. The counts the limits stand on (read).** #1026's frame derives its limits from runs at the tree's counts, 8 and 3 on the owner's Mac and 2 and 3 on the runner (its G2 (f) and H4), and its `frame/questions.md` Q1, open, leaves the count of built-app files at once to this work by default. A count that lengthens cases past what those runs measured stands nearer every limit derived from them.

**G7. What the broad gate's runs caught in release 0.5.0 (executed).** `git show 4e055f39^:<path>` over the 24 `trail/gate.md` records of the release's work items prints 14 lines in the gate's own form. Every run passed but two: one failed in `suite-turn.test.ts` and one in `machine-dialog.test.ts`, and each file passed when the gate ran it again at once. Two lines in the older form name two more files that failed in a whole run and passed when run again. No line records a defect of the work's own change. `docs/testing.md` *The runs of a work item* (read) gives why the first gate runs every file: the files that read the whole change were every file, or more than nine tenths of the file time, in 12 of 17 work items, and the listing missed readers before #854 and #977. This is the premise that keeps the first whole gate (`frame/plan.md` *Alternatives considered*).

**G8. #1011's *Done when* items that the policy already states (read, at `58eb4eb0`).** `docs/testing.md` *The layers* states the lightest-layer rule; *The budget* states the rule that replaces the fixed whole-verification target; *The runs of a work item* states what the broad gate runs, at which gate, and that it records the 1-minute load at a run's start and end and admits nothing by it. The settle `4e055f39` wrote them. This work adds no operation for them, and its pull request reads them as met.

**G9. Where #1020 leaves the chain's files (read, at `3e95a046`).** Its phase 3's record gives each chain file the layer `daemon`, its cases sorted, and its time alone: `chain-pull-request.test.ts` 59.5 s, `chain-judgments.test.ts` 55.7 s, `chain-start.test.ts` 36.8 s, `chain-gate.test.ts` 33.5 s, `chain-handover.test.ts` 33.3 s, `chain-workflow.test.ts` 29.6 s, `chain-start-stopped.test.ts` 25.7 s. Its rows sorted `after a split` go to calls in #1044, which #1020's comment of 2026-12-08T10:27:40Z filed when it cut #1020 into issues. `docs/testing.md` *One world per file* already has a chain's case start from the world of its stage, and #1020's phase 5 (its H5) would build each shared world once for a run, a plan its own measurement may drop. #1030's item 2 is weighed on this in `frame/plan.md` *Alternatives considered*.

**G10. The dead cases an exact search finds (executed).** `git grep -n -E '\b(it|test|describe)\.(skip|todo|only)\b|\bx(it|describe)\('` under `apps/desktop/test` prints nothing at `58eb4eb0`. `git grep -c -E '\.(skipIf|runIf)\('` names 18 files, each gate a platform or a variable a person's run sets. The class of *Scope* item 9 therefore stands mostly in duplicates and in cases that cannot fail, which no spelling lists.

**G11. What a check of the tree holds each phase to (read and executed).** `scripts/file-sizes.mjs` names a file under `apps/desktop/src` or `apps/desktop/test` past 800 lines and refuses one past 1,000: `apps/desktop/test/suite-turn.test.ts` holds 712 lines, and `layers.test.ts` and `check-workflow.test.ts` 186 each (`wc -l`). `scripts/gate-course.mjs` reads every path under `apps/desktop/scripts/` as the suite's harness, so a phase that changes one runs every file at the next gate. `apps/desktop/test/check-workflow.test.ts` reads `.github/workflows/check.yml` in the tree. `apps/desktop/test/citations.test.ts` holds each comment that cites a unit to where it stands.

**G12. The policy root holds no index, and each document has a Korean edition (executed: `ls docs agentory`).** Each `file:` of `## Rule changes` is the document's path, and each operation on `docs/testing.md` carries one on `docs/testing.ko.md`. `agentory/follow-up.md` does not stand. Each `from` quotes the text in force. Where #1020's design changes the sentence that holds it, the fragment quoted is one #1020 does not change, or is quoted as #1020's `to` gives it.

**G13. What bounds the shard count on GitHub (read and executed, 2026-12-09).** GitHub's page of Actions limits (docs.github.com, *Actions limits*, read) gives the standard hosted runners at most five macOS jobs at once on the Free, Pro and Team plans, shared by every run of the account. The `app` job is one of those five, and the `unit` shards share the rest with other pull requests' runs of `check`. In the draft's dealt run 48069375180, the records under the round's scratch folder give the shards' spans as 503.2 s, 496.2 s and 535.1 s and the `app` job's as 352.3 s (executed: `node -e` over each `test-times.json`, reading `groups[].startMs` and `endMs`). `node <scratchpad>/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/round-1/test_tmp_counts.mjs` over the same run's `unit` records, which calls `shards.mjs#deal` on the tree's files, gives the largest shard 749.4 s of files at 4 shards and 599.5 s at 5, about 374.7 s and 299.8 s across at 2 files at once (executed). So 5 is the smallest count whose largest shard runs under the `app` job, and 5 shards with the `app` job make six macOS jobs. The same run waited about 11 minutes for runners with four jobs (`gaps.md`, the closed row for A7, A8, A9 and A14).

## Scope

#1030 asks what sets the wall time, then three cuts. #1011's work item (6) asks where the whole run stands and what the gate reads of the load, and closes #1011 with the dead cases and the measured runs. G1 and G2 show the wall time held by each group's summed file time over its count, and `check`'s by its heaviest slice. This work records that for every run, chooses the counts from runs, deals the hosted shards by time, and measures the run before and after those changes. Its pull request closes #1030 and is part of #1011.

The owner cut the work in two on 2026-12-08 ("단위가 크니까 이슈를 두개로 분리해서 핸들링해야하는게아니냐"). This work item keeps *Scope* items 1 to 7, 11 and 12, which change the suite's harness and no test case. *Scope* items 8 to 10 change the cases that #1026, #1043 and #1044 change first, and #1045 takes them; they stand below, under *#1045's*, as its frame's starting text. `frame/plan.md` *Alternatives considered* holds the cut's row, and `frame/plan.md` *Overlap with the release* the order.

In:

1. **The times record holds each file's start and end and each group of the run (H1).** `apps/desktop/scripts/test-times.mjs`, whose subject is each file's time, writes them. The launcher hands it the time the run waited for its slots.
2. **Every run of the launcher names what set its wall time (H2).** The account is a subject of its own and stands in `apps/desktop/scripts/wall-time.mjs`, with its cases in `apps/desktop/test/wall-time.test.ts`. The reporter prints its lines after the layer table and writes it into the record, and on GitHub into the step summary.
3. **A run that measures takes every slot of the machine (H3)**, in `apps/desktop/scripts/suite-turn.mjs`. The sentence of `CLAUDE.md` *Work items across sessions and machines* that says a run takes one slot for each file it runs at once says so of every run but one that measures.
4. **A run that measures can name the counts it runs at (H4)**, read in `apps/desktop/scripts/layers.mjs`, so the projects of `apps/desktop/vitest.config.mts` and the slots take the same counts.
5. **The counts at once are chosen from runs (H5, H6).** `apps/desktop/scripts/layers.mjs` gives both counts from the machine's cores. Each place that states or reads a count changes with it: `apps/desktop/vitest.config.mts` (its projects and the comment on the built-app files), `apps/desktop/scripts/suite-turn.mjs`, the comment of `apps/desktop/test/app-build.ts`, the comments of `layers.mjs`, the case of `apps/desktop/test/layers.test.ts` that names two thirds where the share moves, and `docs/testing.md` by `## Rule changes`.
6. **Each hosted `unit` and `app` job keeps its times record (H7)**, in `.github/workflows/check.yml`, beside #1026's H2 where #1026 has merged.
7. **`check`'s shards are dealt by each file's time in the newest earlier run that kept its records (H8).** The deal is a subject of its own and stands in `apps/desktop/scripts/shards.mjs`, with its cases in `apps/desktop/test/shards.test.ts`. `check.yml`'s `changes` job reads the records and deals, and each `unit` job runs the files dealt to it. The shard count is set by the rule of `docs/testing.md` *`check` on GitHub* as `## Rule changes` rewrites it, from the sums the deal prints and the `app` job's time in the draft pull request's runs (A9).

This work item also holds:

11. **The policy states what sets the wall time, how a run measures, where the counts come from and how the shards are dealt**, by `## Rule changes`, which the settle writes. Each of its operations states the code of this work item's phases, so #1045 takes none of them.
12. **The runs before and after this work's change are measured (H5, H13).** On the owner's Mac the pair shows the counts' change, and stands in `apps/desktop/measurements/suite-times.md` with the account of what set each run's wall time, beside the counts' runs that H6 read (H10). On GitHub the draft pull request's runs of `check` before and after the deal show the shards' change; the closed rows of this work item's `gaps.md` name them, and #1045 copies them into the measurement record (item 10).

#1045's, as its frame's starting text. This work item builds none of them:

8. **The cases of the slowest files are read at their times, and what is a case's setup and not its fact leaves the case (H11).** The class is the union of three lists, each made by a command or a record: each file the reporter names past its layer's budget in either whole run before of H9; the files #1030 names, `pr-check-gate.test.ts`, `chain-command-stages.test.ts`, `line-comments-view.test.ts` and `built-app-navigation.test.ts`; and the files of #630 and #650, `chain-pull-request.test.ts`, `chain-start.test.ts`, `chain-judgments.test.ts`, `chain-handover.test.ts`, `chain-inspection.test.ts`, `chain-gate.test.ts` and `daemon-word.test.ts`, each under `apps/desktop/test` as it stands once #1026, #1043 and #1044 have merged. A case that runs a chain from its start to reach the stage it checks takes the world of that stage, which is #1030's item 2 for these files.
9. **The dead, useless and duplicated cases are removed or merged, each with its grounds (H12).** The class is made by three methods, as #1011's design G12 at `b715cdac` gives them: the skipped and gated sites and the helpers no file imports, by exact searches; a case with no assertion, by a parse of each case's body; and a pair of cases whose bodies are equal, or whose titles share most of their words, read for whether both reach the same unit by the same path and assert the same result. A removal never drops the only case that a `check:` line names for its rule. The duplicates and removals #1020's records name (its H3 rows `removed`) are taken as read, not read again.
10. **The measured runs before and after #1045's phases stand in `apps/desktop/measurements/suite-times.md` (H9)**, with the account of each, the hosted runs of this work item's pull request, and each file of #630 and #650 read against its budget.

Out:

- **The slowest files' setup, the dead and duplicated cases, and the measured runs around them**, *Scope* items 8 to 10 with H9, H11, H12, A10 to A12 and the phases of `frame/plan.md` *What #1045 receives*. They are #1045's, which closes #1011.
- **#1030's item 2 as a sweep of every chain file.** G9 gives the grounds and `frame/plan.md` *Alternatives considered* the row; its part in the files whose time weighs is *Scope* item 8, #1045's.
- **#1030's item 4, the files of a group ordered longest first.** G2 reads a tail of 8 to 13 s in each hosted shard and 40 s in the hosted `app` job, which is not the job that holds `check`. `frame/questions.md` Q2 lets H5's runs decide it, by default not built.
- **The import time** (G3).
- **Where the whole run stands, and what the gate reads of the load.** The first gate keeps every file, `check` keeps every file at each push, and the gate keeps recording the load and admitting nothing by it (G7, G8, `frame/plan.md` *Alternatives considered*).
- **The count of built-app files at once on the hosted runner.** It stays at 3, the count #1026's hosted limits stand on (G6); `frame/questions.md` Q1 offers 2.
- **A record of file times kept across worktrees and runs on the machine**, which would order a new worktree's first gate. *What the daemon could do beyond the issue* names it.
- **The split of the daemon's decisions from their effects**, #1044's.

## What the daemon could do beyond the issue

- **Keep every run's account across work items.** The daemon sees each broad gate and each `check` on the machine. Kept, the accounts would show a group's sum creeping up release by release, and name the files that added to it, before a person waits on it. This is #644 and #1017 with the wall time in them.
- **Order a run by the times it kept.** The worktree's own cache orders a gate's files only by the runs that worktree made (G4). The daemon holds the last time of each file on the machine, so it could hand every run, a new worktree's first gate among them, the order longest first, and hand `check` the deal without reading an artifact.
- **Give the slots back as a run's groups end.** A whole run holds its slots for its whole length, while its built-app group runs 3 files. The daemon sees which runs wait, so it could lend the idle slots to a waiting run of another worktree and take them back at the next group.
- **Say how long a gate will take before it starts.** From the files the listing prints and their kept times, divided by the counts, the daemon can tell the person the gate's length and what holds it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A run's record | Given `OWLERY_TEST_TIMES` names a file, when a run of the launcher ends, passed or failed, then the file holds H1: each file's start and end, each group's figures, the counts the run ran at, its slot wait and whether it measured. Given the variable is absent, no file is written. A file the record cannot be written to is named in one printed line, and the run's exit stays its own. | cases of `apps/desktop/test/test-times.test.ts`; the run on the real path of phase 1 |
| A2. Every run names what set its wall time | Given any run of the launcher, when it ends, then it prints the account of H2 after the layer table: for each group, its span, its sum, its count at once, the bound that sum over that count gives, the time its span stood above it, the file that started last and the longest file; and for the run, the slot wait and the time before its first file. A run of one file, a run of `logic` files alone and a run of built-app files alone each print the one group they held. On GitHub the account also goes to the step summary. | cases of `apps/desktop/test/wall-time.test.ts`; phase 1's run on the real path; the hosted step summary in the draft pull request |
| A3. Two runs at once | Given two runs of the launcher at once, each naming its own file, then each record holds its own run alone and each account its own groups. | cases of `test-times.test.ts` |
| A4. A run that measures | Given `OWLERY_TEST_ALONE=1`, when the launcher starts, then it asks for every slot of the machine whatever files it selects, waits while any slot is held and says which run holds it, and records `alone: true`. A run started meanwhile waits for it and says so. | cases of `apps/desktop/test/suite-turn.test.ts` |
| A5. A run that names its counts | Given `OWLERY_TEST_AT_ONCE=<n>,<m>` with two whole numbers from 1 to the machine's cores, then the projects before the built app run `<n>` files at once, the built-app project `<m>`, the slots follow both, and the record names both. Given any other value, the launcher ends with 1, naming the variable and its form, before it takes a slot or starts vitest. Given no variable, the counts are `layers.mjs`'s for the machine's cores. | cases of `apps/desktop/test/layers.test.ts`, `suite-turn.test.ts` and `suite-turn-slots.test.ts`; the measured runs of H5 |
| A6. The counts on each machine | Given 3 cores, the counts are 2 and 3, as #1026's hosted limits read them. Given the owner's Mac, the counts are those H6's rule chose from H5's runs, H13's runs at them pass, the 1-minute load after each of H13's runs stands at or under the machine's cores, and where #1026 merged into the base before this work, H6's reading of #1026's limits left them standing. | `layers.test.ts`; the records of H13, and of H6's reading of #1026's limits where it was taken, read by the inspector |
| A7. The hosted records kept | Given a `check` run for a code change, when a `unit` shard or `app` ends, passed or failed, then the run keeps its times record as H7 names it. | `apps/desktop/test/check-workflow.test.ts` reading `check.yml` in the tree; the draft pull request's run |
| A8. The shards dealt | Given an earlier run of `check` that kept its records, when `changes` prints `suite`, then every test file of the layers before the built app at the head stands in exactly one shard's list, the lists are dealt as H8 states, and each `unit` job runs its list. A file the records do not hold, as one the change adds, is dealt too. Given no run whose records can be read, each `unit` job runs vitest's slice as now, and `changes` says so in its log. A second attempt of a `unit` job runs the list its run's `changes` dealt. | cases of `apps/desktop/test/shards.test.ts`; `check-workflow.test.ts`; the draft pull request's two runs, whose shards' records together hold each file once |
| A9. The shard count | Given the sums the deal prints for each count and the `app` job's time in the draft pull request's runs, then the matrix of `check.yml` holds the count the rule of *`check` on GitHub* gives, as `## Rule changes` rewrites it: among the counts whose shards and the `app` job stay within five macOS jobs at once, the smallest whose largest shard runs under the `app` job, and the matrix's count where none does. By the draft's runs (G13) no count up to 4 qualifies, so the matrix holds 3. Given any matrix of `check.yml`, its shards and the `app` job make at most five macOS jobs. | the draft pull request's runs, read by the orchestrator; `check-workflow.test.ts`, for the count equal in its three places and within five macOS jobs |
| A10. The slowest files' cases, #1045's | Given each file of *Scope* item 8's class, then each of its cases has a row of H11, each case whose time is setup has that setup moved out of it, each moved case still asserts each value it asserted, and each file's time alone after stands at or under its time alone before, or the record says what kept it. | H11, read by the proofer and the inspector; each file run alone before and after |
| A11. A removed case, #1045's | Given each case *Scope* item 9 removes or merges, then H12 names its kind and grounds, a duplicate's row names the case that keeps its fact, and no `check:` line of `docs/*.md` or of an unsettled design names a file whose rule then has no case. | H12; the documents' leg, which refuses a `check:` line whose file is gone |
| A12. The runs before and after #1045's phases, #1045's | Given H9's runs before and after, then `apps/desktop/measurements/suite-times.md` holds them as H9 states, with the wall time's change beside the change in the sum of the files' times, each group's account, and #630's and #650's files against their budget in each run after. | #1045's record of H9, read by its inspector against the records H9 names |
| A13. A branch cut before this work | Given a branch that merges the base, then its runs print the account and take the counts of `layers.mjs`, and a run with neither variable set runs as a run always ran, but for the counts H6 chose. | no case: H3 and H4 change nothing where their variables are absent |
| A14. The runs before and after this work's change | Given H5's two whole runs and H13's two, then `apps/desktop/measurements/suite-times.md` holds them as H10 states, with the wall time's change beside the change in the sum of the files' times, and each group's span, sum, count, bound and gap before and after. Given the draft pull request's run of `check` that dealt by vitest's slices and its run that dealt by the times, then each shard's sum and span and the `check` run's wall time stand in the closed rows of `gaps.md` that name them. | H10, read by the inspector against the records H5 and H13 name; the closed rows of `gaps.md` for A8, A9 and A14 |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The times record.** The JSON object the reporter `apps/desktop/scripts/test-times.mjs` writes to the file `OWLERY_TEST_TIMES` names keeps `wallMs`, `layers` and `files` as they stand, and adds: in each entry of `files`, `startMs` and `endMs`, the file's start and end in milliseconds from the run's start; `cores`, the count of cores of the machine vitest ran on; `atOnce`, `{ before, app }`, the counts of files at once the run's projects took; `alone`, whether `OWLERY_TEST_ALONE=1` was set; `slotWaitMs`, the time the launcher waited for its slots, or null for a run vitest started without the launcher; and `groups`, a list in the order the groups ran, each `{ layers, atOnce, startMs, endMs, files, sumMs, boundMs, gapMs, lastStart, longest }`. In a group, `layers` lists its layers, `sumMs` sums its files' `ms`, `boundMs` is `sumMs` divided by `atOnce` and rounded, `gapMs` is `endMs` less `startMs` less `boundMs`, `lastStart` is `{ file, startMs }` of the file that started last, and `longest` is `{ file, startMs, endMs }` of its longest file. | `wall-time.mjs`; phase 2, through H5's records; the deal of H8, which reads `files[].file`, `layer` and `ms`; phase 3, through H5's and H13's records; #1045, through H9's records; the orchestrator; the inspector |
| H2 | **The account each run prints.** After the layer table, the reporter prints one line for the run, naming its wall time, its slot wait and the time before its first file, and one line for each group of H1, naming its layers, its span, its sum, its count at once, its bound, its gap, the file that started last with its start, and its longest file with its time. On GitHub the same goes to the step summary as a table. | a person reading a run; phase 3, which copies it into H10 from H5's and H13's records; #1045, for H9; the proofer |
| H3 | **A run that measures.** Where `OWLERY_TEST_ALONE` is `1`, the launcher asks for one slot for each core of the machine, whatever files its words select, and waits while any slot is held, saying which run holds it as a run that waits says now. A run with no such variable asks as it asks now. | the orchestrator's measured runs (H5, H13, and #1045's H9); `docs/testing.md` *How a run is measured* |
| H4 | **The counts a run names.** Where `OWLERY_TEST_AT_ONCE` holds `<n>,<m>`, two whole numbers from 1 to the machine's cores joined by a comma, the run takes `<n>` files at once of the layers before the built app and `<m>` built-app files, in its projects and in its slots. Where it holds anything else, the launcher prints one line naming the variable and its form and exits 1, before it takes a slot. Where it is absent, the counts are H6's. | the orchestrator's measured runs (H5), and its run at the former counts where H6 reads #1026's limits; `vitest.config.mts` and `suite-turn.mjs`, through `layers.mjs` |
| H5 | **The measured runs before**, which the orchestrator takes after phase 1 and hands to phase 2's spawn. Each runs from the top of the work item's worktree at phase 1's last commit, with `sysctl -n vm.loadavg` before and after, under `/usr/bin/time -p`, and with `OWLERY_TEST_ALONE=1` and `OWLERY_TEST_TIMES=<file>`. That commit's base holds #1020's work item and not #1026, by the owner's order (`frame/plan.md` *Overlap with the release*), so the runs set no `OWLERY_CASE_TIMES` and stand under the case limit the tree then holds. The runs are: two whole runs, `pnpm --filter @owlery/desktop run test`; for each count of the files before the built app among `round(cores / 2)` and `round(cores * 5 / 6)` that differs from the tree's, one run of `test:unit` with `OWLERY_TEST_AT_ONCE=<that count>,<the tree's built-app count>`; and for each count of built-app files among `round(cores / 3)` and `round(cores / 2)` that differs from the tree's, one run of `test:app` with `OWLERY_TEST_AT_ONCE=<the tree's first count>,<that count>`. The hand-over names each run's command, commit, records' paths, load before and after, and `time`'s `real`, `user` and `sys`, and the release's work items the commit's base holds, as `git log --first-parent` of the base lists them. | phase 2, for H6; H13, which is read against it; phase 3, for H10 |
| H6 | **The counts.** `apps/desktop/scripts/layers.mjs` exports `filesAtOnce(cores)` and `appFilesAtOnce(cores)`, the counts of files at once of the layers before the built app and of the built-app files, which `vitest.config.mts` and `suite-turn.mjs` read. On 3 cores they give 2 and 3. On the owner's Mac they give, for each group, the count whose run of H5 gave that group the shortest span among the runs at other counts that meet four tests, and the tree's count where no such run meets them. Where two counts tie, the lower. Each test reads the run against H5's two whole runs at the tree's count: (a) its span of the group stands under the shorter of the whole runs' spans of the group by more than those two spans differ; (b) it passed, so no case ran past the case limit the tree then held; (c) the 1-minute load after it stands at or under the machine's cores; (d) it names past its layer's budget no file that neither whole run names past it, and its files' summed time stands above the mean of the whole runs' sums of the group by a smaller share than its span stands under the shorter whole run's span. Tests (c) and (d) weigh what a count costs every case: `docs/testing.md` *The runs of a work item* grounds the share of two thirds in a count whose load outran the cores and lengthened every case (#1011). A larger count lengthens every file somewhat, so (d) lets a rise of the summed time through where the span falls by more, and refuses one that outruns it. A count also holds under #1026's limits, which name a case Vitest ended at its limit (#1026's H1 `state: cut`) and a case near its limit (#1026's A9, the near-limit line). Where #1026 merges into the base after this work, its measured runs take the counts this work leaves, and its limits are derived at them. Where #1026 merges first, the orchestrator takes, after the merge of the base that brings it into this branch, one whole run at H6's counts and one at the tree's former counts named through H4, each in H5's form with `OWLERY_CASE_TIMES=<file>`; a group whose run at H6's count holds a cut case or a near-limit line that the run at the former count lacks takes its former count back, in a fix that a round reads. | `vitest.config.mts`; `suite-turn.mjs`; #1026's limits, which stand on them; H13; `docs/testing.md` |
| H7 | **The hosted times record.** Each `unit` job and the `app` job of `check.yml` sets `OWLERY_TEST_TIMES` for its test step and keeps the file, whether the step passed or failed, as an artifact of the run named `test-times-unit-<shard>-<attempt>` or `test-times-app-<attempt>`. | the deal of H8 in later runs; the orchestrator, with `gh run download` |
| H8 | **The deal.** Where `changes` prints `suite`, it reads the H7 records of the newest earlier run of `check` that kept one for each of its shards, and `apps/desktop/scripts/shards.mjs` deals the test files of the layers before the built app at the head, as `layers.mjs#filesByLayer` lists them, into the matrix's count of shards. Each file with a time in the records goes, longest first, to the shard whose files' times sum least so far; then each file with no time goes the same way at the mean time of its layer's files in the records. Each file stands in exactly one shard. The dealer prints each shard's sum for the matrix's count, for one shard more and for one fewer. Each `unit` job runs the files of its shard through the launcher. Where no run's records can be read, `changes` says so in its log and each `unit` job runs `test:unit --shard=<n>/<count>` as it runs now. A later attempt of a `unit` job runs the list its run's `changes` dealt. | the `unit` jobs; `rerun-unstarted.yml`'s reruns; the orchestrator, for A9; `docs/testing.md` *`check` on GitHub* |
| H9 | **#1045's. The measured runs before and after #1045's phases**, which the orchestrator takes: two whole runs in the form of H5's with `OWLERY_CASE_TIMES=<file>` set (#1026's H1), at #1045's base before its first phase, handed to the spawn of its phase 4 as numbered in `frame/plan.md` *What #1045 receives*; and two in the same form at its phase 5's last commit, handed to its phase 6's spawn. Between H13 and H9's runs before, the base takes #1026, #1043 and #1044, so H9's own pair, and not H5 against H9, shows what #1045's phases changed. #1045's phase 6 writes them into `apps/desktop/measurements/suite-times.md`, beside H10's section: a table of the runs, each in H10's columns; each run's account of H2; the draft pull request's hosted runs of this work item, each job's time, from the closed rows of this work item's `gaps.md`; and, for each run after, each file of #630 and #650 with its time against its layer's budget and, for each past it, the cases whose time it is from #1026's records and why that time stays. | #1045's phases 4 and 6 |
| H10 | **The section of `apps/desktop/measurements/suite-times.md`** headed `## What set the wall time, before and after issue #1030`, which phase 3 writes. It holds a table of the runs of H5 and H13, each with its commit, command, wall time, slot wait, load before and after, and `time`'s figures; each run's account of H2; and the counts' runs and the count H6's rule chose for each group, with the figures it read. The file's opening paragraph names the section. | `docs/testing.md`, by `## Rule changes`; the inspector; #1045's record of H9; a later frame |
| H11 | **#1045's. The read of a slow file**, in `trail/phases/phase-4.md` under `## What this phase found`: for each file of *Scope* item 8's class, one table headed by its path in backticks, with the columns `Case`, `Time, s`, `Setup, s`, `What left the case` and `Grounds`, its times read from #1026's records of H9's runs before; then one table with the columns `File`, `Before, s`, `After, s` and `Ratio`, each file run alone through `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` before and after, with the 1-minute load before each run above it. | the proofer; the inspector; phase 6 |
| H12 | **#1045's. The record of a removed case**, in `trail/phases/phase-5.md` under `## What this phase found`: one table with the columns `Case`, `File`, `Kind` and `Grounds`. `Kind` is `dead`, `useless` or `duplicate`. `Grounds` names, for a dead case, the search that found it; for a useless case, the line of code broken and the run in which the case stayed green; for a duplicate, the case that keeps its fact. Above the table stand the commands that made the class, each with what it printed. | the proofer; the inspector; the closing of #1011 |
| H13 | **The measured runs after this work's change**, which the orchestrator takes. On the owner's Mac: two whole runs in H5's form at phase 2's last commit, after phase 2 and handed to phase 3's spawn. The branch merges no base between H5 and these runs, so the pair differs by phase 2's counts alone; where a merge of the base is owed between them, the orchestrator takes H5 again after it. Read against H5's two whole runs, they compare each group's span, sum, count at once, bound and gap, and the wall time's change beside the change in the sum of the files' times. On GitHub: the draft pull request's first two runs of `check`, both at the commit the draft opens at, among the orchestrator's runs on the real path for phase 3. The first run reads no earlier run's records, so it deals by vitest's slices and keeps H7's records; the next run deals by those records (H8). Read against each other, they compare each shard's sum and span and the `check` run's wall time, at one commit. The closed rows of `gaps.md` for A8, A9 and A14 name both runs and their figures. | phase 3, for H10; A6; A14; #1045's H9, as its record of the hosted runs |

## Rule changes

- add
  file: docs/testing.md
  section: How a run is measured
  to: **Every run of the launcher names what set its wall time: for each group of files that ran together, its span, the sum of its files' times, how many it ran at once, and how far its span stood above that sum divided by that count.** The layers before the built app run as one group and the built-app files as a second group after it, so a run's wall time is its wait for the machine's slots, the time before its first file, and the two groups' spans. A group whose span stands near its sum divided by its count is held by that sum, and a second taken from one of its files shortens the run by that second divided by the count. In release 0.5.0 the files' times fell by 130 s and the run by 16 s, near what 118 s fewer at eight at once and 12 s fewer at three at once give (issue #1030). A group whose span stands well above that bound is held by a file that started late or ran long, which the account names. The reporter `apps/desktop/scripts/test-times.mjs` prints the account after its table, from `apps/desktop/scripts/wall-time.mjs`, and writes it to the file `OWLERY_TEST_TIMES` names.
    check: apps/desktop/test/wall-time.test.ts apps/desktop/test/test-times.test.ts
- add
  file: docs/testing.ko.md
  section: 실행을 재는 법
  to: **실행기로 돈 실행은 모두 제 벽시계 시간을 무엇이 정했는지 밝힙니다. 함께 돈 파일 묶음마다 걸친 시간, 파일 시간의 합, 한꺼번에 돌린 수, 그리고 걸친 시간이 그 합을 그 수로 나눈 값보다 얼마나 길었는지를 적습니다.** 빌드한 앱 앞의 레이어들은 한 묶음으로 돌고 빌드한 앱 파일은 그 뒤에 둘째 묶음으로 돌므로, 실행의 벽시계 시간은 컴퓨터의 자리를 기다린 시간, 첫 파일 앞의 시간, 두 묶음이 걸친 시간을 더한 것입니다. 걸친 시간이 합을 수로 나눈 값에 가까운 묶음은 그 합이 붙잡고 있고, 그 묶음의 파일에서 1초를 덜면 실행은 1초를 그 수로 나눈 만큼 짧아집니다. 릴리스 0.5.0에서 파일 시간은 130초 줄고 실행은 16초 줄었는데, 이는 여덟 개씩 도는 묶음에서 118초, 세 개씩 도는 묶음에서 12초가 줄 때 나오는 값에 가깝습니다(이슈 #1030). 걸친 시간이 그 값보다 한참 긴 묶음은 늦게 시작했거나 오래 돈 파일이 붙잡고 있고, 내역이 그 파일을 짚습니다. 시간 보고기 `apps/desktop/scripts/test-times.mjs`가 표 다음에 `apps/desktop/scripts/wall-time.mjs`로 이 내역을 찍고, `OWLERY_TEST_TIMES`가 가리키는 파일에 씁니다.
    check: apps/desktop/test/wall-time.test.ts apps/desktop/test/test-times.test.ts
- add
  file: docs/testing.md
  section: How a run is measured
  to: **A run that measures takes every slot of the machine, and may name the counts it runs at.** Under `OWLERY_TEST_ALONE=1` the launcher asks for one slot for each core whatever files the run selects, so no other run of the suite starts beside it, and it waits while any slot is held. Other work on the machine still runs beside it, and the load read before and after says how much. Under `OWLERY_TEST_AT_ONCE=<n>,<m>` the run takes `<n>` files at once of the layers before the built app and `<m>` built-app files, in its projects and in its slots, and its record names both. A value that is not two whole numbers from 1 to the machine's cores ends the launcher with 1 before it takes a slot. Every other run takes the counts `apps/desktop/scripts/layers.mjs` gives for the machine's cores. The runs of release 0.5.0 that issue #1011 compared ran beside other sessions' runs, under a median 1-minute load of about 9, and could not tell 16 s from noise.
    check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts apps/desktop/test/layers.test.ts
- add
  file: docs/testing.ko.md
  section: 실행을 재는 법
  to: **재는 실행은 컴퓨터의 자리를 모두 잡고, 돌릴 수를 직접 정할 수 있습니다.** `OWLERY_TEST_ALONE=1`이면 실행기는 고른 파일이 무엇이든 코어마다 자리 하나씩을 모두 요청하므로, 그 곁에서 테스트 묶음의 다른 실행은 시작하지 않고, 이 실행은 자리 하나라도 잡혀 있는 동안 기다립니다. 컴퓨터의 다른 일은 여전히 곁에서 돌고, 앞뒤로 읽은 부하가 그 양을 말합니다. `OWLERY_TEST_AT_ONCE=<n>,<m>`이면 실행은 빌드한 앱 앞의 레이어 파일을 `<n>`개씩, 빌드한 앱 파일을 `<m>`개씩 프로젝트와 자리 양쪽에서 함께 돌리고, 기록에 두 수를 적습니다. 1부터 컴퓨터의 코어 수까지의 정수 두 개가 아닌 값이면 실행기는 자리를 잡기 전에 1로 끝납니다. 그 밖의 실행은 `apps/desktop/scripts/layers.mjs`가 컴퓨터의 코어 수로 주는 수를 씁니다. 이슈 #1011이 비교한 릴리스 0.5.0의 실행은 다른 세션의 실행 곁에서 1분 부하 중앙값 9쯤으로 돌았고, 16초 차이를 잡음과 가르지 못했습니다.
    check: apps/desktop/test/suite-turn.test.ts apps/desktop/test/suite-turn-slots.test.ts apps/desktop/test/layers.test.ts
- change
  file: docs/testing.md
  section: How a run is measured
  from: The orchestrator makes a whole run from the repository's top as `OWLERY_TEST_TIMES=<file> pnpm --filter @owlery/desktop run test`, with `sysctl -n vm.loadavg` before and after, and adds to `apps/desktop/measurements/suite-times.md` its whole time, each layer's span and sum, its slowest files and the load.
  to: The orchestrator makes a whole run from the repository's top as `OWLERY_TEST_ALONE=1 OWLERY_TEST_TIMES=<file> pnpm --filter @owlery/desktop run test`, with `sysctl -n vm.loadavg` before and after, and adds to `apps/desktop/measurements/suite-times.md` its whole time, the account of what set it, its slowest files and the load.
- change
  file: docs/testing.ko.md
  section: 실행을 재는 법
  from: orchestrator는 저장소의 맨 위에서 `OWLERY_TEST_TIMES=<file> pnpm --filter @owlery/desktop run test`로 전체 실행을 하고, 앞뒤로 `sysctl -n vm.loadavg`를 읽은 뒤, 전체 시간, 레이어마다 걸친 시간과 합, 가장 느린 파일들, 부하를 `apps/desktop/measurements/suite-times.md`에 더합니다.
  to: orchestrator는 저장소의 맨 위에서 `OWLERY_TEST_ALONE=1 OWLERY_TEST_TIMES=<file> pnpm --filter @owlery/desktop run test`로 전체 실행을 하고, 앞뒤로 `sysctl -n vm.loadavg`를 읽은 뒤, 전체 시간, 그 시간을 무엇이 정했는지의 내역, 가장 느린 파일들, 부하를 `apps/desktop/measurements/suite-times.md`에 더합니다.
- change
  file: docs/testing.md
  section: The runs of a work item
  from: in the count `apps/desktop/vitest.config.mts` sets as a share of the machine's cores, two thirds until runs of the suite alone choose another, and never in a count read from the load at a run's start.**
  to: in the count `apps/desktop/scripts/layers.mjs#filesAtOnce` gives for the machine's cores, chosen from runs of those layers alone at several counts, and never in a count read from the load at a run's start.**
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: `apps/desktop/vitest.config.mts`가 컴퓨터 코어 수에 대한 비율로 정합니다. 테스트 묶음만 혼자 돌려 잰 실행이 다른 비율을 고르기 전까지는 3분의 2이고, 실행을 시작할 때의 부하를 읽어 정하지 않습니다.**
  to: `apps/desktop/scripts/layers.mjs#filesAtOnce`가 컴퓨터의 코어 수로 정하고, 그 수는 이 레이어들만 여러 수로 혼자 돌린 실행에서 고릅니다. 실행을 시작할 때의 부하를 읽어 정하지 않습니다.**
- change
  file: docs/testing.md
  section: The runs of a work item
  from: The owner set two thirds that day as the share until it is measured, and no run chose it.
  to: The owner set two thirds that day as the share until it is measured. The runs that chose the counts, and the rule they were read by, stand in `apps/desktop/measurements/suite-times.md` *What set the wall time, before and after issue #1030*. On the hosted runner's cores the counts stay those the limits of `apps/desktop/scripts/state-bound.mjs` were derived at.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 소유자가 그날, 재기 전까지 쓸 비율로 3분의 2를 정했고, 이 비율을 고른 실행은 없습니다.
  to: 소유자가 그날, 재기 전까지 쓸 비율로 3분의 2를 정했습니다. 수를 고른 실행과 그 실행을 읽은 규칙은 `apps/desktop/measurements/suite-times.md` *What set the wall time, before and after issue #1030*에 있습니다. GitHub 실행기의 코어 수에서는 `apps/desktop/scripts/state-bound.mjs`의 한도를 끌어낸 수를 그대로 씁니다.
- change
  file: docs/testing.md
  section: The runs of a work item
  from: and the built-app files keep three at a time.
  to: and the built-app files run in the count `apps/desktop/scripts/layers.mjs#appFilesAtOnce` gives, which the same runs chose.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 빌드한 앱의 파일은 지금처럼 세 개씩 돕니다.
  to: 빌드한 앱의 파일은 `apps/desktop/scripts/layers.mjs#appFilesAtOnce`가 주는 수만큼 함께 돌고, 그 수도 같은 실행에서 골랐습니다.
- change
  file: docs/testing.md
  section: The runs of a work item
  from: with `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which runs those files three at a time and no other file.
  to: with `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which runs those files in the count `apps/desktop/scripts/layers.mjs#appFilesAtOnce` gives and no other file.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 이 명령은 그 파일들만 한 번에 세 개씩 돌립니다.
  to: 이 명령은 그 파일들만 `apps/desktop/scripts/layers.mjs#appFilesAtOnce`가 주는 수만큼 함께 돌립니다.
- change
  file: docs/testing.md
  section: The layers
  from: three files at a time, after the other
  to: in the count `apps/desktop/scripts/layers.mjs#appFilesAtOnce` gives, after the other
- change
  file: docs/testing.ko.md
  section: 레이어
  from: 한 번에 세 파일씩 돕니다
  to: `apps/desktop/scripts/layers.mjs#appFilesAtOnce`가 주는 수만큼 함께 돕니다
- change
  file: docs/testing.md
  section: The layers
  from: Three built-app files run at once, each with an app of its own,
  to: Several built-app files run at once, each with an app of its own,
- change
  file: docs/testing.ko.md
  section: 레이어
  from: 빌드한 앱 파일은 저마다 자기 앱을 띄운 채 세 개가 함께 돌므로,
  to: 빌드한 앱 파일은 저마다 자기 앱을 띄운 채 여럿이 함께 돌므로,
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: **The shards are vitest's own slices, and no file of the repository stores a duration for them.**
  to: **The `changes` job deals the shards' files by each file's time in the newest earlier run of `check` that kept its records, and no file of the repository stores a duration.**
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: **샤드는 vitest 자신이 나눈 조각이고, 저장소의 어떤 파일도 그 조각을 위한 시간을 담지 않습니다.**
  to: **`changes` 작업이 앞선 `check` 실행 가운데 기록을 남긴 가장 최근 실행에서 각 파일의 시간을 읽어 샤드의 파일을 나누고, 저장소의 어떤 파일도 시간을 담지 않습니다.**
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: vitest sorts the files of the layers before the built app by the SHA-1 of each file's path and gives each shard one slice, so each file runs in one shard, and which one is read from the tree alone.
  to: `apps/desktop/scripts/shards.mjs` deals each test file of the layers before the built app at the head, longest first, to the shard whose files' times sum least so far, and a file the records do not hold at its layer's mean time, so each file runs in one shard. Where no run's records can be read, vitest sorts those files by the SHA-1 of each file's path and gives each shard one slice, and `changes` says so. On 2026-12-08 vitest's slices of run 47987448349 held 1,291 s, 859 s and 664 s of files, and the same files dealt by their times would have held 938 s each (issue #1030).
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: vitest는 빌드한 앱 앞의 레이어들의 파일을 경로의 SHA-1 순서로 늘어놓고 샤드마다 한 조각을 줍니다. 그래서 각 파일은 한 샤드에서만 돌고, 어느 샤드인지는 트리만 보고 정해집니다.
  to: `apps/desktop/scripts/shards.mjs`가 헤드에 있는 빌드한 앱 앞의 레이어 테스트 파일을 긴 것부터, 그때까지 파일 시간의 합이 가장 작은 샤드에 하나씩 나누고, 기록에 없는 파일은 그 레이어의 평균 시간으로 나눕니다. 그래서 각 파일은 한 샤드에서만 돕니다. 어떤 실행의 기록도 읽지 못하면 vitest가 그 파일들을 경로의 SHA-1 순서로 늘어놓고 샤드마다 한 조각을 주며, `changes`가 그렇다고 말합니다. 2026-12-08에 실행 47987448349에서 vitest가 나눈 조각은 파일 시간 1,291초, 859초, 664초를 담았고, 같은 파일을 시간으로 나눴다면 저마다 938초를 담았을 것입니다(이슈 #1030).
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: It was set as the smallest that keeps every shard under the built-app job, and it is the one figure a later change moves.
  to: Among the counts whose shards and the `app` job stay within the five macOS jobs GitHub runs at once for the repository's plan, it is the smallest whose largest shard runs shorter than the `app` job, and where none does, the matrix keeps the count it holds. The shards share those five jobs with every other pull request's run of `check`, so a count that fills them makes the next run wait for a runner. On 2026-12-09 the draft pull request of issue #1030 dealt 3 shards that spanned 503 s, 496 s and 535 s against the `app` job's 352 s. Dealt into 4 its largest shard would have run about 375 s, and into 5 about 300 s, which makes six macOS jobs. Its dealt run waited about 11 minutes for runners with four jobs, so the count stayed 3. The count is the one figure a later change moves.
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: 모든 샤드를 빌드한 앱 작업보다 짧게 두는 가장 작은 수로 정했고, 뒤의 변경이 옮기는 값은 그 수 하나입니다.
  to: 그 수는 샤드와 `app` 작업을 합쳐 GitHub이 저장소의 요금제에서 한꺼번에 돌리는 macOS 작업 다섯 개 안에 드는 수 가운데, 가장 긴 샤드가 `app` 작업보다 짧게 도는 가장 작은 수입니다. 그런 수가 없으면 matrix는 지금 담은 수를 그대로 둡니다. 샤드는 그 다섯 자리를 다른 PR의 `check` 실행과 함께 쓰므로, 자리를 다 채우는 수는 다음 실행이 러너를 기다리게 합니다. 2026-12-09에 이슈 #1030의 초안 PR은 샤드 3개로 나눠 503초, 496초, 535초에 걸쳤고, `app` 작업은 352초였습니다. 4개로 나눴다면 가장 긴 샤드가 375초쯤, 5개로 나눴다면 300초쯤 돌았을 것이고, 5개는 macOS 작업 여섯 개가 됩니다. 시간으로 나눠 돈 그 실행은 작업 넷으로도 러너를 11분쯤 기다렸으므로, 수는 3으로 두었습니다. 뒤의 변경이 옮기는 값은 그 수 하나입니다.
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: A stored file of durations ages and fails runs on itself, as AgenticSeal#1486 counted. A shard that grows shows in its job's time and in the reporter's step summary.
  to: A stored file of durations ages and fails runs on itself, as AgenticSeal#1486 counted. A time read from a run's records only weighs the deal: a time that aged unbalances the shards and fails no run, and the next run's records replace it. A shard that grows shows in its job's time and in the reporter's step summary.
    check: apps/desktop/test/shards.test.ts apps/desktop/test/check-workflow.test.ts
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: 저장해 둔 시간 파일은 낡으면서 그 파일 때문에 실행을 실패시킵니다. AgenticSeal#1486이 그것을 셌습니다. 커지는 샤드는 그 작업의 시간과 시간 보고기의 단계 요약에 드러납니다.
  to: 저장해 둔 시간 파일은 낡으면서 그 파일 때문에 실행을 실패시킵니다. AgenticSeal#1486이 그것을 셌습니다. 실행의 기록에서 읽은 시간은 나누는 데에만 무게로 쓰이므로, 낡은 시간은 샤드를 고르지 않게 할 뿐 실행을 실패시키지 않고, 다음 실행의 기록이 그 시간을 바꿉니다. 커지는 샤드는 그 작업의 시간과 시간 보고기의 단계 요약에 드러납니다.
    check: apps/desktop/test/shards.test.ts apps/desktop/test/check-workflow.test.ts
- change
  file: docs/testing.md
  section: `check` on GitHub
  from: and `pnpm --filter @owlery/desktop run test:unit --shard=<n>/<count>`, with the typecheck before it in the first shard
  to: and the files `changes` dealt to the shard through `pnpm --filter @owlery/desktop run test:unit`, or `--shard=<n>/<count>` where `changes` read no records, with the typecheck before it in the first shard; each `unit` job and `app` keep their times record as an artifact
- change
  file: docs/testing.ko.md
  section: GitHub의 `check`
  from: `pnpm --filter @owlery/desktop run test:unit --shard=<n>/<count>`, 그리고 첫 샤드에서는 그 앞의 타입 검사
  to: `changes`가 그 샤드에 나눈 파일을 `pnpm --filter @owlery/desktop run test:unit`으로, 또는 `changes`가 기록을 읽지 못했을 때 `--shard=<n>/<count>`로 돌리는 것, 그리고 첫 샤드에서는 그 앞의 타입 검사. `unit` 작업과 `app`은 저마다 시간 기록을 아티팩트로 남깁니다

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The constant count of built-app files at once | `apps/desktop/scripts/layers.mjs#APP_AT_ONCE` | `appFilesAtOnce(cores)` in the same module (H6), and its readers `vitest.config.mts` and `suite-turn.mjs` (*Scope* item 5) |
| The comments that state three built-app files at a time | `apps/desktop/vitest.config.mts#projectsOf`, the comment above the project `app`; `apps/desktop/test/app-build.ts`, its opening comment | each names `appFilesAtOnce` (*Scope* item 5) |
| The sentence that no measured run chose the share | `apps/desktop/scripts/layers.mjs#filesAtOnce`, its docstring; `docs/testing.md` *The runs of a work item* | H10's section, which the docstring and the rule cite |
| vitest's slices as the shards' only way | `docs/testing.md` *`check` on GitHub*; `.github/workflows/check.yml`, the test step of the `unit` job | the deal of H8, with the slices kept for a run that reads no records |
Framed 2026-12-08 by framer, before the build.
