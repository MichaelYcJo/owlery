# Design: the bundle takes what AgenticSeal learned

The tree as read at `d568cefb1`.

Issue #1469 asks that the changes AgenticSeal made to the texts Owlery's role bundle took be weighed. The issue names AgenticSeal 0.69.2, and the weighing goes to 0.69.7, the newest release on 2026-12-29. `frame/grounding.md` *The 57 changes* gives each change its verdict. This file states what is built.

"The bundle" is `apps/desktop/role-bundle/`, and each path that opens with `agents/`, `skills/` or `templates/` below is from there.

## Scope

In scope, in the order it is built:

1. **The frame lists every other statement of a fact the work rewrites.** The bundle's `templates/records/sdd-design.md` takes the section `## Statements of a rewritten fact` in the form of H1, between `## Rule changes` and `## Removes`. `skills/implement/framing.md` *Another place that states, cites or reads what the work changes* sends each place its search prints to that section in place of a *Scope* item or `## Grounding`, and `agents/framer.md` names the section where it lists what the design holds. S1 to S3.
2. **The build works the list off, and its last phase searches once more.** `agents/crafter.md` takes the rule of H2. A daemon's prompt for the build of the plan's last phase names that rule beside the read of the added sentences. The text of that paragraph is a subject of its own and stands in a new module, `apps/desktop/src/daemon/chain/changed-facts.ts`. S4 to S7.
3. **A round reads each listed statement at its target.** `skills/code-review/SKILL.md` stage 2 and the list of `agents/proofer.md` *A round reads the records a later step acts on, for what their reader will do with them*. S8.
4. **The builder reads the class of a case that acts before its state, before it writes one.** Until now the proofer and the inspector alone open `skills/code-review/when-a-case-acts.md`. The crafter opens it in a build, in a fix pass and in the pass on a conflicted merge of the base, and says what each such case waits for, in the form of H4: in its record, or above the case where that pass writes none. S9 and S10.
5. **A break's run costs no more than the break needs.** A run of one break stops at the first case that fails, and breaks that fail different cases may share one run. `skills/verify/SKILL.md` *A unit: a break by hand* states it, and `agents/crafter.md` *Break every unit that adds behaviour, one break at a time* cites it. S11 and S12.
6. **The framer handles each case the issue's words cover, or lists it.** `agents/framer.md` and `skills/implement/framing.md` take the rule, and the design's template takes `### Cases left out` at the end of `## Scope`, in the form of H5. S13 to S16.
7. **A round and an inspection take no frame's word that a case is out.** `skills/code-review/SKILL.md` stage 1 and `agents/inspector.md`. S17 and S18.
8. **`taken.json` moves.** Every text it names under `taken` moves to `0.69.7`. S19.

Items 1 to 3 are phase 1, items 4 and 5 phase 2, items 6 to 8 phase 3 (`frame/plan.md` *Phases*).

Out of scope:

- Every change that `frame/grounding.md` *The 57 changes* leaves. The ones worth an issue of their own stand under *What the daemon could do beyond the issue*.
- A reading of the frame by the orchestrator before the build. The plugin decides there which left-out cases are built. The daemon has no such stage, and item 6 takes a rule in its place (`frame/plan.md` *Alternatives considered*).
- A check that parses H1, H4 or H5. Whether two sentences state one fact is meaning, so no program reads the three.
- The fold of the frame after a round, which leaves other statements of a folded fact standing. Issue #842 holds it, in release 0.26.0. H1 gives it a list to start from.

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| "each text's `release` moves" | A change AgenticSeal releases after 0.69.7 | `node scripts/agenticseal-changes.mjs` names it at the next settle, as `docs/roadmap.md` *Releases and the tracker* has each settle run it | The same: the command names it at the next settle | It does not exist on the day of the frame | The next weighing | accepted 2026-12-29: each settle prints what is not weighed, so nobody loses it |
| "a prompt the daemon writes, or a role's text" | A pane's session that builds by itself. No prompt of a build reaches it, so its last phase gets no paragraph of item 2 | It gets no such paragraph for the read of the added sentences either: `agents/crafter.md` *Order of work* step 4 says that a build runs in a role session of the daemon alone | The same. A fix pass in a pane goes to a subagent that carries `agents/crafter.md`, which holds the rule | The rule stands in the definition, and the prompt only names it | A line in `skills/inspection/SKILL.md`, which every pane on the Owl Chain loads | accepted 2026-12-29: the changelog says so, and the review reads what the design lists |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the list | Given a work item that rewrites a fact, when a framer frames it, then the design holds one block of H1 for the fact, with the command of the search and a row for each other place it printed | A case that reads the template and the rule in the tree; the run of phase 3 |
| S2 nothing else | Given a fact that the search finds stated nowhere else, then its block holds the search and the line `The search printed no other statement.` | A case that reads the template |
| S3 no fact | Given a work item that rewrites no fact, such as one that adds a module nothing describes, then the section holds the no-change block | A case that reads the template |
| S4 the build's rows | Given a phase whose *Scope* items change a listed fact, when the phase closes, then each row marked `rewritten` or `removed` for it is done, and a row whose verdict did not hold is a departure in the phase record | A case that reads the rule in `agents/crafter.md` |
| S5 the last phase | Given the build of a plan's last phase, when the daemon writes its prompt, then the prompt holds the paragraph of `changed-facts.ts` with the work item's base commit; given any earlier phase, it holds none | A case over the prompt as the daemon builds it, for a last and for an earlier phase |
| S6 the search | Given that paragraph, when the crafter ends the last phase, then it searched the tree for each fact the work item's commits changed, removed or renamed, corrected each other statement it may write, and named in the phase record the searches and each statement it left with why | A case that reads the rule; the run of phase 3 |
| S7 no list | Given a design an earlier build of Owlery framed, or a work item with no design, when its last phase is built, then the crafter makes the search of S6 with no list to start from, and nothing stops | A case that reads the sentence of the rule; the daemon parses no such section, so nothing can refuse |
| S8 the round | Given a design that holds H1, when a round reads its target, then a listed statement that still states the old fact there is a finding, and so is a `stands` whose reason the target contradicts | A case that reads both texts |
| S9 the builder reads the class | Given a build or a fix pass that adds or changes a case that drives a window or a process it does not own, when it is about to write the case, then it opens `skills/code-review/when-a-case-acts.md` first, and corrects a wait that file names before the commit | A case that reads the step, the fix pass's text and the opening of that file; the run of phase 3 |
| S10 the statement | Given such a case, then the phase record, the close block's `answer:` in a fix pass, or a comment above the case in the pass on a conflicted merge of the base, holds H4 for it, and a round reads H4 as a claim against the case | A case that reads the texts |
| S11 one break | Given one break of a unit or a seam, when its cases are run, then the command carries the runner's option that stops at the first failing case, where the runner has one, and the run on the unbroken file carries none | A case that reads *A unit: a break by hand* |
| S12 breaks together | Given several breaks and a case named beforehand for each, none of which runs another break's code, when they run together, then the run goes on to its end, and each break counts only where its own case failed; a break whose case did not fail, and one whose case cannot be told apart, is run alone | The same case |
| S13 a case with the harm | Given a case the issue's words cover in which the harm the issue names comes, a *Done when* item or a decision of the issue is not met, or something that worked before the work stops working, when the framer frames the work, then the frame handles it. A row of `frame/questions.md` whose `Who can answer` reads `a person` may offer to leave it out, and its default is that the work handles it | A case that reads the rule; the run of phase 3 |
| S14 any other case | Given a case the issue's words cover that the frame does not handle and that S13 does not hold, then it is a row of H5 | A case that reads the rule and the template |
| S15 every case handled | Given a frame that leaves no case out, then `### Cases left out` holds one sentence that says so | A case that reads the template |
| S16 "as today" | Given a frame that says a failure, an interruption or a race ends as it did before the work, then the row's *Verifiable how* holds `at the base:` with the events in their order and what they gave there, from a run or from a quoted line. A result that a later act brings names what stands where that act does not come | A case that reads the rule |
| S17 the round | Given H5, when a finding round reads the change against the issue, then it reads each listed case at its target, in the code or by a run where its clone can run one, and one in which the harm the issue names comes, a *Done when* item or a decision of the issue is not met, or something that worked before the work stops working, or which gives otherwise than the row says, is a finding. A case the issue's words cover that is neither handled nor listed is one too | A case that reads stage 1 |
| S18 the inspection | Given a row of H5 and no answer of the person that takes the case out, then the row is no ground for the inspector to read the issue's item as done | A case that reads `agents/inspector.md` |
| S19 the record | Given a clone of AgenticSeal, when `node scripts/agenticseal-changes.mjs --repo <clone> --to 0.69.7` runs, then each text reads "Nothing to weigh up to 0.69.7." and the list of added files is empty | The command, run at phase 3 |

## User flow

No flow a person follows changes. A person who hands an issue over may find a question in the batch that offers to leave a case out, in the form each question of the batch has today.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `## Statements of a rewritten fact` of `frame/design.md`. One block for each fact: a heading `### R<n> <the fact in a few words>`, `<n>` counted from 1; one line that names the *Scope* item that changes it; the search as a command in a fenced block; then a table with the columns `Statement` and `The build`, a row for each other place the search printed. `Statement` holds the backticked path and the quoted words or the heading, with no line number. `The build` opens with one of four words: `rewritten`, `removed`, `rule change` for a statement in the policy root, which an operation of `## Rule changes` rewrites, or `stands` with the reason. Where the search printed no other place, the line `The search printed no other statement.` stands in place of the table. A design that rewrites no fact holds the no-change block | The crafter, the proofer, and phase 3, whose run reads it |
| H2 | The rule of `agents/crafter.md` whose bold opening is `The last phase searches the tree for each fact the work changed.` `changed-facts.ts` exports that opening as a constant and cites it in the paragraph, as `apps/desktop/src/daemon/chain/added-sentences.ts` does for its rule. The rule holds S4, S6 and S7 | The crafter of a last phase; the case that holds the two spellings to each other |
| H3 | In `trail/phases/phase-N.md` of the last phase, under `## What this phase found`: each search as typed, and each statement it left with the reason. One line says so where the searches printed nothing to correct | The proofer |
| H4 | One list item for each case of S9: the test file and the opening words of the case's title, then for each act and read that stands on a state the other program reaches in its own time, the state and the wait that shows it reached | The proofer, and the inspector where it reads such a case |
| H5 | `### Cases left out` of `frame/design.md`, the last part of `## Scope`: a table with the columns `The issue's words`, `Case left out`, `What the base gives in it, and what shows it`, `What the tree gives in it once the work is built` and `Why it is left out`; or one sentence where no case is left out | The proofer, the inspector, and the person who reads the frame |

## What the daemon could do beyond the issue

- **Hand the last phase the names its work removed.** The daemon holds the diff, so it can list each exported name, file and heading that the work removed or renamed, and the paths that still hold it, in the prompt of the last phase and of round 1. No agent then has to choose the words to search by. It waits: how many of the late findings such a list would have printed is not measured, and that count decides whether it is worth its code. This work's phase 1 gives the paragraph it would stand in.
- **Say in the ledger what a change to the bundle did.** The daemon knows each work item's rounds, findings and withheld verdicts, and the build of the app that ran it. A count for each release of the app would have given at once what this frame read out of deleted records. It waits: it is a view of its own.
- **Write a work item's rule changes into the documents in its own pull request**, as AgenticSeal `c2520eb8` does. The bundle's design holds operations that the settle writes at the release. This repository, under the plugin, already writes its documents in each pull request. Once Owlery's chain runs the work here, a document would state the old rule from each merge until the settle again. It waits: it reaches the settler, the settle's code, a form and `pr-check/`, which is more than one pull request. It should stand before release 0.26.0 puts the plugin down.
- **Keep the grounds of a frame out of the build's and the round's sessions**, as `49dd3153` does with `frame/grounding.md`. It waits: a frame here holds about 9 KB of them, which a session then reads from its cache, and `apps/desktop/src/daemon/chain/record-names.ts` with each reader of the frame's files changes for it.

This work takes none of the four.

## Rule changes

| Rule | Document |
|---|---|
| The build of a plan's last phase searches the tree for each fact the work item changed, and its prompt names that search | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, *순서는 코드가, 판단은 orchestrator가*, in a rule after the one that opens "A crafter reads each sentence its own commits add" |
| A frame handles each case its issue's words cover in which the harm the issue names comes, a *Done when* item or a decision of the issue is not met, or something that worked before the work stops working, and lists each other case it leaves out, with what the base gives in it. A listed case is no answer of the person's | the same sections, in a rule after the one that opens "Where the work item's routing names a framer" |

Each rule ends with a `check:` line that names its cases.

## Statements of a rewritten fact

### R1 a build's phase closes with no read beyond its own sentences

Changed by *Scope* item 2.

```
git grep -n -i 'no read of its range' -- . ':!agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/agents/crafter.md`, "A phase closes with no read of its range beyond the sentences" | rewritten: the last phase's search is named beside those sentences |
| `apps/desktop/test/role-bundle-review.test.ts`, the pin of that sentence | rewritten |

### R2 where a frame puts another place that states what the work changes

Changed by *Scope* item 1.

```
git grep -n -i -E 'further place|say in `## Grounding` why' -- . ':!agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/skills/implement/framing.md`, the item that opens "Another place that states, cites or reads what the work changes" | rewritten |

### R3 who opens the document on a case that acts too early

Changed by *Scope* item 4.

```
git grep -n -i -E 'when-a-case-acts|drives a window or a process' -- . ':!agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md`, "Neither opens it otherwise" and the sentences before it | rewritten: the crafter opens it too, and when |
| `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/agents/inspector.md`, the steps that open it | stands: each says when its own role opens the file |
| `apps/desktop/role-bundle/taken.json`, the text's entry | stands: the entry names the file, and item 8 moves its release |
| `apps/desktop/test/role-bundle-review.test.ts`, the pins of that document and of the two steps | stands: they pin the cause, the forms and the two steps, and not who opens the file |

### R4 a party breaks one unit in one run

Changed by *Scope* item 5.

```
git grep -n -i 'one break at' -- . ':!agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/skills/verify/SKILL.md`, *A unit: a break by hand* | rewritten |
| `apps/desktop/role-bundle/agents/crafter.md`, "Break every unit that adds behaviour, one break at a time." | rewritten: it cites the verify skill for breaks that share a run |
| `apps/desktop/test/role-bundle-texts.test.ts`, the pin of that opening | rewritten where the opening changes |

### R5 the release each text was weighed up to

Changed by *Scope* item 8.

```
git grep -n -E '"release": "0\.(58\.2|67\.0)"' -- . ':!agentory/threads'
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/taken.json`, every entry of `taken` | rewritten |

## Removes

- nothing
  why: The work adds rules to texts that stand and one module, and takes no file, check or case away. The sentences it replaces are listed above.

Framed 2026-12-29 by framer, before the build.
