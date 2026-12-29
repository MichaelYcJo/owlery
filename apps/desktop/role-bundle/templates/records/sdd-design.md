# Design: <work item>

## Grounding

The tree as read at `<commit>`.

| Policy clause | What it fixes for this work |
|---|---|
| <the backticked path, then the heading in italics, and no line number> | <the *Scope* edge, the decision or the phase's order of this work that stands on the clause, as `skills/implement/framing.md` *Order of work* step 4 states> |

<each fact a *Scope* edge, a decision or a phase's order stands on, labelled executed or read, with the command or the file that gave it; each structural assumption of the plan is such a fact and a row of its own, as `skills/implement/framing.md` *Order of work* step 4 states; an account of the code as it stands is no such fact>

## Scope

<what is in, and what is out with why, citing by its row of *User scenarios & acceptance* each result a person or another program sees rather than stating it again. What a frame states, what it leaves to the build and where each fact stands once are `agents/framer.md` *A frame states the plan and leaves the code to the build*'s. A case that the issue's words cover and the frame leaves out stands in the table below and in no other item of this section>

### Cases left out

<a row for each case that the issue's words cover and the frame does not handle, as `agents/framer.md` *A case the issue's words cover is handled, or listed as left out* states. The first cell quotes the issue. The third says what a person or another program gets in the case at the commit `## Grounding` names, then what shows it: the command that ran it there with what it gave, or the file and the quoted line. A third cell that cannot be shown says so, and why. The fourth says what they get once the work is built, so that a reader sees whether it is a case the frame has to handle. The fifth gives a reason that holds for this work. Where the frame leaves out no such case, one sentence that says so stands in place of the table>

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out |
|---|---|---|---|---|
| "<the words>" | <the case> | <what the base gives, and what shows it> | <what a person or another program gets> | <the reason> |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| <a short name> | <a result a person or another program sees, the cases of failure, concurrent runs, interruption and older builds among them> | <the case or the reader that holds it; and, where the row says that a failure, an interruption or a race ends as it did before the work, `at the base:` and what `skills/implement/framing.md` *A result said to stay "as today" is shown at the base* asks for> |

## Data & interfaces

<each handover, as `agents/framer.md` *A frame states the plan and leaves the code to the build* names one, a row stating it exactly and who reads it. A handover's number is `H<n>`, `<n>` counted from 1 in the order of the rows, and a phase's `Stands on` and *Delivers* cells and every other place cite it in that spelling. Where the work has none, one line saying so in place of the table>

| # | Handover | Read by |
|---|---|---|
| H1 | <the handover, stated exactly> | <the later phase, the program or the person that reads it> |

## Rule changes

<the operations `docs/forms/the-rule-changes.md` *Rule changes* states, one after another, as lines of this section with no code fence around them>

## Statements of a rewritten fact

<one block for each fact of the tree that a *Scope* item changes, moves or removes, as `skills/implement/framing.md` *Each fact of the checklist is stated, or left to the build in so many words* has you search for it, its lines standing in this section with no code fence but the search's. Under the block's heading, whose `R<n>` counts from 1, stand the line that names the *Scope* item, the search in a fence, and the table, a row for each other place the search printed. Its *Statement* cell holds the backticked path and the quoted words or the heading, with no line number. Its *The build* cell opens with one of four words: `rewritten`; `removed`; `rule change` for a statement in the policy root, which an operation of `## Rule changes` rewrites; or `stands` with the reason. Where the search printed no other place, the line `The search printed no other statement.` stands in place of the table. Where the work rewrites no fact, the section holds the no-change block alone>

### R1 <the fact in a few words>

Changed by *Scope* item <n>.

```
<the search, as the command that ran from the repository's top at the commit `## Grounding` names>
```

| Statement | The build |
|---|---|
| <the backticked path, then the quoted words or the heading> | <`rewritten`, `removed`, `rule change`, or `stands` with the reason> |

## Removes

<the table below, or the no-change block, as lines of this section with no code fence around them>

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| <a copy, a reader, a rule sentence, a test pin> | <the backticked path, then the heading in italics, or `path#unit` for a unit of code> | <the file or record that now owns it, or why nothing needs to> |

Framed <date> by <who>, before the build.
