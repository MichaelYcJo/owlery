# Review round 1: 1796766768-the-daemons-decisions-on-the-persons-git-and-line-comments-are-tested-through-a-running-daemon

```iadd
target: 2016b8fe against origin/release/v0.6.0
```

The round read the branch against the release branch at `3b132ab8`, which the branch merged cleanly at `2016b8fe` (`git show --cc 2016b8fe` prints no resolution). It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and both phase records whole at the target. No earlier round exists, so nothing was carried. The code was run in a `git clone --no-local` of the worktree at `2016b8fe`, under the round's scratch folder, with the worktree's installed `node_modules` linked in. Every mutant ran there, and the clone's tree was clean after each batch.

## Findings

The round found no defect at the target.

## Confirmations

What matched: the order of effects of the person's git acts. Each arm of `HandGitSubject` was read against the base, `apps/desktop/src/daemon/daemon-hand-git.ts:94-185` against the base's `:125-224`. `changed` checks the act, the path and the hunk in the base's order before `takes` (`hand-git-act.ts:66-73`). `commitStaged` checks the message before `takes`. `actTurn` reads `whyNoRun`, then the store's work item, then `whatRuns` only for an act whose `again` words are not null (`hand-git-act.ts:105-117`). `takes` awaits `whyNoCommit` after `readAgain`, as the base did. The push reads no `whatRuns` and awaits no `whyNoCommit`, as before. The sentences are the base's, character for character. The store's read at the message, the queue on the worktree's turn, and git's acts with their bounds and environment are unchanged lines (read). Three wiring mutants over `daemon-hand-git.test.ts` and `daemon-hand-git-pane.test.ts` are in `## Probes`.

What matched: the order of effects of the send, and `sendRefused`'s single async decision. `sendRefused` (`apps/desktop/src/daemon/comment-send.ts:114-136`) is the base's `sendLineComments` pending check followed by `whyNoSend` (`daemon-line-comments.ts:308-375` at `3b132ab8`), line for line, with each read now a function. No read runs earlier or later than in the base, and none is skipped where it ran. `this.sendReads(held)` (`daemon-line-comments.ts:313-325`) only builds closures, so calling it before the pending check reads nothing. The pending check still refuses before any read (`comment-send.test.ts:121-125`). The closures capture `worktree` and `branch` in the same synchronous step where the base read `item.branch` and `item.worktree` before its first await. `setWorkItem` can change `branch` in place (`repositories.ts:580`), but no await lies between the base's read and the new capture. Nothing in the store writes `worktree`. So each later read gets the same values as before (read). `whyNoCommit` takes `item.branch` at the same point. The `WorkflowRefusal` and `ChainStop` catch covers the same two reads. Inside the turn, `runsSays(this.runsReads(held))` reads in `whyRunsNow`'s order, and `nextBatch` is the base's expression. The record's write, the commit, the record's removal and the release of the comments are unchanged lines. Four wiring mutants and one targeted run are in `## Probes`.

What matched: the claim in G5 and `trail/phases/phase-2.md` that "keeps an archived work item's comments through its restore" holds the read of what runs before the turn. With the four reads before the turn handed as constants, that case alone went red. It failed at `daemon-line-comments.test.ts:452` on the sentence of no records, where it asserts the archived sentence (executed, `## Probes`).

What matched: each fact a cut case lost still stands, in `logic`. Daemon-hand-git: the other acts (`hand-git-act.test.ts:58-60`), the other paths (`:62-65`) and the other hunks (`:67-83`). The folder that is gone (`:138-146`), the commit with no branch (`:148-156`), and the unstaging under each hold (`:158-169`). Daemon-line-comments: the changed file beside the directory's own (`comment-send.test.ts:168`), the merge (`:157-163`), the chain (`:93`, `:130`) and the direct route's no-records refusal (`:140-155`). Read against the removed lines of the diff.

What matched: each cut case's remaining part still reads the wiring G5's column *Wiring the case reads* names. Daemon-hand-git: one act, one path and one hunk of another shape, the ignore rules' refusal of both forms, and the id the store lists none under (`daemon-hand-git.test.ts:55-66`). The archived work item, the work item with no branch, the worktree off its branch, and the unstaging under a merge (`:83-98`). The message that is no text, the empty message, nothing staged, the commit off its branch, the archived commit and push, the push with no branch, and the push for an unknown id (`:198-211`). Each of the four holds with the stage, and the unstaging under the working pane (`daemon-hand-git-pane.test.ts:28-59`). Daemon-line-comments: none pending, no records, the stray file, the worktree off its branch, the broad gate and the open batch, with the take back and batch 2 (`daemon-line-comments.test.ts:290-330`). The headless session (`:332-344`) and the second daemon's direct route (`:402-416`). Read.

What matched: no kept case was loosened. The diff of the four kept cases is empty: "refuses staging while the work item's chain runs", "refuses a commit of an index that holds a", "refuses a commit while a pane of" and "refuses a send where the work item's workflow". Every case outside the class changed only by import lines and header comments (read: `git diff origin/release/v0.6.0...HEAD -- apps/desktop/test`).

What matched: `## Rule changes` places after every merged item's operations. The plugin's `settle.py --released-at HEAD --draft` ran in the clone and printed "placed 116 of 116 operations in docs/". The released designs at the target are #1020's, #1044's, #1052's and the others under `agentory/threads/`. Both lines at `docs/product.md:143` and `:146` then carry `hand-git-act.test.ts` and `comment-send.test.ts` after #1020's `to`, and so do the same lines of `docs/product.ko.md` (executed). #1052's design names no section of `docs/product.md` *File explorer and editor* (executed: `grep -l` over every `frame/design.md` at the target). The clone's `docs` were restored after the draft.

What matched: Scope item 5. No citation of a moved unit names its old file (executed: `git grep` of `whyNoSend`, `whyRunsNow`, each moved sentence and each moved helper over the tree outside `agentory/threads`, which printed nothing). `node apps/desktop/scripts/citations.mjs` exited 0 in the clone. Both importers name `comment-send.ts`.

What matched: the merged base leaves the reads the subjects hand the decisions as they were. #1052 moved `WorkItemsSubject.whyNoRun`'s body into `work-item-start.ts#whyNothingStarts`, with the same causes and sentences, and kept its name and signature (read: `git diff b458d483 3b132ab8 -- apps/desktop/src/daemon/daemon-work-items.ts`). The five changed test files pass on the merged tree (executed).

What matched: the records a later step acts on agree with the target. *Removes* after the fold names the methods that stay (`readAgain`, `takes`, `runsReads`, `sendLineComments`). The *Phases* status cells name the build commits. The rows of `gaps.md` `## Not verified` name the parties the *Verified by* cells give: the broad gate to the orchestrator, and `## Rule changes` to the settling session. The figures in `changelog.md` match the phase records: seven cuts and four kept, and 15.2 s against 24.0 s from `phase-1.md` H2. Read.

H2 names `line-comments-view.test.ts` with no time, because phase 2 changed only its import and the *Verified by* cell gives built-app files to the broad gate (`trail/phases/phase-2.md` H2). An import's move changes no time a reader of H2 measures, so the round opens no finding for it.

The new test files were read against their groups. `hand-git-act.test.ts` and `comment-send.test.ts` cover functions no other file calls. Their sentences of what runs compose `word-tries.ts#owedWaits`'s reasons with the act's words, which `word-tries.test.ts` does not cover. No test file of either group declares `TARGET`.

`ACT_WORDS` is exported from `hand-git-act.ts:20`, and no module imports it (`trail/phases/phase-1.md`). No rule of `docs/architecture.md` *Overall layout* forbids an unread export, so this is no finding.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file needed a judgment (executed).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite labelled `unverified`: the broad gate, the built-app files `line-comments-view.test.ts` and `hand-git-view.test.ts` among them, the repository-wide lint and the typecheck. The round ran only the five changed files outside `app` (contract rule 2). | `gaps.md` `## Not verified` | the orchestrator, at the broad gate |
| The orders O2 and O8, which no case pins at the base. | `frame/design.md` G3, #1074 | the orchestrator, through #1074 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/hand-git-act.test.ts test/comment-send.test.ts test/daemon-hand-git.test.ts test/daemon-hand-git-pane.test.ts test/daemon-line-comments.test.ts`, in the clone's `apps/desktop` | exit 0, 5 files and 51 tests passed |
| `agentic mutate src/daemon/daemon-line-comments.ts --cwd . --timeout 600 --tests "node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts --bail=1"` with 4 pairs: the item handed to `sendRefused` with its route as null; the four reads before the turn as constants; the read of what runs inside the turn as null (O1); and `whyNoCommit` before the turn as null | `4 mutants, 4 red, 0 SURVIVED, 0 with no verdict` |
| The same command with `-t "keeps an archived work item's comments through its restore"` and the pair of the four reads before the turn as constants | `red`: that case failed at `test/daemon-line-comments.test.ts:452`, on the no-records sentence where it asserts "work item 1 is archived, restore it first" |
| `agentic mutate src/daemon/daemon-hand-git.ts --cwd . --timeout 600 --tests "node scripts/test-in-electron.mjs test/daemon-hand-git.test.ts test/daemon-hand-git-pane.test.ts --bail=1"` with 3 pairs: `whatRuns` handed to `actTurn` as idle; the request's hunk handed as null; and the push's turn read as a commit's | `3 mutants, 3 red, 0 SURVIVED, 0 with no verdict` |
| `agentic mutate src/daemon/hand-git-act.ts --cwd . --timeout 300 --tests "node scripts/test-in-electron.mjs test/hand-git-act.test.ts --bail=1"` with 2 pairs: what runs read for the push too; and the store's work item read before `whyNoRun` | `2 mutants, 2 red, 0 SURVIVED, 0 with no verdict` |
| `agentic mutate src/daemon/comment-send.ts --cwd . --timeout 300 --tests "node scripts/test-in-electron.mjs test/comment-send.test.ts --bail=1"` with 2 pairs: the head read before the paths no commit holds; and the pending check taken out | `2 mutants, 2 red, 0 SURVIVED, 0 with no verdict` |
| `python3 skills/settle/scripts/settle.py --released-at HEAD --draft` of the plugin, in the clone | `placed 116 of 116 operations in docs/` |
| `node apps/desktop/scripts/citations.mjs`, in the clone | exit 0, "Each citation of a unit names a file that declares it." |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0`, in the worktree | exit 0, no file grew past the guide |

A mutation score says that the cases notice these changes. It does not say that the code is safe.
