# Design: a step for the person is not lost

The tree as read at `060c452a2`.

## Scope

A stage's answer hands the person steps: a `leaves:` block for each act only they can take, and a `met:` block for each finding outside the work. Owlery writes both into `decisions.md` as steps. Today a step is lost in three places: where the stage fails after it answered, where the daemon takes a kept commit back, and where a pane's session hands the answer to the chain command. The work closes all three, for both blocks, since one cause loses both (`frame/grounding.md` *Facts*).

In:

1. **A stage that fails after it answered keeps its steps** (S1 to S6). Every stage of the daemon's chain takes the one path that changes.
2. **A take-back of a kept commit keeps the steps of its stage** (S7).
3. **A step of a run that left its stage owed says so** (S8 to S10, H1), so a reader who meets the act twice in two wordings knows it may be one.
4. **The chain command writes the steps of each answer it takes**: `route`, `round`, `fix-pass`, `comments` and `inspect` (S11 to S15, H3).
5. **The role bundle's texts say what the chain command now does with a step** (S16), and a role gives no `leaves:` block for an act a step of `decisions.md` already asks for (S17).
6. **The reading of an answer's steps, and the sign, live in one new module**, `apps/desktop/src/daemon/chain/answer-steps.ts`, which the daemon's stage and the chain command both call (H2). No file the work touches passes the size limit: a new case for the chain command stands in a test file of its own, since `apps/desktop/test/chain-command-stages.test.ts` has no room.

Out:

- **A judgment that says which of two steps is the other's double.** The sign answers the issue; *What the daemon could do beyond the issue* names the judgment.
- **The steps of a weighing, a settlement or a ruling's verdict `step`.** Owlery writes them itself, not from a block of an answer, and the chain's next run writes one that a cut left out.
- **A build that a pane's session makes itself.** It hands the chain command no answer, so its act keeps the row of `gaps.md` it has today (S16).
- **The questions of an answer handed to the chain command.** `round` prints them to the session as before.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| #2021: "What a failed stage left for the person stands in the work item's records, or is said to be lost" | A `leaves:` block that stands in a list item, behind `>`, in `<details>` or in a fence that never closes | Nothing is recorded and nothing is said, as for a stage that finished | It is issue #2059 of this milestone, whose cause is the reader of an answer's blocks and not what becomes of a step once read | The reader's change #2059 describes, for `asks:` and `leaves:` | deferred 2026-12-27, #2059: its cause is the reader of an answer's blocks, and what #2059 mends reaches the stages of this work too |
| #2021: "The same step left twice in other words does not stand twice with no sign that it may be one" | Two runs that each finished, such as the passes of two rounds, ask for one act in two wordings | Two steps with no sign. S17 has the second role read the first step and leave none | No run failed, so nothing Owlery reads tells the two apart, and a sign on every second step of a role would stand on steps that are not doubles | A judgment that compares two texts, with its stage, its prompt and its cost | deferred 2026-12-27, #2006: no run failed, so nothing Owlery reads tells the two apart, and no step is lost |
| #2021: "The same step left twice in other words" | In a pane, a hook refuses the record's commit, and the session then hands over another answer that words the act anew in place of the file it had | The refused call's step stands in the worktree's `decisions.md` with no sign, and the second beside it | The refusal tells the session to run the same call with the same file (S14), which leaves one step | Signing or removing the written steps at the refusal, and removing the sign at the call that succeeds | deferred 2026-12-27, #2006: the refusal names the call that leaves one step, and no step is lost |
| #2021: "Where the stage fails after it answered" | A session that failed, was stopped, or ended at a limit before it finished had already written a whole block in its text | Nothing of the text is recorded, as for its questions | The text of a session that did not finish is a draft: the role may have taken the act back in what it had still to write | Reading a partial answer, and a rule for which of its blocks count | deferred 2026-12-27, nothing owed: the text of a session that did not finish is a draft and no answer |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a failed stage keeps its steps | Given a stage of the daemon's chain whose session finished with a `leaves:` block and a `met:` block, and that then fails on what it left, such as a file no commit holds. Then the commit that holds a failed stage's questions and marks holds both steps too, by the role, `left`, and stands before the stage is listed as failed. The view shows them, and the pull request body lists the act under *Read before merging* | daemon cases for a fix pass and for a build, in a test file of their own; the run on the real path of `frame/plan.md` phase 1 |
| S2 each step once | Where the stage's own commit already holds the answer's steps, the failure adds none. A stage that runs again and leaves an act in the words of a step that stands `left` adds none | cases of `apps/desktop/test/stage-outcome.test.ts` |
| S3 the commit's subject | A failed stage's commit that holds a mark bears the subject it bears today, one that holds questions and no mark the subject of a stage's questions, and one that holds steps alone the subject H4 gives. A later build of the phase and the next start of the chain read each as Owlery's own | cases of `apps/desktop/test/stage-outcome.test.ts` and `apps/desktop/test/chain-prompts.test.ts` |
| S4 the commit is refused, held or cut | The steps go where the questions of #2009 go. A hook refuses the commit: they stand written in the worktree's `decisions.md`, for the next commit of it. The worktree takes no commit, or the daemon ends meanwhile: the kept commit holds them, and the chain's next start makes it once, by any subject of S3. The session changed `decisions.md` itself in a build: they are written beside that change and committed by the person | daemon cases for the hook and for the daemon's end over a commit of steps alone; the cases of `apps/desktop/test/chain-failed-questions.test.ts` stay green |
| S5 the steps can be neither committed, kept nor written | The sentence of the stage's failure says that the steps of its answer stand in no record, so the person reads them in the session's answer | a case with a record of decisions that cannot be written |
| S6 a block the reader refuses | An answer with one `leaves:` or `asks:` block the reader refuses fails its stage. Each other block of the answer that reads is kept: its steps, its findings and, where the refused block is a `leaves:` block, its questions. The failure's sentence names the refused line as today, and for a `leaves:` block says too that the step stands in no record | cases of the new module's test file; one daemon case for each of the two blocks |
| S7 a take-back | Given a kept commit the daemon takes back, since the branch was rewritten, another text stands at a path of it, or git refused it a second time. Then the steps of its stage stay in the record, and the decision that says why the stage runs again is committed with them | cases of `apps/desktop/test/cut-commit.test.ts` and `apps/desktop/test/chain-merge-cut.test.ts` |
| S8 the sign | Given a run that ended with its stage still owed: it failed (S1, S6), its kept commit was taken back (S7), it was a fix pass that left a finding open, or a build that asked and left no phase record. Then each step it left that stands `left` bears H1. A step that stood before the run, and one the person marked taken, keep their words | cases for each of the four; the view and the pull request body print the `grounds:` line whole, read in `apps/desktop/src/renderer/shared.ts` and `apps/desktop/src/daemon/github.ts` |
| S9 the act comes twice in two wordings | Given S8, and a run after it that leaves the act in other words. Then two steps stand, and the first bears H1. A merge the person delegated waits for both, as for any step that is no finding | a daemon case whose second run words the act anew |
| S10 the sign changes no reading | A signed step is told as a finding, as one that files an issue, as kept, or as the same words as another, exactly as it would be with no sign: those readings take `does:`, `how:` and the opening of `grounds:` | a case of the new module's test file for each kind |
| S11 a pane's answer leaves its steps | Given an answer with a `leaves:` block and a `met:` block handed to the chain command. Then `decisions.md` holds both steps in the commit of the record the call makes, as the daemon's chain would write them, and the call prints H3 | a case for each of `route`, `round`, `fix-pass`, `comments` and `inspect`, in a test file of its own; the run on the real path of `frame/plan.md` phase 2 |
| S12 a pane's fix pass that leaves a finding open | Its steps bear H1, since the same round's pass is owed again | a case of the same file |
| S13 a pane's verdict with a step | The verdict stands at the branch's head after `inspect`: `owed` hands no second inspection, and the pull request check reads it cleared | a case of the same file, over an inspector's answer that clears and leaves a step |
| S14 a refused call | A call that ends in a refusal of the stage commits nothing. Its sentence names what each step of the answer asks that no commit holds, and says that the same call with the file records them once the cause is mended. A `leaves:` block the reader refuses refuses the call | cases of the same file, a hook's refusal among them, after which the same call leaves one step |
| S15 a route judged earlier | Where `route` commits a judgment an earlier run left in the worktree, it uses no file, says so as today, and prints an empty `left` | a case of the same file |
| S16 the texts of the role bundle | The crafter's, the review's and the memo's texts say that an act has its step wherever its answer is handed to Owlery, a pane's chain command included, and that a build a pane's session makes itself keeps the row of `gaps.md`. The pane's text has the session tell the person each step of `left`, and each step a refusal names where the call is not made again | cases that read the files in the tree, in the test files R2 names |
| S17 an act the record holds | The crafter's text has it give no `leaves:` block for an act a step of `decisions.md` that stands `left` already asks for | a case that reads the file in the tree |
| S18 an inspection that fails | The commit of a failed stage's steps changes `decisions.md` alone, which the gate's input leaves out, so the gate's run stands and the next inspection runs without it. The gate runs again only where the repository's `Check inputs` names the work records | read in `apps/desktop/src/daemon/left-steps.ts` and `apps/desktop/src/daemon/records-place.ts#defaultGateInput`; no case, since the rule does not change |
| S19 older builds | A record a build before this work wrote holds no H1 and reads as before. A build before this work that reads a branch with H4's commit refuses that phase's build with a sentence, and reads every other stage. A step an earlier build lost stays lost | read in `apps/desktop/src/daemon/build-stages.ts` |

## User flow

The work changes no flow a user follows: a step stands where steps already stand, with "Mark taken" as before, and the pane's session tells the person of it in the pane.

## What the daemon could do beyond the issue

- **Say which two steps are one.** The orchestrator's judgment compares a signed step with a later one of the same role and offers the person to mark both taken with one press. It costs a stage of the chain, its prompt and a session for each pair.
- **Hand the next run the steps its last run left.** The daemon can name in the prompt each step the failed run left, so the role leaves none anew. S17 has the role read the record itself, which gives most of it. It costs a block in each prompt that runs a stage again.
- **Record the questions of a pane's answer.** The chain command can write `asks:` blocks as it now writes steps, and the daemon's chain rule on them when it takes the branch over. It costs a rule for who answers a question the session already put to the person.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The sign.** The last sentence of a step's `grounds:`, after the role's own words: "<stage> did not finish in the run that left this step, and a later run may leave the same act again in other words." `<stage>` is the name the chain's failure sentence gives the stage, such as "The fix pass of round 2". `does:` and `how:` stay the role's words | the person, in the view and in the pull request body; phase 2, for a pane's fix pass |
| H2 | **`apps/desktop/src/daemon/chain/answer-steps.ts`.** From a stage's answer and its role it gives the answer without its `met:` blocks, the steps to write, `leaves:` acts first and findings after, and, where the reader refuses a `leaves:` block, that refusal beside the steps that read. It also signs a step with H1 | phase 2, whose five subcommands take an answer's steps from it alone |
| H3 | **The key `left`** of the JSON that `route`, `round`, `fix-pass`, `comments` and `inspect` print: an array with the `does:` text, as `decisions.md` holds it, of each step the answer gave, in the record's order, and `[]` where it gave none. Each other key stays as it is | the pane's session, by `apps/desktop/role-bundle/skills/inspection/SKILL.md` |
| H4 | **The subject** `chore: record what a stage left for the person to do`, of a commit that holds a failed stage's steps and neither a question nor a mark | the build of a phase, which refuses a commit it does not know, and the chain's next start over a kept commit |

## Rule changes

| Rule | Document |
|---|---|
| A step a stage's answer leaves outlives the run that left it, whether the stage finished, failed or was taken back, and a step of a run that left its stage owed says so at the end of its grounds | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가*, a new rule after the one that opens "A question a stage asks is committed" |
| A take-back of a kept commit keeps each step the stage left | the same sections of the same documents, in the rule that opens "The daemon keeps the commit of a finished stage's record" |
| The chain command writes a `met:` block of a pane's answer as the daemon does | the same sections of the same documents, in the rule that opens "A stage hands over what it met outside its work item" |
| The chain command writes each step of an answer in the commit of the record it makes and names them to the session, and a refused call names those no commit holds | the same sections of the same documents, in the rule that opens "In a pane the session runs each stage" |
| The `grounds:` of a step may end with Owlery's sign | `docs/aicd.md`, *The record blocks*, and `docs/aicd.ko.md`, *기록의 블록*, in the item on a step left for the person |

## Statements of a rewritten fact

### R1 what becomes of a step where its stage fails or its commit is taken back

*Scope* items 1 and 2 and H4 change it.

```
git grep -n -i -E "leaves no step\. Each|no commit of the branch holds|어느 커밋에도 없는 것만|the step goes|with its step, and|takes that step back|each step, question and decision the head holds|leave no question\.|failed stage (of work item .* )?asked|what it asked and what it changed|a stage's questions alone|failed stage's questions and" -- apps/desktop docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/record-names.ts`, "The subject of the commit of a stage's questions alone" | `rewritten`, since that commit may hold steps too |
| `apps/desktop/src/daemon/cut-commit.ts`, "The commit of a stage's record, or of what a failed stage asked or changed" | `rewritten` |
| `apps/desktop/src/daemon/cut-commit.ts`, "The text of the record of decisions without what the kept commit wrote there" | `rewritten` |
| `apps/desktop/src/daemon/cut-commit.ts`, "The questions of a stage that commits no record" | `rewritten` |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "An answer with a block the reader refuses" | `rewritten` |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "A failed stage whose own commit was not made leaves no step" | `rewritten` |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "A stage that failed may have committed nothing of its own" | `rewritten` |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, "Records in the work item's record of decisions what a failed stage asked" | `rewritten` |
| `apps/desktop/src/daemon/daemon-chain-stage.ts`, the log's sentence "what a failed stage of work item" | `rewritten`, with what the stage left |
| `apps/desktop/src/daemon/stage-commit-kept.ts`, "It keeps the commit of what a failed stage asked or changed" | `rewritten` |
| `apps/desktop/test/chain-failed-questions.test.ts`, "The paths of each commit that holds a stage's questions alone" | `stands`, since its answers leave no step |
| `apps/desktop/test/chain-failed-questions.test.ts`, the expectation of the log's sentence | `rewritten` with the sentence |
| `apps/desktop/test/chain-merge-cut.test.ts`, "is taken back with its step, and leaves its question in the record" | `removed`, `apps/desktop/test/chain-merge-cut.test.ts` |
| `apps/desktop/test/cut-commit.test.ts`, "is taken back where the branch was rewritten" | `removed`, `apps/desktop/test/cut-commit.test.ts` |
| `apps/desktop/test/cut-commit.test.ts`, "leaves each block that carries the person's word" | `rewritten` where its expectation reads the grounds of the step the head holds, which now bear H1 |
| `apps/desktop/test/cut-commit.test.ts`, "of what a failed stage asked and changed on the machine is made once" | `stands`, since its commit holds no step; a case beside it holds one with a step |
| `apps/desktop/test/cut-commit.test.ts`, "keeps the id its step took where another block had its own" | `removed`, `apps/desktop/test/cut-commit.test.ts` |
| `apps/desktop/test/menu-dialogs.test.ts`, "Ignored by the clone's own list" | `stands`, since it is about git's ignore rule |
| `apps/desktop/test/stage-outcome.test.ts`, "records a failed stage's questions and `local` decisions in one commit" | `rewritten`, with the steps |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A block that carries a person's word stays" | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "사람의 말이 있는 블록은 남고" | `rewritten` |

### R2 what the chain command writes of an answer's blocks

*Scope* items 4 and 5 change it.

```
git grep -n -i -E "no step is written|writes no step from|command records none|records nowhere|record of the act, as|its one record is|체인 명령은 기록하지" -- apps/desktop docs
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/agents/crafter.md` *Order of work*, "That step is the one record of the act" and "where no step is written" | `rewritten` |
| `apps/desktop/role-bundle/skills/code-review/SKILL.md` *Two stages, in order*, "In a pane, where no step is written" | `rewritten` |
| `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*, "In a pane, where no step is written" | `rewritten` |
| `apps/desktop/role-bundle/skills/implement/framing.md` *Rules*, "In a pane, whose chain command writes no step from an answer" | `rewritten` |
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` *A role is a subagent of the bundle*, "Show the person each `met:` block of a role's answer" | `rewritten` |
| `apps/desktop/test/role-bundle-findings.test.ts`, "has a pane's session show the person each `met:` block", and its expectation | `rewritten` |
| `apps/desktop/test/role-bundle-frame.test.ts`, "writes an act that leaves the machine once", and its two expectations of a pane | `rewritten` |
| `apps/desktop/test/role-bundle-review.test.ts`, "An act that leaves the machine, which the cell names as the person's" | `rewritten` |
| `apps/desktop/test/role-bundle-texts.test.ts`, "That step is the one record of the act" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "In a pane the session shows the block to the person" | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "칸에서는 세션이 그 블록을 사람에게 보이고" | `rewritten` |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The expectation that a take-back of a merge pass removes the pass's step | `apps/desktop/test/chain-merge-cut.test.ts` | The same case expects the step with H1. What else it holds, the question that stays and the decision that says why, stays |
| The expectations that a take-back removes the stage's step, after a rewritten branch and after a second refusal beside another hand's step | `apps/desktop/test/cut-commit.test.ts` | The same two cases expect the step with H1, under the id it took |
| The pane's exception to an act's one record, for a round, a pass and an inspection | `apps/desktop/role-bundle/agents/crafter.md` *Order of work*, `apps/desktop/role-bundle/skills/code-review/SKILL.md` *Two stages, in order*, `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* and `apps/desktop/role-bundle/skills/implement/framing.md` *Rules* | `decisions.md` owns the act there too. The exception stays for a build a pane's session makes itself |

Framed 2026-12-27 by framer, before the build.
