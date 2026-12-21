# Design: 1797894933-the-inspector-withholds-on-the-change-alone

The tree as read at `c68d295214d5b18d4c8afc297947a4015bc6e4af`.

## Scope

The work fixes what the Owl Chain's inspector withholds on. A `withheld` verdict names a ground of H1 and nothing else, and a sentence of a record that only describes the run is a row of a third table of the inspector's section, which the verdict does not depend on. The work weighs the AgenticSeal changes the issue names, and `frame/grounding.md` *Facts* holds the weighing of each.

Words this file uses. **The memo** is `gaps.md` of a work item's directory, whose rows are the blocks under `## Not verified`. **An opening** is one of the spellings that issue #1792 gives the `answerer:` line of an open row and the `closure:` line of a closed row. **A record note** is a row of the third table (H2). The word is not "note" alone, because the inspector's definition already calls the text above a run block of `trail/gate.md` a note.

In scope:

1. **The grounds of a `withheld` verdict, and the record note** (H1), in `apps/desktop/role-bundle/agents/inspector.md`: its description, *Job*, the steps of *Order of work* that read a claim, the records and the answer, and the rules that open **A verdict names what it rests on**, **`cleared` is earned by the audit, not by the absence of a finding** and **The inspection covers the audited commit, and a later run audits what came after**. A new rule states H1 once, and every other sentence of the definition cites it. S1 to S14.
2. **The inspector's section** (H2), in `apps/desktop/role-bundle/templates/records/sdd-inspection.md` and `apps/desktop/role-bundle/docs/forms/the-inspection.md` *The inspection*, with its paragraph *How it errs*.
3. **Each other text of the bundle that states what the inspector reads or withholds on**: `apps/desktop/role-bundle/agents/proofer.md`, the rule that opens **A round reads the records a later step acts on, for what their reader will do with them**; `apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md`, its opening paragraph; and `apps/desktop/role-bundle/skills/core/SKILL.md`, the paragraph that opens **Each agent judges its own target, independently of the others**.
4. **The rows of the memo that no round read** are a new subject, in a module of its own: `apps/desktop/src/daemon/memo-unread.ts`. It decides, from the memo as two commits hold it, which closed rows the inspection's prompt names (S15).
5. **The inspection's prompt names those rows** (H3), in the daemon's chain and in the chain command of a pane.
6. **The policy documents**, as `## Rule changes` lists them.
7. **`apps/desktop/role-bundle/taken.json`** moves `skills/code-review/when-a-case-acts.md` to release 0.67.0, and moves `templates/records/sdd-inspection.md` to 0.67.0 where the base the build merges holds the weighing of `d6d098fb` by the work item of the method's rename, issue #1522. Every other text this work changes keeps its release (`frame/grounding.md` *Facts*, **Which texts' release can move**).

Out of scope, each with why:

- **A broad run that failed only in cases that fail at the base too is not recorded by this work**, so the issue's fourth *Done when* item is not built here. Owlery's code reads a check's exit code alone and names no case, so it holds no evidence that sorts a failing case, and a role's word for it would be read by no party that can run the case (`frame/grounding.md` *Facts*, **A run that failed at the base**). The change is filed as an issue of its own, and `frame/questions.md` Q1 puts the cut to a person.
- **Nothing is built for the issue's third *Done when* item**, which holds at the commit read. Owlery's order owes the inspection only where the gate's newest run holds at the branch's head, and it writes no verdict where the head moved. S16 holds the item by cases.
- **The inspector runs no case and no script.** It checks each claim by reading (`docs/architecture.md` *Code runs the order, the orchestrator judges*), so the re-runs and the records arm of `4234ce51` are left.
- **No program carries a record note to a person.** The note stands in `inspection.md`. *What the daemon could do beyond the issue* names what would carry it.
- **The pull request check changes in no file.** It reads the verdict block alone, which keeps its lines (S18).
- **The rule that opens *A note above a run block of `trail/gate.md` is read against the diff*, and the reading of a route the orchestrator chose, stay as they stand.** Each is a ground of H1.

## User scenarios & acceptance *(mandatory)*

"The audited commit" is the commit the prompt's target line names. "No reason" means the inspector writes no `withheld` reason and no record note for it.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the change against the issue | Given a decision of the issue or a *Done when* item that the diff outside the work item's directory does not deliver, or a decision of `decisions.md` that stands `decided` or `applied` and that the tree does not do, then `withheld`, naming the item and the diff's coordinate. A sentence of the frame that leaves the issue is no ground: the diff that follows it is. Where the audited commit and the issue cannot decide an item, then `undecided` with the question. | S19; S20 |
| S2 a promise only a run can show | Given an item of the issue that only a run can show, then it holds where an open row of the memo in an opening that stands open at the inspection names it, or a closed row's `closure:` names its run, and it is a `withheld` reason of ground (a) otherwise. A promise that the frame makes and the issue does not is no ground, and the inspector opens no record to look for one. | S19; S20 |
| S3 a close whose fix is not in the tree | Given a finding closed `fixed <commit>` where the place it names, at the audited commit, does not hold what the finding asked, then `withheld`, naming the finding as `round-<N>#<n>`. | S19; S20 |
| S4 a removal that still stands | Given a `## Removes` row or a removal `changelog.md` names, where the unit stands in the tree, or a sentence of a file outside `agentory/threads/` still states the rule or the behaviour removed, then `withheld`, naming the coordinate and the row. The inspector searches the tree for the words of the rule, which is a sample. | S19; S20 |
| S5 a sentence the change ships | Given a sentence the diff adds or rewrites outside the work item's directory, in a document, a definition, a comment or a message, that the code at the audited commit contradicts, then `withheld`, naming its coordinate and what the code does. | S19; S20 |
| S6 a record that claims a run | Given a record's claim that a case was seen red or that a command passed, then the inspector reads the case and the code it names. Where the tree holds no such case, or the case as written cannot fail for what the claim names, then `withheld`, located at the tree's coordinate. Where the case stands and can fail, the row says it was read, and no reason. Whether the run happened is a claim only a run refutes, which *How it errs* names. | S19; S20 |
| S7 the release note | Given a sentence of `changelog.md` that the audited commit or the issue contradicts, then `withheld`, naming the sentence and the fact. | S19; S20 |
| S8 an open row of the memo | Given an open row whose `answerer:` opens with `the broad gate`, `a later act, phase <N>`, `` the pull request checks, `<path>` `` or `the person`, then no reason, and the inspector reads no more of the row than its opening. Given an open row that opens with `before the inspection` or with none of the five, a row an earlier build wrote in free text among them, then `withheld`, naming the row's id. | S19; S20 |
| S9 a closed row no round read | Given a closed row that the prompt's line of H3 names, where the command or the record its `closure:` names does not show the row's item, then `withheld`, naming the row's id and what the run or the record does show. A closed row the prompt does not name was read by a round, and the inspector does not read it. | S19; S20 |
| S10 a record of the run | Given a sentence that the inspector met in its audit, in a record that only describes the run, and that the audited commit or the issue contradicts, then a record note, and the verdict does not depend on it. Such records are `frame/design.md`, the `to` of a `## Rule changes` row among it, `frame/plan.md`, `frame/questions.md`, a keep file, the prose of `routing.md`, a phase record, a round record, and the memo outside what S8 and S9 read. A phase of the plan that holds a commit and no phase record is a record note too. The inspector opens no record to look for a record note. | S19; S20 |
| S11 a rule change no document holds yet | Given a row of `## Rule changes` whose rule no policy document states at the audited commit, then no reason: under the Owl Chain the settle writes it. | S19 |
| S12 a fix of the records alone | Given a finding the prompt names as closed by a fix of the work item's records alone, then the inspector reads what the fix wrote in `changelog.md` under S7 and in the memo under S8 and S9, and a record that does not say what the finding asked, or another sentence the fix wrote that the audited commit contradicts, is a record note. | S19 |
| S13 a run after a `withheld` verdict | Given a newest verdict block that reads `withheld` on a reason that is no ground of H1, as a verdict of an earlier build may, when the reason still holds at the audited commit, then it is a record note and no reason, so the run can clear. A reason that is a ground of H1 is read as today. | S19; S20 |
| S14 a missing or stale gate record | Given the inspector reads `trail/gate.md`, then it checks nothing of the gate by a command and gives no reason on a missing or an older run: Owlery holds the gate, as S16 states. | S19 |
| S15 the prompt names the closed rows no round read | Given the memo at the audited commit reads as rows, then the inspection's prompt names each row that reads `closed` there and did not read `closed` with the same `closure:` in the memo at the last round record's target. Where no round record stands, where the target's commit holds no memo, where the memo there does not read as rows, or where git cannot read it there, the prompt names each closed row. Where no row is named, where the memo at the audited commit reads as anything but rows, or where the work item holds no memo, the prompt holds no such line. A run that follows a lapsed inspection or a `withheld` verdict names the same rows as a first run. | cases of the module; cases of the inspection's prompt; a case of the chain command |
| S16 no inspection without the gate's run | Given a head at which the broad gate's newest run does not hold, then the step owed is the gate and never the inspection, the daemon starts no inspector session, and the chain command's `inspect` refuses and commits nothing. Given a gate's run that fails or is stopped, then no run block is committed and no inspector session starts. Given a head that moved while the inspector read, then Owlery writes no verdict. | a case of the step owed; a case of the daemon's chain; a case of the chain command; the run on the real path of phase 1 |
| S17 a work item in flight | Given an `inspection.md` whose earlier sections hold the two tables of the earlier form, then each stays as it was written, the new run's section is appended in the form of H2, and the rule that an earlier section whose tables hold no row stands on no audit reads the earlier form as before. | a case of the record's reader over a file that holds both forms |
| S18 another build and the check | Given a section in the form of H2, then a daemon and a chain command of an earlier build read its verdict block and take the rest as text, and the pull request check of every build reads the block alone. An inspector of an earlier build withholds on the grounds its own definition gives, since the bundle ships inside the app. | the case of S17; the cases that hold the verdict block's lines today, unchanged |
| S19 the texts say it | The texts of *Scope* items 1 to 3 state H1 and H2: each ground, the record note, the four openings of S8 spelt as `apps/desktop/src/daemon/memo-openings.ts` spells them, and the headings and heads of H2. The search `git grep -n -i 'outgoing' -- apps/desktop/role-bundle` prints no line and exits 1. | cases that read each text in the tree; the search of phase 2 |
| S20 two inspectors reach one result | Given one work item made for the run, whose tree and records hold the cases of S1 to S10 and S13, when two inspector sessions of the built bundle each read it, then the two sections give the same result for each case: the same `Verdict:` kind, the same cases named in the reason, and the same cases as record notes. | the run on the real path of phase 2, which the orchestrator takes |

## User flow

The work changes no flow a user follows: a person still reads a verdict and, on `withheld`, mends what it names and starts the chain again. The work changes which defects stop the chain, and adds no step.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The grounds.** A `withheld` reason names one of six grounds, and nothing else is one. (a) **The change against the issue**: S1 and S2. (b) **A defect of the tree**: S3, S4, S5 and S6, with a commit no round read that does not hold and a close the inspector does not confirm, both as the definition reads them at the commit read. (c) **The release note**: S7. (d) **The memo**: S8 and S9. (e) **A note above a run block of `trail/gate.md`**, as the rule of that name reads it. (f) **The route**: a diff that the grounds of a route the orchestrator chose do not describe. A ground is located in the tree outside the work item's directory, in `changelog.md`, in a row of the memo, in the gate's record or in the rows of `routing.md`. Every other sentence of the work item's records is no ground, and S10 gives it a record note. Who acts on a record note after the verdict: the settler, for the `to` of a `## Rule changes` row, which it reads against the code before it writes the rule, and for an open row of the memo, which it decides against the tree; and nobody for the rest, which no program copies out of the work item's directory and which leave the tree with it at the settle. The rule that states this in the inspector's definition opens **A withhold names the change, and a record of the run gives a record note.** | phase 2; the crafter and the proofer of this work; the inspector; issue #1795, which writes into the definition what the inspector does where no local run stands; issue #1794, whose resumed inspector reads the same rule |
| H2 | **The section.** A run's section holds three tables under its heading `## Run <N>`, then the verdict block. `### Claims checked by reading`, with the head it holds at the commit read, takes each row of grounds (b) to (f). `### The change against the issue`, with the head `| Item of the issue or decision | Read against | Result |`, takes one row for each decision and each *Done when* item. `### Record notes`, with the head `| Record | What the audited commit or the issue gives |`, takes each record note, and where the audit found none the line `No record note.` stands in place of the table. The verdict block's lines do not change. | phase 2; the inspector; a person who reads `inspection.md`; a daemon, a chain command and a pull request check of every build, which read the block alone |
| H3 | **The prompt's line.** Where S15 names a row, the inspection's prompt holds one line in its list, which opens `The rows of the closing memo closed since the last round record's target, which no round read:` and names each row as `` `unverified: <id>` ``, in the memo's order, joined by `, `. Where no round record stands, the line opens `The closed rows of the closing memo, which no round read:`. The line then names the paragraph of the definition that reads such a row by the words that open it, **A closed row of the memo that no round read**, as the line on the gate's notes names its paragraph. | phase 2, whose definition holds that paragraph; the inspector |

## The reading that shows the change acted

The counts the issue cites were taken on runs of the AgenticSeal plugin. The reading for the daemon's chain is taken in a repository whose work items the daemon ran, from the verdict blocks its `inspection.md` files hold and from the daemon's ledger. A block the daemon wrote holds a `workflow:` line and a `rules:` line that names the version of Owlery it ran under, and the blocks are split at the version that first carries this work.

- **The verdicts.** On each side, the `withheld` verdicts are sorted by where the reason locates its ground: a path outside the work item's directory, `changelog.md`, the memo, the gate's record, or another record of the work item. The change acted where verdicts of the last sort stop on the later side and the count of the first sort does not fall.
- **The ledger.** `ledger.jsonl` of the daemon's run folder holds one entry for each stage, with the kind of the chain's stage. The change saved where the entries of the kind of the inspection for each work item fall on the later side.
- **The record notes.** Each row of `### Record notes` on the later side is a `withheld` verdict that was not given, and a sample of them read against what merged says whether a defect went through.

A reason is sorted by its words, so the reading reports and decides nothing. `frame/grounding.md` *Facts* says why this repository gives the reading no figure, and who takes it.

## What the daemon could do beyond the issue

1. **Carry the record notes to the person.** The daemon composes the pull request's body and the inspection sheet from the records, and could copy the newest run's record notes into both. The pull request check compares the body's inspection section with the record, so a check of another build would have to take the new part first.
2. **Name the record notes to the settler.** The settle's prompt lists each directory with how its memo reads. It could list each record note of a released directory beside it, so the settler reads the rule change or the row a note names with the note in hand.
3. **Establish a failure at the base itself.** This is the issue Q1 files: the daemon runs a failed check at the base and sorts the failing cases, where the repository's command names them in a file the daemon gives it.
4. **Sort the verdicts in the ledger.** The daemon writes each verdict and could enter, with the inspection's stage, where the reason locates its ground, so the reading above needs no person to sort reasons.
5. **Run the checks of the records before the inspection.** Issue #1370 holds it.

None of the five is small and inside this work's scope. The first two are what would give a record note a reader beyond the settler.

## Rule changes

Each row names both editions of its document, and the build writes both.

| Rule | Document |
|---|---|
| The inspector withholds on the grounds of H1 alone, and a sentence of a record that only describes the run is a record note that the verdict does not depend on, with who reads such a record after the verdict. | `docs/aicd.md`, the heading *The inspection and its check*, and `docs/aicd.ko.md`, the heading *검수와 그 검사* |
| The inspection's prompt names the closed rows of the memo that no round read, and the inspector reads whether what closed each shows its item. | `docs/aicd.md`, the heading *The inspection and its check*, the rule that opens "The inspection's prompt names what no round read", and `docs/aicd.ko.md`, the heading *검수와 그 검사*, the same rule |
| An inspection does not guarantee that a record which only describes the run is true. | `docs/product.md`, the heading *What an inspection guarantees and what it doesn't*, and `docs/product.ko.md`, the heading *검수가 보장하는 것과 보장하지 않는 것* |
| The inspector reads a fix of the work item's records alone for the release note and the memo, and every other sentence the fix wrote gives a record note. | `docs/aicd.md`, the heading *The inspection and its check*, the rule that opens "The inspection's prompt names what no round read", and `docs/aicd.ko.md`, the heading *검수와 그 검사*, the same rule |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The rule that a sentence of an outgoing record is a `withheld` reason where its reader, acting on it, would act wrongly, with the list of the outgoing records | `apps/desktop/role-bundle/agents/inspector.md`, *Order of work* | The rule of H1. `changelog.md` and the rows of the memo stay grounds, and every other record of that list gives a record note. The cases of `apps/desktop/test/role-bundle-review.test.ts` that pin the old sentences pin the new ones, and none is taken out |
| The `withheld` reason for a frame that leaves the issue | `apps/desktop/role-bundle/agents/inspector.md`, *Order of work* | Ground (a) of H1, which reads the diff against the issue |
| The `withheld` reason for a phase that holds a commit and no phase record | `apps/desktop/role-bundle/agents/inspector.md`, *Order of work* | A record note (S10). Owlery commits a phase's record with its Status cell in one commit, so the chain it runs leaves no such phase |
| The table `### The outgoing records` | `apps/desktop/role-bundle/templates/records/sdd-inspection.md` | The tables of H2 |
| The sentence that the inspector judges whether every party's account agrees with the issue and the tree | `apps/desktop/role-bundle/skills/core/SKILL.md`, *The first value: efficient development through the AICD process* | The same paragraph, which says the inspector judges whether the change holds against the issue and the tree |

Framed 2026-12-22 by framer, before the build.
