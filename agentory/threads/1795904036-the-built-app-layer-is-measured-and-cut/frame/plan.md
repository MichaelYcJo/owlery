# Implementation Plan: the built-app layer is measured and cut (#376)

## Technical context

The tree as read at `959c31ba`.

- **The configuration.** `apps/desktop/vitest.config.mts:35` gives the `app` project `fileParallelism: false`, with the comment on #118 above it at lines 30-34. vitest 4.1.12 puts such a project in a group of its own after the others (`node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:3849-3915`). The same code runs a project with `sequence.groupOrder` 1 after the projects at 0, with the workers its `maxWorkers` gives, so the files can run beside each other and still after the three layers.
- **The build.** `apps/desktop/test/built-app.ts:34-38#buildApp` runs `build.mjs` in `apps/desktop` behind the guard `appLayerOnly`. Each built-app file calls it in a `beforeAll`, and `role-bundle.test.ts:399` calls it in a case whose fact is the build. `apps/desktop/build.mjs` writes `dist/` by fixed paths, and removes `dist/bundle` before it copies the role bundle there (lines 69-70). `src/package/package.ts:169` and `package.json`'s `build` and `start` run it with no argument.
- **The guard's cases.** `test/layers.test.ts` writes fixture files of the three layers that call `buildApp()` and runs a vitest of its own on `projectsOf(root)`. Its fixture has no `app` file, so `projectsOf` drops the `app` project there, and a `globalSetup` of that project does not run in the fixture.
- **The waits of `terminal-basics.test.ts`.** `opened` at lines 753-759, `linkAt` at 660-669, `handedMeanwhile` at 762-765, `comeOnto` at 622-634. *Grounding* of `design.md` gives each one's time.
- **The suites.** `<unit>` is `cd apps/desktop && node scripts/test-in-electron.mjs <files>`, the command of the suite that owns the files of the layers `logic`, `process` and `pty`. `<app>` is `cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>`, the command of the built-app suite. `<app-layer>` is `cd apps/desktop && OWLERY_BACKGROUND=1 pnpm run test:app`, the built-app files as one batch, which `docs/testing.md` *The runs of a work item* gives a phase that changes what the built app is built from. On GitHub, `.github/workflows/check.yml` runs the three layers in the `unit` shards and the built-app files in the `app` job, at each push to the pull request. The orchestrator reads those.
- **`<search-1>`** is, from the repository's top level: `git grep --no-color --no-line-number -P 'buildApp\(\)' -- . ':!agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut' | LC_ALL=C sort | diff - agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut/frame/keep-1.txt`. At `959c31ba` it prints each line the build removes, each with `<`, and no line with `>`, so it can fail.

**What breaks in six months.** A new built-app case comes to wait on a timer in the page, and it misses the timer when three apps share the machine with something heavier than the trials' eight busy processes, such as a second suite. It fails, and names itself, and the cure is a wait on the page's state or a lower `maxWorkers` for the `app` project. A second way: a new case rebuilds `dist/` to check the build, as `role-bundle`'s did, and fails a file beside it once in a while, with the failure naming the other file. `docs/testing.md` *The layers*, as *Rule changes* adds to it, is what review reads against that. A third way: a case's claim about the opener's list moves to an earlier read and keeps no wait after it, so an extra address from its last step passes. Review reads each `opened` call against the rule *Rule changes* adds to *Waits*.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Keep the built-app files one at a time (`fileParallelism: false`) | The layer stays near 186 s, the critical path of one whole verification at about 300 s | Rejected. The premise that kept the structure is #118's: timed cases miss with several apps at once. The trials of *Grounding* checked it at three at once, twice alone and twice beside eight busy processes, and every case passed |
| Three built-app files at once, after the three layers: `maxWorkers: 3`, `groupOrder: 1` | A timed case misses under a heavier load than the trials', or on the 3-core runner | Chosen. With the times alone, the layer's span falls to about 71 s, set by `terminal-basics`, and to about 55 s after phase 2 |
| The built-app files beside the three layers, with no group of their own | The three layers run about 7.4 files of work in each second on this Mac (`suite-times.md`). An app's page timers would run under that load, which is #118's scenario of a full run, and no run here may make a whole run to try it | Rejected. The three layers end at about 90 s, so the gain over the chosen approach is the layer's 55 to 71 s at most, against a failure #118 has seen |
| vitest's default worker count for the project, nine on this Mac | #118 saw a timed case miss at eight at once | Rejected. Three is the count the trials measured, and after phase 2 a fourth worker would take the span from about 55 s to about 51 s |
| Two workers | The span stays near 91 s after phase 1 and 81 s after phase 2 | Rejected. Three passed every trial |
| One app left open for every file | Saves about 0.5 s a launch, against a reset that has to clear all the main process holds (`built-app-launch.md`) | Rejected, as `docs/testing.md` *The layers* keeps it. The start and the build measured here, under 0.6 s a file, confirm the premise |
| Each file builds, behind a lock that lets the first build and the others wait | Every built-app file keeps a call, and the suite gains a lock and a marker to keep in step with the run's folder | Rejected. A `globalSetup` builds once with one call, and a case whose fact is the build builds into its own folder |
| Keep each file's build and accept the race | A file's app reads `dist/` while another file's build rewrites it. The trial `par5.log` failed a case of that kind | Rejected |
| Split `terminal-basics.test.ts` so the longest file is shorter | `docs/testing.md` *The budget* rules a split out. After phase 2 the file is about 51 s against about 54 s for a third of the layer's sum, so a split saves a few seconds and costs a launch | Rejected |
| Give the built app shorter limits from the environment in the cases of `daemon-restart` and `work-item-form` | The case would check a limit the app does not ship with, and the app would carry a knob for its tests | Rejected. Each case's fact is the shipped limit. With three at once these cases run beside `terminal-basics`. #306 holds their sort |
| Shorten `opened`'s 500 ms in each call | The 500 ms is the moment in which one more address would have arrived, and nothing here measured how long an address takes | Rejected. The wait is taken once for each claim at its last read, at the length it has |
| Drive the page's timers with the debugging port's virtual time | The cases read the card's pause by the page's own clock, which virtual time changes, and the daemon's timers run outside the page | Rejected |
| Shards for the built-app files in `check` | One more macOS runner to find for each shard | Rejected, as #200's owner decision states. The `app` job keeps one runner, and its files run three at once on it |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | *Scope* items 1 to 4 | `<unit>` with `test/layers.test.ts test/package.test.ts test/daemon-client.test.ts test/chain-gate.test.ts test/gate.test.ts`, the files that read `vitest.config.mts`, `build.mjs` or `test/built-app.ts` outside the built-app suite. `<app>` with `test/role-bundle.test.ts` alone, and `OWLERY_BACKGROUND=1 pnpm run measure:launch` in `apps/desktop` once, whose table prints. `node build.mjs <a temporary folder>` in `apps/desktop` writes only under that folder: `dist/main.js` keeps its modification time. `<app-layer>` once at the phase's end, alone on the machine with the load read before and after: every file passes, and the run's wall time is near its longest file's and not the sum of its files. `<search-1>` prints nothing. The `unit` shards and the `app` job of `check` at the pull request are the orchestrator's | `8f5b5b34` |
| 2 | *Scope* items 5 to 8 | `<app>` with `test/terminal-basics.test.ts` alone, twice, and once with `test/daemon-restart.test.ts test/work-item-menu.test.ts` beside it, each with every case passing, and its time alone against the 71.6 s of `design.md` *Grounding*. Each changed wait is shown red with its guard broken and the break reverted: a click without the Command key that opens the link fails "opens nothing at a click on a link without the Command key"; a path provider that reaches one cell past the path fails the path case at a cell `linkAt` now reads from the row's cache; a drop that pastes the path of a file whose name holds a control character fails its case at the key the case sends after the drop. `git grep -n -F 'A wait that measures time on purpose' -- apps/desktop/test/terminal-basics.test.ts` prints a line above each fixed wait the file keeps, which the phase record lists | `62023b76` |
| 3 | *Scope* item 9 | `<app-layer>` alone at `959c31ba`, in a `git clone --no-local` of the branch, and at the phase's base, with the load read before and after each. Each figure the new section of `suite-times.md` states is one of those runs' logs or of the probe logs `design.md` *Grounding* names, and the phase record names each log | `586d8a4c` |

## Overlap with the release

The spawn names no other open work item of the release. Read on 2026-11-29 after `git fetch --all --prune`: `origin/release/v0.2.2` stood at `647b901e`, no pull request was open, and the work item directories of #200 and #377 under `agentory/threads/` are merged and wait for the settle, each with `- nothing` in its `## Rule changes`. Issue #379, open in the same milestone, holds two `pty` files' times and has no branch, so nothing of it meets this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| none | | | |

## Operational impact

No migration, no new environment variable a deployer sets, no new dependency. `node build.mjs` takes an optional folder, and with none it builds `dist/` as it did. A person's `pnpm run test:app` starts three apps at once in the background, which holds about three times the memory of one, about 160 MB each at its start (`built-app-launch.md`). This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-11-29 | Phase 3's runs of `test:app` start once the 1-minute load is under 6, in interleaved pairs of the base and the head, each pair compared within itself, and the record states the load. The machine has 10 cores and held a load of 4 to 5 from Spotlight's indexing and other work items' agents, so a run alone on the machine could not be had in the work's time, and a pair taken in one window compares like with like | `trail/phases/phase-3.md`; `uptime` at 2026-11-29 09:48 | `docs/testing.md` *How a run is measured* |
| 2026-11-29 | A build that fails inside the `app` project's `globalSetup` stops the whole run before any layer's first case, where before the built-app files failed alone. It stands: a build that fails is a defect of the tree, the broad gate fails either way, and the run prints the build's error first | round 1 *Not judged* | `docs/testing.md` *The layers* |
| 2026-11-29 | The cut of `handedBeforeKey` rests on handlers that send within the act's own event handler, which the code holds today; the rule text and each cut call's comment say so, and a handler that awaits before it sends keeps the timed wait | round 1, finding 1 | `docs/testing.md` *Waits* |
| 2026-11-29 | After the inspection cleared `977990c0`, PR #405's `check` (run 46213275662) failed the `app` job: the role bundle's case of two builds ran 5.3 s against the default 5 s bound on GitHub's runner. The bound of that case is test code after the inspection, so it goes to review round 4, the broad gate and the inspector again | `trail/phases/phase-1.md` *A departure the pull request's run found* | skills/core/SKILL.md *Judgment is not licence to skip a party* |
