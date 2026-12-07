# Implementation Plan: the daemon `pty` cases move to the lightest layer that shows them (#1011, work item (3))

## Technical context

The tree as read at `a248be1a`.

- `apps/desktop/test/`, the sixty files of `frame/design.md` *Grounding* G7, and the helpers they share, `daemon-run.ts` first among them. G3 says where their seconds stand, and G4 shows what one helper's wait costs.
- `apps/desktop/scripts/layers.mjs`, `apps/desktop/vitest.config.mts`, `apps/desktop/test/pty-guard.ts` and the other places of G6, which list the layers. The plan assumes that a project whose node-pty resolves to the guard runs a daemon and refuses a pane. G5 shows it by a run.
- `apps/desktop/src/daemon/`, which this work reads and does not change. G2 says which decisions already stand in units of their own, and G8 which stand inside a subject.
- Work item (1)'s frame, the last row of *Grounding*'s table, whose merge this work's build waits for.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A fifth layer, `daemon`, between `process` and `pty`, whose cases may start a `Daemon` and no pane (H3) | Each place of G6 and each sentence of `docs/testing.md` that lists or counts the layers changes, and a place missed leaves the daemon files out of a run. R6 holds each run by a case. | chosen: the issue asks that no daemon case that reads no terminal opens a real pane, and only a guard holds that after this work's builder is gone. Work item (1)'s plan chose it for this work item. |
| The daemon's cases join `process`, with no new layer | A role session runs the `process` files it owes inside its sandbox, which refuses a daemon's port, so each phase of a later work item would be handed files that fail there. | rejected: a rule reads a file's layer to know whether its run needs a daemon. |
| The four layers stay, and the daemon cases are made lighter inside `pty` | `daemon-run.ts#withWorkItems` opens a shell pane for each work item today and nothing fails, so the next helper that opens one is as silent, and the report shows one sum for the cases that need a terminal and those that do not. | rejected: it keeps the structure on the premise that review reads each case's layer, and G3 shows that review did not see the panes the helper opens. |
| The guard of `daemon` is the alias of node-pty that `logic` and `process` take | A pane the guard refuses shows as a wait that runs out at 30 s beside the guard's error (G5), so a case that starts one by mistake fails slowly. | chosen: it adds no guard of its own, the error names the cause, and `## Rule changes` states the slow failure. |
| A refusal inside the daemon's pane start, so the case fails at once | It is a branch of `apps/desktop/src` that only a test reaches. | rejected: this work changes no source (R9). |
| A file whose cases part by layer parts into one file for each layer (Scope item 7) | More files, and a subject's cases are read in two places. | chosen: a layer is a file's, since the configuration gives each file to one project, and a file that keeps one pane case would keep each of its daemon cases in `pty`. |
| A file with one pane case stays in `pty` whole | G7 names the files whose cases stand in both `daemon` and `pty`, and each would stay unguarded. | rejected |
| `parkedByHand` asks the daemon for its read before it waits (Scope item 4) | A case that asserts that no inbox follows could read the inbox the helper asked for. The helper waits for that inbox before it returns, so it is behind the case's first step. | chosen: G4 measured 0.36 and 0.50 of two files' times with each case passing. It holds for each caller of the helper, the chain's files among them. |
| The helper `daemon()` gives each daemon a short record read by default | Each case's daemon reads git many times a second beside the case's own steps, and a case that asserts what is sent between two reads changes without its text changing. | rejected |
| A daemon case whose decision a light file holds goes, and one arm end to end stays (Scope items 2 and 3) | A light file that holds less than the case asserted loses a fact. Scope item 2 has the phase add the missing values first, and R7 holds it. | chosen: `docs/testing.md` *A case that only reads an input is a call* asks it, and the cases G9 sorts `function now` hold 35.6 s of G1's time before any wait is cut. |
| Both forms stay | The decision is tested twice, and the daemon form keeps its seconds. | rejected |
| The subjects of G8 are split here, so their cases move to calls in this work | One diff would hold the split of a subject's source and the sixty files, and a review of it reads neither well. | rejected: work item (1)'s *Scope* gives the split to work item (4), read at `f132e369`, and this work keeps the subjects as they stand on that premise. |
| The three cases of `pr-check.test.ts` and `pr-check-body.test.ts` that run a chain to its rest and then the check | Built by hand, the records could pass the check while the chain's own records fail it. | chosen: they are `running system`, the one place where the daemon's records meet the check, and stand in `daemon`. |
| The names of the files that take the moved cases and the parted cases | A name is read by nobody but the suite, which takes each file under `apps/desktop/test`. | left to the build: no other person, program or later phase breaks on either name, and H1's record names each file. |
| How a work item with no pane reaches a case's daemon (Scope item 5) | A helper's shape is read by this work's cases alone. | left to the build: no other person, program or later phase breaks on either shape. |
| Whether a kept case asks the read or starts its daemon with a short interval (Scope item 4) | Either removes the wait, and the case's assertions are the same. | left to the build: the orchestrator and the inspector stand on which cases changed, and read it in `trail/phases/phase-N.md` under `## What this phase found` of the phase that changes them. |
| Which of the chain's `pty` files take `// layer: daemon` (Scope item 8) | G11's search reads spellings, and the guard's run decides. | left to the build: the orchestrator and work item (2)'s build stand on the list, and read it in `trail/phases/phase-3.md` under `## What this phase found`. |

## Phases

The build starts after work item (1) merges, and takes it by merging the base.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The cases that a function call shows leave the daemon: each is a call in a `logic` or `process` file, a case a light file already holds goes, and a file that starts no daemon stops naming `pty`. Scope items 1, 2, 3, 9 and 10, and item 7 for the lines `logic` and `process`, over the files of G7 but `comment-stages.test.ts`, `daemon-line-comments.test.ts` and `daemon-open-pull-request.test.ts`. Delivers H1 and H2. R1, R7, R9. | Each file the phase changes or adds, run alone through the launcher, with H2's table; the typecheck. | |
| 2 | H1 | The daemon cases that stay stop waiting on timers they do not test and stop opening panes they do not read. Scope items 4, 5, 9 and 10 over the same files. Delivers H2. R8. | Each file the phase changes, run alone before and after, with H2's table. | |
| 3 | H1 | A layer `daemon` holds the cases that start a daemon and no pane, and a pane's start fails there. Scope items 6, 7 and 8. Delivers H3. R2 to R6, R10. | `apps/desktop/test/layers.test.ts`, `test-times.test.ts` and the launcher's and the gate's cases; each file that takes the line, run alone; `git grep` of G6's command, each place it prints read against H3. | |
| 4 | H1, H3 | The three files that #869 and #67 also change are read as the others were. Scope items 1 to 5, 7, 9 and 10 over `comment-stages.test.ts`, `daemon-line-comments.test.ts` and `daemon-open-pull-request.test.ts`. Delivers H1 and H2. R1, R7, R8, R9. | Each of the three files and each file the phase adds, run alone before and after, with H2's table. | |

## Overlap with the release

Each branch was read on 2026-12-07 with `git diff --name-only` against its merge base with `origin/release/v0.5.0`, and `gh pr list --state open` listed no pull request.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1011, work item (1), `origin/test/1011-the-suite-tests-nearly-everything-through-a-running-daemon-or-app` at `c185aadf` | `apps/desktop/scripts/layers.mjs`, `suite-turn.mjs`, `test-in-electron.mjs`, `apps/desktop/vitest.config.mts`, `apps/desktop/test/heavy-run.test.ts`, `layers.test.ts`, the gate's scripts, and `docs/testing.md` by its rule changes | work item (1) | H3 is stated against its slots, its count of files at once and its rules, and `## Rule changes` quotes its `to` texts. |
| #1011, work item (2), `origin/test/1011-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them` at `1c2d80d9`, which held its frame alone | The chain's `pty` files, whose first line phase 3 changes (Scope item 8), and `apps/desktop/test/daemon-run.ts` where its cases call `parkedByHand` | either | Phase 3 changes a chain file's first line alone, and a file work item (2) parted takes the line by the same run under the guard. The one that merges second merges the base. |
| #869, `origin/feat/869-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand` at `50567f78` | `apps/desktop/test/comment-stages.test.ts`, `daemon-line-comments.test.ts` | #869 | Phase 4 holds the two files and waits for the merge, so the sort reads the cases #869 leaves. |
| #67, `origin/feat/67-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed` at `6e284cc9` | `apps/desktop/test/daemon-open-pull-request.test.ts` | #67 | The same, for phase 4's third file. |
| #619, `origin/fix/619-a-new-worktrees-install-leaves-electron-unable-to-start` at `ade0309b` | `apps/desktop/package.json`, where phase 3 changes `test:unit`, and `apps/desktop/scripts/test-in-electron.mjs` | either | The two change different lines of `package.json`. The one that merges second merges the base. |
| #1011, work items (4) and (5), not branched or framed only | The `after a split` cases of G8, and the layer line of a `process` or built-app file | this work | Work item (4) takes its cases from H1's rows, and both take H3's line for a case that starts a daemon and no pane. |

## Operational impact

No migration, variable or dependency. No file under `apps/desktop/src` changes, so the built app is the same. A branch cut before this work keeps running its `pty` files as they are (R10). `check`'s shards run one more project, and each file still runs in one shard.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-07 | Which phases release 0.5.0 takes: phases 1 and 2 are built in this work item; phases 3 and 4 move out to #1020 | "그렇게넣어" (the owner, 2026-12-07, answering the recommendation to take work item (3)'s phases 1 and 2 and work item (5)'s phase 1 in release 0.5.0 and leave the rest to the next release) |  *Phases* rows 3 and 4; #1020 |
