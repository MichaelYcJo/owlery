# Grounding: a frame not built reads as it is (#590)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A branch holds a build where its head differs, outside the work item's directory, from what it last shared with the base, so a merge of the base is none" | The one reading every place takes (*Scope* item 1). Its sentences on a base branch that is gone give the second row of *Cases left out* |
| `docs/product.md` *The inspection*, "so a finished work item does not read as unfinished" | The chain's reading alone is not enough on merged work (S4 to S6) |
| `docs/design.md` *Components and their states*, the row "The approval line": a note of two words at most, and the inspector's "Gate passed", which has started and takes the mark of a work item asleep | The words "Built", "Not read" and "Not finished", and the mark of S10, which adds no state and no shape |
| `docs/architecture.md` *Memory design*, "Owlery spends as little memory as it can, and a feature costs nothing while nobody uses it" | An archived work item's branch is not read for this work (S12) |
| `CLAUDE.md` *Framing and research*, on what produces a symptom | F2 names the producer, which is what the issue asks to change |

## Facts

- **F1. The places that read whether a frame, a phase or a build is finished.** The method: every reader of the chain's standing, of `built`, `buildOwed`, `buildCommits` and `newCommits`, of the plan's reader and of the frame's files, by `git grep` over `apps/desktop/src` for each of those names.

  | Place | What it reads | In this work |
  |---|---|---|
  | The chain's order, `apps/desktop/src/daemon/chain/step.ts` over `apps/desktop/src/daemon/chain/standing.ts`: the steps frame, build and route, and the rests with nothing built | The build by the head's tree against what it last shared with the base; the frame and the plan's phases at the head, the phases for a named crafter with no round | the reading the others take |
  | The chain command's `owed`, `apps/desktop/src/daemon/chain-command-stages.ts`, and the prompt of a route's judgment, `apps/desktop/src/daemon/stages-before-build.ts` | The same standing | stays |
  | The offers, `apps/desktop/src/shared/new-inspection.ts` and `apps/desktop/src/shared/pull-request-offer.ts` | `built` and `buildOwed`, the same reading in the lists | stays |
  | The crafter's place, `apps/desktop/src/renderer/view/approval-line.ts` | A count of commits, the base's and merges among them; no phase | changes: *Scope* items 1 to 4 |
  | The framer's place, the same file | `frame/design.md` as a file of the worktree, committed or not | changes: *Scope* item 5 |
  | The inspection sheet's tab, `apps/desktop/src/renderer/view/inspection.ts` | Whether a place has started, and the frame | follows both |
  | The refusals of a start with no commit after the base, `apps/desktop/src/daemon/chain-start-refusal.ts` and `apps/desktop/src/daemon/chain-command-setup.ts` | `newCommits` of 0 | stays: they say that no commit stands, and not that a build does |
  | The cut build's draft at a start, `apps/desktop/src/daemon/chain-start-refusal.ts` | The plan's phase in the worktree | stays: it asks of files a cut stage left there |
  | A request that waits "to be framed", `apps/desktop/src/daemon/request-hold.ts` and `apps/desktop/src/shared/line-state.ts` | Whether the work item holds its batch of questions | stays: another fact |
  | The hold of a build on other work, `apps/desktop/src/daemon/daemon-prerequisites.ts` | The pull request's merge | stays |

- **F2. What produces the symptom.** `apps/desktop/src/daemon/branch-since-base.ts` lists `<the commit the branch was cut at>..<head>`, which holds the commits a merge of the base brings and the merge, and `apps/desktop/src/renderer/view/approval-line.ts` draws the place finished from one commit on. #2056 gave the lists the chain's reading for the offers and left this place on the count.
- **F3. What git gives for each history.** executed: `bash test_tmp_histories.sh` in the frame's scratch directory, with git 2.54.0, over a repository made for each row. "Today" is the count of the tree read, "the chain's" is how many paths outside the directory differ from what head and base last shared, "own" is H1's count.

  | History | Commits ahead of the base | Today | The chain's | Own |
  |---|---|---|---|---|
  | Records, then the base merged in | 2 | 3 | 0 | 0 |
  | Two commits of code, the base merged between | 4 | 4 | 2 | 2 |
  | The same, and the base took it by a merge commit | 0 | 4 | 0 | 2 |
  | The same, with a commit of the base after it | 0 | 4 | 0 | 2 |
  | The same, and the branch brought up to the base | 0 | 7 | 0 | 0 |
  | Two commits of code, squash merged | 3 | 2 | 2 | 2 |
  | The same, and the base merged back | 4 | 4 | 0 | 2 |
  | The base fast-forwarded to the branch | 0 | 1 | 0 | 0 |
  | A branch with no commit, fast-forwarded to the base | 0 | 2 | 0 | 0 |
  | Code and its revert | 3 | 2 | 0 | 2 |
  | Work written into a merge of the base alone | 2 | 2 | 1 | 0 |

  So neither the chain's reading nor a count is right alone. `aheadOfBase` of 0 tells that the base holds the head, and tells a base that took the branch from code taken back.
- **F4. The merge that brought the head can be found.** executed, in the same run: the oldest commit of the base's first-parent line that descends from the head, by `git rev-list --first-parent --ancestry-path <head>..<base>`, is that merge, and its first parent is the base before it.
- **F5. The walk H1 needs stands in the tree.** `apps/desktop/src/daemon/commit-reads.ts` holds a walk of the commits after one commit up to another that leaves out merges, what a given base commit holds, and what changes a folder alone. `apps/desktop/test/commit-reads.test.ts` holds it, and a round's confirmation uses it. It does not turn off the check of signatures that `log.showSignature` prints, which the count's call today does.
- **F6. The lists carry what the place needs.** `built`, `buildOwed`, `aheadOfBase`, `roles`, `recorded` and `pullRequest` are fields of the work item in `apps/desktop/src/shared/protocol-work-item.ts`. `built` is read again where the distance from the base changed while the head stayed (`apps/desktop/src/daemon/daemon-reads.ts`), and the count is not.
- **F7. An archived work item's branch is not read** (`apps/desktop/src/daemon/daemon-reads.ts`; `apps/desktop/test/daemon-repositories.test.ts`, "The daemon reads no archived work item's branch"). After the daemon starts again its lists carry no count and no `built`, and the archived screen's preview draws the approval line (`apps/desktop/src/renderer/list.ts`).
- **F8. The chain reads the frame at the head**, and only where the routing names the framer (`apps/desktop/src/daemon/chain/standing.ts`). A frame stage's draft and a frame that a session is still writing stand in the worktree with no commit.
- **F9. The limit on a file's lines**, 1,000 (`scripts/file-sizes.mjs`, held by `apps/desktop/test/file-sizes.test.ts`). At the commit read `apps/desktop/src/daemon/commit-reads.ts` holds 818 lines, `apps/desktop/src/daemon/daemon-work-items.ts` 751, `apps/desktop/src/daemon/daemon-reads.ts` 678 and `apps/desktop/src/renderer/view/approval-line.ts` 208, so none is near it.
- **F10. One screenshot's words change.** The scene's work item that took another's commit holds its routing and a merge of that commit, and `apps/desktop/test/screenshots-views.ts` waits for the note "2 commits" there.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The place reads `built` alone | A branch the base took by a merge commit, and a squash merged one that merged the base back, say "Not started" beside "3 rounds" and "Cleared" | It trades one false statement for another, and the issue asks for the case |
| The place keeps the count and the count alone is mended | Code and its revert read as a finished build that the chain does not see, and work written into a merge reads "Not started" | Two readings stay, which is what the issue reports |
| The count starts at the commit the head last shares with the base, as the issue proposes | Once the base took the branch by a merge commit that commit is the head itself, and the count is 0 | F3. #570 left the count on the cut commit for this reason |
| `built` itself says yes once the base took the branch | "First inspection" is offered on merged work, and the press starts a chain that reads no build | The chain's order and the offers would part again |
| The count alone is hidden, and a started place always says "Built" | A person no longer sees how much stands on the branch | The number is told rightly in all but the histories of S6 and S8 |
| A state and a mark of its own for a build with phases left | Each theme draws one more shape for a state that "Gate passed" already has a form for | The mark of a work item asleep says that the role neither works nor finished |
| A build with phases left keeps the finished mark | A chain that stopped after phase 1 of 3 reads as a finished build | The chain owes phase 2 there |
| A new field for the frame at the head beside `recorded.framed` | A window of an earlier build goes on saying "Framed" of a draft, and two fields hold one fact | #2054's work moves the verdict in the field it stands in |
| The framer's place stays on the worktree's file | "Framed" stands from the first line of a draft on, while the chain owes the frame | The same cause as the crafter's place, and one read at the head mends it |
