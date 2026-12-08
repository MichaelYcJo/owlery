# Design: the daemon `pty` cases move to the lightest layer that shows them (#1011, work item (3))

## Grounding

The tree as read at `a248be1a`, whose `apps/`, `scripts/`, `docs/` and `.github/` are those of `bbacdfcd`, the tip of `origin/release/v0.5.0` on 2026-12-07.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | A file names the lightest layer its cases need, and each layer's guard refuses what a heavier layer may start. The `pty` layer is the lightest that may start a `Daemon`, so a case of this work that starts one keeps `// layer: pty` (Scope *Out*). Scope item 7 stands on it. |
| `docs/testing.md` *A case that only reads an input is a call* | A case whose fact is how the daemon reads an input is a call, and one case end to end stays for each arm. Scope items 2 and 3 and the `removed` rows of G9 stand on it. |
| `docs/testing.md` *One world per file* | A file builds its world once and each case takes a copy. Scope item 5 stands on it. |
| `docs/testing.md` *Waits* | A case waits for a fact and not for time. Scope item 4 stands on it: a case that waits out an interval of the daemon's which it does not assert waits for time. |
| `docs/testing.md` *The budget* | A file's time alone is the narrower reading a phase uses to compare one file before and after a change, and it meets no budget. H2 and each phase's *Verified by* cell stand on it. |
| `docs/testing.md` *The runs of a work item* | A phase runs the files its change touches, a role session leaves the files its sandbox refuses to the broad gate, and a whole run is taken in the broad gate and in `check` alone. Each phase's *Verified by* cell stands on it. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A test file past the guide of 800 lines is named to review, and one past 1,000 fails. Scope item 7 stands on it: a file whose cases part by layer parts into files that each hold one subject. |
| `CLAUDE.md` *Framing and research* | The part headed *What the daemon could do beyond the issue*. |
| `agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/design.md` *Scope*, *Data & interfaces* H3 and *Rule changes*, and `frame/plan.md` *Alternatives considered*, read at `f132e369` on `origin/test/1011-the-suite-tests-nearly-everything-through-a-running-daemon-or-app`, and the same `frame/design.md` in the release branch after work item (1)'s merge (G14) | Work item (1) defines the three sorts and the form of a file's sorting record, gives this work item every `pty` file that is not the chain's, each of #1008's clears where its file is rewritten, and the decision on a layer for a case that starts a `Daemon` and no pane. H1 and Scope items 1 and 9 stand on it. The layer is #1020's to build (Scope *Out*). |

**G1. The files and their times (executed).** `grep -l '^// layer: pty' apps/desktop/test/*.test.ts` less the names that open `chain-` gave the sixty files of G7. Their times and case counts are those of work item (1)'s whole run of 2026-12-07 at `be1a7b69`, its G1, read from that framer's per-file list. In that run the sixty files took 793.5 s of file time. The cases that took 2 s or more held 410.3 s of it, the cases of 0.3 s to 2 s held 317.7 s, and a case under 0.3 s is counted at 0 in every figure below, as that run's list holds no time for it.

**G2. Most of these cases are a subject's wiring, and the decisions already have light files (read).** `apps/desktop/src/daemon/daemon.ts#Daemon` wires the subjects, and `apps/desktop/src/daemon/daemon-handlers.ts#handlerTable` gives each kind of message to one method of one subject. The readers and the decisions those methods call stand in modules of their own, and a `logic` or `process` file stands along most of them, `word-tries.test.ts`, `worktree-stands.test.ts`, `machine.test.ts`, `inspection-state.test.ts`, `branch-since-base.test.ts` and `decision-record-text.test.ts` among them. So the share of `function now` is small, and it is of two kinds: a case that starts no daemon and stands in a `pty` file, and a daemon case whose decision a standalone unit holds.

**G3. Where the seconds stand (executed and read).** A pane's start took 22 ms and a daemon's start about 55 ms in work item (1)'s scan, so neither holds the seconds. They stand in three places. A case waits out an interval of the daemon's that it does not assert: `apps/desktop/test/daemon-run.ts#parkedByHand` writes a record by hand and waits for the inbox that lists it, which the daemon sends at its next read of the records, every 3,000 ms by default (`apps/desktop/src/daemon/daemon-reads.ts`, `commitPollMs`). A case builds a repository and a work item of its own, through `daemon-run.ts#withWorkItems`, which opens a shell pane for each work item it creates, or through `temporaryRepository`. And a case runs git, `gh`'s stand-in, a chain's stages or the Python pull request check, whose seconds are the effects the case is about.

**G4. A helper that asks the read halves two files (executed).** In a `git clone --no-local` of this worktree under the scratch folder, with the install of another worktree of the same lockfile linked in, each file ran alone through `node scripts/test-in-electron.mjs test/<file>`, once as it stands and once with one change: `parkedByHand` sends a `readLists` before it waits. The 1-minute load from `sysctl -n vm.loadavg` stood between 2.8 and 3.3 at each run but the first, which started at 13.3.

| File | As it stands, s | With the helper asking the read, s | Ratio | Cases passed |
|---|---|---|---|---|
| `apps/desktop/test/daemon-word-questions.test.ts` | 23.5 | 8.5 | 0.36 | each, in both runs |
| `apps/desktop/test/daemon-word.test.ts` | 53.7 | 27.0 | 0.50 | each, in both runs |

In `daemon-word.test.ts` each of the seven rows of the case that refuses a word in a worktree that takes no commit took 3.2 s as it stands and 0.33 s after.

**G5, G6, G11 and G12 moved to #1020.** They grounded the layer `daemon`: that a project whose node-pty resolves to the guard runs a daemon and refuses a pane, what lists the layers, which of the chain's `pty` files start no pane, and the rule changes against work item (1)'s documents. They stand in this file at `f55e7318`, the frame before this fold.

**G7. The time each file is expected to take (executed and read).** *Out by a call* is the G1 time of the cases G9 sorts `function now` that leave the daemon, with the share of an `.each` case's time that its rows but one took. *Out by a wait* is G4's measured ratio applied to the file's G1 time for the two files measured, and 3.0 s for each call of `parkedByHand` in the two other files that call it, which is an estimate from the read of G3 and not a measurement. The other files' kept cases are read for their waits in phase 2 (Scope item 4), and no figure is stated for them here.

| File | Cases | G1, s | Out by a call, s | Out by a wait, s | Expected, s | Ratio | Layers its cases stand in |
|---|---|---|---|---|---|---|---|
| `apps/desktop/test/pr-check-gate.test.ts` | 12 | 67.8 | 0.0 | 0.0 | 67.8 | 1.00 | process |
| `apps/desktop/test/pr-check.test.ts` | 33 | 62.6 | 0.0 | 0.0 | 62.6 | 1.00 | daemon, process |
| `apps/desktop/test/daemon-word.test.ts` | 29 | 62.2 | 18.2 | 21.1 | 22.8 | 0.37 | daemon, pty |
| `apps/desktop/test/daemon-open-pull-request.test.ts` | 14 | 50.5 | 0.0 | 0.0 | 50.5 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-route-commit.test.ts` | 17 | 29.3 | 8.9 | 0.0 | 20.4 | 0.70 | daemon, pty |
| `apps/desktop/test/daemon-new-inspection.test.ts` | 6 | 27.9 | 0.0 | 0.0 | 27.9 | 1.00 | daemon |
| `apps/desktop/test/pr-check-post.test.ts` | 13 | 27.2 | 0.0 | 0.0 | 27.2 | 1.00 | process |
| `apps/desktop/test/daemon-reads-records.test.ts` | 14 | 26.3 | 2.5 | 0.0 | 23.8 | 0.90 | daemon, process, pty |
| `apps/desktop/test/daemon-word-questions.test.ts` | 11 | 26.2 | 0.0 | 16.7 | 9.5 | 0.36 | daemon |
| `apps/desktop/test/daemon-hand-git.test.ts` | 13 | 25.2 | 0.0 | 0.0 | 25.2 | 1.00 | daemon, pty |
| `apps/desktop/test/pr-check-body.test.ts` | 5 | 21.9 | 0.0 | 0.0 | 21.9 | 1.00 | daemon, process |
| `apps/desktop/test/gate.test.ts` | 21 | 19.1 | 2.4 | 0.0 | 16.7 | 0.87 | daemon, logic, process, pty |
| `apps/desktop/test/daemon-line-comments.test.ts` | 15 | 18.7 | 0.5 | 0.0 | 18.2 | 0.97 | daemon, logic |
| `apps/desktop/test/daemon-work-items-archive.test.ts` | 22 | 17.7 | 0.0 | 0.0 | 17.7 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-record-reads.test.ts` | 16 | 16.8 | 0.0 | 12.0 | 4.8 | 0.29 | daemon |
| `apps/desktop/test/daemon-panes-claude.test.ts` | 14 | 13.2 | 0.0 | 0.0 | 13.2 | 1.00 | pty |
| `apps/desktop/test/daemon-inbox.test.ts` | 25 | 12.4 | 0.0 | 0.0 | 12.4 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-creation-issues.test.ts` | 22 | 12.3 | 0.0 | 0.0 | 12.3 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon.test.ts` | 51 | 11.7 | 0.0 | 0.0 | 11.7 | 1.00 | daemon, logic, pty |
| `apps/desktop/test/daemon-archive.test.ts` | 16 | 11.2 | 0.0 | 0.0 | 11.2 | 1.00 | pty |
| `apps/desktop/test/daemon-panes-agent-state.test.ts` | 28 | 10.9 | 0.0 | 0.0 | 10.9 | 1.00 | daemon, logic, pty |
| `apps/desktop/test/daemon-creation.test.ts` | 27 | 10.5 | 0.0 | 3.0 | 7.5 | 0.71 | daemon, pty |
| `apps/desktop/test/daemon-adoptions.test.ts` | 9 | 10.3 | 0.0 | 0.0 | 10.3 | 1.00 | daemon |
| `apps/desktop/test/daemon-pull-request.test.ts` | 11 | 10.1 | 0.0 | 0.0 | 10.1 | 1.00 | daemon |
| `apps/desktop/test/heavy-run.test.ts` | 11 | 9.9 | 0.0 | 0.0 | 9.9 | 1.00 | daemon, process |
| `apps/desktop/test/pr-check-small-change.test.ts` | 5 | 9.7 | 0.0 | 0.0 | 9.7 | 1.00 | process |
| `apps/desktop/test/daemon-repositories.test.ts` | 22 | 9.5 | 0.0 | 0.0 | 9.5 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-work-items.test.ts` | 19 | 9.4 | 0.0 | 0.0 | 9.4 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-machine.test.ts` | 14 | 9.4 | 0.0 | 0.0 | 9.4 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-role-sessions.test.ts` | 25 | 9.2 | 0.0 | 0.0 | 9.2 | 1.00 | daemon |
| `apps/desktop/test/turn-bounds.test.ts` | 18 | 9.1 | 0.0 | 0.0 | 9.1 | 1.00 | logic, pty |
| `apps/desktop/test/daemon-machine-queue.test.ts` | 18 | 8.7 | 0.0 | 0.0 | 8.7 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-work-items-pane-stage.test.ts` | 11 | 8.6 | 0.0 | 0.0 | 8.6 | 1.00 | pty |
| `apps/desktop/test/daemon-route-work-item.test.ts` | 14 | 8.5 | 0.0 | 0.0 | 8.5 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-resume.test.ts` | 15 | 8.5 | 0.0 | 0.0 | 8.5 | 1.00 | pty |
| `apps/desktop/test/daemon-reads-branches.test.ts` | 20 | 8.5 | 0.6 | 0.0 | 7.9 | 0.93 | daemon, process |
| `apps/desktop/test/daemon-role-sessions-end.test.ts` | 14 | 7.9 | 0.0 | 0.0 | 7.9 | 1.00 | daemon |
| `apps/desktop/test/shot-links-stage.test.ts` | 1 | 7.5 | 0.0 | 0.0 | 7.5 | 1.00 | daemon |
| `apps/desktop/test/daemon-accounts.test.ts` | 16 | 6.5 | 0.0 | 0.0 | 6.5 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-panes-setup.test.ts` | 17 | 6.0 | 0.0 | 0.0 | 6.0 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-machine-awake.test.ts` | 17 | 5.6 | 0.0 | 0.0 | 5.6 | 1.00 | daemon, logic, pty |
| `apps/desktop/test/daemon-made-accounts.test.ts` | 14 | 5.2 | 0.0 | 0.0 | 5.2 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-repositories-records-place.test.ts` | 11 | 4.9 | 0.0 | 0.0 | 4.9 | 1.00 | daemon, pty |
| `apps/desktop/test/pull-request-send.test.ts` | 2 | 4.8 | 0.0 | 0.0 | 4.8 | 1.00 | daemon, logic |
| `apps/desktop/test/comment-stages.test.ts` | 3 | 4.6 | 0.9 | 0.0 | 3.7 | 0.80 | daemon, process |
| `apps/desktop/test/daemon-model-outcomes.test.ts` | 2 | 4.1 | 0.0 | 0.0 | 4.1 | 1.00 | daemon |
| `apps/desktop/test/daemon-role-sessions-grants.test.ts` | 11 | 4.0 | 1.5 | 0.0 | 2.6 | 0.64 | daemon, logic |
| `apps/desktop/test/daemon-role-sessions-ledger.test.ts` | 10 | 3.8 | 0.0 | 0.0 | 3.8 | 1.00 | daemon |
| `apps/desktop/test/daemon-conversations.test.ts` | 7 | 3.7 | 0.0 | 0.0 | 3.7 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-panes-sessions.test.ts` | 13 | 3.3 | 0.0 | 0.0 | 3.3 | 1.00 | logic, pty |
| `apps/desktop/test/daemon-reads-build-commits.test.ts` | 8 | 2.6 | 0.0 | 0.0 | 2.6 | 1.00 | daemon |
| `apps/desktop/test/daemon-diffs.test.ts` | 4 | 2.6 | 0.0 | 0.0 | 2.6 | 1.00 | daemon |
| `apps/desktop/test/daemon-shared-github.test.ts` | 6 | 1.8 | 0.0 | 0.0 | 1.8 | 1.00 | daemon |
| `apps/desktop/test/daemon-creation-ports.test.ts` | 4 | 1.3 | 0.0 | 0.0 | 1.3 | 1.00 | daemon, pty |
| `apps/desktop/test/daemon-reads-record-file.test.ts` | 2 | 1.2 | 0.0 | 0.0 | 1.2 | 1.00 | daemon |
| `apps/desktop/test/pty.test.ts` | 15 | 0.5 | 0.0 | 0.0 | 0.5 | 1.00 | logic, pty |
| `apps/desktop/test/claude-accounts.test.ts` | 5 | 0.1 | 0.0 | 0.0 | 0.1 | 1.00 | process |
| `apps/desktop/test/accounts.test.ts` | 21 | 0.1 | 0.0 | 0.0 | 0.1 | 1.00 | logic |
| `apps/desktop/test/pane-first-start.test.ts` | 2 | 0.0 | 0.0 | 0.0 | 0.0 | - | pty |
| `apps/desktop/test/pane-memory.test.ts` | 3 | 0.0 | 0.0 | 0.0 | 0.0 | - | pty |
| The sixty files | 844 | 793.5 | 35.6 | 52.8 | 705.2 | 0.89 | |

The sixty files are expected at 705 s of file time, 0.89 of 794 s. What stays is where the seconds are the case's own effects or wait for the split: the five `pr-check` files hold 189.2 s of git histories and runs of the Python check, the `after a split` cases of G8 hold 104.1 s, and `daemon-open-pull-request.test.ts` and `daemon-new-inspection.test.ts` hold 78.4 s of chain stages run to their rest. The rows of the three files Scope's *Out* gives to #1020 are that issue's expectation, and phases 1 and 2 change the other files.

**G8. The units the `after a split` cases wait on (read).** Each row is a subject whose method holds a decision between its reads and its effects. The cases stay where they stand until work item (4) splits the unit, in their `pty` files, and H1 sorts those that read no pane into `daemon` for #1020.

| Unit | Cases | Their G1 time, s | Files |
|---|---|---|---|
| `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | 20 | 30.8 | `daemon-record-reads.test.ts`, `daemon-word-questions.test.ts`, `daemon-word.test.ts` |
| `apps/desktop/src/daemon/daemon-route.ts#RouteSubject` | 14 | 18.0 | `daemon-route-work-item.test.ts`, `daemon-route-commit.test.ts` |
| `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject` | 6 | 11.0 | `daemon-open-pull-request.test.ts` |
| `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | 7 | 7.5 | `daemon-hand-git.test.ts` |
| `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject` | 4 | 4.8 | `daemon-reads-records.test.ts` |
| `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject` | 8 | 4.3 | `daemon-work-items.test.ts`, `daemon-work-items-archive.test.ts`, `daemon-word.test.ts` |
| `apps/desktop/src/daemon/daemon-adoptions.ts#AdoptionsSubject` | 2 | 4.2 | `daemon-adoptions.test.ts` |
| `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject` | 7 | 4.1 | `daemon-resume.test.ts` |
| `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject` | 3 | 3.7 | `daemon-new-inspection.test.ts`, `daemon-route-work-item.test.ts` |
| `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject` | 4 | 2.7 | `daemon-line-comments.test.ts` |
| `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject` | 14 | 2.3 | `daemon-creation-issues.test.ts`, `daemon-creation.test.ts`, `daemon-route-work-item.test.ts` |
| `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject` | 3 | 2.1 | `daemon-accounts.test.ts`, `daemon-made-accounts.test.ts` |
| `apps/desktop/src/daemon/daemon-archive.ts#ArchiveSubject` | 2 | 1.6 | `daemon-archive.test.ts`, `daemon-work-items-archive.test.ts` |
| `apps/desktop/src/daemon/daemon-record.ts#RecordSubject` | 5 | 1.6 | `daemon-record-reads.test.ts` |
| `apps/desktop/src/daemon/daemon-conversations.ts#ConversationsSubject` | 2 | 1.6 | `daemon-conversations.test.ts` |
| `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject` | 5 | 1.4 | `daemon-role-sessions-ledger.test.ts`, `daemon-role-sessions.test.ts`, `daemon-role-sessions-grants.test.ts` |
| `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject` | 2 | 0.9 | `daemon-inbox.test.ts`, `daemon-panes-setup.test.ts` |
| `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject` | 7 | 0.8 | `daemon-repositories-records-place.test.ts`, `daemon-repositories.test.ts`, `daemon-route-work-item.test.ts`, `daemon-work-items.test.ts` |
| `apps/desktop/src/daemon/daemon-diffs.ts#DiffsSubject` | 1 | 0.7 | `daemon-diffs.test.ts` |
| `apps/desktop/src/daemon/daemon-machine.ts#MachineSubject` | 1 | 0.0 | `daemon-machine-awake.test.ts` |
| `apps/desktop/src/daemon/daemon-shared-github.ts#SharedGitHubSubject` | 1 | 0.0 | `daemon-shared-github.test.ts` |

**G9. The sort, case by case (read).** Each file's cases are sorted in the form of H1. The sort was made from each case's title, the messages it sends, the helpers and the daemon's methods it calls, the source units its file imports and its G1 time, for every case, and from the case's body for the cases of G2's second kind, the slowest cases of G3 and the cases whose signature left the sort open. It is a frame's sort: Scope item 1 names the cases a phase sorts again by their bodies, and the phase's record stands over these rows. A case whose signature left the layer open is sorted into `pty`. `(each)` marks a case that runs once for each row of a table. In `Stands in`, `daemon` is the value H1 defines: a case that starts a `Daemon` and no pane.

`apps/desktop/test/accounts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| takes the session's own first, then its work | function now | logic | `apps/desktop/src/shared/protocol-accounts.ts#accountFor` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| takes System default where it is set nearer, | function now | logic | `apps/desktop/src/shared/protocol-accounts.ts#accountFor` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| reads a work item and a repository of | function now | logic | `apps/desktop/src/shared/protocol-accounts.ts#accountFor` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| adds an account the person hands over by | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| makes nothing in a folder handed over and | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| refuses with a sentence a path that is | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| names System default the default until another is | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| renames an account, keeps the name without the | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| keeps the accounts and the default in accounts.json | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| gives no id twice, and reads a file | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| reads a default that names no account it | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| reads an account as made only where its | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| keeps the accounts in memory alone where it | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| makes the folder of an account whose first | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| turns a folder whose first sign-in has not | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| reads under adding only an id that is | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| gives an added account whose name another account | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| keeps the agent's last word on an account's | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| keeps the last limit value of each window | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| gives a refresh the folder accounts/refresh of the | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |
| removes an account with the folder it made, | function now | logic | `apps/desktop/src/daemon/accounts.ts#AccountStore` | A call already; it stands in `apps/desktop/test/accounts.test.ts`, whose layer becomes `logic`. |

`apps/desktop/test/claude-accounts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| links into an account's folder each listed name | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |
| carries the person's first-start mark into an account's | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |
| answers where a config folder keeps its conversations | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |
| reads the CLI's word on a login from | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |
| signs a folder in by a pane's command, | function now | process | `apps/desktop/src/daemon/adapters/claude-accounts.ts#claudeLogins` | A call already; it stands in `apps/desktop/test/claude-accounts.test.ts`, whose layer becomes `process`. |

`apps/desktop/test/daemon-accounts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| launches each work item's session with the folder | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes the session's own account, then the work | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| carries the accounts and the default in `ready`, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses with a sentence a folder that is | after a split | daemon | `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject.addAccount` | The decision stands in the subject between its reads and its effects. |
| gives the folder only to an adapter that | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends with each account the real path of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends the accounts again once the adapter's lookup | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| renames an account at a request, answers before | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| launches a pane under the session's own account, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| launches a pane of a kind that declares | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| clears at its start a repository's and a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts on the press one session under the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| says where the CLI handed over no value, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives a folder Owlery made its missing names | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses with its reason, and starts nothing, a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the values every headless session of an | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/comment-stages.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| hands one crafter every open comment of the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stops where the pass leaves a comment with | function now | process | `apps/desktop/src/daemon/comment-stages.ts#recordComments` | A call holds it; it moves to a file of `process` along the unit's module. |
| rests on the hold of its request, with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-adoptions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists a source by its address at the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| notes on each entry of a listing whose | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| plans an adoption and writes nothing, then commits | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the repository's own files under the address | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses the second of two plans made at | after a split | daemon | `apps/desktop/src/daemon/daemon-adoptions.ts#AdoptionsSubject.adopt` | The decision stands in the subject between its reads and its effects. |
| writes, reads and changes the mode of nothing | after a split | daemon | `apps/desktop/src/daemon/daemon-adoptions.ts#AdoptionsSubject.adopt` | The decision stands in the subject between its reads and its effects. |
| writes back and removes nothing through a link | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes its paths out of the index, removes | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| ends the git of a source's read at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-creation-issues.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists the open issues and reads one, and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| ends at its close a creation's read of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| searches the open issues for the words a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts each pane of a work item made | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| judges, right after a creation from an issue | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes the batch in the commit of the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| stops the judgment run after a creation from | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the subject between its reads and its effects. |
| judges the route alone after a creation from | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives the judgment of the route, from a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| runs no stage after a creation from an | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits, for a creation from an issue, the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses an issue that is no whole number | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.readIssue` | The decision stands in the subject between its reads and its effects. |
| says that no gh stands on the login | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a creation from an issue where the | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the subject between its reads and its effects. |
| undoes a creation from an issue whose commit | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| undoes a creation from an issue whose branch's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| hands over two issues in one creation: two | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| hands over one issue where the creation says | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes out, as a hand-over gives a work | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| undoes a hand-over of two issues whose second | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes issue.md and the record of its batch, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes no batch at the creation on a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-conversations.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists each conversation a kept account's folder keeps | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers no conversation where the adapter lists none | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts a new Claude Code pane of the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| brings a conversation in under the first account | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads an adapter that cannot say whether a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses a bring-in whose account was removed while | after a split | daemon | `apps/desktop/src/daemon/daemon-conversations.ts#ConversationsSubject.bringIn` | The decision stands in the subject between its reads and its effects. |
| refuses, with a sentence and nothing started, a | after a split | daemon | `apps/desktop/src/daemon/daemon-conversations.ts#ConversationsSubject.bringIn` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-archive.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| archives over the daemon's WebSocket with the folder | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses an archive that removes the folder, with | after a split | pty | `apps/desktop/src/daemon/daemon-archive.ts#ArchiveSubject.archiveWorkItem` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| leaves a work item as it was, its | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names a running chain in the plan, refuses | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| never gives a new work item the path | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| restores once at two restores sent at once: | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names in a delete's loss each file and | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves the store of a removed folder on | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names in the loss of a work item | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives a store whose manifest names a listed work item's id and another | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives a store whose manifest names a listed work item's id and worktree | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists, after its start, a work item whose | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| listens before it ends a removal its predecessor's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| frees the block of a work item whose | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives no block at the daemon's start to | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| restores a work item holding no block where | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/daemon-hand-git.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stages one hunk of two and answers `indexChanged`, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a path the ignore rules name, a | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the subject between its reads and its effects. |
| refuses staging and unstaging while a live pane | after a split | pty | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| refuses staging while the work item's chain runs, | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the subject between its reads and its effects. |
| refuses staging in a work item whose folder | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the subject between its reads and its effects. |
| runs two acts of one worktree one at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits the first of two hunks staged through | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| pushes the branch to the clone's remote and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a commit of an index that holds | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the subject between its reads and its effects. |
| refuses a commit while a pane of the | after a split | pty | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| refuses a commit of an empty message and | after a split | daemon | `apps/desktop/src/daemon/daemon-hand-git.ts#HandGitSubject` | The decision stands in the subject between its reads and its effects. |
| ends git where the daemon closes during a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps a cleared work item cleared where an | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-creation-ports.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives a work item the pool's first block | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives each work item of a repositories.json an | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| makes a work item where every block is | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives no work item a block at the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-diffs.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| answers each source's files over the socket: the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the view's list again where the base | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses in its own words a work item | after a split | daemon | `apps/desktop/src/daemon/daemon-diffs.ts#DiffsSubject.readDiffFile` | The decision stands in the subject between its reads and its effects. |
| waits at its close for a read of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-creation.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| creates a work item and opens a pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| carries only the fields the protocol names, none | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives a second work item of the same | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names a work item nobody named with one | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts a work item at the base its | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers a creation whose base is none of | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| checks out a local branch a creation names | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names in a plan each branch a worktree | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| answers a plan with the branch and the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists in a plan the local branches, the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a plan in a folder outside any | after a split | daemon | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.planWorkItem` | The decision stands in the subject between its reads and its effects. |
| answers a plan while a creation is still | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers a folder outside any git repository with | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| answers a creation whose fields are not the | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| lists after a restart the work items made | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts a pane in the worktree of the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses a start that names no work item | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| starts a pane on the latest conversation where | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| asks the command of a pane to continue | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers a start that asks a kind that | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| answers a start that names a work item | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| answers a start in a work item whose | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| answers a fetch of a remote's branch with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| cuts a creation soon after a fetch where | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| has a creation join the fetch of its | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves no fetch under way once the daemon | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks no remote for a plan | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-machine-awake.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| says in `ready` that the choice is `working` | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| holds once when a pane's agent begins to | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| (each) keeps the hold while one of two panes | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| (each) holds while a headless session works, with no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| holds under `always` with no session, tells every | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| releases the hold of a working pane when | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tells every client of a choice that leaves | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| holds from its start, and says so in | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| (each) reads a file that holds %s as the | function now | logic | `apps/desktop/src/daemon/keep-awake.ts#KeepAwakeStore` | A call holds it; it moves to a file of `logic` along the unit's module. |
| tells no client and writes no file for | after a split | daemon | `apps/desktop/src/daemon/daemon-machine.ts#MachineSubject.takeKeepAwake` | The decision stands in the subject between its reads and its effects. |
| tells every client when the hold ends by | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| holds nothing, and tells no client of a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| takes no loss of a hold it released | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| holds the display too and wakes it once | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| holds nothing once it closed, though its choice | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends no `keepAwake` in `ready`, and takes no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stays up and keeps the choice where its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-line-comments.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| adds a comment on a line and on | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps a removed line that starts or ends | function now | logic | `apps/desktop/src/daemon/daemon-line-comments.ts#spanLines` | A call holds it; it moves to a file of `logic` along the unit's module. |
| tells every window that a work item's comments | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends three comments on two files as one | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits the batch of a work item the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a send with the daemon's sentence and | after a split | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject.readLineComments` | The decision stands in the subject between its reads and its effects. |
| refuses a send while the work item's chain | after a split | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject.sendLineComments` | The decision stands in the subject between its reads and its effects. |
| commits a send that waits in the worktree's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads what runs again in the worktree's turn, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a send of a work item on | after a split | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject.sendLineComments` | The decision stands in the subject between its reads and its effects. |
| refuses a send where the work item's workflow | after a split | daemon | `apps/desktop/src/daemon/daemon-line-comments.ts#LineCommentsSubject.sendLineComments` | The decision stands in the subject between its reads and its effects. |
| takes a send and an edit of one | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps an archived work item's comments through its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes each drawn line from the span's start | function now | logic | `apps/desktop/src/daemon/daemon-line-comments.ts#spanLines` | A call holds it; it moves to a file of `logic` along the unit's module. |
| addresses a span on the new side, from | function now | logic | `apps/desktop/src/daemon/daemon-line-comments.ts#spanLines` | A call holds it; it moves to a file of `logic` along the unit's module. |

`apps/desktop/test/daemon-inbox.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| tells every client of a work item one | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers the client that asked before it sends | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a session that has exited as not | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| closes a pane: its process ends, and the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| closes a pane whose process has already ended, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names and colours a pane's tab at `setPane`, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a name at `setPane` without the white | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses at `setPane`, with its reason and setting | after a split | pty | `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject.setPane` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| reads no count while no client is connected, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the counts between two hellos at most | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends `ready` with the counts it holds where | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a `readLists` with the four lists in | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads git again for a `readLists` once the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| waits at its close for the read of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a `readLists` whose read throws with an | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| handles nothing of a client that left before | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives a client no look where no client | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps the time and both lists of the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| replaces the look with the one of a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tells a client of the look only in | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| handles what a client sends after its hello | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives after a restart the look taken before | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| stays up and holds the look where its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends every work item of `ready` and of | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives a work item whose chain runs a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/daemon-model-outcomes.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| appends one line, mode 0600, when the daemon | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes no line for a work item whose | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-machine-queue.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists a headless session started while the agents | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| opens a pane a person asks for at | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts a queued session when a place frees, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts a queued session where a person raises | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| ends a queued session at a stop and | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts a session while one place under the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| ends a work item's queued session before its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses to remove an account a queued session | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads the memory of a working headless session's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts a queued session where a measure raises | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| queues nothing where it is given no reader | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads once a minute the resident memory of | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tells the store at each reading which agents | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| measures a new work item's worktree with one | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| measures at its start each standing worktree that | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| waits at its close for the measure of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| ends at its close the measure of a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a plan with the free disk it | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-made-accounts.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| adds an account with no folder: the daemon | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| signs an account in in a pane of | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| removes an account Owlery made that settings name: | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a removal while a pane or a | after a split | pty | `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject.removeAccount` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| removes an account handed over by its folder | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| adds an account at one press with no | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| adds no account where the sign-in ends with | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the folder as the account Account <id>, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a second login to the same Claude | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names an account handed over by the email | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps an account handed over, and its folder, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| settles at its start each folder whose first | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| decides nothing of a folder the CLI is | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses every request that names a folder whose | after a split | pty | `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |

`apps/desktop/test/daemon-machine.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| sends in `ready` what it read of the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes a cap a person sets, tells every | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| follows the proposal again where a person sets | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| (each) refuses %s with a sentence, and changes, writes | function now | daemon | `apps/desktop/src/shared/machine.ts#capRefusal` | `apps/desktop/test/machine.test.ts` holds each refusal's sentence; one row stays as the refused arm end to end. |
| answers `done`, and tells and writes nothing, where | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps a cap in memory and stays up | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| counts a headless session while it works, and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the machine again at a `readMachine`, and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives as many heavy commands a turn at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps 256 characters of each pane's output for | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| moves the limit of every live pane's buffer | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers a `readHeavyRuns` with one row for each | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells every client the count of the agents | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends no `machine` in `ready` nor a disk | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-panes-claude.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| launches a Claude Code pane of a work item on | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names in the command of a Claude Code | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| launches a Claude Code pane of a work item whose worktree holds Owlery's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives a pane none of the pane variables | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| (each) launches a Claude Code pane of a work item whose worktree holds %s | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves every file under the person's Claude Code | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| changes a running Claude Code pane's account: ends | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tells a Claude Code pane of a work | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| drops the stage a changed pane's session told | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the name and the colour `setPane` gave | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses with its reason, and ends nothing, a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| drops on a changed pane what the old | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts no process for a change whose account | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses a change whose pane's process has not | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/daemon-new-inspection.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| refuses a press on a cleared inspection and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| runs no round after a small hand commit: | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a press on a lapsed inspection whose | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startInspection` | The decision stands in the subject between its reads and its effects. |
| runs a fix pass and a later round | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| offers a first inspection on a branch with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a first inspection on the direct route | after a split | daemon | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startInspection` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-panes-agent-state.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| offers in `ready` the kinds of pane it | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells a session's state as its agent's events | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends an inbox when the state changes, and | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a pane of a kind that reports | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a session that waits as waiting to | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| carries with a session's state the time it | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a Claude Code session whose turn ended | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves a working Claude Code session working at | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads no session log of a pane whose | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps 2000 characters of a state's text, and | function now | logic | `apps/desktop/src/daemon/daemon-text.ts#cutText` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps what the event that began a state | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a session whose agent asks a question | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps 2000 characters of a question's text, of | function now | logic | `apps/desktop/src/daemon/daemon-text.ts#cutText` | A call holds it; it moves to a file of `logic` along the unit's module. |
| lists a pane that sent no event in | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| (each) never calls a pane waiting by silence once | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| takes the waiting of a silent pane away | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the time of the silence, and neither | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a silent pane of a kind that | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| never calls a pane waiting whose process exited | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends nothing for the silence of a pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| calls no pane waiting after the daemon closed, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a Claude Code session whose tool call | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists a Claude Code session whose reply the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps an interrupted session waiting, from the interruption's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves a session working where its session log | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| watches a session log again at the next | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads no session log of a pane that | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads no session log after the daemon closed, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/daemon-open-pull-request.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| pushes a cleared head by its id and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| opens a ready pull request on a hotfix | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a head that holds no cleared inspection | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the subject between its reads and its effects. |
| ties the branch's one open pull request in | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses with the daemon's sentence and calls neither | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the subject between its reads and its effects. |
| refuses while the daemon's chain of the work | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the subject between its reads and its effects. |
| refuses while a stage of a pane's chain | after a split | pty | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| reads the inspection at the head again at | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the subject between its reads and its effects. |
| runs one press of a work item at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| has the watch read a pull request the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| has the watch rewrite the body of a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| has the watch try a failed rewrite of a head again only | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| has the watch try a failed rewrite of a head again once | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| has the watch rewrite no body where it | after a split | daemon | `apps/desktop/src/daemon/daemon-open-pull-request.ts#OpenPullRequestSubject.openAtRequest` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-reads-branches.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| shows a commit made in a work item's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks git for a branch's log and diff | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the branches of a repository's two work | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells every client how far a work item's branch is ahead of its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells every client how far a work item's branch is ahead of a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives a work item cut from no branch, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lists the 20 newest of a work item's | function now | process | `apps/desktop/src/daemon/branch-since-base.ts#branchCommits` | A call holds it; it moves to `apps/desktop/test/branch-since-base.test.ts`, or goes where that file holds each value it asserts. |
| gives a work item whose branch is gone | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells every client of a branch that is | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads a work item with no branch yet | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| makes the branch owlery/<slug of the title> at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| names the branch it makes after the worktree's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| numbers the branch it makes -2 where a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes up the branch its worktree's HEAD names, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| takes up the branch its worktree's HEAD names at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the base's hotfix prefix at the creation | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| makes no branch at the base commit of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| makes no branch while a rebase is under | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends no inbox while the counts stay as | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives a work item from before the base | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-panes-sessions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| starts a session and streams its output | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a session alive when its client leaves, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends a reconnecting client each line once: what | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends a session's output only to the clients | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends a client that detached no further output | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| forgets a session's kept output at a forget, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the modes a session's program set at | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| ends a session's output with the exit line, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| takes a size sent for a session whose | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tells every client when a session ends, and | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives each session's process the pane's id and | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| carries a hook as a neutral event, with | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| maps each Claude Code hook Owlery listens to, | function now | logic | `apps/desktop/src/daemon/agent-events.ts#agentEventFor` | A call holds it; it moves to `apps/desktop/test/agent-events.test.ts`, or goes where that file holds each value it asserts. |

`apps/desktop/test/daemon-pull-request.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads the pull request at a client's hello | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads again soon while GitHub's head is not | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lists a failed check with its address, and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads a merged and a closed pull request | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps what the last read gave where gh | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| says where no gh stands on the PATH | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| calls gh for no work item while no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the pull request again at a `readLists` | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a `readLists` once `listsWaitMs` has passed where | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the pull request again after the read | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| ends at its close the watch's call of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-panes-setup.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| copies the included ignored paths and runs the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| records a command that exits with another code | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| records a command whose process a signal ended | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| runs the command though an included path failed | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| runs the setup's command with the work item's block in | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| runs the setup's command with the work item's block where | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives a work item in a repository that | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| runs at a creation no command but the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| records a setup whose pane the person closed, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a setup running while its command runs, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves a setup that runs as the daemon | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names after a restart no pane of the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| runs the setup again at a person's request: | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses to run the setup again while its | after a split | pty | `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject.runSetup` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| records a setup whose pane could not start | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts no setup pane where an archive of | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names in a plan the command .worktreesetup holds, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-record-reads.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| writes a decision into the record of one | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes what was decided, its grounds and who | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the subject between its reads and its effects. |
| writes nothing and tells no client for a | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the subject between its reads and its effects. |
| reads the record as the store: a second | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends a fence that opens like an `iadd` | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the subject between its reads and its effects. |
| sends a `route` block of the routing that | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the subject between its reads and its effects. |
| reverses a decision at a `reverseDecision`: the block | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends each decision as its block stands: an | after a split | daemon | `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.decided` | The decision stands in the subject between its reads and its effects. |
| keeps each block's time as its own: a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lists an archived work item under `archived` with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| leaves `record-times.json` at its start as it stood, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stays up where a record cannot be read | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads a record that is a link as | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the subject between its reads and its effects. |
| sends a work item whose worktree holds no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the records of a work item's directory | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the issue from issue.md of a work | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-reads-build-commits.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| counts none of a hand-over's two commits before | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| counts a commit of code beside the records', | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives every commit where the worktree holds no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the count with no git process where | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends the count of a head that moved | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells every client at once of a count | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives a null count where git cannot give | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives a null count, and not the count | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-reads-records.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| sends the head as reviewed, with the route | function now | removed | `apps/desktop/src/daemon/inspection-state.ts#workItemInspection` | `apps/desktop/test/inspection-state.test.ts` holds a head whose routing takes no inspection as reviewed; the daemon's read of a head that moved stays in the file's cases of a lapse within the read interval. |
| sends the route left to the orchestrator with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lapses a cleared work item within the read | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lapses a cleared work item when the branch | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends the commits the records at the head | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends a lapsed inspection's sentence cut at 2000 | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject` | The decision stands in the subject between its reads and its effects. |
| sends a work item with no `inspection` until | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends no inspection for a work item whose | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends `took` at the head that merged another | function now | process | `apps/desktop/src/daemon/chain/standing.ts#whyTookUnmerged` | A call holds it; it moves to a file of `process` along the unit's module. |
| still names the merge where the stored base | function now | process | `apps/desktop/src/daemon/chain/standing.ts#whyTookUnmerged` | A call holds it; it moves to a file of `process` along the unit's module. |
| answers a `readBackRecords` with what the records of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a `readBackRecords` of a work item with | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBackRecords` | The decision stands in the subject between its reads and its effects. |
| names the commit that lapsed an inspection, read | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBackRecords` | The decision stands in the subject between its reads and its effects. |
| sends each earlier inspection the head's records hold, | after a split | daemon | `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBackRecords` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-reads-record-file.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| answers a `readRecordFile` with the text the branch's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads no record's text for a `readRecordFile` whose | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-resume.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| keeps the conversation a pane's own hook command | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| takes a pane's conversation from its own events | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| offers a resume on a pane whose process | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| names a gone place and offers no resume, | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| names in the pane, at the refusal of | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses a resume where a pane of the | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| refuses a resume whose account was removed while | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| starts one process on a conversation: it refuses | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| refuses a resume, saying it cannot tell whether | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| refuses a resume of a pane the daemon | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| takes a pane's record out at its close, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a pane's record at an archive that | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| takes out, as a creation gives a work | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists no pane from a record of a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses a change of a pane's account where | after a split | pty | `apps/desktop/src/daemon/daemon-resume.ts#ResumeSubject.resume` | The decision stands in the subject between its reads and its effects; the case reads a pane. |

`apps/desktop/test/daemon-repositories-records-place.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| answers planRecords with a recordsPlan that names the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| names a main checkout whose records stand in | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sets up at setUpRecords with the plan's stamp: | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a setup the person did not read: | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.setUpRecords` | The decision stands in the subject between its reads and its effects. |
| reads what a repository holds of the records | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the records place of a repository a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tells the window that a repository's check is | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| names, in a plan that moves the check, each | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| names, in a plan that moves the check, a work item whose records | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| names, in a plan that moves the check, a work item whose worktree's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| names, in a plan that moves the check, a work item with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-repositories.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| carries in `ready` and in an `inbox` the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lists an archived work item in `archived` and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| adds the repository a folder is inside, with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps aside a `repositories.json` it cannot read, writes | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| adds a repository it keeps no second time: | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers an add in a folder outside any | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.addRepository` | The decision stands in the subject between its reads and its effects. |
| shows a hidden repository again when its folder | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts from the work items a build before | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| adds the repository a linked worktree belongs to, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers an add, a plan and a creation | after a split | pty | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.addRepository` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| removes a repository with no work item and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives a repository the name a person sets, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts a repository's new work items from the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| stores an icon of one character, an emoji | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.addRepository` | The decision stands in the subject between its reads and its effects. |
| hides a repository and shows it again: it | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| removes a repository whose work item has a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| ends a working headless session of a repository | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| stops the run of a headless session a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| removes a repository only after a creation in | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses a removal where a pane's process has | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| removes a repository with its work items deleted | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts no pane in a work item of | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/daemon-role-sessions-ledger.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| keeps one entry for each session that ends: | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| names in each entry the agent's definition and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| names no session in the entry of a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| outlives the daemon in a file of its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| enters a session its limit stopped with no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| enters a session a request stopped with no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| enters each session still working when the daemon | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps what a failed session reported: the usage | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps a deleted work item's entries in its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a read of an archived work item | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.readLedger` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-role-sessions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| starts no session at a message of a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| runs a session against the fake adapter: every | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| launches a stage on the person's default that | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps a stage's range that `setStageModel` set beside | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| launches a stage on the nearest end of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads no workflow where it is given no | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| launches a session from its stage in the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts the session in the work item's worktree, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives each role's session the places its commands | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| ends the prompt a framer's, a proofer's, a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| removes a session's scratch folder once the session's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts no role's session where git names no | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the subject between its reads and its effects. |
| launches a role: the session starts as the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| launches each pair the protocol lists | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| holds a role session to its limit and | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| carries the usage the adapter reports, takes the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps the id and the model a session's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| says a session failed, with the adapter's message, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| says a session failed, with the result's text, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| says a session failed, with the exit code, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| tells nobody of the exit that follows a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lists a finished session, with its answer, to | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| lists no headless session where none was started, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| carries only the fields the protocol names, the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a session it cannot start with a | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-role-sessions-grants.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| answers a crafter's request by its grant: a | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. |
| refuses a crafter's write inside the worktree whose | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. |
| answers a crafter's request at a build by | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. |
| (each) allows a %s's command, which the sandbox bounds | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. |
| allows a write inside the folder, which need | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. |
| refuses a write inside the folder whose path | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. |
| refuses every write where the folder is a | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. |
| starts no framer where the worktree holds no | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the subject between its reads and its effects. |
| refuses every request of the orchestrator, a write | function now | logic | `apps/desktop/src/daemon/role-grants.ts#verdictOn` | A call holds it; it moves to a file of `logic` along the unit's module. |
| takes back nothing at a request its session | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts a session only through an adapter that | after a split | daemon | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startRoleSession` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-role-sessions-end.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stops every run still going when the daemon | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| waits at its close until each run it | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stops a run whose adapter was asked to | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts nothing more for a session whose commands | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks the adapter for no run where the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| carries what the agent's process printed on its | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes into a session that ended the error | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stops a session still working at its limit: | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stops at its limit a session whose adapter | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stops a working session at a client's request: | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps the sessions that ended last, as many | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| counts toward the bound no session that left | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| changes nothing at an exit that arrives for | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| changes nothing at a start that fails after | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-shared-github.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| searches by the mark at a request alone, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| counts the copies of a GitHub source with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the mark only where the repository holds | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| offers no mark and calls no gh where | after a split | daemon | `apps/desktop/src/daemon/daemon-shared-github.ts#SharedGitHubSubject.readMark` | The decision stands in the subject between its reads and its effects. |
| says that no gh stands on the login | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| ends a gh call under way at the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-word-questions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| ends the park at an `answerQuestions`: each open | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses an `answerQuestions` that leaves an open question | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerQuestions` | The decision stands in the subject between its reads and its effects. |
| takes an answer for an archived work item, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes the answers of every work item of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses an `answerBatch` that leaves an open question | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the subject between its reads and its effects. |
| leaves the routing of a judged direct under | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the subject between its reads and its effects. |
| writes the `Models` row from the answers to | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the subject between its reads and its effects. |
| compares the answer to a question of a | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the subject between its reads and its effects. |
| answers a question of a model for a | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the subject between its reads and its effects. |
| compares the answer to a question of the | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the subject between its reads and its effects. |
| answers the question that parks a work item | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerQuestions` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-route-work-item.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stores the route a creation carries, sends it | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps a pane's answer as the route of | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses to keep a pane's answer, with its | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.routeKept` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| refuses a route that does not read, a | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| refuses a merge where the work item would | after a split | pty | `apps/desktop/src/daemon/daemon-creation.ts#CreationSubject.createWorkItem` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| keeps the patterns of the branches the person | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.setRepository` | The decision stands in the subject between its reads and its effects. |
| refuses a setting whose patterns hold a part | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.setRepository` | The decision stands in the subject between its reads and its effects. |
| starts no chain for a work item on | after a split | pty | `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| refuses the person's change of the route in | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| writes the routing of a first chain start from the route the person chose | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| writes the routing of a first chain start from the route the person answered | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends the stored answer as the work item's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends with each work item the answers of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends with each work item the name of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/daemon-route-commit.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits the change at the message where nothing | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| declares the directory with the new route where | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects. |
| commits nothing while a pane's session of the | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits nothing while a pane's stage stands though | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits the change over a `routing.md` that a | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits the change over the routing a batch's | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| writes `routing.md` back as it stood where the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes nothing at the commit's turn where a person | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| writes nothing at the commit's turn where a second | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| writes the change over the routing a pane | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits the second of two changes alone where | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits nothing for an archived work item, whose | after a split | pty | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| takes back the routing and the directory a | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects. |
| tries a change whose commit keeps failing again | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| tries a change whose commit failed again at the first | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| tries a change whose commit failed again at the next | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| says a change waits for nothing while its | after a split | daemon | `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.changeRouteAtRequest` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon-work-items-pane-stage.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| holds the stage a live pane of the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| holds no stage told with the id of | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| drops the stage a pane told before the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| drops the stage at a `stage-ended` line, and | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| drops the stage a pane told once the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| carries a broad gate that asks for its | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| enters one entry in the ledger for a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| enters the stage a line of another kind | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| enters no stage a pane did not end: | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| enters a null model where the line named | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| enters the stage the chain command's `owed` handed | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/daemon-work-items.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| pins and mutes a work item at a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a `setWorkItem` that changes nothing, and sends | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a `setWorkItem` that names no work item | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.setWorkItem` | The decision stands in the subject between its reads and its effects. |
| adds a group to a repository at an | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers an `addGroup` with an empty name, with | after a split | daemon | `apps/desktop/src/daemon/daemon-repositories.ts#RepositoriesSubject.addGroup` | The decision stands in the subject between its reads and its effects. |
| moves a work item into a group of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a `setWorkItem` whose group is a group | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.setWorkItem` | The decision stands in the subject between its reads and its effects. |
| renames a work item without its branch: the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses an empty name, a name of white | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the subject between its reads and its effects. |
| renames the branch too where the rename says | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a rename of the branch with the | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the subject between its reads and its effects. |
| answers a `planRename` with the branch a rename | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers a `planRename` of a work item with | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives a work item with no branch yet | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| makes no branch for a work item archived | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers a `planRename` and a rename of the | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.planRename` | The decision stands in the subject between its reads and its effects. |
| sends no list read from a branch's old | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| drops a read of a branch's old name | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| runs a rename of a branch after a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/daemon-work-items-archive.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| archives a work item whose pane runs only | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| stops a working headless session of a work | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| archives a work item with no running session | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| waits at its close for the read of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| answers an archive and a restore that name | after a split | daemon | `apps/desktop/src/daemon/daemon-archive.ts#ArchiveSubject.archiveWorkItem` | The decision stands in the subject between its reads and its effects. |
| reads git for no archived work item, at | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| archives a work item though a pane of | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| answers a `readLoss` with what a delete of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| deletes a work item that would lose nothing | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| deletes a work item with no branch yet | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| frees the block of a work item a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the block of an archived work item, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses a delete of a work item that | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses a delete whose stamp is of an | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.deleteWorkItem` | The decision stands in the subject between its reads and its effects. |
| reads the loss once more after the sessions | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reads the loss once more only after the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| goes on with a delete past a headless | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a delete where a pane's process has | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| refuses a delete of a work item while | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves the removal of a changed worktree to | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| deletes an archived work item, and takes a | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| runs a delete after a creation that is | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/daemon-word.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| commits a reversal where no session of the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits a step the person marked taken as | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.markStepTaken` | The decision stands in the subject between its reads and its effects. |
| rewrites the `Branch` row of the work item's | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the subject between its reads and its effects. |
| waits at its close for a rename of | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a rename of the branch while the | after a split | daemon | `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.renameWorkItem` | The decision stands in the subject between its reads and its effects. |
| (each) refuses a reversal and an answer where the | function now | daemon | `apps/desktop/src/daemon/worktree-stands.ts#whyNoCommit` | `apps/desktop/test/worktree-stands.test.ts` holds each state of a worktree that takes no commit, with its reason; one row stays as the refused arm end to end. |
| refuses a reversal and an answer for a | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the subject between its reads and its effects. |
| commits nothing where the worktree leaves its branch | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the subject between its reads and its effects. |
| takes the words of one worktree in the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| waits at its close for a word whose | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| leaves the record written and not committed while a | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| leaves the record written and not committed while the | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects. |
| makes no commit of a word left for | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| names the commit of a reversal and an | after a split | pty | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerQuestions` | The decision stands in the subject between its reads and its effects; the case reads a pane. |
| commits a word left while the work item's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| makes the commits of one worktree one after | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| says in the log why a record that | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.reverseDecision` | The decision stands in the subject between its reads and its effects. |
| answers `done` and keeps the record written where | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits the routing a batch's answer rewrote with | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject.answerBatchAtRequest` | The decision stands in the subject between its reads and its effects. |
| tries a failed word again at the next turn of the pass once the record's | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| tries a failed word again at the next turn of the pass once the branch's | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| holds a failed word while a pane of | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| says a word waits for nothing while its | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects. |
| commits a word left for a working pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| tries a commit that keeps failing again at | function now | removed | `apps/desktop/src/daemon/word-tries.ts#tryDue` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, for both kinds; the failed arm end to end stays in the file's case of a commit that fails and is tried again. |
| ends a commit whose `pre-commit` hook never ends | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| ends at its close a commit under way | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits at a daemon's start a word whose | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| commits nothing for the blocks a stage wrote: | after a split | daemon | `apps/desktop/src/daemon/daemon-word.ts#WordSubject` | The decision stands in the subject between its reads and its effects. |

`apps/desktop/test/daemon.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| listens on the loopback address only | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a client whose first message has the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a client that sends anything before the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses a client that never says hello | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| says in `ready` that it answers a request | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| is read from the adapter at the daemon's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| does not wait for the adapter: a client | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks the adapter again at each hello while | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks the adapter again at a `readLists` while | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps the answer of the adapter's last read | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| launches a session all the same while a | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks to exit once no session is alive | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| stays while a session is alive, though no | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| stays while a headless session is working, though | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| sends in `ready` lists that a load reads as a daemon that runs something while a pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends in `ready` lists that a load reads as a daemon that runs something while a headless | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sends in `ready` lists that a load reads as a daemon that runs something while a chain | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| gives the line of a stop with the | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. |
| gives the line of a start on the | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. |
| writes the stop's line once, with the counts | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. |
| writes the stop's line with `error` where the | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. |
| writes nothing, and throws nothing, where the counts | function now | logic | `apps/desktop/src/daemon/stop-record.ts#stopRecord` | A call holds it; it moves to a file of `logic` along the unit's module. |
| counts the panes that are alive, and the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps all of the output while it is | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| opens at the first character after a line | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps a line whole where the cut falls | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| counts what it keeps after it dropped a | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| cuts at the count of characters where what | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| drops the rest of a line that had | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps what the count of characters left where | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| drops through a line break that is the | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| holds nothing once it was emptied, and keeps | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| drops its older output at once, from a | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps a private mode that was set, first | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps none of the modes where it is | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps a mode that was set and later | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| reads a mode's number as a number, so | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps the sequence its output stopped inside after | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| (each) keeps %s where its output stopped there | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps no sequence that ended before its output | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps a mode that was only reset | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps one sequence for each number of a | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps the modes in the order of the | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps no mode set before the last full | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps no sequence that is no private mode | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| holds nothing once it was emptied with its | function now | logic | `apps/desktop/src/daemon/buffer.ts#OutputBuffer` | A call holds it; it moves to a file of `logic` along the unit's module. |
| writes the port and token to a file | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. |
| throws where the rename fails, and removes the | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. |
| reads nothing where no daemon has written | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. |
| reads back the build a daemon wrote, and | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. |
| names a build by the SHA-256 of the | function now | logic | `apps/desktop/src/daemon/discovery.ts#writeDiscovery` | A call holds it; it moves to a file of `logic` along the unit's module. |

`apps/desktop/test/gate.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs through /bin/sh in the folder given, with | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| hands the whole line to the shell, gives | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| leads a process group of its own, which | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| keeps the last characters of a longer output, | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| ends the command's process group at a stop: | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| kills the group where the command has not | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| ends once the shell has exited, whatever a | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| ends with why no process started where the | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| runs the command once in the folder given | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| ends the command once its limit has passed, | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| is a pane's without the two variables that | function now | logic | `apps/desktop/src/daemon/gate.ts#gateEnvironment` | A call holds it; it moves to a file of `logic` along the unit's module. |
| holds none of the chain's variables of the | function now | logic | `apps/desktop/src/daemon/gate.ts#gateEnvironment` | A call holds it; it moves to a file of `logic` along the unit's module. |
| holds none of the ports of the work | function now | logic | `apps/desktop/src/daemon/gate.ts#gateEnvironment` | A call holds it; it moves to a file of `logic` along the unit's module. |
| holds none of the pane variables that the | function now | logic | `apps/desktop/src/daemon/gate.ts#gateEnvironment` | A call holds it; it moves to a file of `logic` along the unit's module. |
| asks the login shell for its path as | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| gives no path where the shell prints no | function now | process | `apps/desktop/src/daemon/gate.ts#startGate` | A call already; it stands in `apps/desktop/test/gate.test.ts`, whose layer becomes `process`. |
| runs the command in the work item's worktree, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| runs the command with the path the person's | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| starts no command in a daemon that closed, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps nothing an earlier work item's gate printed | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps what the command printed in memory where | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/heavy-run.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs a named command in its turn: it | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| asks in the place the committed records give: | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| keeps one line for the run in the | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads the load the daemon is given only | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| runs a named command at once where no | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| runs the command without the variable its launcher | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| runs the command at once where the daemon | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses with exit code 64 and runs nothing: | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| runs a command a root in the earlier | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| hands the handler a `stage` and a `stage-ended` | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| settles a stage line's tell at its wait | running system | process | - | A process run over a repository, end to end; it starts no daemon. |

`apps/desktop/test/pane-first-start.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the CLI on PATH against a stand-in | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| starts a real Claude Code pane under the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/pane-memory.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs the CLI on PATH against a stand-in | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| writes a memory file in the real memory folder with no question in a real Claude Code pane under the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| writes a memory file in the real memory folder with no question in a real Claude Code pane under System | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

`apps/desktop/test/pr-check-body.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| passes a ready pull request whose body holds | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes a ready pull request whose body is | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| refuses an inspection section that is not the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes a body whose inspection section holds the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| names the body's inspection section as not read | running system | process | - | A process run over a repository, end to end; it starts no daemon. |

`apps/desktop/test/pr-check-gate.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives one answer, in the check and in | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| owes no round, in the check's rounds arm | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads the broad gate's newest run as the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| lapses the inspection, in the check and in | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| lapses the inspection and owes a round, in | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| keeps the inspection and owes no round at | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| gives one answer, in the check's gate arm | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads the change with no pathspec and leaves | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| names as the commit the inspection is owed | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes its gate arm and its inspection arm | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| compares the trees of the cleared commit and | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| gives the daemon's answer for each history of | running system | process | - | A process run over a repository, end to end; it starts no daemon. |

`apps/desktop/test/pr-check-small-change.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| counts each commit after the record by the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| leaves out the work item's records, the paths | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| owes the verifying round, and no confirmation of | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads a `Small change` key of its own: | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| names a member of the key its grammar | running system | process | - | A process run over a repository, end to end; it starts no daemon. |

`apps/desktop/test/pr-check.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads the routing trailer of the pull request's | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes a ready pull request that declares no | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| fails a ready pull request whose branch declares | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads the root a setup of the records | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads the root the move from the earlier | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes the records a cleared chain of one | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| passes the records a cleared chain left after | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| reads a frame Owlery's frame stage committed as | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads a reframe Owlery committed after round 1 | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| starts no git command twice in one run, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes, as a ready pull request, the records of a | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes, as a ready pull request, the records of the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes a ready pull request whose last fix | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| owes the confirmation, at the finding's line, where | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| refuses at its line a `confirms:` line that | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| owes only the code fix a `confirms:` line | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes a small commit after a record none | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes the gate's record and the inspection as | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| refuses a verdict block whose judge is one | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes, as a ready pull request, a branch a pane's session cleared through the chain command, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes, as a ready pull request, a branch a pane's session cleared through the chain command under a workflow of | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes, as a ready pull request, a branch a pane's session cleared through the chain command under a workflow that | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads each input of the list as the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes a cleared block whose module the base's | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| leaves out, where a list stands, a newest | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| refuses a base's list that does not read, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads the list as the base holds it, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| says of a verdict that is not cleared | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| says of a missing gate record, of one | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| does not read decisions.md: a reversed decision and | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| holds every script chain_check.py loads, each at the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| keeps AgenticSeal's licence text beside the scripts, and | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| reads each example block of the role bundle's | running system | process | - | A process run over a repository, end to end; it starts no daemon. |

`apps/desktop/test/pty.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| shows a command's UTF-8 output, Korean included | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| delivers what the person types to the process | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives the process the size of the pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reports the exit code when the process ends | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| reports the signal that ended the process, beside | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves no pseudo-terminal open in this process once | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| leaves no pseudo-terminal open in this process after | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| sets a UTF-8 locale when the app was | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. |
| keeps the locale the user already has | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. |
| drops the markers of a Claude Code session | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. |
| drops the variables a package script gives the | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. |
| drops the folders inside a node_modules folder from | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. |
| starts a pane's process without a package script's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| keeps the user's own Claude Code and Anthropic | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. |
| drops variables that would make a child CLI | function now | logic | `apps/desktop/src/daemon/pty.ts#terminalEnv` | A call holds it; it moves to a file of `logic` along the unit's module. |

`apps/desktop/test/pr-check-post.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| posts its verdict with --post as the check | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| keeps its exit code where GitHub refuses the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts as a success titled with no workflow | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts a ready pull request whose inspection a | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts a ready pull request whose judged block | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| names in its title each left-out module once, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| titles the list's refusal before a lapsed inspection, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts a branch a pane's session cleared through | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| gives each of its titles a row of | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| posts a ready pull request whose one work | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| keeps the title of no inspection for the | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| keeps the title of no inspection where one | running system | process | - | A process run over a repository, end to end; it starts no daemon. |
| passes the records the AgenticSeal plugin's process leaves, | running system | process | - | A process run over a repository, end to end; it starts no daemon. |

`apps/desktop/test/pull-request-send.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| sends one cleared head with the same body, | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |
| writes a hotfix body that says the pull | function now | logic | `apps/desktop/src/daemon/pull-request-send.ts#hotfixBody` | A call holds it; it moves to a file of `logic` along the unit's module. |

`apps/desktop/test/shot-links-stage.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens the pull request with a body that | running system | daemon | - | The daemon's effects in their order, or one arm end to end; it reads no terminal. |

`apps/desktop/test/turn-bounds.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| writes the snapshots of one worktree one at | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| gives the prompt's wait its end once the | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| shows the running turn that started last before | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| marks the turns of two panes of a | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| fails a snapshot past its bound, 30 s | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| counts each snapshot's bound from when it was | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| starts the git of a snapshot waiting in | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| starts no second turn for a prompt while | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| refuses a turn whose start or end snapshot | function now | logic | `apps/desktop/src/daemon/turn-bounds.ts#TurnBounds` | A call already; it stands in `apps/desktop/test/turn-bounds.test.ts`, whose layer becomes `logic`. |
| bounds a Claude Code pane's turn by the | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| holds the prompt's relay until the start snapshot | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| closes the daemon only once the snapshot under | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| writes the end snapshot of the turn an | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| fails the end snapshot of the turn an | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| lets the prompt's relay go at the snapshot's | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| ends a turn at the session's own StopFailure, | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| gives as the last turn of two panes | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |
| says no turn was seen where a pane | running system | pty | - | The daemon's effects in their order, or one arm end to end; its fact reads a pane or a pty. |

**G10. #1008's clears in this work's files (executed).** `git grep -c 'messages.length = 0' -- apps/desktop/test` names these files of this work: `daemon-archive.test.ts`, `daemon-inbox.test.ts`, `daemon-reads-branches.test.ts`, `daemon-record-reads.test.ts`, `daemon-repositories.test.ts`, `daemon-word-questions.test.ts`, `daemon-work-items-archive.test.ts`, `daemon-work-items.test.ts`, `gate.test.ts` and `shot-links-stage.test.ts`, with the helpers `daemon-run.ts` and `daemon-work-items-cases.ts`.

**G13. Where this worktree could not run (executed).** The worktree holds no `node_modules`, so no file runs in it. G4, and G5 at `f55e7318`, ran in the scratch clone. No check of the repository's was run, by the frame or by its folds of 2026-12-08.

**G14. What the release's merges changed under phases 1 and 2 (executed, 2026-12-08).** This branch took work item (1) (#1018), #869 (#1019), #619 (#1022) and #67 (#1023) by the merge `42036351`. `git diff --stat a248be1a 42036351` over the files of G7, `apps/desktop/test/daemon-run.ts` and `apps/desktop/test/daemon-work-items-cases.ts` names the three files Scope's *Out* gives to #1020, and `heavy-run.test.ts`, where work item (1) changed one argument of one call and no case's title or helper. `git diff --stat c185aadf c4d0adea -- apps/desktop/scripts apps/desktop/test/layers.test.ts docs/testing.md`, from work item (1)'s branch as this frame read it to the release branch after the merges, names `apps/desktop/scripts/installed-electron.mjs` and `apps/desktop/scripts/test-in-electron.mjs` alone. They are #619's check of the installed Electron before a run, so the launcher H2 runs through and the four layers stand as work item (1)'s branch left them. `git diff --stat f132e369 c4d0adea` over work item (1)'s `frame/` names its `frame/plan.md` alone, so its `frame/design.md` is the one the last row of the policy table read. `git grep -l parkedByHand -- apps/desktop/test` names `daemon-creation.test.ts`, `daemon-record-reads.test.ts`, `daemon-word-questions.test.ts`, `daemon-word.test.ts` and the helper's own `daemon-run.ts`, and the same at work item (2)'s tip `b9cc5ff0`. No file of the chain imports `daemon-run.ts` at either commit.

**G15. The `check:` lines that name a file phase 1 took cases out of (executed and read, 2026-12-08).** The removed lines of `git diff -U0 795601f9 7c41050f -- apps/desktop/test` that open a case name the files phase 1 took cases out of: `daemon-machine-awake.test.ts`, `daemon-machine.test.ts`, `daemon-panes-agent-state.test.ts`, `daemon-panes-sessions.test.ts`, `daemon-reads-branches.test.ts`, `daemon-reads-records.test.ts`, `daemon-role-sessions-grants.test.ts`, `daemon-route-commit.test.ts`, `daemon-word.test.ts`, `daemon.test.ts`, `gate.test.ts`, `heavy-run.test.ts`, `pr-check-body.test.ts`, `pr-check.test.ts`, `pty.test.ts`, `pull-request-send.test.ts` and `turn-bounds.test.ts`. For each file, `git grep -n -E "check: .*test/<file>( |$)" 7c41050f -- docs` lists the lines of the policy documents that name it. The same pattern, run over the `## Rule changes` of each `frame/design.md` under `agentory/threads/` at `7c41050f`, lists the lines that a design the release merged adds or changes. The rule of each line was read against the cases each file holds at `7c41050f`. Where a case that held part of a line's rule left the file the line names, `## Rule changes` adds the file that holds the case now. The rule for when the line keeps the old file stands in `frame/plan.md` *Alternatives considered*. Each other line the search printed names a file that holds the cases of its rule at `7c41050f`. In `docs/architecture.md` these are the lines of *Overall layout* that name `daemon-panes-agent-state.test.ts`, `daemon-panes-sessions.test.ts`, `pty.test.ts` or `daemon-word.test.ts`; the lines that name `daemon-reads-records.test.ts`; the lines of *Code runs the order, the orchestrator judges* that name `daemon-word.test.ts` or `daemon-route-commit.test.ts`; the lines of *Options for launching Claude Code* and *Screen framework: Electron* that name `daemon.test.ts`; and the lines of *Memory design*. In `docs/iadd.md` they are the lines of *What Owlery takes from each principle* and *A work item's route* that name `gate.test.ts` or `daemon-route-commit.test.ts`. They are also the lines of `docs/product.md` the search printed, the line that the design of `1796557628-the-daemon-pty-and-process-cases-wait-on-time` adds to `docs/testing.md` *Waits*, and the line that names `pull-request-send.test.ts` in what the design of `1796491516-a-person-cannot-open-a-pull-request-by-hand-or-see-its-checks-in-the-app` adds to `docs/architecture.md` *Code runs the order, the orchestrator judges*.

## Scope

In:

1. **The cases of the files of G7 but the three Scope's *Out* gives to #1020 are sorted, and each file's sorting record is written (H1).** A phase sorts by its body, through the units it calls, each case it moves, removes, cuts to one row or keeps against G9's sort, each kept case of 1 s or more in its run before (Scope item 4), and each case of a file it rewrites for Scope item 5. Its record stands over G9 where the two differ, and says so in the row's `Grounds`. Each other case keeps G9's sort, and the read of its body is #1020's (Scope, Out).
2. **A `function now` case calls the unit that decides its fact, in a file of `logic` or `process`.** It starts no daemon, pane, pty or client. Where a light file already holds each value the case asserts, the case goes and `## Removes` names it; where the light file holds some, the missing values are added there first. A removal `## Removes` names holds only where the phase finds this, and a case the phase keeps is named in its record. A case the phase finds to assert what no call shows stays, sorted `running system`.
3. **A case that feeds a table of values through the daemon keeps one row.** The row that stays is the arm end to end, and the light file holds each other value.
4. **A kept case waits for no interval of the daemon's that it does not assert.** `parkedByHand` asks the daemon for its read. Each phase reads, for each kept case of its files that takes a second or more in its run before the change, what the seconds wait on, and where that is a default interval the case does not assert, the case asks the read or starts its daemon with a short interval. The phase's record names each such case with what it waited on. A case whose fact is the interval keeps it.
5. **A kept case that reads no pane starts none, and a file builds its world once, but in the cases Scope's *Out* gives to #1020.** Its work items stand in the store before the daemon starts, or are created with no pane, and each case takes a copy of the file's world.
6. **Moved to #1020:** a layer `daemon` between `process` and `pty`, where a pane's start fails (Scope *Out*).
7. **Each file whose cases start no `Daemon` and no pty names the lightest layer they need.** A file of this work whose cases start no daemon and no pty opens with `// layer: logic` or `// layer: process`. Where a file's cases part between those layers and cases that start a `Daemon`, the cases of `logic` and of `process` each stand in a file of their own, so no case that starts no daemon runs in `pty`. A file whose cases start a `Daemon` keeps `// layer: pty`.
8. **Moved to #1020:** the chain's `pty` files that start no pane take the line of the layer `daemon` (Scope *Out*).
9. **Each of #1008's clears in the files of G10 is read where its file is rewritten.** The phase's record names each clear as safe, with why, or as fixed.
10. **Each phase measures its files alone, before and after (H2).**

Out:

- **The layer `daemon`, and the three files #869 and #67 also changed, are #1020's**, by the owner's answer of 2026-12-07 (`frame/plan.md` *Judgments of the run*). The files are `comment-stages.test.ts`, `daemon-line-comments.test.ts` and `daemon-open-pull-request.test.ts`. So each file of this work whose cases start a `Daemon` keeps `// layer: pty`, and a kept case that Scope item 5 reaches starts no pane it does not read, with no guard yet that refuses a pane. #1020 reads what moved in this frame at `f55e7318`: Scope items 6 and 8, the scenarios R2 to R6 and the first and last givens of R10, the handover H3, the operations of `## Rule changes` on the layer, the `## Removes` row on the layer, G5, G6, G11 and G12, and `frame/plan.md` *Phases* rows 3 and 4 with the rows of *Alternatives considered* on the layer.
- **The read of the body of each case Scope item 1 leaves at G9's sort, and Scope item 5 in each kept case of G7's files, but #1020's three, that still starts a pane it does not read, are #1020's**, by the owner's decision of 2026-12-08 (`frame/plan.md` *Judgments of the run*). Scope item 5's set is a class, and a reader finds its members from the class and from no list. A case starts a pane where its body, or a helper it calls, starts one, of either kind. A work item's creation through the daemon is one such start, since the creation's message takes a pane kind and cannot leave it out (`apps/desktop/src/shared/protocol.ts`). Whether a case reads the pane it starts is a read of its body, which no command answers, so the class is not counted here. Its reader finds the members by reading each case that starts a pane, in each file of G7 but #1020's three, the six files phase 2 rewrote among them. The members phase 2 found are cases of `daemon-reads-branches.test.ts`, `daemon-inbox.test.ts`, `daemon.test.ts`, `daemon-role-sessions-end.test.ts` and `daemon-creation-ports.test.ts`, and the case of `daemon-record-reads.test.ts` that leaves `record-times.json` at its start as it stood. Phase 2 drew them from the G9 rows that read `daemon` (`trail/phases/phase-2.md` *Departures from the frame, each with its grounds*), so they are a sample of the class. The inspection of `1d3979ba` found members in `daemon-repositories.test.ts`, `daemon-repositories-records-place.test.ts`, `daemon-work-items.test.ts` and `daemon-creation-issues.test.ts`, which the branch does not change. This fold found members in `daemon-route-work-item.test.ts`, one of the six files phase 2 rewrote, among them its case that refuses to keep a pane's answer (read, 2026-12-08). Their reader is #1020's phase that builds the layer `daemon`. It moves each case whose row's `Stands in` reads `daemon` (H1) into a layer where a pane's start fails. A row that no phase read against its case's body may give `daemon` to a case that starts a pane, as four rows of G9 and phase 1 did that round 1 found (`trail/phases/phase-2.md` H1), and a member of the class cannot move into that layer while it starts a pane. `trail/phases/phase-2.md` *Departures from the frame, each with its grounds* gives why a world built once does not hold the members phase 2 found as they stand.
- **The `after a split` cases move to no call here.** Each waits for its unit of G8 to be split, which is work item (4)'s. This work changes their waits and their panes alone, and only where Scope items 4 and 5 reach them.
- **No file under `apps/desktop/src` changes.** A case that could move only after a change of source is sorted `after a split`.
- **The chain's cases, the `process` files and the built-app files** are work items (2) and (5).
- **The seconds of the `pr-check` files.** Their cases run the Python check over git histories and start no daemon, so they leave `pty` for `process` with their time as it is, but for the three cases that run a chain first (`frame/plan.md` *Alternatives considered*). What would shorten them is a change of how the check's cases build their histories, which the last part below names as an issue to file.
- **The measured whole runs and the suite's size** are work item (6)'s.

## What the daemon could do beyond the issue

- **The daemon could hold the suite's sorting.** It sees each test file's layer line, each run's per-file report and each phase record. A sorting record of H1 kept by the daemon across work items would show, at a new case's review, the layer its file names against the units it calls, which review reads by hand today.
- **The daemon could time a file alone before and after a phase by itself.** It runs heavy commands in turn and reads the load, so H2's table could be the daemon's own record of a phase and not a builder's run.
- **The daemon could name a case that waits out one of its own intervals.** It knows when a client's wait ended at the turn of a timer and not at a request. That is how G3's waits were found by reading, and a run's report could carry it.
- **An issue to file, outside this work:** the `pr-check` files build a git history for each case and hold 189.2 s of the suite. A world of histories built once for each file, as *One world per file* asks, is a change of those cases' helpers that no sort of this work reaches.

None of these is inside the issue's scope, so this work builds none of them.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| R1. A moved case starts nothing | Given a case G9 or its phase sorts `function now`, when its file runs, then the file is of `logic` or `process` and passes under that layer's guards, which throw at a process's start in `logic` and at a pty's start in both. | The file's run in the launcher, in the phase that moves the case. |
| R7. No fact is lost | Given a case `## Removes` names, then the case it names as holding the fact asserts each value the removed case asserted. Given a case moved to a call, when the line of the unit that decides its fact is changed, then the moved case fails. | The phase's record, which names for each removed case the case that holds its fact, and the builder's mutation run of each moved case's unit. |
| R8. The files are lighter in fact | Given H2's table of a phase, then no file's time alone after the phase is above its time before by more than the spread of two runs of one tree, and each file G7 gives a ratio under 1.00 reads at or under it, or the record says what kept it above. | H2, read by the orchestrator and the inspector. |
| R9. The product does not change | Given this work's diff against its base, then no path under `apps/desktop/src` is in it. | `git diff --stat <base>...HEAD -- apps/desktop/src` prints nothing. |
| R10. Runs beside each other, an interrupted run and an older branch | Given two runs of the suite at once, then a file this work moves from `pty` to `logic` or `process` takes its place on the machine as a file of that layer does, and neither run reads the other's world. Given a run ended by a signal, then no daemon of a case outlives its file's process, as today. Given a branch cut before this work whose case calls `parkedByHand`, when it merges the base, then the case passes as it did, since the helper still returns only after the inbox that lists its record. | The first two are today's behaviour for the layers `logic`, `process` and `pty`, and gain no case. The last is phase 2's run of each file that calls the helper (G14). |

R2 to R6 held the layer `daemon`, and moved to #1020 with it (Scope *Out*).

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The sorting record of each file this work reads**, in the phase record of the phase that read it, `trail/phases/phase-N.md` under `## What this phase found`, in the form H3 of work item (1)'s design gives (the last row of *Grounding*'s table names that design), with one more value of `Stands in`: `daemon`, for a case that starts a `Daemon` and no pane. The file of such a case keeps `// layer: pty` in this work, and the value names the layer #1020 builds for the case. | Work item (4)'s frame and build, which take the `after a split` rows by their unit; #1020's phase that builds the layer `daemon`, which takes the rows whose `Stands in` reads `daemon`; the inspector; the orchestrator. |
| H2 | **The time table of a phase**, in the same phase record: one table with the columns `File`, `Before, s`, `After, s`, `Ratio`, `Expected ratio`, one row for each file the phase changed and a last row of their sums. Each time is the file's run alone through `node scripts/test-in-electron.mjs test/<file>`. Above the table stand the two commits the runs were made at and the 1-minute load of `sysctl -n vm.loadavg` before each run. `Expected ratio` is G7's for the file, or `-` where G7 states none. A file that parted into several gives one row, with the sum of its parts as `After`. | The orchestrator, which reads whether the work is lighter in fact; the inspector; work item (6), which measures whole runs. |

H3, the layer `daemon`, moved to #1020 with phase 3 (Scope *Out*).

## Rule changes

- change
  file: docs/architecture.md
  section: Overall layout
  from: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/daemon-machine-awake.test.ts
  to: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/keep-awake-store.test.ts apps/desktop/test/daemon-machine-awake.test.ts
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/daemon-machine-awake.test.ts
  to: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/keep-awake-store.test.ts apps/desktop/test/daemon-machine-awake.test.ts
- change
  file: docs/architecture.md
  section: Overall layout
  from: check: apps/desktop/test/turn-bounds.test.ts apps/desktop/test/worktree-snapshot.test.ts apps/desktop/test/hooks.test.ts
  to: check: apps/desktop/test/turn-bounds.test.ts apps/desktop/test/turn-bounds-path.test.ts apps/desktop/test/worktree-snapshot.test.ts apps/desktop/test/hooks.test.ts
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/turn-bounds.test.ts apps/desktop/test/worktree-snapshot.test.ts apps/desktop/test/hooks.test.ts
  to: check: apps/desktop/test/turn-bounds.test.ts apps/desktop/test/turn-bounds-path.test.ts apps/desktop/test/worktree-snapshot.test.ts apps/desktop/test/hooks.test.ts
- change
  file: docs/architecture.md
  section: What a session survives
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts
- change
  file: docs/architecture.md
  section: Agent adapters
  from: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts
  to: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts
  to: check: apps/desktop/test/daemon-role-sessions-grants.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/claude-streams.test.ts apps/desktop/test/fake-adapter.test.ts
- change
  file: docs/architecture.md
  section: Where Owlery started
  from: The pull requests before it keep the check they carried.
    check: apps/desktop/test/pr-check.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: The pull requests before it keep the check they carried.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
- change
  file: docs/architecture.ko.md
  section: Owlery가 출발한 곳
  from: 그 앞의 PR은 받았던 검사를 그대로 지닙니다.
    check: apps/desktop/test/pr-check.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: 그 앞의 PR은 받았던 검사를 그대로 지닙니다.
    check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
- change
  file: docs/architecture.md
  section: Where Owlery started
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/pr-check-records.test.ts
- change
  file: docs/architecture.ko.md
  section: Owlery가 출발한 곳
  from: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/role-bundle.test.ts apps/desktop/test/pr-check-records.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts
  to: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts
  to: check: apps/desktop/test/worktree-ports.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/gate-environment.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/daemon-archive.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/records-place-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/records-place-workflow.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-build.test.ts apps/desktop/test/chain-answers.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/round-record.test.ts apps/desktop/test/record-writer.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-build.test.ts apps/desktop/test/chain-answers.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/round-record.test.ts apps/desktop/test/record-writer.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-build.test.ts apps/desktop/test/chain-answers.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/round-record.test.ts apps/desktop/test/record-writer.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-build.test.ts apps/desktop/test/chain-answers.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/round-record.test.ts apps/desktop/test/record-writer.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-body.test.ts apps/desktop/test/pr-check-body-section.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/records-place-workflow.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/inspection-sheet.test.ts
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: check: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts
  to: check: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: check: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts
  to: check: apps/desktop/test/worktree-stands.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/word-tries.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/records-place.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-command.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/chain.test.ts
  to: check: apps/desktop/test/chain-command.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/chain.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-command.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/chain.test.ts
  to: check: apps/desktop/test/chain-command.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/pane-chain.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/chain.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/gate.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/daemon-gate.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/gate.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-start.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/daemon-gate.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/machine-turns.test.ts apps/desktop/test/heavy-run.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/view-machine.test.ts
  to: check: apps/desktop/test/machine-turns.test.ts apps/desktop/test/heavy-run.test.ts apps/desktop/test/heavy-run-command.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/view-machine.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/machine-turns.test.ts apps/desktop/test/heavy-run.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/view-machine.test.ts
  to: check: apps/desktop/test/machine-turns.test.ts apps/desktop/test/heavy-run.test.ts apps/desktop/test/heavy-run-command.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/view-machine.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/comment-stages.test.ts apps/desktop/test/daemon-line-comments.test.ts apps/desktop/test/chain-command-comments.test.ts apps/desktop/test/heavy-run.test.ts
  to: check: apps/desktop/test/comment-stages.test.ts apps/desktop/test/daemon-line-comments.test.ts apps/desktop/test/chain-command-comments.test.ts apps/desktop/test/heavy-run-command.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/comment-stages.test.ts apps/desktop/test/daemon-line-comments.test.ts apps/desktop/test/chain-command-comments.test.ts apps/desktop/test/heavy-run.test.ts
  to: check: apps/desktop/test/comment-stages.test.ts apps/desktop/test/daemon-line-comments.test.ts apps/desktop/test/chain-command-comments.test.ts apps/desktop/test/heavy-run-command.test.ts
- change
  file: docs/iadd.md
  section: A work item's route
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle.test.ts
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle.test.ts
- change
  file: docs/iadd.md
  section: The record blocks
  from: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts
- change
  file: docs/iadd.ko.md
  section: 기록의 블록
  from: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts
  to: check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts
- change
  file: docs/iadd.md
  section: The inspection and its check
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/small-change.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-inspection.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/small-change.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-inspection.test.ts
- change
  file: docs/iadd.ko.md
  section: 검수와 그 검사
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/small-change.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-inspection.test.ts
  to: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/small-change.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-inspection.test.ts
- change
  file: docs/iadd.md
  section: The inspection and its check
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/accepted-inspectors.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/chain-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/accepted-inspectors.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/chain-workflow.test.ts
- change
  file: docs/iadd.ko.md
  section: 검수와 그 검사
  from: check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/accepted-inspectors.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/chain-workflow.test.ts
  to: check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/accepted-inspectors.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/chain-workflow.test.ts
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts
  to: check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The daemon cases of a failed word's next try | `apps/desktop/test/daemon-word.test.ts#"tries a failed word again at the next turn of the pass once the record's text changes"`, `#"tries a failed word again at the next turn of the pass once the branch's head moves"`, `#"holds a failed word while a pane of the work item works"` and `#"tries a commit that keeps failing again at waits that double"` | `apps/desktop/test/word-tries.test.ts` holds when a failed try is due again, held and doubled, with `word-tries.ts#tryDue`, `#tryHeld` and `#triedAgain`. The failed arm end to end stays in the file's case that answers `done` where the commit fails and tries again. |
| The daemon cases of a failed route change's next try | `apps/desktop/test/daemon-route-commit.test.ts#"tries a change whose commit keeps failing again after a wait that doubles"`, `#"tries a change whose commit failed again at the first turn of the pass"` and `#"tries a change whose commit failed again at the next turn of the pass"` | The same cases of `apps/desktop/test/word-tries.test.ts`, which holds both kinds. The failed arm stays in the file's case of a change whose commit fails. |
| A daemon case of a head that takes no inspection | `apps/desktop/test/daemon-reads-records.test.ts#"sends the head as reviewed, with the route the routing at the head names"` | `apps/desktop/test/inspection-state.test.ts` holds the reading with `inspection-state.ts#workItemInspection`. |
| The rows but one of a table fed through the daemon | `apps/desktop/test/daemon-word.test.ts#"refuses a reversal and an answer where the worktree is $name"` and `apps/desktop/test/daemon-machine.test.ts#"refuses %s with a sentence, and changes, writes and tells nothing"` | `apps/desktop/test/worktree-stands.test.ts` holds each state of a worktree that takes no commit, and `apps/desktop/test/machine.test.ts` each refusal of a cap. One row of each case stays. |
| The `pty` form of each other case G9 or its phase sorts `function now` | The files G9 names with such a row, each under `apps/desktop/test/` | The case's call, in the file its phase's sorting record names (H1). |
| The line `// layer: pty` of each file whose cases start no `Daemon` and no pty | The files of G7 whose last column holds neither `daemon` nor `pty`, and each other file the phase's sorting record finds so, each under `apps/desktop/test/` | The line `// layer: logic` or `// layer: process` (Scope item 7). |

Framed 2026-12-07 by framer, before the build.
