# Changelog: every run can record how long each case, hook and wait took, a case cut at its limit names what it awaited, and one command lists every place that sets a limit

Issue #1141, part 2 of issue #1026. The case limit of 60 s, the bound of 30 s and Vitest's own hook limit of 10 s stood on no run, so no one could say how close a case, a hook or a wait came to its limit, and a case Vitest cut at its limit named nothing it was waiting for. This work item records those times and lists those places. It changes no limit: setting the limits from the record is #1142's.

- **Every run of the suite can write how long each case, hook and wait took**, to the file `OWLERY_CASE_TIMES` names (`apps/desktop/scripts/case-times.mjs`). The record holds:
  - each case's longest try of its body, which is the time its limit bounds, and the limit itself;
  - each run of each hook, timed in its own test file's process from its call to its settle, so a hook that blocks its process with `spawnSync` is timed whole;
  - for each site of a wait for a state, the number of calls, the longest a state took to come, and how many calls ran out or were left pending;
  - the readings a case names, which `slowed-page.test.ts` gives for its two loops and their ratio;
  - the machine's load at the run's start and end.

  The times are read on `performance` of `node:perf_hooks`, which a case's fake timers leave in place, and are whole milliseconds. The record is written at the run's end whether the run passed, failed or was cancelled by `--bail`. A run ended by a signal writes none, and so does a run whose command line names `--reporter`. A vitest run that a case starts adds nothing to the outer run's record. Without the variable a run writes nothing more.
- **A case Vitest ends at its limit names each wait of `waits.ts` its body still awaited**: where the call stands, what it waited for, how long it had waited, and the last value it read. Where that value cannot be read, it says so, and Vitest's own message stays. A case that awaited no such wait says that none was pending. The record holds the same waits as the cut case's `awaiting`.
- **Each `unit` shard and the `app` job of `check` keep the record as an artifact of their own**, `case-times-unit-<shard>-<attempt>` or `case-times-app-<attempt>`, whether the test step passed or failed. The deal of the shards still reads only the `test-times-*` artifacts.
- **`node apps/desktop/scripts/limits.mjs` lists every place in the suite that sets a limit, a bound, a timeout or a timer, or reads a clock.** It prints one line per place, with its kind, its path and line, and its source text. The kinds are `limit`, `wait`, `process`, `timer`, `figure`, `clock`, `text` and `job`. It follows a bound through each helper that hands its parameter on to `until`, `within`, a deadline computed from a clock, or a `timeout` of `node:child_process`. It lists no call of `pause` and no option a case hands the daemon.
- **No run is shorter and no limit changed.** The record and the lister are what #1142 sets the limits from.
- **The policy documents change at the settle.** `frame/design.md` `## Rule changes` adds three rules to `docs/testing.md` and to its Korean edition: the naming of a cut case's waits, the record and the lister, and the hosted record.
- **Left to issue #1142:** the figures and the room each limit gets, the reading of each place the lister prints, the readings of the other cases that assert a bound on a clock, and the measured runs.
