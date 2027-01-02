# Phase 8: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

### What phase 9 stands on

- **`apps/desktop/src/daemon/machine-paths.ts` is the rule of H5, on a text alone.** It imports `node:fs`, `node:os` and `node:path` and nothing of Owlery's, starts no program and writes nothing, so a filter's program can be bundled from it.
- `recordRespelling(folder, env)` gives the rule, text to text, for the checkout that `folder` stands in. It finds the worktree and the main checkout from the `.git` above `folder`, and reads `HOME`, `OWLERY_WORKTREES`, `OWLERY_RUN_DIR` and `OWLERY_CHAIN` of `env`. A filter that runs in a session's environment needs the home and the two folders of the daemon there. It takes the account's own home beside the one `HOME` names.
- The rule is idempotent: a text it gave is one it leaves as it is. So Owlery's own commit changes nothing in a text the filter respelled. The rule never makes a text with characters empty.
- `textOfBytes(bytes)` gives the text, or null for what is no UTF-8 or holds a null byte. A filter passes such bytes through.
- `respelledOver(text, stood, respell)` keeps each line that `stood` holds already. A filter that respells every line can change a line of `decisions.md` that the head holds raw, and such a change beside a mark makes an inspection lapse. A filter's clean side knows no head, so phase 9 decides whether that matters for a crafter's commit, which is read by a round after it.
- `searchedFor(machineFolders(folder, env))` gives the fixed texts for a `git grep`, one of which stands in every text the rule changes.
- **S45 is still to build.** `stage-commit.ts#commitSwept` writes the file on the disk where the head's text names a folder or the commit names the path. Once a filter stands, the head holds H5's spelling and the disk the session's, and the stage's commit does not name that file, so neither holds. `git status` outside the filter then lists the file as changed.
- `git cat-file`, `git grep … HEAD` and `git hash-object --stdin` with no path pass every filter by, so the sweep reads and writes the same bytes once a filter stands.
- `session-commits.ts` exists since #2037, with `committedEdits`. The frame names it as the module phase 9 makes. What phase 9 adds there joins that module.

### Choices taken from a `left to the build` row

- **Where the texts are rewritten: at three places, each for its own reason.** Judged against S26, S27 and S29.
  - A session's answer is respelled before it is read (`daemon-chain-stage.ts`, and `chain-command-left.ts` for a pane), so the store, the record and every later comparison hold one text.
  - `stage-commit.ts#commitRecords` respells each text, the plan with its Status cell and the change of `decisions.md` before the commit is kept, so the kept commit says what the head will hold and a cut commit is known again (S29).
  - `worktree-stands.ts#commitPaths` respells each record it names before `git add`, which covers the files a session left and every caller that writes a record another way.
- **How the rule reaches a filter** stands above.

### Gaps of the frame, filled

- **A line the head already holds stays as it is, until the commit of a stage whose session may write.** S26 asks for H5's spelling in each commit, and S27 that an inspection binds as before. A commit that adds a mark to `decisions.md` and changes another line of it makes the inspection lapse (`left-steps.ts`). So a commit of a round, an inspection, a word or a mark respells what it adds alone. After a writing stage no inspection stands, and the whole directory is respelled. `test/machine-paths-commit.test.ts` holds that an inspection still stands over such a record of an earlier build. Judged against S26 and S27.
- **The head's other files are corrected through the index, and the disk after the commit stands.** So a commit git refuses leaves no change in the worktree that a later stage would take for a draft. Judged against S26.
- **A failed stage's commit sweeps too**, where the failed stage's role may write and the failure is committed at all. Judged against S26, whose "a stage whose session may write" names no outcome.
- **The settler's judgment commit follows the rule for the records it takes** (`release-settle-worktree.ts#judgmentCommit`). The frame's item 10 speaks of a commit that holds records, and this one does. Judged against *Scope* 10.
- **These keep their bytes**: the setup of the records, their move from an earlier form, an adoption, and the person's own save and commit. A person reads each whole before confirming it, and the commit must hold what was read. Judged against S26's "a stage, a file a framer or a crafter left, or a word of the person's".
- **A folder is met only where a path begins with it, and a home directly below the disk's top, such as `/root`, not after a side's letter of a diff**, and its project form is not respelled. `/app` as a home would otherwise change `a/app/page.ts`. What stands before a path, and what the rule still leaves, is the comment of `machine-paths.ts#begins`. Judged against S28.

### What the tree holds otherwise than the frame

- #2256 is in the base: `record-lines.ts` holds how a record's lines are read, and `inspection-runs.ts` how an inspection is found. Both read places from the repository's top as the readers before them did, so S27 needed no change there.
- A review's `location:` that opens with `/` was refused by the reader. It now reads, since the answer is respelled first. The frame does not name this.
- The *Rule changes* row on a commit of records names a session's commit too. The paragraph in `docs/architecture.md` and `docs/architecture.ko.md`, *Records are committed to the repository*, states it for Owlery's commits alone and says that a crafter's own commit still holds what the crafter wrote. Phase 9 rewrites that sentence.
- `origin/fix/2201-no-program-of-a-worktree-starts-unread` changes none of this phase's sources. It changes `docs/architecture.md` and `docs/architecture.ko.md` in other paragraphs.

### Runs

On the real path, the built chain command (`node build.mjs <scratch>`, then Electron's Node on `chain.js`) ran `start`, a round and a fix pass in a scratch repository under a made-up home, with the system's `git`. The round's place and evidence, the pass's answer, its step and a file its session had committed itself named the home and the repository. At the end `git grep -F` over `agentory` at `HEAD` for both exited 1 with no line, `git status --porcelain` printed nothing, and the session's own commit still held the home. `test/machine-paths-commit.test.ts` does the same from the sources.

In `apps/desktop`, `pnpm run test <files>`, three files a run, passed for these 85 files of `test/`, which hold the cases on the commits of records, on what is kept of them and on their readers: `added-sentences`, `build-stages`, `chain-build`, `chain-build-cut`, `chain-command`, `chain-command-comments`, `chain-command-inspection-reads`, `chain-command-left`, `chain-command-loose-records`, `chain-command-memo`, `chain-command-reversals`, `chain-command-route`, `chain-command-ruling`, `chain-command-shared-commits`, `chain-command-stages`, `chain-failed-questions`, `chain-frame`, `chain-frame-cut`, `chain-gate`, `chain-inspection`, `chain-judgments`, `chain-judgments-route`, `chain-machine-paths`, `chain-merge-cut`, `chain-route-change`, `chain-session-commits`, `chain-session-records`, `chain-stage-cut`, `chain-stage-refused`, `chain-start`, `chain-word-during-build`, `citations`, `closing-commits`, `comment-stages`, `commit-reads`, `cut-commit`, `cut-reversals`, `cut-session-records`, `cut-stage-files`, `daemon-carry`, `daemon-late-reversals`, `daemon-merge-pass`, `daemon-reads-build-commits`, `daemon-reads-records`, `daemon-record-reads`, `daemon-release-settle-judgment`, `daemon-route-commit`, `daemon-route-commit-asked`, `daemon-route-commit-panes`, `daemon-settle`, `daemon-wait-word`, `daemon-word`, `daemon-word-panes`, `daemon-word-questions`, `decision-carry-checkout`, `decision-record`, `file-sizes`, `frame-answers`, `frame-batch`, `gate-failure-pass`, `gate-failure-stages`, `git-hooks`, `git-past-settings`, `git-programs`, `git-remote-programs`, `ignored-reads`, `kept-row-act`, `layers`, `left-steps`, `machine-paths`, `machine-paths-commit`, `machine-paths-readers`, `merge-pass-stages`, `planted-gitlinks`, `pr-check-records`, `pr-check-shared-commits`, `record-writer`, `release-settle-worktree`, `respelled-records`, `round-commits`, `session-commits`, `session-record`, `stage-commit-kept`, `stages-before-build`, `worktree-stands`. 29 of them ran before the last two changes of the sources, and not again after: `textOfBytes` moved into `machine-paths.ts` with no change, and the rows of `trail/refusals.md`, which hold no path, are no longer respelled before the write. `pnpm run typecheck` and, from the top, `node scripts/documents-check.mjs` exited 0. Each other file that starts a daemon is left to the broad gate.

Each mutation run took its cases at the commit before it and printed, as its last line or its verdict:

```
agentic mutate apps/desktop/src/daemon/machine-paths.ts (14 breaks) --tests "pnpm --dir apps/desktop run test test/machine-paths.test.ts --bail 1"
agentic mutate: 14 mutants, 11 red, 3 SURVIVED, 0 with no verdict (30.5s)
the 3, after three cases more:
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.3s)

agentic mutate apps/desktop/src/daemon/respelled-records.ts (8 breaks) --tests "… test/respelled-records.test.ts --bail 1"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (39.9s)

agentic mutate apps/desktop/src/daemon/stage-commit.ts (6 breaks) --tests "… test/machine-paths-commit.test.ts test/respelled-records.test.ts test/chain-machine-paths.test.ts"
agentic mutate: 6 mutants, 4 red, 2 SURVIVED, 0 with no verdict (98.6s)
the 2, after one case more:
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (15.0s)

agentic mutate apps/desktop/src/daemon/cut-commit.ts (2 breaks) --tests "… test/chain-machine-paths.test.ts -t S29"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (40.5s)
the 1, after a line more in test/cut-commit.test.ts:
red: the cases failed against the mutation (exit 1) (58.7s)

agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts (2 breaks) --tests "… test/chain-machine-paths.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (70.0s)

agentic mutate apps/desktop/src/daemon/build-stages.ts (2 breaks) --tests "… test/chain-machine-paths.test.ts -t once"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (41.3s)
```

One break each, the rule taken out of the place, printed `red: the cases failed against the mutation (exit 1)`: `worktree-stands.ts#commitPaths`, `decision-record.ts#writeRecord` and `record-in-checkout.ts#commitRecord` over `test/respelled-records.test.ts`; `chain-command-left.ts` over `test/machine-paths-commit.test.ts`; `release-settle-worktree.ts` over `test/release-settle-worktree.test.ts`; `merge-pass-stages.ts` over `test/merge-pass-stages.test.ts`; the questions of `build-stages.ts` over `test/build-stages.test.ts`; `comment-stages.ts`, `gate-failure-stages.ts` and `stages-before-build.ts` over `test/chain-machine-paths.test.ts`; `daemon-route.ts` over `test/daemon-route-commit.test.ts`; `daemon-wait-word.ts` over `test/daemon-wait-word.test.ts`.

Cases that drive another program:

- `apps/desktop/test/chain-machine-paths.test.ts` "name no folder of the machine once the stage $is is committed": the reads at lines 110 to 114 stand on the chain at rest, shown reached by `ended` at line 109
- `apps/desktop/test/chain-machine-paths.test.ts` "name none in the commit of what a build left that failed": the reads at lines 121 and 122 stand on the chain stopped, shown reached by `chain(1, "stopped")` at line 120
- `apps/desktop/test/chain-machine-paths.test.ts` "name none where the daemon's end cut the commit": the reads at lines 127 to 130 stand on the first daemon closed after the stop, shown reached by `chain(1, "stopped")` and `close()` inside `cutAt` at line 126; the start at line 132 stands on the next daemon's first lists, shown reached by `next()` at line 131; the reads at lines 134 to 137 stand on the chain at rest, shown reached by `ended` at line 133
- `apps/desktop/test/daemon-route-commit.test.ts` "writes `routing.md` back as it stood where the commit fails": the change at line 118 stands on the daemon's list of work items, shown reached by `withStoredWorkItems` at line 110; the reads at lines 128 to 130 stand on a try held before it writes, shown reached by `waiting()` at line 127; the reads at lines 134 and 135 stand on the commit made, shown reached by the count of commits at line 133
- `apps/desktop/test/daemon-wait-word.test.ts` "leaves both files as they stood where git refuses the commit": the word at line 168 stands on the chain that waits, shown reached by `waiting` at line 162; the reads at line 169 stand on the refusal answered, shown reached by the answer awaited at line 168; the reads at lines 171 and 172 stand on the word done, shown reached by the answer awaited at line 170
- none in `apps/desktop/test/machine-paths.test.ts`, `apps/desktop/test/machine-paths-readers.test.ts`: functions on a text; `apps/desktop/test/respelled-records.test.ts`, `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/merge-pass-stages.test.ts`, `apps/desktop/test/release-settle-worktree.test.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/machine-paths-commit.test.ts`: functions of the daemon's and of the chain command's in the case's own process, and git commands that end before the case reads on
