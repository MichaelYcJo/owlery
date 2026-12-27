# Design: a question for the person is not dropped

The tree as read at `d64270498`. The files that #2015's second part changes were read as its branch held them on 2026-12-27, since the build starts once that work has merged.

An *answer* is the final message of a role's session, or the file a pane's session hands the chain command. A *block* is a fenced `aicd` block of an answer.

## Scope

In:

1. **One reading of an answer's blocks.** A new module, `apps/desktop/src/daemon/chain/answer-blocks.ts`, reads an answer as H1 states, with the CommonMark parser of the package `commonmark`. Each reader of a stage's answer takes its blocks from there: `apps/desktop/src/daemon/chain/answers.ts` with every module that reads through it, and `apps/desktop/src/daemon/chain/put-off-costs.ts`. The table *Every block an answer hands over* names them. S1 to S4, S10.
2. **What looks like a block and was not read becomes a step for the person.** S5 to S7, H2. It is written where an answer's steps are written today, for every role and in both the daemon's chain and a pane.
3. **A refusal names the line of the answer the reader opens.** The blocks of what a stage met outside its work item leave their lines behind as empty ones. S8, H3.
4. **A merge pass whose reason does not read says so.** `apps/desktop/src/daemon/merge-pass-stages.ts` takes a refused `no-merge:` block as no reason today. S9.
5. **A plan's `build-after:` block that stands where the plan's reader does not look is refused with its line.** `apps/desktop/src/daemon/prerequisites-record.ts`. S11. The form of the block in the plan does not change.
6. **`fix-pass` and `comments` print the questions of the answer**, and the pane's instructions have the session decide each. S12, S13, H4. `apps/desktop/role-bundle/skills/inspection/SKILL.md`, `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/chain-command-comments.ts`.

Out:

- **The records' reader** (`apps/desktop/src/daemon/record-blocks.ts`, `apps/desktop/src/daemon/markdown-walk.ts`) and its port in the pull request check. A record is Owlery's own text or one whose reader refuses, with the line, whatever it cannot place. A round's record and an inspection's section inside an answer stay with that strict reading.
- **The scanner of `met:` blocks** (`apps/desktop/src/daemon/chain/met-findings.ts`), but for item 3. It drops nothing, and it runs before item 1's reading.
- **What a refused block does.** A block that is found and whose lines do not read still fails its stage with the line and the reason, and the steps that read are kept, as #2021 decided. A block that item 1 now finds in a list is held to the same.
- **A question an agent writes as prose.** No reader takes one, and the answer stays readable in the work item's view.

### Every block an answer hands over

Listed from what declares a kind, each `kind(...)` of `apps/desktop/src/daemon/record-blocks.ts`, matched with the callers that hand `read` or `blocksOf` an answer.

| Block | Whose answer | Today, where it stands in a place the reader does not follow | Who hears | After the work |
|---|---|---|---|---|
| `asks:` | crafter, proofer | no question | nobody | read, S1; else S5 |
| `asks:` | framer, orchestrator, inspector | not read in any place | nobody | S6 |
| `leaves:` | every role | no step | nobody | read, S1; else S5 |
| `closes:` | crafter | the finding stays open; the pass fails unless it also asked something | the person, with no word of the block | read, S1; else S5 beside the failure |
| `met:` | every role | read | the person | unchanged |
| `recommend:` | orchestrator | the stage runs on another model than the one judged | nobody | read, S1; else S5 |
| `settles:` with `follow-up` for a finding Owlery put off | orchestrator | the finding files an issue as one whose cost nobody said | the person, by that word | read, S1 |
| `no-merge:` | crafter | the chain stops and gives no reason | the person, with no word of the block | read, S1, S9 |
| `converging:`, `fold:`, `rules:`, `route:`, `settles:`, `account:`, `verdict:` of a failure's close | orchestrator, crafter | the stage fails, saying that the answer holds none | the person | read, S1; else S5 beside the failure |
| `number:`, `track:` of a release's proposal | orchestrator, with no work item | the proposal is refused, saying that it holds none | the person | read, S1 |
| a round's record, an inspection's section | proofer, inspector | the stage fails with the line | the person | unchanged |
| `build-after:` | framer, in `frame/plan.md` | no prerequisite, so the build starts at once | nobody | S11 |

In a pane the same readers run, and the session hears a refusal. Of the questions, `round` prints them and `fix-pass` and `comments` do not (item 6).

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "Nothing is dropped with no word" | An answer holds a block in the form of a record's kind other than a question's or a step's, such as `decision:` or `unverified:` | Nothing, as today | It is a copy of a record a role shows, and those kinds hold nothing asked of the person. A step for each copy would hold a merge until the person marked it taken | A judgment of meaning on each such block | rejected 2026-12-27: such a block asks nothing of the person, and a step for each copy would hold a merge over nothing |
| "Nothing is dropped with no word" | An answer holds a block of a kind its role hands over at another stage, such as `closes:` in a build's answer | Nothing, as today | The stage has nothing the block could act on | A table of the kinds by stage beside the one by role | deferred 2026-12-27, #2006: it loses nothing the person was asked, and the stage could act on none of it |
| "A stage's answer hands a question over" | The answer of a session that belongs to no work item, a release's proposal or a settle, holds an `asks:` or a `leaves:` block | Nothing, as today | It is no stage's answer: its prompt asks for neither block, and no work item's record could take the step | A place in the release's view for what such a session leaves | deferred 2026-12-27, #2006: no prompt of such a session asks for either block |

## User scenarios & acceptance *(mandatory)*

"Told" means that a step as H2 gives it stands in the work item's `decisions.md`, and in a pane that `left` prints it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a block reads wherever Markdown shows it as one | **Given** an answer whose well-formed block stands in an item of a list or a numbered list, behind `>`, in `<details>` with or without an empty line before it, in a fence that never closes with nothing but its own lines below, or behind an opener that spells `aicd` with another word after it, with more backticks or with tildes. **When** the stage ends. **Then** the block is read as one in plain text is | A case for each place, for `asks:` and for `leaves:`, each red at the base. One case for a kind of the orchestrator's |
| S2 what stands above a block does not hide it | **Given** a well-formed block at the start of its line, below a closed `<details>`, a `<br>`, a quoted fence, a comment that never closes or a longer fence that never closes. **When** the stage ends. **Then** it is read | A case for each, for both kinds. The first three are red at the base; the last two read there and still do |
| S3 a quotation leaves nothing, and the person is told of none | **Given** a block inside a comment that closes, or inside a closed fence that is longer than the block's or of the other character, each at the start of a line, in a list and below a `<details>`. **When** the stage ends. **Then** no question, no step and no failure comes of it | A case for each, for both kinds, seen red with the quotation's rule taken out |
| S4 prose that names a block is no block | **Given** a sentence that names `asks:` or shows three backticks and `aicd` inside a line. **Then** nothing comes of it | A case |
| S5 what looks like a block and was not read is told | **Given** a line that opens an `aicd` fence, indented as code, inside `<pre>`, inside another closed fence no longer than its own, or inside a fence left open in HTML, of whatever length, that a line below the HTML closes. **When** the stage ends. **Then** the stage does not fail for it, and the person is told of the line and of what stands under it | A case for each place, for both kinds, red at the base |
| S6 a block no reader takes is told | **Given** a block that is empty, whose first line opens no kind of Owlery's, as `Asks:` or `asks:Which` do, that is in the record's form of a question or a step, or that asks in the answer of a role whose questions Owlery does not take. **Then** as S5 | A case for each, and one through each of a framer's, an orchestrator's and an inspector's answer |
| S7 one telling for each | **Given** an answer with two such lines, and a stage that runs again and hands back the same. **Then** the record holds one step for each and no third or fourth, also where the second answer holds them at other lines | A case on the record's text |
| S8 the line named is the answer's | **Given** a `met:` block above a refused `leaves:`, `asks:` or `closes:` block. **When** the reader refuses it, in the daemon's chain or in a pane. **Then** the line named is the line in the answer as it was handed over | A case for each of the three, red at the base |
| S9 a merge pass's reason that does not read | **Given** a pass that made no merge, whose `no-merge:` block the reader refuses. **Then** the sentence the chain stops with says that the reason did not read, with the line | A case, red at the base |
| S10 a long answer holds nothing up | **Given** an answer of 500,000 characters. **Then** its reading takes less than one second on the owner's Mac | The build measures it once and writes the time in its phase record. No case times it |
| S11 a plan whose prerequisites were not read | **Given** a `frame/plan.md` whose `build-after:` block H1 finds, or finds as a line it could not read, and the plan's own reader does not. **When** the frame is committed, or the chain comes to the build. **Then** the frame's commit, or the chain, stops with the sentence it has for a block that does not read, naming the line, and at the build with what the person does. A block that names no work, `build-after: none` among them, stops nothing there, and nor does a quoted one | Cases at both places, red at the base |
| S12 a pane hears a pass's questions | **Given** an answer with an `asks:` block. **When** `fix-pass` or `comments` records it. **Then** what the call prints holds the question under `asks`, and an empty list where the answer asks none | A case for each command, red at the base |
| S13 the session decides them | **Given** `asks` printed by `fix-pass` or `comments`. **Then**, before its next call of the chain command, the session rules on each question as it does on a round's, or puts it to the person and waits for the answer. A run that does not stop for questions takes the default | A case that reads the instructions in the tree, and the orchestrator's run of phase 3 |
| S14 a refused call | **Given** a call of `fix-pass` or `comments` that is refused. **Then** it prints no `asks`, commits nothing and leaves the file, so the same call prints them once it records | At the base: the refusal is thrown before anything is printed (`apps/desktop/src/daemon/chain-command-comments.ts`: "throw new Refusal(stoppedSays("), and nothing here moves it. A case on `fix-pass` |
| S15 an earlier build | **Given** a record with H2's step, opened by an Owlery from before this work. **Then** it lists it as any step an answer left | H2 adds no key and no kind. The existing cases of a step's reading |

## User flow

The work changes what a person meets after a stage whose answer held a block Owlery did not read, and what a pane's session does with the questions of a fix pass. It owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The reading of an answer. The text is parsed as CommonMark. A fenced code block whose first info word is `aicd` or `iadd`, in any letter case, is a block wherever it stands, closed or not; one that never closes ends above the opener of the next block; its lines are the parser's, without the marks of the list or quote around it, and its line number is its opener's in the text. An HTML block holds its first line alone, and what stands below it is read in place, together with the text that follows, so a comment or a fence that opens there closes where the answer closes it. The text inside a fence that never closes and is no block is read again the same way. Two things are a quotation, from which nothing is read: a comment that closes, and a closed fence longer than the opener inside it or of the other character, but for an opener below the end tag of the HTML the fence was left open in. HTML that holds its text as written, such as `<pre>`, is not read again. Each other line that opens an `aicd` fence past its indentation and its list and quote marks, and is in no block, is an opening that was not read, given with its line and the lines under it up to the fence that closes it, else to the first empty line or to the next such opening. An opener whose list or quote ends at it, with its lines at the left edge, is such an opening too. A closing fence whose own fence Markdown ended above it opens none, so it hides no block below it: that of such an opening or of one in a paragraph, that of a block in a list, in a quote or indented as code where it stands at the left edge, and that of a fence which the closing fence of a block it shows closed. It is the first line below that can close the fence, above the opener of the next block. A block, or an opening, is no loss where it can hold neither a question nor an action: one of a kind that the role hands over at no stage and that is none of a question's or a step's, and a question that reads `state: answered`, a step that reads `state: taken` or a copy of a stage's question in the orchestrator's answer that rules on it. A form that Owlery's own texts show, repeated as it stands or cut short, hands nothing over to any reader of an answer, a finding met outside the work among them. Those forms stand line for line in one place, `apps/desktop/src/daemon/chain/answer-forms.ts`, which the prompts of the passes are built from and a case holds the role bundle's texts to. Any other block is read with the marks its agent left in it. A value, or an option's label, of control characters alone reads as an empty one | Phases 2 and 3 through the readers of phase 1; the crafter of any later kind of block |
| H2 | The step of an opening that was not read, and of a block S6 names, a step as an answer leaves one, by the role. `does:` names the role and the line, and opens as no step of a finding does (`apps/desktop/src/shared/finding-step.ts`), so it holds a delegated merge until the person marks it taken. `how:` holds the lines under the opening, joined on one line and cut at 2,000 characters with the count of them all. One that stands `left` with the same lines, at whatever line of an answer, is not left again. `grounds:` says that Owlery did not read it and why | The person in the work item's view; the pull request's body and the merge's hold, by the readers of any step; a pane's session under `left` |
| H3 | The answer handed to every reader after the `met:` blocks are taken out keeps its line count: each line of such a block is an empty line with its line end. A round's record or an inspection's section that held such a block is committed with those empty lines | Phase 2's refusals; `apps/desktop/src/daemon/build-stages.ts` and `apps/desktop/src/daemon/stage-records.ts`, which write a record from it |
| H4 | `fix-pass` and `comments` print the key `asks`, the list `round` prints: for each question `asks`, `grounds`, `options` with `label` and `implies` each, and `default`, a label or null. It is empty where the answer asks none | The pane's session, by `apps/desktop/role-bundle/skills/inspection/SKILL.md` |

## Rule changes

| Rule | Document |
|---|---|
| Owlery reads the blocks of a stage's answer wherever Markdown shows a fenced block, a comment or a longer fence around a block makes it a quotation, a form that Owlery's own texts show, repeated as it stands, hands nothing over, and what looks like a block, was not read and may hold a question or an action is a step for the person that names its line | `docs/architecture.md` *Code runs the order, the orchestrator judges*, and the same section of `docs/architecture.ko.md` |
| In a pane, `round`, `fix-pass` and `comments` print the questions of the answer under `asks`, and the session decides each, or has the person's answer to it, before it calls the chain command again. A run that does not stop for questions takes the default | `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on a pane's stages, and the same rule of `docs/architecture.ko.md` |
| A `build-after:` block that names work and stands in a plan where its reader does not look stops the frame's commit and the build, with its line | `docs/aicd.md` *The record blocks*, the item on a plan's prerequisites, and the same item of `docs/aicd.ko.md` |
| A step left for the person also comes of a block in a stage's answer that Owlery did not read and that may ask or leave something | `docs/aicd.md` *The record blocks*, the item on a step left for the person, and the same item of `docs/aicd.ko.md` |

## Statements of a rewritten fact

### R1 what becomes of a block an answer's reader does not follow

*Scope* items 1 and 2.

```
git grep -n "An answer is prose around" -- apps/desktop/src apps/desktop/role-bundle docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/answers.ts`, "An answer is prose around its blocks, so what the reader says of the rest of it is not read" | `rewritten` |

### R2 the answer without its `met:` blocks

*Scope* item 3, H3.

```
git grep -nE "without (the|their) blocks|MetFindings.rest|AnswerSteps.rest" -- apps/desktop/src docs apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain/met-findings.ts`, "The findings of an answer: a step for each" | `rewritten` |
| `apps/desktop/src/daemon/chain/answer-steps.ts`, "The answer without the blocks of what the stage met outside its work item" | `rewritten` |
| `apps/desktop/src/daemon/chain-command-left.ts`, "The answer as the stage's recorder reads it" | `stands`: it points at the statement above |

### R3 what `fix-pass` and `comments` print

*Scope* item 6, H4.

```
git grep -nE "asks. holds|prints under .left|recorded: .comments" -- apps/desktop/src apps/desktop/role-bundle docs
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop*, the row `round`, "The answer's `asks` holds each question the proofer asked" | `stands`: the rows `fix-pass` and `comments` gain the same sentence of the crafter's questions |
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` *A role is a subagent of the bundle*, "each step a refusal named that no later call prints under `left`" | `stands`: it is of the steps alone |
| `apps/desktop/src/daemon/chain-command-comments.ts`, "`recorded: "comments"`, the batch, the commit and those steps under `left`" | `rewritten` |
| `apps/desktop/src/daemon/chain-command-comments.ts`, "return { recorded: "comments"" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "prints under `left` what each step asks", and its Korean edition | `stands`: the rule's row of *Rule changes* adds `asks` beside it |

### R4 what the plan's reader leaves to others

*Scope* item 5.

```
git grep -nE "fence the walk cannot place|a fence like the block|A plan with no such block names none" -- apps/desktop/src apps/desktop/test docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/prerequisites-record.ts`, "No other part of the plan is read for it" | `rewritten` |
| `apps/desktop/test/prerequisites-record.test.ts`, "leaves to the plan's other readers a block of another kind" | `removed` `apps/desktop/test/prerequisites-record.test.ts` in part |
| `apps/desktop/test/prerequisites-record.test.ts`, "names no prerequisite for a block that reads none" | `removed` `apps/desktop/test/prerequisites-record.test.ts` in part |
| `docs/aicd.md` *The record blocks*, "A plan with no such block names none", and its Korean edition | `stands`: S11 is of a plan that holds one |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The pin that a `build-after:` block in a list item is left unread beside the plan's own | `apps/desktop/test/prerequisites-record.test.ts` | S11's cases hold the opposite: it is refused with its line. The case keeps its other places: another kind, an empty block, a comment and a fence that never closes |
| The pin that a `build-after:` block behind an opener the record's form does not take names no prerequisite | `apps/desktop/test/prerequisites-record.test.ts` | S11's cases. The case keeps a block that reads none, a plan with no block and a quoted block |
| The pin that an answer without its `met:` blocks loses their lines | `apps/desktop/test/met-findings.test.ts` | The same cases hold the text with H3's empty lines |

## What the daemon could do beyond the issue

- **Ask the session once more for a block it refused, before the stage fails.** The session still stands and holds its context, so one short turn would mend a missing `grounds:` line that today costs the whole stage again. Cost: a resumed turn in the daemon's stage, its bound, its budget and its record of what was said twice. Not taken: it changes what a refused block does, which #2021 decided.
- **Show the line in the answer.** The work item's view could open a stage's answer at the line H2's step names. Cost: a way from a step to a session's text in the window, and nothing in the daemon. Not taken: the step carries the lines themselves.
- **Count the openings that were not read, by role and model.** The ledger could show which model writes blocks Owlery cannot follow. Cost: one field of an entry. Not taken: nobody has met one yet.

Framed 2026-12-27 by framer, before the build.
