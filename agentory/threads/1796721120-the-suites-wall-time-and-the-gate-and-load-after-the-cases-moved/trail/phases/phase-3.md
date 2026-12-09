# Phase 3: 1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved

## What this phase found

The phase was built on `2fd2e463` in the commits `218b68b3`, `bed36b98` and `f5a1df98`. The second gives the deal's two fallbacks a line each, after a mutation run showed that one line served both. The third corrects a comment of `check.yml` that the read of the phase's range found, and changes no step.

**The frame holds, and the phase was built to it.** H7, H8 and H10 were read against `.github/workflows/check.yml`, `apps/desktop/test/check-workflow.test.ts` and `apps/desktop/measurements/suite-times.md` at `2fd2e463`. G2's structural assumption is that a later run's `changes` job can read an earlier run's artifacts. On this machine, the deal's own calls of `gh` listed the repository's completed runs of `check` and read their jobs and artifacts with no error, and found no run that kept a times record (*Runs on the real path* below). Whether a pull request's token reads them on GitHub's runner is the draft pull request's run.

### Choices taken from the rows `left to the build`

- **The form in which `changes` hands each `unit` job its files.** The deal step writes one output, `shards`. It is a JSON object of each shard's list by the shard's number, or empty where nothing was dealt, and the job `changes` passes it on as its output `shards`. Each `unit` job's test step reads it in the variable `SHARDS`.
  - With a list, the step runs `node apps/desktop/scripts/shards.mjs --pick=<shard> --root=apps/desktop`. That prints the shard's files as absolute paths, one a line, and the step hands them to `pnpm --filter @owlery/desktop run test:unit`.
  - vitest selects a file by a filter that is part of its path. A path written from the root is part of no other file's path, so no file runs in two shards. A relative path would leave that to the names: of the 345 files of those layers, none is part of another's path today.
  - With no list, the step runs `test:unit --shard=<n>/3` as before. A shard dealt no file says so and passes.
  - `check.yml` is the one reader of this form.
- **The steps that find and download the newest run's records.** These stand in `shards.mjs#newestRecords`, so its cases reach them.
  - It reads the newest 20 completed runs of `check.yml` (`gh run list --status=completed`), skipping the run it is part of.
  - It takes the first whose jobs named `unit (<n>)`, read through the jobs endpoint, each have an artifact `test-times-unit-<n>-<attempt>` that has not expired, of each shard the latest attempt's.
  - It downloads those through `gh run download --name=<artifact>`.
  - The step gives `gh` the workflow's token, and the job `changes` holds `actions: read` beside `contents: read`, as *Operational impact* names.
- **How the deal weighs the first shard's typecheck.** It weighs it at nothing. The deal holds no figure of its own, and A9's reading of the shards' spans in the draft pull request's runs shows whether the first shard runs longer by it.

### Gaps of the frame, filled

- **Records that hold no file of the layers before the built app.** H8 names a fallback where "no run's records can be read". A run whose shards' records hold only built-app files, or none, has records that can be read and deal nothing. The deal says so in a line of its own, naming the run, and falls back to vitest's slices. The reader is a person who reads the log of `changes`.
- **Any failure of the deal falls back.** A call of `gh` that fails, or a record that does not parse, ends the deal with one line naming the error, and `changes` passes. The step never fails the job, since a time only weighs the deal, as H8 holds. The reader is the same person.
- **A file whose layer the records hold no time of is dealt at the mean of all their files of those layers.** H8 gives a file without a time "the mean time of its layer's files in the records", and is silent where the records hold no file of that layer. The reader is the orchestrator, for A9's sums.

### Seen red

- `apps/desktop/test/shards.test.ts`: seven of its eight cases were run against a module whose functions gave `null`, an empty list or 0, and each failed on its own assertion, such as `expected null to deeply equal [ …(2) ]`. The eighth, "gives none where no run among the newest kept a record for each of its shards", asserts `null`, which the stub gave. Its red is the mutation run's. With the skip of a run that has no `unit` job removed, and again with the skip of a run that kept no record of a shard removed, the case alone went red, by `agentic mutate` with `--tests` running `test/shards.test.ts -t 'gives none where no run'` at `bed36b98`. `agentic mutate` prints no failing line, so that the first fails where the stand-in for `gh` refuses the artifacts of a run of documents alone, and the second where a missing record's name reaches the download, is read from the code and was not printed.
- `apps/desktop/test/check-workflow.test.ts`: its two cases of the tree's `check.yml` were run against the workflow before the change. One failed with `expected [ { record: undefined, …(3) }, …(1) ]`, the other with `expected [ undefined, undefined, …(2) ] to deeply equal [ 'read', 'read', …(2) ]`. The case of the reader's paths failed first on its own expectation, which named `steps` among a job's keys. The reader keeps a job's steps apart from its other keys, so the expectation was corrected.

### Mutation runs

- `scripts/shards.mjs`, over `test/shards.test.ts`, at `218b68b3`: 16 mutants, 15 red. Mutant 15 survived: it took `found === null ||` out of the fallback's test, which a null deal already held. `bed36b98` gave a run never found and records that hold no file of the layers a line each, and a case for each. Both guards' mutants were then red, at `bed36b98`.
  - The 16 mutants dropped the layers' filter of a record, dropped the null deal, took the overall mean for a layer's, took 0 where a layer has no time, dealt shortest first, dealt the untimed files first, gave a tie to the last shard, and dropped the count one fewer.
  - They also dropped the matrix's mark, read the run the step is part of, read a run with no shard, took the earliest attempt, read a run that kept no record of a shard, printed paths not from the root, merged the fallbacks (the survivor), and wrote no output.
- The passes were given to `agentic mutate` as a list from Python. A shell line holding a pair with a quote inside gave it a word it could not read.
- The workflow's text is configuration, read by the cases of `check-workflow.test.ts` and run on GitHub's runner. The reader's extension in that file is a case's helper, and owes no mutation run.

### Runs of the phase

- `node apps/desktop/scripts/tests-reading.mjs` over `.github/workflows/check.yml`, `apps/desktop/scripts/shards.mjs`, `apps/desktop/test/shards.test.ts`, `apps/desktop/test/check-workflow.test.ts` and `apps/desktop/measurements/suite-times.md` printed `check-workflow.test.ts`, `citations.test.ts`, `file-sizes.test.ts`, `shards.test.ts` and `tests-reading.test.ts`. Their run in `apps/desktop` at `218b68b3` passed 48 of 48.
- `shards.test.ts` passed 8 of 8 after `bed36b98`.
- No slowed run is owed: the changed test files are of the layer `logic`.
- `pnpm run typecheck` in `apps/desktop` exited 0, after `218b68b3` and after `bed36b98`.
- `node scripts/documents-check.mjs` at the top passed: "8 documents, each with its Korean twin".

### Runs on the real path

These were taken on this machine at `218b68b3`, outside GitHub's runner.
- **The unit step's script with a dealt list.** `SHARDS='{"1":["test/wall-time.test.ts","test/layers.test.ts"],"2":["test/shards.test.ts"]}' node apps/desktop/scripts/shards.mjs --pick=1 --root=apps/desktop` printed the two files' absolute paths. `pnpm --filter @owlery/desktop run test:unit $(cat <those lines>)` then ran exactly those two files, 14 of 14 passed, and exited 0.
- **The deal through the real `gh`.** `node apps/desktop/scripts/shards.mjs --deal --count=3 --records=<scratch> --out=<scratch file> --root=apps/desktop --repo=<this repository> --run=1` exited 0. It printed "No completed run of check among the newest 20 kept a times record for each of its shards, so each unit job runs vitest's slice of the files." and wrote `shards=`. No run before this work kept a record, so the fallback is what the first run of the draft pull request takes too.

### H10

`apps/desktop/measurements/suite-times.md` gains the section `## What set the wall time, before and after issue #1030`, and its title and opening paragraph name it. The section copies H5's and H13's figures, as the orchestrator's records give them, before its scratch folder goes:
- the runs table, with commits `2c764c42` and `53eb8d69`, commands, counts, `real`, `user` and `sys`, the account's wall time, the slot wait, the loads and the files;
- each run's account by group;
- each count's run read against H6's four tests, as the fold at `43f86efe` gives them.

Its figures of the change are the means of each pair: 91.1 s by `real`, 92.1 s by the account, and the files' summed time 13.0 s higher.

### What the draft pull request's runs need

The orchestrator opens a draft pull request of the branch into the release branch, as H13 gives it.
- **The first run** of `check` finds no earlier run that kept records. Its `changes` log says so, and each `unit` shard runs vitest's slice, keeping its record.
- **The second run must be a new run at the same commit.** A rerun of all jobs keeps the run's id, which the deal skips, so it would fall back again. Closing and reopening the draft starts a new run, since `check.yml` starts on a pull request's `reopened`. Its `changes` log names the first run and each shard's sum for 3 shards, 2 and 4.
- **What to read** from the two runs, from the artifacts `test-times-unit-<n>-<attempt>` (`gh run download`) and each job's time:
  - the shards' records of the second run hold each file of those layers once;
  - each shard's sum and span, and `check`'s wall time, in each run;
  - the `app` job's time.
- **The shard count.** Where the deal's sums show a count smaller than 3 whose largest shard stands under the `app` job, that count goes into `check.yml` in three places: the matrix, `--count=` of the deal and the fallback's `--shard=<n>/<count>`. The cases of `check-workflow.test.ts` hold the three equal. That is a fix a round reads.
- **A rerun of one `unit` job** of the second run shows A8's last sentence: the attempt runs the files its run's `changes` dealt.
