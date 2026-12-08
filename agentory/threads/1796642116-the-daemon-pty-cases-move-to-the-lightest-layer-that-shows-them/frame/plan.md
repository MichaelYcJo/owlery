# Implementation Plan: the daemon `pty` cases move to the lightest layer that shows them (#1011, work item (3))

## Technical context

The tree as read at `a248be1a`, and the paths of phases 1 and 2 read again at `42036351` by the fold of 2026-12-08 (`frame/design.md` *Grounding* G14).

- `apps/desktop/test/`, the files of `frame/design.md` *Grounding* G7 but the three its *Scope* *Out* gives to #1020, and the helpers they share, `daemon-run.ts` first among them. G3 says where their seconds stand, and G4 shows what one helper's wait costs.
- `apps/desktop/scripts/layers.mjs` and `apps/desktop/vitest.config.mts`, which give each test file to the project of the layer its first line names. This work moves files among the layers they list and changes neither.
- `apps/desktop/src/daemon/`, which this work reads and does not change. G2 says which decisions already stand in units of their own, and G8 which stand inside a subject.
- Work item (1)'s frame, the last row of *Grounding*'s table. Work item (1) merged into the release branch as #1018, and this branch took it by the merge `42036351` (G14).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A file whose cases part between `logic` or `process` and cases that start a `Daemon` parts, the cases of `logic` and of `process` each into a file of their own (Scope item 7) | More files, and a subject's cases are read in two places. | chosen: a layer is a file's, since the configuration gives each file to one project, and a file that keeps one case that starts a `Daemon` keeps each of its other cases in `pty`. |
| A file with one case that starts a `Daemon` stays in `pty` whole | G7 names the files whose cases stand in `logic` or `process` beside `daemon` or `pty`, and each such case would keep running in a project where a pane may start. | rejected |
| `parkedByHand` asks the daemon for its read before it waits (Scope item 4) | A case that asserts that no inbox follows could read the inbox the helper asked for. The helper waits for that inbox before it returns, so it is behind the case's first step. | chosen: G4 measured 0.36 and 0.50 of two files' times with each case passing. It holds for each caller of the helper, which `frame/design.md` G14 lists by `git grep`. |
| The helper `daemon()` gives each daemon a short record read by default | Each case's daemon reads git many times a second beside the case's own steps, and a case that asserts what is sent between two reads changes without its text changing. | rejected |
| A daemon case whose decision a light file holds goes, and one arm end to end stays (Scope items 2 and 3) | A light file that holds less than the case asserted loses a fact. Scope item 2 has the phase add the missing values first, and R7 holds it. | chosen: `docs/testing.md` *A case that only reads an input is a call* asks it, and the cases G9 sorts `function now` hold 35.6 s of G1's time before any wait is cut. |
| Both forms stay | The decision is tested twice, and the daemon form keeps its seconds. | rejected |
| The subjects of G8 are split here, so their cases move to calls in this work | One diff would hold the split of a subject's source and the files of G7, and a review of it reads neither well. | rejected: work item (1)'s *Scope* gives the split to work item (4), read at `f132e369`, and this work keeps the subjects as they stand on that premise. |
| The three cases of `pr-check.test.ts` and `pr-check-body.test.ts` that run a chain to its rest and then the check | Built by hand, the records could pass the check while the chain's own records fail it. | chosen: they are `running system`, the one place where the daemon's records meet the check, and H1 sorts them into `daemon`. Their files keep `// layer: pty` here, and the other cases of the two files part into `process` (Scope item 7). |
| The names of the files that take the moved cases and the parted cases | A name is read by nobody but the suite, which takes each file under `apps/desktop/test`. | left to the build: no other person, program or later phase breaks on either name, and H1's record names each file. |
| How a work item with no pane reaches a case's daemon (Scope item 5) | A helper's shape is read by this work's cases alone. | left to the build: no other person, program or later phase breaks on either shape. |
| Whether a kept case asks the read or starts its daemon with a short interval (Scope item 4) | Either removes the wait, and the case's assertions are the same. | left to the build: the orchestrator and the inspector stand on which cases changed, and read it in `trail/phases/phase-N.md` under `## What this phase found` of the phase that changes them. |

## Phases

Work item (1) merged into the release branch as #1018, and this branch took it by the merge `42036351` (`frame/design.md` G14), so the build waits on no other work.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The cases that a function call shows leave the daemon: each is a call in a `logic` or `process` file, a case a light file already holds goes, and the cases that start no daemon leave `pty`. Scope items 1, 2, 3, 7, 9 and 10, over the files of G7 but the three Scope's *Out* gives to #1020. Delivers H1 and H2. R1, R7, R9, R10. | Each file the phase changes or adds, run alone through the launcher, with H2's table; the typecheck. || built at `7b237d2b`, record `trail/phases/phase-1.md` |
| 2 | H1 | The daemon cases that stay stop waiting on timers they do not test and stop opening panes they do not read. Scope items 4, 5, 9 and 10 over the same files. Delivers H2. R8, R10. | Each file the phase changes, and each file that calls `parkedByHand` (G14), run alone before and after, with H2's table. | |

Phases 3 and 4 moved to #1020 (`frame/design.md` *Scope* *Out*): the layer `daemon`, and the three files #869 and #67 also changed. They stand in this file at `f55e7318`.

## Overlap with the release

Each branch was read again on 2026-12-08, by the fold, with `git diff --name-only` against its merge base with `origin/release/v0.5.0` at `c4d0adea`, and `gh pr list --state open` listed no pull request. The release's log at `c4d0adea` names the merged work by its pull requests.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1011, work item (1), merged as #1018 | `apps/desktop/test/heavy-run.test.ts` (`frame/design.md` G14) | work item (1), merged | This branch took it by the merge `42036351`, so phase 1 sorts the file as that merge left it. |
| #869, #67 and #619, merged as #1019, #1023 and #1022 | None of the paths of phases 1 and 2. #869 and #67 changed the three files `frame/design.md` *Scope* *Out* gives to #1020, and #619 the launcher (G14). | each, merged | This branch took them by the merge `42036351`. |
| #1011, work item (2), `origin/test/1011-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them` at `b9cc5ff0` | None. Its diff holds the chain's files, `build-stages.test.ts`, `frame-batch.test.ts`, `stage-records.test.ts` and `stages-before-build.test.ts`, none of them a file of G7, and none of its files calls `parkedByHand` or imports `daemon-run.ts` (G14). | either | The one that merges second merges the base. |
| #1011, work item (4), not branched | The `after a split` cases of G8 | this work | Work item (4) takes its cases from H1's rows. |
| #1011, work item (5), `origin/test/1011-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them` at `49557fb5`, which holds its records alone | None of the paths of phases 1 and 2. Its phase 1 leaves out each file another open branch changes, and its phase 2, which adds cases to `daemon-reads-records.test.ts` and `daemon-route-commit.test.ts` after this work merges, moved to #1020. | either | The one that merges second merges the base. |

## Operational impact

No migration, variable or dependency. No file under `apps/desktop/src` changes, so the built app is the same. This work adds no layer, so a branch cut before it keeps running its `pty` files as they are. `check`'s `unit` shards run the projects `logic`, `process` and `pty` through `test:unit`, as before, so a file that moves from `pty` to `logic` or `process` still runs in one shard.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-07 | Which phases release 0.5.0 takes: phases 1 and 2 are built in this work item; phases 3 and 4 move out to #1020 | "그렇게넣어" (the owner, 2026-12-07, answering the recommendation to take work item (3)'s phases 1 and 2 and work item (5)'s phase 1 in release 0.5.0 and leave the rest to the next release) | *Phases*, the sentence below its table; #1020 |
| 2026-12-08 | What the reading of the frame against the issue at the spawn proposed: 1 proposal; 0 agree, 1 agree with a change, 0 reject | The frame at `f55e7318`, read against #1011's body and its four comments; the proposal was that phases 1 and 2 be read again against what work item (1)'s merge brought, since the frame read work item (1)'s branch at `c185aadf` | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
