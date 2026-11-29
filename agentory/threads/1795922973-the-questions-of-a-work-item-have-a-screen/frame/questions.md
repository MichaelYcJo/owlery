# Questions for the planner: the questions of a work item have a screen (#53)

The issue left these open, and the tree answered each. None is asked again.

- Where a question that parks is answered: in its work item's view, as #119 built. `frame/plan.md` *Alternatives considered* row 4a.
- Where the batch's questions are recorded: `decisions.md`, marked `asked: batch`. `frame/plan.md` *Alternatives considered* row 1a.
- What a request is in the window, and whether this work builds a hand-over of several issues: one creation, which may hand over several. `frame/plan.md` *Alternatives considered* rows 6a and 7a.
- Which routes the batch's route question offers. `frame/plan.md` *Alternatives considered* row 5a.
- How the record says a work item needed no question. `frame/plan.md` *Alternatives considered* row 10a.
- Whether the answers reach the next stage as a file: every stage's prompt already names `decisions.md`. `frame/design.md` *Grounding*, *What the tree already holds, read before anything is added*.
- Which of #51, #52 and #129 merges before this work. `frame/plan.md` *Overlap with the release*.

The fold after phase 1 left these open, and the merged tree answered each:

- Where the route question is written once #51 judges the route: in the judgment's commit. `frame/plan.md` *Alternatives considered* row 11a.
- How a request holds its work items once the frame and the judgment are starts (#52, #51): a work item that holds its batch waits, and one that holds none yet starts. `frame/plan.md` *Alternatives considered* row 12a.
- Why `withRoute` and `rerouted` are two functions. `frame/plan.md` *Alternatives considered* row 13a.
- Where the framer's questions for the person are read from: the rows of `frame/questions.md` (`frame/design.md` *Grounding*, *The merged tree, read for the fold after phase 1*).

The fold after phase 2 left these open, and the branch answered each:

- What becomes of a work item of a request whose records owe no step that writes its batch: the daemon writes its batch before its build, and it waits with its request. `frame/plan.md` *Alternatives considered* row 14a.
- Whether phase 3 changes what the chain says after a judgment whose commit wrote the route question. `frame/plan.md` *Alternatives considered* row 15a.
- Which option the route question takes as its default: the judged route's, which the options hold for each route #453's judgment gives. `frame/plan.md` *Alternatives considered* row 5a.

The fold after phases 3 and 4 left this open, and the policy answered it:

- Whether a creation of several issues is refused where its worktrees would pass their cap. `frame/design.md` *Grounding*, the row of `docs/architecture.md` *Creating a work item warns where the disk would not hold its worktree or the worktrees are at their cap, and creates it on the person's word*.

The fold after review round 1 left these open, and the tree answered each:

- How a work item that stopped before its batch stays out of its request once it runs again: it takes a request of its own at the stop. `frame/plan.md` *Alternatives considered* row 16a.
- How the leave reaches a work item whose daemon ended during its judgment or its frame: the next daemon's start gives it a request of its own. `frame/plan.md` *Alternatives considered* row 18a.
- Where the commit of a person's word carries `routing.md`: wherever HEAD holds a routing and the worktree's differs from it. `frame/plan.md` *Alternatives considered* row 17a.

The fold after review round 2 left this open, and the tree answered it:

- Whether an answer that takes the judged route keeps the routing's `route` block, so that #453's judgment again on the built diff and its step of the person's look follow: it does. `frame/plan.md` *Alternatives considered* row 5h.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does a batch nobody answers ever go on with its defaults by itself? The tree cannot answer it: `docs/product.md` *What we promise* asks what needs the person "once, in one batch, before the first edit", and says nothing of a batch the person never answers, while IADD's principle 1 reads "A question never holds the work". Each reading builds something else, and which one Owlery promises is the owner's. | a person | (a) Never: the batch waits, its lines say "Waiting for answers", and nothing of the hand-over is built until the person sends. (b) After a time the person sets in the settings, each open question of the batch takes its default, recorded as a decision made without asking, and the work goes on; this work adds the setting and its timer. (c) After a time Owlery fixes, the same as (b) with no setting. | (a). This work builds no timer, and *What the daemon could do beyond the issue* files (b) as an issue. | answered 2026-11-29 by the owner: "a로 하자", (a): a batch waits for the person, its lines say "Waiting for answers", and nothing of the hand-over is built until the person sends; no timer is built |
| Q2 | Does a composition replayed through the debugging port, with `Input.imeSetComposition` and then `Input.insertText`, reach a field of the built app as a composition, so that a Return pressed during it arrives with `isComposing` true? No probe can run here: it needs the built app of a clone, whose install and build are heavy commands on a machine other agents share, and the field it types into is the screen phase 3 builds. | the work | Phase 3, writing *User scenarios* row 9, runs it once. Where the replay sets `isComposing`, the case stands as written. Where it does not, the case presses Return with the key code 229, the other arm of the guard, and the phase record says which arm the case holds and that a person's typed run holds the other. | The replay as `frame/design.md` *User scenarios* row 9 writes it. | answered 2026-11-29 by the work, phase 3: a replayed composition's Return arrives with `isComposing: true` and key code 13; the built-app case holds the `isComposing` arm and the `questionKey` case the 229 arm (`trail/phases/phase-3.md`) |
| Q3 | How does the screen offer a question the framer wrote as a row of `frame/questions.md`? The tree cannot answer it: the row's `Options & what each implies` and `Default until answered` cells are prose of the framer's, and no reader can split one cell into options without guessing at its words, which `skills/core/SKILL.md` *Judgment is spent where meaning is the question* refuses a script. The record takes options only as labels (`record-blocks.ts#OPTION_SPEC`), and what the person reads on the screen is a choice of the product's. | a person | (a) One option, `Default`, which implies the `Default until answered` cell and is chosen; the `Options & what each implies` cell as the question's grounds; and "Another answer" for anything else. Nothing outside this work changes, and ⌘Return takes the framer's default as it takes every other default. (b) The role bundle's framer writes each option of a person's row as a line the daemon reads, as `option:` lines of the record are, and `batchAtFrame` writes each as an option. The framer's definition and its template of `frame/questions.md` change, and a frame written before it reads as (a). (c) No option and no default: the person types every answer to a framer's question, and ⌘Return sends nothing until each holds words. | (a), as `frame/design.md` *Data & interfaces*, *`stage-records.ts#batchAtFrame`*, writes it. (b) can follow without changing a record (a) wrote. | answered 2026-11-29 by the orchestrator's judgment: the default (a), built in phase 2 (`frame/plan.md` *Judgments of the run*) |
| Q4 | Does a person's start of a work item its request holds ever mean "go on without the request"? The tree cannot answer it: the issue's *Done when* asks a request's questions before its first work item's first edit, and says nothing of a person who wants one work item built before the others are answered. No message of the protocol carries that wish, and whether the window offers it is a promise of the product's, which no probe can read. | a person | (a) Never: a work item of a request waits for its request's answers, one whose batch held no question among them, as `frame/design.md` *Scope* item 4 builds it; a person who wants it built at once answers the rest's batch, or archives the work items it waits for, which leave the request. (b) A start the hold refuses offers "Start without the request", which takes the work item out of its request and runs it; a message and a control are added. (c) Every start a person makes of a held work item takes it out of its request and runs it, with no control of its own. | (a), as `frame/plan.md` *Alternatives considered* row 14a builds it. (b) can follow without changing a record (a) wrote. | answered 2026-11-29 by the orchestrator's judgment: the default (a), built in phase 3 (`frame/plan.md` *Judgments of the run*) |
