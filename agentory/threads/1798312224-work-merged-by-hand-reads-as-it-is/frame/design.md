# Design: work a person merged by hand reads as it is (#2013)

The tree as read at `060c452a292298ba4b5d8ab9c90d1ad7c67f0264`.

## Scope

In:

1. **The look finds the merge of a waited work item whose branch left no trace in the clone** (S1 to S3, S5 to S7, S27, S28). While something waits for a work item, its merged pull request is looked for by the branch's own name also where git holds no sign that the branch was pushed, and also where the clone holds neither the branch nor its remote-tracking branch. Two things wait: a resting chain, for each work item its build is built after, archived or not; and the close of a release that is open or closing, for each work item of the release that is not archived. What then tells the work item's own merge from another's is its records, as the first `chosen` rows of `frame/plan.md` *Alternatives considered* state. The look and its marks stay in `apps/desktop/src/daemon/pull-request-find.ts` and `apps/desktop/src/daemon/merged-of-branch.ts`. Who is waited for is said by `apps/desktop/src/daemon/daemon-prerequisites.ts` with `apps/desktop/src/daemon/prerequisite-hold.ts`, and by `apps/desktop/src/daemon/daemon-release-close.ts`, whose subjects these are already.
2. **The wait for an archived work item says what Owlery knows** (S4). The sentence stands in `apps/desktop/src/daemon/prerequisite-hold.ts`.
3. **The daemon reads how far a merged work item's branch goes past what merged** (S8, S10 to S16). A new subject, in a module of its own: `apps/desktop/src/daemon/since-merge.ts`. It reaches the window as H1.
4. **The line and the view say it** (S8, S9, S12). The words of the line stand in `apps/desktop/src/renderer/view/line.ts` and those of the view's pull request section in `apps/desktop/src/renderer/view/merge-pull-request.ts`, which hold these words today. `docs/design.md`, `docs/product.md` and their Korean editions say it, and the screenshot run's merged work item shows it.
5. **What a stage asked is told to the person where no start of the chain will have it ruled on** (S17 to S26, S29). A new subject, in a module of its own: `apps/desktop/src/daemon/unruled-questions.ts`. It has two ways:
   - **The work merged and its worktree stands.** The record comes to hold what a kept commit of a stage holds, through the act of `apps/desktop/src/daemon/cut-stage-files.ts` that runs before a merge Owlery asks for, and then a step for the person for each question with no ruling (H2).
   - **The work item is archived, or its worktree is gone.** Nothing is written. The daemon adds the same blocks and the same steps to what it read of the record, where it reads the record for the lists (`apps/desktop/src/daemon/daemon-record.ts`), so the window shows them.
6. **The line of a merged work item counts such a step** (S17), as it counts every step left but a kept finding: `apps/desktop/src/renderer/view/decisions.ts#decisionMark` has done so since #2127, so this item changes nothing there. The opening H2 gives stands in `apps/desktop/src/shared/finding-step.ts` beside the other openings of a step, by which the daemon finds a step it wrote before.

Out:

- What a merge means to the rest of Owlery. A work item whose pull request merged stays `merged` for the holds, a release's close and each refusal of a start, whatever its branch holds since. The way on is a new work item, as the owner decided at #1893.
- A second pull request of a merged work item's branch, which the owner closed with #1893 and #2145 takes on.
- A command, a button or a dialog for the commits since the merge.
- The window's words for an unruled question of a work item that is neither merged nor archived and whose worktree stands, which the chain's next run has ruled on.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "A work item that was archived, whose pull request was merged by hand and whose tracking branch was then pruned, still reads as archived without a merged pull request." | The merge cannot be told from the clone: the pull request is older than the 100 newest merged ones of the repository, its branch was pushed under another name and nothing in the clone gives that name any more, as after a push that set no upstream or a delete of the local branch, or it was pushed under its own name while its upstream still gives that of another branch that is gone, Owlery does not know the work item's directory, or the clone holds neither branch and no commit of the pull request, its merge commit among them, that changes that directory | The build waits, and the sentence says that Owlery knows of no merged pull request (S4). The person starts the build from the waiting work item's view, as today. For a work item that is not archived the same state leaves the sentences of today: a waiting build says that it has not merged, and a release's close that it holds no pull request | The issue's *Done when* takes "says that it does not know" as an answer, and no read of these states tells the work item's own merge from another's | A list by name for each waited work item at every look, and a fetch of commits by their ids, which the look does nowhere today | deferred 2026-12-27, nothing owed: the issue takes "says that it does not know" as an answer, and the sentence says so |
| "The branch that goes on after its first part was squash merged by hand is marked merged as well." | A second pull request of the branch squash merges too | The line goes on saying how many commits #N does not hold, which is true of #N, though the base holds their content by then | Owlery follows one pull request of a work item (#1893), and git cannot tell that a squash holds the content of several commits | Following the branch's second pull request, which the owner declined at #1893 | deferred 2026-12-27, #2145: what the line says stays true of the pull request it names, and #2145 takes on the second one, which was declined at #1893 |
| "The branch that goes on after its first part was squash merged by hand is marked merged as well." | An archived work item whose branch goes on, as in another worktree | The line says "Merged", as today | An archive is the person's word that the work is put away, and the daemon reads no archived work item's branch in its passes | A read of every archived work item's branch in each pass | deferred 2026-12-27, #2006: the archive is the person's word that the work is put away, and nothing of the branch is lost |
| "A question of a stage that a commit Owlery keeps holds, and that a merge made by hand would lose, stays with the person" | "Settle the records…" does not ask the question of an inspector's `undecided` verdict, whose directory it can remove from the main checkout | The question stands as the step in the work item's own record, on its line and in its view, which a settle does not change | The words ask that the question stays with the person, which it does. The settle decides from the blocks of `decisions.md`, `gaps.md` and `frame/plan.md`, and no such block holds this question, so the read that finds the step does not serve it | A fourth file in both of the settle's reads, a row of a new kind in the dialog, and a press that writes the ruling into another file than the one that asks | left out by the builder, 2026-12-28: outside the issue's words |
| "A question of a stage that a commit Owlery keeps holds, and that a merge made by hand would lose, stays with the person" | What a kept commit holds that is no question: the reason of a `withheld` verdict, the open findings of a round's record, a phase's record | Where a hook refused the commit, that text stands in the worktree alone, uncommitted, and Owlery lets its own copy go after the merge | The words name a question, and none of these asks the person one. What of them is the person's to do is a step or a decision, which is told | A commit after the merge of the whole of what is kept, on a branch that has moved | left out by the builder, 2026-12-28: outside the issue's words |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1, both branches gone | Given a build that waits for an archived work item with no stored pull request or a closed one, whose pull request a person opened and merged on GitHub, by a squash, a merge commit or a rebase, and whose branch is gone from GitHub, from the clone and from its remote-tracking refs. When the look runs, at once or after its rest wait. Then the work item stores that pull request as merged and the build starts | A case of the layer `daemon` in `apps/desktop/test/daemon-prerequisites.test.ts` with a real git and the stand-in for `gh`, and a case with a real git for each of the three methods |
| S2, the local branch alone stands | The same, where the local branch stands with no upstream and the remote-tracking branch was pruned, as after a push that set no upstream | A case with a real git |
| S3, another's merge | Given a merged pull request of the branch's name that is a fork's, merged into another base, merged before the work item was made, or holds no change of the work item's own directory, as a later branch of the same name. Then it is not stored, and S4's sentence stands | A case for each |
| S4, nothing found | Given a build that waits for an archived work item for which no merged and no open pull request is stored. Then the sentence says that the work item was archived and that Owlery knows of no merged pull request of it, in the inbox, the view and the store. It does not say that none merged | `apps/desktop/test/prerequisite-hold.test.ts` and `apps/desktop/test/daemon-prerequisites.test.ts` |
| S5, no wait, no call | A work item that nothing waits for costs no call of `gh` where it is archived, or where its branch left no sign of a push, as today | at the base: `apps/desktop/test/daemon-prerequisites.test.ts`, the case of #1884's M3, and `apps/desktop/test/pull-request-find.test.ts`, the case that "calls no gh where no branch of a work item looked for was pushed" |
| S6, an open one of the name | Given a waited work item whose branch has no sign of a push, and an open pull request of that name. Then it is not stored, since nothing says that it is the work item's | A case |
| S7, `gh` fails | The failure is logged, nothing is stored, S4's sentence stands, and the look asks again after its rest wait, as today | at the base: `apps/desktop/test/pull-request-find.test.ts`, the case that "logs a list that fails, stores nothing" |
| S8, the branch goes on | Given a work item, not archived, whose pull request merged, by whichever party, and whose branch then gained two commits of code. Then its line says "Merged, 2 commits since", and "1 commit since" for one, and the view's section says how many commits of the branch pull request #N does not hold and that a new work item takes them on | A case of the words, and a case of the layer `app` that commits in the worktree of a merged work item and reads the line and the view |
| S9, what the merge offers | "Archive" stands in the section as today, and the work item is `finished` | at the base: `apps/desktop/test/view-merge-pull-request.test.ts` and `apps/desktop/test/view-line.test.ts` |
| S10, records alone | Commits since the merge that change the records alone, as a reversal of the person's, are not counted, and the line says "Merged" | A case with a real git |
| S11, the base taken in | After the branch merged the base, neither that merge nor the base's commits are counted. A branch of the base's name on a remote of another repository, as one the person deploys from, is not the base | A case with a real git |
| S12, not known | Given a clone that does not hold the merged head, as after a commit GitHub made on the branch, and a branch that holds commits which neither the commit Owlery last pushed nor the base holds. Then the line says "Merged" and the view says that Owlery cannot tell whether the branch goes on | A case with a real git, and one of the words |
| S13, only what was pushed | In that clone, a branch that holds nothing past the commit Owlery last pushed says "Merged" and nothing more | A case with a real git |
| S14, an earlier build | A daemon of an earlier build sends no H1, and the window says "Merged" as today; an earlier window ignores H1 | A case of the words with the field absent |
| S15, git fails or the branch is gone | A read that fails keeps what was last read, and the log says why once. A branch that is gone has no H1 | A case |
| S16, a daemon started again | H1 is in no store. It is read again at the first pass, and until then the line says "Merged" | A case, or S14's |
| S17, a kept question | Given a stage whose commit a hook or a loose file refused, so the daemon keeps it, and which asked a question. When the person merges the pull request by hand and the daemon reads the merge. Then the work item's record holds the stage's decisions, questions and steps and one step for each question with no ruling (H2), its line says "1 step for you", and its view lists the step with the question's text | A case of the layer `daemon` with a real git and a hook that refuses |
| S18, a question in the record | Given a question that stands in the record with no ruling when the merge is read, as where the daemon ended before the ruling. Then it becomes a step the same way | A case |
| S30, an inspector's question | Given an inspection whose newest verdict is `undecided`, whose question nothing ruled on before the merge, whether a commit holds the inspection or the daemon keeps that commit after a hook refused it. Then S17 to S21, S25, S26 and S29 hold for its question as for a stage's, and the kept commit stays until a commit of the branch holds the step | A case of the layer `daemon` with the daemon's own chain, a real git and a hook that refuses, and one of an inspection that was committed |
| S19, once | A question with a ruling gives no step. A daemon started again, and a second read of the merge, leave no second step, also where the person marked the first taken | A case |
| S20, the worktree is busy | While a session, a pane's stage or another change holds the worktree, nothing is written. Once it is free, or after the daemon started again, it is | A case |
| S21, the commit is refused | Where git or a hook refuses the commit, the blocks stand in the worktree's record, which the view reads, the log says why, and they are written no second time | A case |
| S22, a kept commit that does not read | The record gets the decision that says so, as before a merge Owlery asks for | at the base for the words: `apps/desktop/test/cut-files-merge.test.ts`; a case for the merge made by hand |
| S23, the step taken | "Mark taken" takes the step off the line, as of any step | at the base: `apps/desktop/test/kept-findings.test.ts` |
| S24, the chain can go on | A question with no ruling of a work item that is neither merged nor archived and whose worktree stands gets no such step, since a start of the chain has it ruled on | A case |
| S25, archived first | Given a work item archived, with its folder kept or removed, while a kept commit holds a question or its record holds one with no ruling, whether or not Owlery read that the work merged. Then the preview of the archived screen lists what the kept commit holds and the step of each such question, also after the daemon started again. Nothing is written, and the archive's plan and its commit stay as they are | A case of the layer `daemon` for each of the two archives |
| S26, the worktree is gone | Given a work item, not archived, in the state of S25, whose worktree a person removed by hand. Then its line counts the step, its view lists it, and "Mark taken" is refused in the words of today for a work item with no worktree. Nothing is written | A case |
| S29, the worktree is back | Given a work item of S25 or S26 that is restored, or whose worktree stands again. Then a merged one is told as S17 has it, and the step stands once. For one that did not merge the shown step goes, and the chain's next start commits what was kept, as today | A case for each |
| S27, waited and not archived | Given a build that waits for a work item that is not archived, whose branch was pushed with no upstream, merged by hand and pruned. When its chain does not run and the look runs. Then the merge is stored and the build starts, and nothing says any more that it has not merged | A case of the layer `daemon` with a real git and the stand-in for `gh` |
| S28, a release's close | Given a release that is open or closing, and a work item of it, not archived, whose merge by hand left no sign of a push. Then the look stores the merge and the close's next read waits for that work item no more. A closed release waits for none, and no close waits for an archived one | A case of the layer `daemon` with a real git and the stand-in for `gh`, and one of who is waited for |

## User flow

The work changes no flow a user follows. The line and the view say more at a state they show today, and a step for the person is read and marked taken as every step is, so no drawing is owed.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `WorkItem.sinceMerge?: { commits: number \| null }`, an optional field of `apps/desktop/src/shared/protocol-work-item.ts`. `commits` is how many commits the branch's head holds that its merged pull request, as far as the clone shows it, and the base do not, merges and commits of the records alone left out; null where the clone does not hold the merged head and such commits may stand. The field is absent where the pull request did not merge, where the count is zero, where nothing was read yet, and from a daemon of an earlier build | The window, whose build can be another than the daemon's |
| H2 | A step block of `decisions.md`. Its `does:` opens with `Answer a question nothing ruled on: ` and goes on with the question's `asks:` text. Its `grounds:` opens with `On question <id>: `, `<id>` the question's id in that record. Its `by:` is `owlery`. Its state is `left`, then `taken`. While it stands `left` it is no ruling of the question. The question of an inspector's `undecided` verdict stands in `inspection.md` and has no id in the record, so the `grounds:` of its step open with `On the inspector's question of run <N>: `, `<N>` the run that asked it, and the step belongs to the question whose run and words it bears. A block by `orchestrator`, a person's answer or carry at a settle (`apps/desktop/src/daemon/chain/stage-rulings.ts`, #2023) and this step once `taken` each are. For an archived work item, or one whose worktree is gone, the same step stands in `WorkItem.steps` alone and in no file, under the id the record would give it | The window's line and view, the daemon at its next read of the record, and a settle where a later part of the work carries the record into the base |

## Rule changes

| Rule | Document |
|---|---|
| While a resting chain or a release's close waits for a work item, its merged pull request is also looked for where the clone holds no sign of a push or no branch of it, and counts there by the work item's own records | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |
| The sentence of a wait for an archived work item says that Owlery knows of no merged pull request, and never that none merged | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |
| A merged work item whose branch goes on says how many commits the merge does not hold, or that Owlery cannot tell | `docs/product.md` and `docs/product.ko.md`, *The inspection* |
| The line and the section of the merged pull request draw those words | `docs/design.md` and `docs/design.ko.md`, *Components and their states* |
| A question of a stage that nothing ruled on becomes a step for the person once the work merged, and is shown as one while the work item is archived or its worktree is gone | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |

## Statements of a rewritten fact

### R1 What the wait says of an archived work item with no merge stored

Changed by *Scope* item 2.

```
git grep -lE 'archived without a merged|was archived, and|보관되었거나' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle CLAUDE.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/prerequisite-hold.ts`, the sentence and the comment of the hold | rewritten |
| `apps/desktop/test/prerequisite-hold.test.ts`, `apps/desktop/test/daemon-prerequisites.test.ts` | rewritten |
| `docs/architecture.md`, `docs/architecture.ko.md`, the paragraph on what a build waits for | rewritten where it says what the sentence gives of an archived one |
| `apps/desktop/test/prerequisites-turn.test.ts` | stands: it holds the sentence of an archived one with an open pull request |
| `apps/desktop/test/daemon-work-items-archive.test.ts`, `apps/desktop/test/notices.test.ts`, `docs/design.ko.md`, `docs/product.ko.md` | stands: they speak of an archive and not of this wait |

### R2 When the look asks, and what it cannot find

Changed by *Scope* item 1.

```
git grep -lE 'never left the Mac|branch was pushed|was never pushed|no such remote-tracking|그런 작업의 머지된 PR은' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle CLAUDE.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/pull-request-find.ts`, `apps/desktop/src/daemon/merged-of-branch.ts`, their comments | rewritten |
| `docs/architecture.md`, `docs/architecture.ko.md`, the paragraph on the look after a cleared inspection | rewritten |
| `apps/desktop/test/pull-request-find.test.ts`, `apps/desktop/test/look-merged-by-hand.test.ts`, `apps/desktop/test/daemon-pull-request.test.ts` | stands: nothing waits for their work items, and those cost no call as before |
| `apps/desktop/src/renderer/view/menus.ts`, `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/test/chain-branch-name.test.ts`, `apps/desktop/test/daemon-release-settle.test.ts`, `apps/desktop/test/fixtures/sample-gh/gh`, `apps/desktop/test/hand-push.test.ts`, `apps/desktop/test/view-menus.test.ts`, `apps/desktop/test/work-item-form.test.ts`, `apps/desktop/test/worlds.test.ts` | stands: they speak of a rename, another branch or a stand-in, or of a pushed branch |

### R3 What a merged work item's line and section say

Changed by *Scope* items 3 and 4.

```
git grep -lE '"Merged"|offers "Archive"|"Archive"를 내놓|Pull request .{0,12} merged\.|says the pull request merged' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle CLAUDE.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/view/line.ts`, `apps/desktop/src/renderer/view/merge-pull-request.ts` | rewritten |
| `docs/product.md`, `docs/product.ko.md`, the paragraph on the merge from the view; `docs/design.md`, `docs/design.ko.md`, the row of the merge button | rewritten |
| `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots-scene.ts`; `docs/design.md`, `docs/design.ko.md`, the paragraph on the scene's merged work item | rewritten, since the scene's branch goes on by one commit of code |
| `apps/desktop/src/renderer/view/facts.ts` | stands: "Merged" is the pull request's own state |
| `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-merge-pull-request.test.ts`, `apps/desktop/test/merge-pull-request-view.test.ts` | stands: their work items send no H1, and new cases join them |
| `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots.test.ts` | stands: they say that "Archive" is offered once a pull request merged, which it is |
| `apps/desktop/test/daemon-late-reversals.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts` | stands: "Merged" is a work item's name there |

### R4 Which steps the line of a merged work item counts

Changed by *Scope* item 6.

```
git grep -lE 'step that files an issue stays|counts the steps left that file an issue|이슈를 올리는 단계는 사람이|before the merge and after it' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle CLAUDE.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/view/decisions.ts`, `docs/product.md`, `docs/product.ko.md` | rewritten by #2127, after this frame was drawn: the line of a merged work item counts every step left but a kept finding, and no statement of the old fact is left |
| `apps/desktop/test/kept-findings.test.ts` | stands: it holds the count of #2127 |

### R5 When what a kept commit holds is told

Changed by *Scope* item 5.

```
git grep -lE 'about to ask a merge|merge Owlery (asks|is about)|to a merge Owlery|머지를 요청하려' -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle CLAUDE.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/cut-stage-files.ts`, the head's comment | rewritten |
| `docs/architecture.md`, the paragraph on the commit of a finished stage's record, and the same paragraph of `docs/architecture.ko.md`, whose words the search does not match | rewritten |
| `apps/desktop/src/daemon/daemon-parts.ts` | rewritten where it lists who calls the act |

## Removes

- nothing
  why: the work corrects what two sentences and one state say, and each reader it extends still serves the cases it serves today

## What the daemon could do beyond the issue

- **Offer a new work item for the commits since the merge.** The daemon knows the commits, the base and the branch, so the view could fill the "New work item" form with them. The view's sentence names the way and leaves the form to the person.
- **Say it at a release's close.** The close could name each merged work item whose branch goes on, before the release's pull request opens.
- **Read the commits GitHub adds to a branch.** One fetch of the merged head by its id would turn S12's "cannot tell" into a count.

Framed 2026-12-27 by framer, before the build.
