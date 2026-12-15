# Phase 2: 1797233188-the-daemon-starts-a-work-item-when-a-place-frees

## What this phase found

**This phase is unfinished: it was stopped before its first edit, on the coordinator's word, because the owner's weekly usage was nearly spent.** No code, test or record of phase 2 is committed beside this file, and the Status cell of phase 2 in `frame/plan.md` stays empty. The next builder starts phase 2 from `e96652c06`, the commit this record follows.

**Built.** No part of phase 2's *Delivers* cell is built.

**Not built.** Every part of the cell: the hold at the step `build`, the mark `Chain.waits` `prerequisites` (H3) with its keep at the store's load, the turn that writes the wait's sentence again and starts a chain whose prerequisites have merged, the watch's read, while no client is connected, of the open pull request of a work item another work item waits for, and `PullRequest.mergeCommit` (H4) kept by the read that finds a pull request merged. *Scope* items 5, 6 and 8 stand as the frame states them.

**Half-done.** Nothing: the tree at `e96652c06` holds no edit of this phase, and `git status --porcelain` printed nothing before this record was written.

**What the reading found, for the next builder.** Each point below was read at `e96652c06`, and none of it is built or decided in code. The next builder judges each again.

- Where the hold goes. `apps/desktop/src/daemon/chain-turn.ts#stepAct` rests on the request's hold with `marks: { waits: "request" }` inside its `BUILDS` branch. The prerequisites' hold fits after that, for `step.is === "build"` alone (P13), as a further read of `ActReads` that gives the wait's sentence or null and throws a `ChainStop` for a block the reader refuses at the head (P10). The run's `finally` in `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` already starts the request's others after any rest, so a rest on the prerequisites needs no `starts`.
- No refusal at the start. `chain-start-refusal.ts#whyNoStart` refuses a start on the request's hold. P12 asks that a person's start read the prerequisites' hold again and rest, so the start is not refused for it; the run rests at the step.
- The mark. `apps/desktop/src/shared/protocol-chain.ts#Chain.waits` reads `"request"` alone, and `apps/desktop/src/daemon/chain/store.ts#chainOf` keeps it only where it is `request`. Both comments are places of G18.
- A start of a resting chain. `apps/desktop/src/daemon/chain-restart.ts#restartsFrom` starts a `rested` chain only at the end of its route, and `ChainStartSubject.beginChain` is private, so the turn needs a start that `ChainStartSubject` gives for a chain resting on the prerequisites' hold, with a stopped sentence where it is refused. `ChainStartSubject.startRequest` is the pattern: it runs inside the queue of changes and awaits each start there. A step queued through `queueChange` must not await another `queueChange`.
- The issue of each work item. `recordsRead` (`daemon-record.ts#RecordSubject.readRecord`) holds each work item's issue, but the daemon reads the open work items' records only at a client's hello (`daemon-clients.ts#readOutside`), so at a daemon's start with no client it holds them for the archived work items alone. P18 then needs the turn to read the open work items' `issue.md` itself; an archived work item whose folder an archive removed holds only the record last read.
- The base read without a remote's name (row 12 of *Alternatives considered*). The base holds no work of #919: its `ofRelease` stands on #919's branch, in `apps/desktop/src/shared/protocol-release.ts`, and reads a base by its first slash. `apps/desktop/src/daemon/worktree-bases.ts#remoteOf` reads it by the remotes `git remote` names, and also tells a local base from a remote's one (P16's `HoldBase.local`).
- The base's hold of a merge commit. *Scope* item 7 and P14 give the fetch of the base to phase 3, so phase 2's read of `baseHolds` is `git merge-base --is-ancestor <commit> <base>` on the base as the clone holds it, and a remote's base takes the merge only once a fetch moves it.
- The merge commit. `apps/desktop/src/daemon/github.ts#VIEW_FIELDS` asks for no `mergeCommit`. `viewPullRequest`, `isPullRequest` and `pullRequestOf` in the same file, and the reads that keep fields of the stored pull request (`daemon-pull-request.ts#readPullRequest`, `daemon-merge-pull-request.ts#press`), are where H4 reaches.
- The watch. `apps/desktop/src/daemon/pull-request-watch.ts#watchedNow` keeps, with no client connected, the work items that owe a merge alone. `WatchReads` can gain the read of whether a chain resting on the hold names the work item. The case of `apps/desktop/test/pull-request-watch.test.ts` that G18 names is rewritten with it.
- The triggers of the turn. *Scope* item 5 names the daemon's start, the end of each chain's run, each store of a pull request whose state changed, and each creation, archive, restore and removal. Every one of these writes through `apps/desktop/src/daemon/repositories.ts#RepositoryStore` (`addWorkItem`, `setWorkItem`, `removeWorkItem`, `removeRepository`), while an explicit call at each site adds a line of wiring to `daemon.ts` for each subject.
- The root's lines. `apps/desktop/src/daemon/daemon.ts` holds 993 lines at `e96652c06`, and 991 on #919's branch. #919's branch passes `chainStage: this.chainStage` to `ChainRunSubject` in place of nine arrows, in `daemon.ts` and `daemon-chain-run.ts`, and adds `releases` beside it. An edit identical to that one, with this work's own lines kept off the lines #919 adds, frees eight lines in each file and leaves the merge of #919's work to meet only #919's own additions. Together, this work's net lines in `daemon.ts` and #919's can stand at 8 at most.

**Choices taken from `left to the build` rows.** None: rows 11, 12 and 13 of *Alternatives considered* are still open, since no code was written. Row 10 was taken by phase 1, as the correction row of *Judgments of the run* states, and `trail/phases/phase-1.md` holds it. Row 9 was taken by phase 1 too.

**Exact next step.** Edit `protocol-chain.ts#Chain.waits` to `"request" | "prerequisites"`, and keep the value in `chain/store.ts#chainOf`, with a case of the store's load (P19). Then add the read to `chain-turn.ts#stepAct` with its cases in `apps/desktop/test/chain-turn.test.ts`. Then build `apps/desktop/src/daemon/daemon-prerequisites.ts` with `apps/desktop/test/daemon-prerequisites.test.ts`, then H4 and the watch.

**Runs.** No run of this phase was taken. Each item is unverified, and the next builder of phase 2 answers it.

- executed: none.
- read: the files named above, at `e96652c06`, and the four files of #919's branch named above, with `git show`.
- unverified: every command of phase 2's *Verified by* cell, `pnpm run typecheck`, the files `tests-reading.mjs` names, the runs under `OWLERY_TEST_SLOW=1`, `test:app` and `screenshots`. The run on the real path is the orchestrator's, as the cell states.
