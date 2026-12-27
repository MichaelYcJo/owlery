# Phase 2: 1798349684-a-frame-not-built-reads-as-it-is

## What this phase found

**The frame goes with the read of the rounds and the plan** (the `left to the build` row on where the frame is read). `apps/desktop/src/daemon/chain/standing.ts#frameAt`, which `buildOwedAt` became, lists `frame/design.md` in the same `ls-tree` as the round records. A pass costs no further process of git. A probe that stands in no commit counted the same numbers for the code at `28eec4c7d` and for this phase's:

| The pass finds | Processes of git, before and after |
|---|---|
| nothing moved, a frame written and not committed among it | 1 |
| a new commit of the branch: the frame, code, a round, or a merge of the base | 25 |
| the base moved | 9 |
| the base took the branch | 10 |

**The frame stands by its name in the tree**, as the chain reads that a frame stands (`Standing.framed`), and not by what the file holds. An empty `frame/design.md` that is committed reads "Framed", and the chain owes no frame there either.

**A head that holds no directory of the work item holds no frame.** H2 of `frame/design.md` names the read that git fails and not this state. The build reads it as no frame, judged against S14, since no commit holds one. Only a failed git keeps the reading of the worktree. So a directory renamed in the worktree and not yet committed under its new name reads "Framed" no more until it is committed.

**Four rows or places that R2 did not give as they are:**

- `apps/desktop/test/daemon-branch-record.test.ts` read `stands`, and one of its cases does not. It moves the branch to a head that holds no directory of the work item, where the frame now reads as none. The case holds that.
- `apps/desktop/test/daemon-loose-records.test.ts` and `apps/desktop/test/daemon-new-inspection.test.ts` are not in the table. Each waited for the lists to say that an uncommitted frame stands, as the sign that a pass had read the worktree. Each now waits for the issue of an `issue.md` written after it, which the same pass reads.
- `apps/desktop/src/renderer/view/approval-line.ts#byRecords` read `stands` for its code. Its comment said that the verdict is the worktree's, which #2054 had changed. The comment now cites where each reading is described.

The cases were `seen red` against the code before this phase. Five failed, the four of S14, S15 and H2 in `apps/desktop/test/daemon-record-reads.test.ts` and the one of `apps/desktop/test/daemon-branch-record.test.ts`. The third file is the probe.

```
agentic red --from 28eec4c7d --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-record-reads.test.ts test/daemon-branch-record.test.ts test/test_tmp_frame_count.test.ts" src
agentic red: red (exit 1 with the paths as 28eec4c7d holds them, exit 0 at HEAD b9f2865a4; 0 of 1 paths did not stand at 28eec4c7d, and 0 files of HEAD's were taken out; 33.2s)
```

`frameAt` was broken in three places, each alone: the frame read as always there, and the frame lost beside a round and beside a plan that does not read.

```
agentic mutate src/daemon/chain/standing.ts --timeout 0 --replace "const framed = held.includes(design);" "const framed = true;" --replace "return { framed, buildOwed: false };" "return { framed: false, buildOwed: false };" --replace "return { framed, buildOwed: true };" "return { framed: false, buildOwed: true };" --tests "node scripts/test-in-electron.mjs test/chain-standing.test.ts -t frameAt --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (734.1s)
```

The seams are where the lists choose between the head's reading and the records', and what the daemon's read gives with no directory and with a git that fails. The mutant that reads an archived work item at its head failed in the case that lists an archived work item's verdict, and each other one in a case of this phase.

```
agentic mutate src/daemon/daemon-work-items.ts --timeout 0 --replace "framed: read?.framed ?? record.recorded.framed," "framed: read?.framed ?? false," --replace "recorded: item.archivedAt === null ? {" "recorded: item.archivedAt !== undefined ? {" --tests "node scripts/test-in-electron.mjs test/daemon-record-reads.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (221.8s)
```

```
agentic mutate src/daemon/daemon-reads.ts --timeout 0 --replace "place === null ? { framed: false, buildOwed: false }" "place === null ? { framed: null, buildOwed: false }" --replace "      return { framed: null, buildOwed: false };" "      return { framed: false, buildOwed: false };" --tests "node scripts/test-in-electron.mjs test/daemon-record-reads.test.ts test/daemon-branch-record.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (319.9s)
```

These commands ran in `apps/desktop`, and the searches below at the repository's top.

**The runs of the *Verified by* cell.** `node apps/desktop/scripts/tests-reading.mjs` prints nearly the whole suite for the paths this phase changed, so what it prints is the broad run's, and `gaps.md` holds the row. At `7cdeb6cca` the phase ran 42 files in one run: those it changed, those that name a unit or a field it changed, those that count the processes of git, and those that read every citation, layer and file size. All 653 cases passed. The real path is the case of S14 in `apps/desktop/test/daemon-record-reads.test.ts`: a daemon over a real worktree, the frame written, the lists read, the frame committed and the lists read again. The screenshot run passed at the same commit. Its views "build", "build-waits" and "frame" were opened: the first two say "Framed" of a committed frame, and the third draws a frame stage that failed. No view draws a frame that no commit holds.

**The account of the search.** The facts of phase 1 are what the crafter's place counts and when it has started (R1), the file `records-commits.ts` and `baseDistance`, which are gone. Those of this phase are where the approval line reads the frame (R2) and `buildOwedAt`, which became `frameAt`.

```
git grep -n -E "records' alone|buildCommits|buildCommitCount|recordsAlone|records-commits|기록만의 커밋" -- ':!agentory/threads'
git grep -n -E 'baseDistance' -- ':!agentory/threads'
git grep -n -E 'recorded\.framed|recorded: \{ framed|give the frame|설계가 있는지' -- ':!agentory/threads'
git grep -n -F 'Whether `frame/design.md` stands' -- apps docs
git grep -n -E 'buildOwedAt|buildOwedOf|owes a build was not read' -- ':!agentory/threads'
git grep -n -E '"Framed"|Framed at|「Framed」' -- ':!agentory/threads'
git grep -n -E '.{90}(as the worktree holds|the worktree.s records|worktree alone|committed or not).{90}' -- docs apps/desktop/src/renderer apps/desktop/src/shared
```

The places left standing that the frame's tables do not name:

- `apps/desktop/measurements/daemon-git.md`, `baseDistance`: a measurement at `3e983ae4`, which names the code of that commit.
- `apps/desktop/src/renderer/view/approval-line.ts`, `apps/desktop/test/view-approval-line.test.ts`, `docs/design.md` and `docs/design.ko.md`, the note "Framed": the words of the place, which stand.
- `docs/architecture.md` and `docs/product.md` *File explorer and editor*, and `apps/desktop/src/shared/protocol.ts` and `apps/desktop/src/shared/protocol-work-item.ts`, what the worktree holds: they speak of decisions, issues, routings, findings, files and branches, and none of the frame on the approval line.

No `user-flow.md` is owed: `frame/design.md` `## User flow` says that the work changes no flow a user follows.

Cases that drive another program:

- `apps/desktop/test/daemon-record-reads.test.ts`, "says Framed at the framer's place once a commit of the branch holds the frame": each reading stands on the answer to `readLists`, which the daemon sends once that read of the branches ended, with a bound of 60 s on the daemon's side.
- `apps/desktop/test/daemon-record-reads.test.ts`, "says Framed where the records of an archived work item hold the frame": the same answer; the reading before the branch is read stands on a git the case holds at that read until it has taken `ready`; the read after the archive stands on the archive's `done`.
- `apps/desktop/test/daemon-record-reads.test.ts`, "keeps what the worktree says of the frame where git refuses to list it": the same answer, under a git that refuses while a file of the case stands.
- `apps/desktop/test/daemon-record-reads.test.ts`, "reads the rounds and the last block of the gate's record": each reading of the frame stands on an `inbox` that carries what was written after it, a round, a gate's block or a verdict.
- `apps/desktop/test/daemon-loose-records.test.ts` and `apps/desktop/test/daemon-new-inspection.test.ts`, the two cases named above: the press stands on lists that carry the issue written after the verdict or the frame.
- `apps/desktop/test/daemon-branch-record.test.ts`, "are those of the head a commit moved the branch to while the folder is gone": the answer to `readLists`.
- none in `apps/desktop/test/chain-standing.test.ts`: git, run to its end.
