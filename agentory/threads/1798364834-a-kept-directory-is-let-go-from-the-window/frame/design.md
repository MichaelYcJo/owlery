# Design: a kept directory is let go from the window (#2023)

The tree as read at `d09214f37`.

#1744 with #2010 is built and not merged, and this work stands on it: its branch, read on 2026-12-27, adds the reasons *a part still to merge*. A *row* below is one reason a settle keeps a work item's directory for, as the dialog "Settle the records…" lists it under "Keeps".

## Scope

Every reason a settle keeps a directory for, with what ends it in the window once this is built. Today only the first has a press.

| The row | The press that ends it | Scenario |
|---|---|---|
| A decision stands `reversed` | "Carry to an issue…", as today | |
| A step that files an issue is left | "Mark taken" | S1 |
| A question is open | "Answer…" or "Carry to an issue…" | S9, S13 |
| A stage's question has no ruling | "Answer…" or "Carry to an issue…" | S10, S13 |
| A row of the closing memo is open, one for a later part of the work among them | "Answer…" or "Carry to an issue…" | S11, S13 |
| The plan leaves a phase open | "Carry to an issue…" | S14 |
| The reader refuses a block of `decisions.md` | None. The row says what ends it | S6 |
| The closing memo is of the form before this one, does not read, or holds no block | None. The row says what ends it | S6 |
| A record is a link, or git cannot read it | None. The row says what ends it | S6 |
| The directory is the own work of the branch the settle is read on | None. The row says what ends it | S6 |

In:

1. **"Mark taken" on a step's row, and a row that no press ends says what does.** Which rows a press ends, and the text it writes, is a new subject: `apps/desktop/src/daemon/kept-row-ends.ts`. S1 to S6, H1, H2, H4.
2. **"Answer…" on a question's row and on an open row of the closing memo.** It opens a dialog of its own, a new subject: `apps/desktop/src/renderer/answer-row.ts`, with its words in `apps/desktop/src/renderer/view/answer-row.ts`. S9 to S12.
3. **"Carry to an issue…" on those rows and on the plan's row.** It opens the dialog of the carry that stands today. The draft for a row that is no decision is a new subject: `apps/desktop/src/daemon/kept-row-draft.ts`. S13 to S16, H3.
4. **The check of the checkout and the commit of one record** are taken out of `apps/desktop/src/daemon/decision-carry-checkout.ts` into a module of their own, `apps/desktop/src/daemon/record-in-checkout.ts`, which the carry and the two presses above call. So they refuse the same states and put a record back the same way.
5. **The places that send a person elsewhere name the dialog**: a merged work item's view beside a press that does not reach the settle (S7), and the pull request of a settle the daemon starts (S8).
6. **The role bundle says who closes the row of a later part that is given up**, in *4. The closing memo — only what the diff cannot show* of `apps/desktop/role-bundle/skills/implement/SKILL.md`: the person, at a settle. A comment on #2023 asks for it.

Where a press writes, on whose word, and what a rule on the base does to it:

- **One commit for each press, on the branch the repository's main checkout stands on, and nothing is pushed.** This is where the settle's own commit and today's carry land. The dialog names the branch before the press.
- **It stands on the person's press alone.** No timer, no chain, no agent and no settle the daemon starts makes one.
- **A rule on the base meets the person's push, not the commit.** Where the base takes pull requests alone, the person checks out a branch of their own first, and the presses and the settle's commit go into one pull request of theirs. Each commit ends with `AICD-Routing: no work item`, so Owlery's check passes that pull request as it passes a settle's.
- **A squash merge of it keeps the removal alone in the base's history.** The person's answers stay in the pull request's commits, and in the issue where the row was carried.

Out:

- **An issue opened for a step.** The person files it as the step says and marks the step taken. A finding may tell of a hole nobody has mended, and Owlery files none by itself (`docs/architecture.md` *Code runs the order, the orchestrator judges*).
- **A mark or an answer given in a merged work item's view reaching the base.** It stays in the worktree, as today, and the view says so (S7).
- **AgenticSeal's own settle**, which this repository's releases run.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "The settle then removes the directory in the same run." | The settle is one the daemon starts for a release | Its pull request keeps the directory, gives each row, and names "Settle the records…" as the place that ends it (S8). The directory goes at the next settle that reads a commit holding the act | No person is at that run, and the acts are the person's | Presses on the release's row that write on the settle's branch, a push for each, and a new inspection of that pull request's head by the check | deferred 2026-12-27, #2006: the issue's words are of the plan a person has open, which the window's dialog shows, and no person is at the daemon's run. The owner is named the reading in the release's report |

## User scenarios & acceptance *(mandatory)*

"The dialog" is the one of "Settle the records…". "The checkout" is the repository's main checkout.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a step is taken | **Given** a directory kept for a step that files an issue. **When** the person presses "Mark taken" on its row. **Then** the step stands `taken` in one commit in the checkout, the dialog says so and reads the plan again, and where no other row stands the directory is under "Removes" | A case at the daemon on a repository git made, and one of the dialog. Red at the base, which has no such press |
| S2 the same run | **When** the person then presses "Settle". **Then** the directory goes in the settle's commit, with no worktree of the work item on the machine | A built-app case: both presses, then `git log` of the checkout |
| S3 the act cannot be made | **Given** a checkout that moved since the plan was read, stands on another branch than the plan's or on none, has a rebase, a merge, a cherry-pick or a revert under way, or lists the record as changed; a git that knows no identity; a row that no longer stands as the plan gave it; or a hook that refuses the commit. **Then** the record stands as the commit holds it, nothing is staged, the dialog says why, and the plan is read again. While the plan is blocked, no press of these is on | A case for each at the daemon, and one of the dialog |
| S4 Owlery ends between the write and the commit | **Then** the record is a changed path of the checkout. The next plan is blocked and names it, until the person commits it or puts it back | A case on a repository in that state |
| S5 two presses at once, from two windows | **Then** they run one after the other. The second is refused, since the checkout moved, and writes nothing | A case |
| S6 a row no press ends | **Then** its words say what ends it. For a record: that the directory goes at the settle after a commit that mends the file they name, or in a commit that removes the directory. For a link and a record git could not read, which can read again with no commit: that the directory goes at a settle that reads it, as after such a commit. For a branch's own work: that it goes at a settle read on another branch, once that branch has merged. The settle command and a release's pull request say it too, and the pull request still gives no word of a refused line | A case for each such row of the table of *Scope* |
| S7 the view of a merged work item | **Given** a step that files an issue and is left, or an open question that the view takes an answer to. **Then** a sentence by the press says that no settle reads a mark or an answer given there, and that a row that still keeps a directory is ended in "Settle the records…" of the repository's menu, which reads the commit the main checkout stands at. Before the merge no such sentence stands | A case of the view |
| S8 a settle the daemon starts | **Given** it keeps a directory with a row that a press ends. **Then** its pull request says that "Settle the records…" ends such rows where they still keep their directory, in the checkout with that branch checked out and level with the remote, and that the directory goes at the settle after that commit reached the branch and is kept until then. With no such row it does not say so | A case of the body |
| S9 an open question is answered | **When** the person presses "Answer…", picks an option or types words of their own, and sends it. **Then** the record holds the answer as H4 states, and S1's end follows | A case at the daemon, one of the dialog's words, and a built-app case |
| S10 a stage's question is answered | **Then** the person's answer is its ruling (H4): the settle no longer keeps the directory for it, and a chain that reads the record later asks for no ruling on it | A case at the daemon and one of the reading of rulings, red at the base |
| S11 a row of the closing memo is answered | **Given** an open row of any kind, a later part that is given up among them. **When** the person says what answered it or that it is given up. **Then** the row stands `closed` as H4 states, and the directory goes unless another row keeps it | A case with a row of a run and one with a row of a later part |
| S12 the words are not lost | An empty answer is not sent. After a refusal the dialog stays open with the words in it. After a close it opens again with them, until the row is ended or the window loads again | Cases of the dialog |
| S13 a question or a row of the memo goes to an issue | **When** the person carries it to a new issue, or to one that exists. **Then** the record names the issue as H4 states, and S1's end follows. What refuses a carry of a decision refuses this one | Cases at the daemon with a stand-in for `gh`, and one run through the person's `gh` (`frame/plan.md`, phase 3) |
| S14 the plan's open phases go to an issue | **Then** each phase the row names holds `deferred #<issue>`, one issue for all of them, and the draft names each. The dialog says that a later part is built from these records, and that the settle removes them once no other row stands | A case with one open phase, one with two, and one whose cell holds other text |
| S15 the issue was opened and the commit was not made | **Then** the dialog names the issue and puts its number into its field, so the next press opens no second one | A case for a row that is no decision, beside the one of a decision |
| S16 what reaches GitHub | A text of the record stands in a fence or a code span of the draft, and nothing leaves the machine before the press. No commit of these presses holds a word of the row or of the answer in its message | A case of the draft and one of the commit's message |
| S17 builds of two ages | A window of an earlier build shows each row without the new presses. A window of this build shows, for a daemon of an earlier build, the presses that daemon knows | A case of the dialog's words on a plan with no H1 |

## User flow

The work changes what a person meets in "Settle the records…": rows under "Keeps" gain presses that end them. It owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **What ends a row.** `SettleRow` of `apps/desktop/src/shared/protocol-settle.ts` gains the optional field `ends`: `{ row, does, asks?, options?, default? }`. `row` is `{ is, id }`, `is` one of `step`, `question`, `ask`, `memo` and `plan`, and `id` the block's number, left out for `plan`. `does` lists one or more of `take`, `answer` and `carry`. `asks` is the text a person answers, the question's or the memo row's `item:`, and `options` and `default` are the question's. The field stands on each row a press of this work ends, beside `decision` where a row holds both, and on no other row. No row of a directory that is the branch's own work holds it, since that work is still running | The window; phases 2 and 3, which add `answer` and `carry` to `does` |
| H2 | **The act.** A client sends `endSettleRow` with `requestId`, `id` (the repository), `directory`, `branch` and `commit` (the plan's, since the dialog names the branch, and a checkout can switch to another at the same commit), `row` as H1 gives it, and `answer`, one text, for a question or a memo row, left out for a step. The daemon answers `done` once the commit stands, or `error` with one sentence and no file changed. It runs in the queue of the checkout's changes | The window; phase 2 |
| H3 | **The carry of a row that is no decision.** `draftCarry`, `carryDraft` and `carryDecision` hold `row`, as H1 gives it, in the place of `decision`. A message with both or neither is refused. Such a carry names no work item, since it is made in the main checkout alone | The window |
| H4 | **What a press writes in the record**, each text on one line. A step: `state: taken`. An open question: `state: answered` and `answer: <words>`. A stage's question: a new block at the record's end, `question: <next id>` with the `asks:` of the stage's question, `grounds:` that open `On question <its id>: ` and name the stage, `state: answered` and `answer: <words>`; an `answered` question whose grounds open so is the stage's question's ruling, as a decision or a step by the orchestrator is. An open row of the memo: `state: closed` and `closure: the person, at a settle: <words>`. Carried to an issue, `<words>` are `carried to #<number>` for both kinds of question, and the memo's line is `closure: carried to #<number>`. An open phase of the plan: its Status cell reads `deferred #<number>` in the place of what it held | Phases 2 and 3; the chain, a later settle, and a builder of a later part; an earlier build of Owlery, which reads each form and goes on keeping the directory of a stage's question |

## What the daemon could do beyond the issue

- **Say in the window how many records wait to be let go, and since when.** The daemon reads the default branch and each release's branch already, so a repository's line could say that three directories are kept and none has been ended for a month. Cost: one more read at each fetch, a line, and its rules of quiet.
- **Take over a mark made in the work item's view after the merge.** The daemon holds the worktree's record, so the settle's row could say "You marked this taken on 20 December" and take it over at one press. Cost: matching each kept directory to a work item and comparing two records at each plan.
- **Send the acts as a pull request where the base takes no push.** The daemon reads a base's rules for its merges already. Cost: a branch, a push and a pull request from the dialog, which leave the machine.
- **End the rows on the release's own row, before the daemon's settle.** Cost: the case left out above.

None is part of this work.

## Rule changes

Each document is changed in both editions.

| Rule | Document |
|---|---|
| A person ends an open row of a merged work item's record from the dialog of the settle, and a mark or an answer given in the work item's view after the merge stays in its worktree | `docs/architecture.md` and `docs/architecture.ko.md`, *Records are committed to the repository*, the rule on the states of a decision and a question |
| Each press on a kept directory's row writes one commit of the one record on the branch the main checkout stands on, at the person's press alone, and pushes nothing; a row no press ends says what does | `docs/architecture.md` and `docs/architecture.ko.md`, *Records are committed to the repository*, the rule on the settle from the window |
| A person carries to an issue, from the settle's dialog, an open question, a stage's question with no ruling, an open row of the closing memo and the plan's open phases as they carry a reversed decision | `docs/architecture.md` and `docs/architecture.ko.md`, *Records are committed to the repository*, the rule on the carry from the settle's dialog |
| The person's answer to a stage's question, given at a settle, is its ruling | `docs/architecture.md` and `docs/architecture.ko.md`, *Records are committed to the repository*, the rule that a work item's records are the one source; `docs/aicd.md` and `docs/aicd.ko.md`, *The record blocks*, the item on `decisions.md` |
| A row of the closing memo that a person closes at a settle holds the opening H4 gives, and neither opening of a stage's | `docs/aicd.md` and `docs/aicd.ko.md`, *The record blocks*, the item on a row of the closing memo |
| The dialog of a settle draws the presses of a row, and the dialog that takes an answer has a form | `docs/design.md` and `docs/design.ko.md`, *Components and their states*, the rows of the dialog of a settle, of the dialog of a carry and of the steps of a work item's view, and one new row; and the places there that list the views of the screenshots |

## Statements of a rewritten fact

Each search ran at the commit above and over the branch of #1744 with #2010. A row marked *(#1744)* stands on that branch alone. The Korean edition of each document goes with the English one.

### R1 what ends a kept directory after the merge

*Scope* items 1 to 3 and the first two rows of *Rule changes*.

```
git grep -nE "in a commit of their own|no other row holds|no press ends|marked in the work item's worktree alone|mend or remove|mends or removes" -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, "No chain rules on a stage's question once the work item has merged" | `rewritten` |
| `docs/architecture.md` *Records are committed to the repository*, "and no press ends either" *(#1744)* | `rewritten` |
| `docs/aicd.md` *The record blocks*, "The person's "Mark taken" in the work item's view writes `taken`", which the search does not find | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "the person mends or removes it by hand", in both places | `stands`: it speaks of the directories a close waits for, which no press ends |
| `docs/design.md` *Components and their states*, "no other row holds it, and neither does a row from a daemon of an earlier build" | `rewritten` |
| `apps/desktop/src/daemon/settle.ts`, "holds the decision's id as `decision`, and no other row holds one" | `stands`: `ends` is another field |
| `apps/desktop/src/daemon/release-settle.ts` and `apps/desktop/src/daemon/release-close.ts`, "mend or remove" | `stands`: both speak of those same directories |

### R2 what rules on a stage's question

*Scope* item 2 and H4.

```
git grep -nE "[Ii]ts ruling is the|the ruling is the mark|has its ruling where|decision or a step by" -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The record blocks*, "its ruling is the decision or the step whose `grounds:` opens with" | `rewritten` |
| `docs/architecture.md` *Records are committed to the repository*, "its ruling is the decision or the step whose grounds open with its id" | `rewritten` |
| `apps/desktop/src/daemon/chain/stage-rulings.ts`, "the ruling is the mark" and "A question has its ruling where" | `rewritten` |
| `apps/desktop/src/daemon/record-blocks.ts`, "It holds no state: its ruling is the decision or the step" | `rewritten` |
| `apps/desktop/src/daemon/chain/inspector-ruling.ts`, "a decision or a step by `orchestrator`" | `stands`: it speaks of an inspector's question |

### R3 what the dialog of a carry carries

*Scope* item 3 and H3.

```
git grep -nE "[Cc]arr(y|ies|ied|ying) (a|the) (reversed )?decision|carry of (a|the) (reversed )?decision|a reversed decision gives" -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, "A person carries a reversed decision to an issue from the dialog of a repository's settle", and the reference to its opening words | `rewritten` |
| `docs/design.md` *Components and their states*, "A row under \"Keeps\" that a reversed decision gives" | `rewritten` |
| `apps/desktop/src/shared/protocol-carry.ts`, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/daemon/daemon-carry.ts`, `apps/desktop/src/daemon/daemon-parts.ts`, `apps/desktop/src/renderer/carry.ts`, `apps/desktop/src/renderer/view/carry.ts`, `apps/desktop/src/renderer/view/settle.ts`, `apps/desktop/src/renderer/renderer.ts` and `apps/desktop/src/renderer/index.html`, on what a carry or its dialog carries | `rewritten` |
| `apps/desktop/src/daemon/decision-carry-checkout.ts`, "The carry of a reversed decision in a checkout" | `stands`: the carry of another row is `apps/desktop/src/daemon/kept-row-act.ts`'s, so that module holds the carry of a decision alone |
| `apps/desktop/src/daemon/issues.ts` and `apps/desktop/src/daemon/origin-repository.ts`, which say that a decision is carried, in a comment and in a refusal | `rewritten` |
| `apps/desktop/src/daemon/decision-carry.ts`, `apps/desktop/src/daemon/carry-place.ts` and `apps/desktop/src/daemon/daemon-wiring-work-items.ts` | `rewritten`: a comment of each names the carry of another row beside a decision's, and `carry-place.ts` refuses such a carry that names a work item |
| `apps/desktop/src/renderer/work-item-dialogs.ts`, and `docs/architecture.md` *Code runs the order, the orchestrator judges*, "carries the decision" | `stands`: a message and a commit hold a decision there |
| `docs/roadmap.md`, the row of a published release | `stands`: it says what that release shipped |

### R4 who closes a row of the closing memo, and how the row then opens

*Scope* items 2, 3 and 6 and H4.

```
git grep -nE "takes neither opening|closes the row once|settler closes" -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The record blocks*, "A row that a release's settler closes takes neither opening" | `rewritten` |
| `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*, "row the settler closes takes neither opening" | `rewritten` |
| `apps/desktop/role-bundle/skills/implement/SKILL.md`, the same section, "The builder of the later part closes the row once" *(#1744)* | `rewritten` |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The check of a checkout and the commit of one record, from the module of the decision's carry | `apps/desktop/src/daemon/decision-carry-checkout.ts#whyNot` and `apps/desktop/src/daemon/decision-carry-checkout.ts#writeCarried`, the parts of both that hold for any record | `apps/desktop/src/daemon/record-in-checkout.ts`. The cases of `apps/desktop/test/decision-carry-checkout.test.ts` stay and hold them through the carry |
| The advice to remove a directory by a commit of one's own once its question is read or its issue filed | `docs/architecture.md` *Records are committed to the repository* | The presses of *Scope*, and the words of S6 |

Framed 2026-12-27 by framer, before the build.
