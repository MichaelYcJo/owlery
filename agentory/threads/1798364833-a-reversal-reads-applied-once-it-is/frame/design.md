# Design: a reversal reads applied once a pass says it is (#2048)

The tree as read at `d642704981f874f86134c2efac3c9561833373e9`. A fold of 2026-12-29 read each statement below again on the release branch after release 0.22.0, at `d588a30e96a7c38ffdf4c9cc92c73a087b4248b4`, before any of it was built.

A *reversal* is what a person says against a decision Owlery made without asking them, by "Reverse" in the work item's view. A *pass* is a crafter's fix pass that got the reversal in its prompt.

## Scope

In:

1. **The pass says what became of each reversal it got.** Its answer holds one block for each (H1). Owlery checks what a script reads exactly, which is the block's form, the decision it names and that the branch holds the commit it names. Whether the commit does what the person asked is read by the next party that judges, a round or the inspection (item 6). S1 to S5.
2. **The record keeps what the pass said.** A decision stands `applied` with the commit the pass named, or in a new state, `returned`, with the pass's reason (H2). S1 to S6.
3. **A returned reversal is a step for the person**, written in the same commit (H3). It holds a merge given to Owlery until the person ends it. S2, S7, S8.
4. **The person answers a returned reversal.** "Reverse" says it again in other words, "Mark taken" on its step leaves the decision as it was made, and after the merge the settle's dialog offers "Carry to an issue…" and "Mark taken" on its row. S7 to S10.
5. **The window says which it is.** Until a pass has said it, the row reads "Reversed" and says that no pass has answered it yet. Then it reads "Applied in" with the commit, or that it was not carried out, with the reason (H6). S1, S2, S11.
6. **The role texts ask for the block and read the result**: `apps/desktop/role-bundle/agents/crafter.md` and `apps/desktop/role-bundle/skills/implement/fix-pass.md` for the pass, `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/agents/inspector.md` for the readers. A reader holds the tree to the person's `reversal:` where a decision stands `applied`, and to its `decided:` where it stands `returned`. In a pane the session tells the person of each returned one (H4). S3, S12.
7. **A merge given to Owlery waits while any reversal stands that no pass has answered**, whatever the decision weighs (H5). A comment of 2026-12-26 on #2048 adds this to the issue, from the session that built #548. S13 to S15.

The reading of a reversal, of its block in an answer and of its step is a module of its own, `apps/desktop/src/daemon/chain/reversal-answers.ts`. The state in the record stays with the record's own readers and writers.

Out:

- **A script that judges from the diff whether a reversal was carried out.** That is a judgment of meaning.
- **Who may write a decision's state.** That is #2037's, whose first part stands in the tree. It puts back what a stage's session changed in `decisions.md`, so a pass says what became of a reversal in its answer alone (H2).
- **A reversal made after the merge.** No pass comes, the row says so, and the view offers the carry, as today. The words of item 5 give way to that sentence there.
- **A reversal made after the last fix pass** needs nothing of its own. Its commit lapses the inspection, "New inspection" starts a fix pass on it, and that pass answers it as any other. S14 holds the merge meanwhile.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "a reversal reads as applied only where the pass that got it says that it carried it out" | The work item's route has no review, so it has no fix pass and no pass gets the reversal | The row reads "Reversed" and says that no pass has answered it. A merge given to Owlery waits for the person, who is told once, and its sentence names the two ways on: a route with a review by "Route…", or a merge by hand (S15) | It never reads as applied, and the person is told | A crafter's pass on no round, in the order, the prompt, the recorder and the pane | deferred 2026-12-27, #2006: the row tells the person that no pass answered, and the merge waits with two ways on |
| "a reversal reads as applied only where the pass that got it says that it carried it out" | A record written before this work holds `applied` for a pass that did nothing | It still reads "Applied in" with that commit | No record tells which of them a pass carried out | A read of each such record by a person or an agent | rejected 2026-12-27: nothing in the record tells a false one from a true one, and a guess would call work undone that was done |

## User scenarios & acceptance *(mandatory)*

"At the base" is the tree named above, at either commit.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a pass that carried it out | **Given** a decision that stands `reversed` and a pass whose block says `applied` with a commit the branch holds. **When** the pass is recorded. **Then** the decision stands `applied` with that commit, and not with the branch's head where the two differ | A case, red at the base, which writes the head |
| S2 a pass that did not | **Given** the same, and a block that says `returned` with a reason. **Then** the decision stands `returned` with the reason, the person's words are kept, and a step for the person stands in the same commit | A case, red at the base, which writes `applied`. It takes the issue's own: "Sign them with my key." and a session that holds no key |
| S3 a pass that carried out a part | The pass answers `returned`, and its reason says what stands and what is missing | Read in the role text |
| S4 a pass that says nothing | **Given** an answer with no block for a reversal it got, or with the form of H1 repeated and not filled in. **Then** the decision stands `returned`, with the reason that the pass did not say what became of it, and the step of S2. Where the answer asks a question of its own and this is the record's first pass, the decision stays `reversed`, and the pass after the ruling gets it again. A block that Markdown does not show as one is no answer either, and beside this the person gets the step that any such block of an answer leaves | A case for each |
| S5 a block that does not read | **Given** two blocks for one decision, a block for a decision the prompt did not give, one that lacks its reason or commit, or one that names a commit the branch does not hold. **Then** the pass fails with the block and why, nothing of the record is committed, and the decision stays `reversed` | A case for each, beside those of a close |
| S6 a record's commit that was cut off or refused | **Given** a pass whose record commit did not stand, because the daemon ended or because git refused it. **When** the chain starts again and makes that commit, with no session. **Then** each decision and each step stands once, as the pass said it. Where the person has answered a returned one meanwhile, by "Reverse" or "Mark taken", their answer stands as they left it. **When** the pass has to run again instead, **then** the decision stands `reversed`, its step is gone, and the new pass answers it, but for one the person has answered, which stands as they left it | A case for `applied` and one for `returned`, on each of the two ways, and one for each answer of the person's. The refusal is one that stands with no hook of the repository's (`frame/plan.md` *Overlap with the release*, #314) |
| S7 the person says it again | **Given** a `returned` decision. **When** the person presses "Reverse" and says it in other words. **Then** the decision stands `reversed` with the new words, the old reason is gone, its step reads "Taken", and the next pass gets it. A press while a stage of the chain runs counts the same | A case at the daemon and one at the window |
| S8 the person lets it be | **When** the person presses "Mark taken" on the step. **Then** the decision stays `returned` with its reason, and it holds no merge. Owlery sends the mark's commit to the pull request, and the merge goes on with no new inspection | A case |
| S9 the work merged with a returned reversal nobody ended | **When** a settle runs. **Then** it keeps the directory while the step is left, in one row that names the decision with both texts and offers "Carry to an issue…" and "Mark taken". The issue's draft holds the pass's reason too | A case for the settle's reading, one for each press and one for the draft |
| S10 the same, where the record at the settle's commit holds the step taken or the decision `carried` | **Then** the settle removes the directory, a carried decision's step that still stands left among it. A mark made in the work item's view after the merge stands in the worktree alone, and the view says there that no settle reads it. A "Reverse" made after the merge on a returned decision is a reversal after the merge, whose row offers the carry | A case for each |
| S11 the window between the two | **Given** a `reversed` decision whose work has not merged. **Then** its row says that no pass has answered it yet, the line counts it as reversed, and "Reverse" is not offered. On a `returned` one the row gives the reason, "Reverse" is offered, and the list's filter of decisions finds the work item | Cases of the view |
| S12 the pane | **When** a pane's session records its pass. **Then** `fix-pass` prints what became of each reversal, and the session tells the person of the returned ones | A case of the command, and one real session (`frame/plan.md`, phase 3) |
| S13 a reversal no commit holds yet | **Given** a merge given to Owlery, a cleared inspection, and a reversal of a decision that is not heavy in the worktree alone. **Then** the merge waits until a commit holds the reversal, the sentence says that Owlery makes that commit and that it lapses the inspection, and nobody is called. Where git refuses that commit, the person is told as for a heavy decision's | A case for each, red at the base, which holds nothing |
| S14 a reversal the branch's head holds, on a route with a review | **Then** the merge waits, since the inspection has lapsed, and "New inspection" runs the pass | A case |
| S15 the same on a route with no review, once a new inspection cleared | **Then** the merge waits for the person. The sentence says that no fix pass runs on this route, and the two ways on. The work item stands among those that wait for the person, and they are told once | A case, red at the base, which merges |

## User flow

The work changes what a person meets after "Reverse" and what they can do where the pass did not carry it out. It owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | One `aicd` block of a fix pass's answer for each reversal the prompt gave. Its first line is `reversal: <the decision's id>`. Its second is `verdict:` with `applied <commit>`, 7 to 40 hex digits, or `returned`. Its third is `answer:`, one line, which `returned` requires and `applied` may carry. The commit is any the branch's head holds, one from before the pass where the tree did it already. A pass that carried out a part answers `returned`. The kind is declared in `apps/desktop/src/daemon/record-blocks.ts` and joins what a crafter's answer hands over in `apps/desktop/src/daemon/chain/unread-blocks.ts`. Its form, as the prompt and the role text show it, joins the list of `apps/desktop/src/daemon/chain/answer-forms.ts`, so one repeated as it stands says nothing | Phase 1's reader; the crafter, by its role text and the prompt, which shows the form |
| H2 | A decision's block of `decisions.md` in the state `returned`: `state: returned`, the person's `reversal:` as it stood, and one line `answer:` with the reason. No other state holds `answer:`. `returned` comes only from `reversed`, and goes to `reversed` by the person's "Reverse", which takes `answer:` out, or to `carried`. Owlery alone writes it, with the pass's record. A session that writes it into the file has it put back, as any change of the record is, and the person is told. An earlier build of Owlery refuses the block and names its line, and a merge given to it waits | The daemon's readers of the record; the proofer and the inspector; phase 2. The pull request check reads the steps alone |
| H3 | The step beside a `returned` decision. `by: owlery`. `does:` says that the reversal of the decision, named by its id and what it decided, was not carried out. `how:` names "Reverse" and "Mark taken" and what each does. `grounds:` opens with `On the reversal of decision <id>: `, and the reason follows. By that opening, and by nothing else, a reader knows the step of a decision; the newest one is the decision's | Phase 2: a kept commit asks whether the person ended it. Phase 3: "Reverse" marks it taken, the settle asks whether it is left and offers "Mark taken" for it, and the view says of a mark after the merge that no settle reads it. The pull request's body and the merge's hold read it as any step |
| H4 | `fix-pass` of the chain command prints the key `reversals`, a list with one entry for each reversal the pass got: `decision`, the id; `became`, one of `applied`, `returned` or `reversed`; `commit` with `applied`; `why` with `returned`. It is empty where the pass got none | The pane's session, by `apps/desktop/role-bundle/skills/inspection/SKILL.md` |
| H5 | A reversal holds a merge in one of two counts of `RecordHold`, heavy or not, and never in both. `RecordHold.reversed` counts each that no commit holds. Owlery's own commit ends that one, so it names no hold of the person's, as at the base. The key and its type stay. A second count, optional, holds each decision that stands `reversed` at the branch's head. Only the person ends that one, so `PersonHold` gains the value `reversal`, set with `heldForPerson`. It comes after `read` and `record` and before `step` where several hold. A pull request stored by an earlier build holds no second count and reads as before. A client of an earlier build shows the sentence and leaves out the value it does not know | The window and the notices, by `apps/desktop/src/shared/protocol-github.ts` and `apps/desktop/src/shared/merge-left.ts`; the daemon where it judges a merge again right before its call, and where it reads whether a hold has ended |
| H6 | The window's decision gains the state `returned`, and an optional field with the reason, which stands with that state alone. A window of an earlier build shows such a decision as "Reversed" | `apps/desktop/src/renderer/view/decisions.ts`, `apps/desktop/src/daemon/last-look.ts`, which reads a kept look's states, and phase 3 |
| H7 | The file a pass's commit is kept in holds what became of each reversal, in a form numbered above 2, which the tree writes. Forms 1 and 2 still read, their reversals as `applied`. An earlier build does not take a file of the new form, and says so, as it does today for a form it does not know. A start that makes the kept commit writes what the pass said into each decision that stands `reversed` and whose step from that pass does not stand taken. A start that takes the stage back turns the decision to `reversed` and removes that step, unless the person answered it. The pass's record counts as made, where the pass closed no finding, once each reversal stands `applied` or `returned`, or its step stands in any state | The daemon's next start |

## What the daemon could do beyond the issue

- **Hold every merge given to Owlery while a reversal stands unanswered.** Taken, as the comment on #2048 asks: *Scope* item 7. Cost: phase 4.
- **Run a crafter's pass for a reversal on a route with no review.** The person's words would then reach a pass on every route. Cost: a pass that stands on no round, in the order of steps, the prompt, the recorder and the pane, and a party that reads its commit. Not taken.
- **Offer "Reverse" on a decision that stands `applied`.** A person who sees that the commit does not do it could say so from the row. Cost: a second road back to `reversed`, and what it means for a round that already read the commit. Not taken: a round and the inspection read each such decision, and a finding is the way back.
- **Open the named commit from the row.** The person would see what the pass did in one press. Cost: a press on the row and nothing in the daemon. Not taken.

## Rule changes

| Rule | Document |
|---|---|
| A decision is `decided`, `reversed`, `applied`, `returned` or `carried`. The pass that got a reversal says what became of it: `applied` names the commit that holds it, `returned` gives the reason, and a pass that says nothing leaves it `returned`. A returned one leaves a step for the person, who reverses it again or marks the step taken | `docs/architecture.md` *Records are committed to the repository*, the rule on a decision's states, and the same rule of `docs/architecture.ko.md` |
| A fix pass hands back one block for each reversal it got, beside its close blocks | `docs/architecture.md` *Records are committed to the repository*, the rule on who writes each stage's record, and the same rule of `docs/architecture.ko.md` |
| A settle keeps a directory while a `returned` decision's step is left, and offers the carry and "Mark taken" on its row | `docs/architecture.md` *Records are committed to the repository*, the rules on the settle from the window and on the carry, and `docs/design.md` *Components and their states*, the rows on the dialog of a repository's settle and on the dialog of a carry, with the same rules and rows of `docs/architecture.ko.md` and `docs/design.ko.md` |
| A delegated merge waits while a reversal stands that no pass has answered, whatever the decision weighs, and one the branch's head holds waits for the person | `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on what `agentic` decides, and `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the rules on what a work item's line shows of its decisions and on the one state it takes, with the same rules of `docs/architecture.ko.md` and `docs/product.ko.md` |
| What a pass said of a reversal is kept with its commit: a commit made again writes it once, one taken back leaves the decision `reversed` for the next pass, and Owlery commits it with the pass's step before a merge and after one | `docs/architecture.md` *Records are committed to the repository*, the rule that opens "The daemon keeps the commit of a finished stage's record in its run folder", and the same rule of `docs/architecture.ko.md` |
| In a pane `fix-pass` prints under `reversals` what became of each, and the session tells the person | `docs/architecture.md` *Records are committed to the repository*, the rule that opens "In a pane the session runs each stage", and the same rule of `docs/architecture.ko.md` |
| Reversing a returned decision again takes its step in the same write | `docs/aicd.md` *The record blocks*, the item on a step, and the same item of `docs/aicd.ko.md` |
| A reversal the merged commit holds in other words is one it does not hold, so the view offers its carry | `docs/architecture.md` *Records are committed to the repository*, the rule that opens "A reversal the merged commit does not hold", and the same rule of `docs/architecture.ko.md` |
| A decision's block holds the state `returned`, and `answer:` in that state alone | `docs/aicd.md` *The record blocks*, the item on `decisions.md`, and the same item of `docs/aicd.ko.md` |
| A decision's row says that no pass has answered a reversal yet, or on a route with no review that none does and how to come to one, and gives a returned one's reason | `docs/design.md` *Components and their states*, the row of a list of records, and the same row of `docs/design.ko.md` |

## Statements of a rewritten fact

### R1 who writes `applied`, with which commit, and which states there are

*Scope* items 1 and 2. The Korean edition of each document goes with the English one.

```
git grep -nE '`applied|applied <commit>|takes? (the|each) reversal in|takes in reversals|took the reversal in|taken in (by a stage|at the head)' -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/agents/crafter.md` *Order of work*, "take each reversal in" | `rewritten` |
| `apps/desktop/role-bundle/agents/inspector.md` *Order of work*, "that stands `decided` or `applied` against the diff" | `rewritten` |
| `apps/desktop/role-bundle/agents/orchestrator.md`, "the next fix pass then takes the reversal in" | `rewritten` |
| `apps/desktop/src/daemon/build-stages.ts`, the recorder's comment and the line above its write | `rewritten` |
| `apps/desktop/src/daemon/daemon-chain-run.ts`, "written `applied` with the branch's head after the pass" | `rewritten` |
| `apps/desktop/src/daemon/cut-commit.ts`, on a mark undone and on whether a pass's commit is owed | `rewritten` |
| `apps/desktop/src/daemon/stage-commit-kept.ts`, "The reversals the commit marks `applied`" | `rewritten` |
| `apps/desktop/src/daemon/decision-record-text.ts`, on the reversals a commit wrote and on putting them back | `rewritten` |
| `apps/desktop/src/daemon/decision-record-text.ts`, on writing one decision `applied` with the commit that took the reversal in | `stands`: the commit is now the one the pass named, and the sentence is true of it |
| `apps/desktop/src/daemon/record-blocks.ts`, the refusal that lists a decision's states | `rewritten` |
| `apps/desktop/src/daemon/decision-carry.ts`, why a decision is not carried, and "no stage of the work item took the reversal in" | `rewritten` |
| `apps/desktop/src/daemon/settle.ts`, the word of a decision's state in the release's list | `rewritten` |
| `apps/desktop/src/daemon/records-sent.ts`, what a decision landed at | `rewritten` |
| `apps/desktop/src/renderer/view/decisions.ts`, on what a look holds and on a decision that no longer stands as made | `rewritten` |
| `apps/desktop/src/shared/protocol-decisions.ts`, the states and what each landed at | `rewritten` |
| `apps/desktop/src/shared/protocol-route.ts`, a model's judgment applied | `stands`: it speaks of no reversal |
| `docs/aicd.md` *The record blocks*, the item on `decisions.md` | `rewritten` |
| `docs/architecture.md` *Records are committed to the repository*, the rule on a decision's states | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "which takes in reversals alone" | `stands`: such a pass still follows no judgment |
| `docs/design.md`, the scene's merged work item | `stands`: it speaks of a reversal after the merge |

### R2 which reversals hold a merge given to Owlery

*Scope* item 7. The Korean edition of each document goes with the English one.

```
git grep -nE 'your reversal of|heavy decisions the person reversed|has read every heavy|heavy one the person has not read holds|has not read and the steps left|holds it reversed|reversal or a mark|as a reversal does' -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/says.ts`, the words of a reversal in the hold's sentence | `rewritten` |
| `apps/desktop/src/daemon/chain/says.ts`, that a reversal's commit lapses the inspection and a mark's does not | `stands` |
| `apps/desktop/src/daemon/chain/says.ts`, on what holds a merge and which hold is the person's | `rewritten` |
| `apps/desktop/src/daemon/pull-request-watch.ts`, on what `reversed` counts | `rewritten` |
| `apps/desktop/src/shared/protocol-github.ts`, "how many heavy decisions the person reversed with no commit of that yet" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "waits until the person has read every heavy decision and no step is left" | `rewritten` |
| `docs/architecture.md` *Overall layout*, "the heavy decisions the person has not read and the steps left" | `rewritten` |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "A decision holds nothing, except that a heavy one the person has not read holds a merge they delegated" | `rewritten` |
| `docs/product.md`, the same heading, the rule on the one state a work item's line takes, where it lists the holds of a delegated merge that wait for the person | `rewritten`: it gains the reversal no fix pass answered |

### R3 which decision keeps a directory at a settle, and what its row offers

*Scope* item 4. The Korean edition of each document goes with the English one.

```
git grep -nE '`?reversed`? decision' -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/settle.ts`, on when a directory is kept and on what a row holds | `rewritten` |
| `apps/desktop/src/shared/protocol-settle.ts`, on a row's `decision` and `ends` | `rewritten` |
| `apps/desktop/src/shared/protocol-carry.ts`, on what a carry takes | `rewritten` |
| `apps/desktop/src/daemon/decision-carry.ts`, on the carry and why a decision is not carried | `rewritten` |
| `apps/desktop/src/daemon/decision-record-text.ts`, on writing a decision `carried` | `rewritten` |
| `apps/desktop/src/daemon/decision-record-text.ts`, on writing one `applied` | `stands`: a pass's word comes on a `reversed` decision alone |
| `apps/desktop/src/daemon/kept-row-ends.ts` and `apps/desktop/src/daemon/settle-removal.ts`, on a press that is a decision's carry | `rewritten` |
| `apps/desktop/src/renderer/view/settle.ts`, on what a row holds | `rewritten` |
| `docs/architecture.md` *Records are committed to the repository*, the rules on a decision's states, on the settle from the window, on the carry of a decision and on a reversal the merged commit does not hold | `rewritten` |
| `docs/architecture.md` *Records are committed to the repository*, the rules on a person's word and on the carry of another row | `stands`: each speaks of a word of the person's or of a row that is no decision's |
| `docs/design.md` *Components and their states*, the rows on the dialog of a settle and of a carry | `rewritten` |
| `docs/aicd.md`, on what the pull request check reads | `stands`: H2 changes no word the check reads |
| `docs/roadmap.md`, the row of a past release | `stands`: it says what that release did |
| `apps/desktop/src/daemon/chain/step.ts` and `apps/desktop/src/daemon/daemon-word.ts`, on a decision that stands `reversed` | `stands`: a `returned` decision owes no pass and is no word that waits for a commit |
| `apps/desktop/src/daemon/late-reversals.ts` and `apps/desktop/src/shared/protocol-work-item.ts`, on a reversal after the merge | `rewritten` |
| `apps/desktop/src/daemon/daemon-reads.ts`, on the same | `stands` |
| The lines that name the dialog of a carry or its module as "a reversed decision" or "another row", in `apps/desktop/src/daemon/daemon-carry.ts`, `apps/desktop/src/daemon/daemon-parts.ts`, `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, `apps/desktop/src/daemon/decision-carry-checkout.ts`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/kept-row-draft.ts`, `apps/desktop/src/renderer/carry.ts`, `apps/desktop/src/renderer/settle.ts`, `apps/desktop/src/renderer/view/carry.ts`, `apps/desktop/src/renderer/index.html` and `apps/desktop/src/shared/protocol.ts` | `stands`: a returned decision is one the person reversed, and none of these lines says which state it stands in |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The write of every reversal a pass got as `applied` at the branch's head, with no word of the pass | `apps/desktop/src/daemon/build-stages.ts#recordFixPass` | *Scope* item 2 writes what the pass said |
| The pins of that write, whose pass says nothing of the reversal | `apps/desktop/test/chain-judgments.test.ts`, `apps/desktop/test/chain-start.test.ts` and `apps/desktop/test/chain-stage-cut-worktree.test.ts` | S1 and S6 hold them with a block in the answer |
| The pins of the words a reversal's hold is said in, which count heavy decisions alone | `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/watch-merge-waits.test.ts` and `apps/desktop/test/heavy-merge-mended.test.ts` | S13 to S15. The first pull request of the work item, #2171, removed them |

Framed 2026-12-27 by framer, before the build.
