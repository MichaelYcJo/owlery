# Implementation Plan: <work item>

## Technical context

The tree as read at `<commit>`.

<the files the work builds on, each as its backticked path with the heading in italics where it has one, and no line number, and for each structural assumption the plan makes about one, the *Grounding* row of `frame/design.md` that shows it, cited and not restated. The failure scenario of each approach stands in its row of *Alternatives considered*>

## Alternatives considered

<one row for each decision the build does not take again, each alternative dropped, and each choice left to the build, as `agents/framer.md` *A frame states the plan and leaves the code to the build* names them. A *Verdict* cell opens with one of three words, in lower case: `chosen` for a decision, followed by its reason; `rejected` for an alternative dropped, followed by why; `left to the build` for a choice or a fact the build takes, followed by one of the two grounds that section gives: why no other person, program or later phase breaks on either way; or the reader that stands on what the build takes, a later phase, the proofer or the inspector, and the record where it reads it, the phase record `trail/phases/phase-N.md` under `## What this phase found`. Where the frame leaves no choice to the build, the line `No choice is left to the build.` stands under the table>

| Approach | Failure scenario | Verdict |
|---|---|---|
| | | |

## Phases

<one row per phase, each a vertical slice, in the order the phases wait for each other. *Stands on* cites each handover of an earlier phase that the phase builds on, by its number in the design's *Data & interfaces*, or reads `nothing`. *Delivers* cites the design's *Scope* items by number, and the handovers the phase delivers by number. *Verified by* names the command of each suite the phase's change can fall in, and for each promise the phase delivers, one run on the real path with no stand-in, as `skills/implement/framing.md` *A phase is verified by its suites, and each promise by a run on the real path* states, with the cause and the person where that run is the person's. Where the promise asks for an act that leaves the machine and the person takes it for this work item, the cell names that act in place of the run and says that it is the person's, also where the person takes it after the merge. Where a later act first applies the promise, an act that runs only after the pull request merges, the cell names the reading that holds the rule before the merge, that act and the party that takes it, as the same paragraph states. *Status* is Owlery's to write>

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | | | | |

## Overlap with the release

<each other open work item of the release that this work meets, as the frame stage's prompt names them and as their frames stand where committed. What another item has branched, framed or merged is stated with the date it was read at, as contract rule 19 states, and a commit is named beside the date only as the item **A commit the work item's own branch does not hold.** of `skills/implement/framing.md` *Each fact of the checklist is stated, or left to the build in so many words* allows; the *Merges first* cell is this work's conclusion and carries no date. When two items meet is defined once, in `skills/implement/framing.md` *Order of work* step 2. A row names the file and the section both change, or the rule or check and what of the other's change it reads; the item that merges first, by its issue number; and why that order costs less. Where none meets, one sentence naming the items read and saying none meets this work; where the prompt names none, one sentence saying so>

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| | | | |

<the issue of each work item whose pull request merges into the base before this work's build starts, as `agents/framer.md` *A frame names the work its build waits for* states, each `#<N>` and named once, separated by single spaces, or `none`, in the one block below>

```aicd
build-after: none
```

## Operational impact

<migrations, new environment variables, new dependencies and compatibility breaks a deployer must not miss; where this pull request carries the release's version move, that it does, the phase whose commit adding `changelog.md` carries it, and the file or the command that phase reads the version from, with a version number stated only of a named moment, as contract rule 19 states>
