# Grounding: 1797894933-the-inspector-withholds-on-the-change-alone

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `apps/desktop/role-bundle/README.md` *Where the files come from* | The bundle takes an AgenticSeal change only as a work item weighs it for the daemon's code, a prompt the daemon writes or a role's definition, and copies none. Each of the seven changes is weighed in *Facts*, and `taken.json` moves a text only once every listed commit is weighed. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "After the rounds settle" | Owlery runs the broad gate before it asks an inspector for a verdict, only the exit of a run Owlery's code made counts, a run that fails commits no run block, and the inspector is a session that reads files only. *Scope* leaves the third *Done when* item unbuilt and the inspector's re-runs out on this clause. |
| `docs/aicd.md` *The record blocks*, the item on the gate record | Every run block Owlery writes records a run that passed, and the daemon takes no run that holds an `on-base:` or an `on-base-by-hand:` line as a pass. The out-of-scope item on a run that failed at the base stands on it. |
| `docs/aicd.md` *The inspection and its check*, the rule that opens "The inspection's prompt names what no round read" | The daemon computes what no round read from the committed records and the branch, so the inspector does not find it by its own reading. *Scope* items 4 and 5 and H3 follow it for the memo's closed rows. |
| `apps/desktop/role-bundle/agents/settler.md` *Order of work* | The settler reads each operation of a design's `## Rule changes` against the code before it writes the rule, and decides each open row of each memo against the tree. H1 names it as who acts on a record note of those two kinds. |
| `apps/desktop/role-bundle/agents/proofer.md`, the rule that opens **A round reads the records a later step acts on, for what their reader will do with them** | Each round reads the frame's sections, the rows of `frame/questions.md`, the rows of the memo and `changelog.md` at its target. So a record sentence that stood at the last round's target had a reader before the inspector, and S9 gives the inspector only the closed rows no round read. |
| `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` | Under the Owl Chain the settle after the release writes each operation into the policy root. S11 stands on it. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule that opens "A unit of work stays small enough to finish" | A mechanism is built after a probe measured its saving, and a unit that grows is cut. The run that failed at the base is cut from this work on it. |
| `docs/product.md` *What an inspection guarantees and what it doesn't* | An inspection guarantees that the broad gate passed and that an inspector checked the tree against the issue. The third row of `## Rule changes` adds what it does not guarantee of the records. |

## Facts

**What produces the symptoms.** The issue reports three. Each producer stands in this repository, in the bundle's texts, and is what the issue asks to change.

- *The inspector withholds on a run's records.* `apps/desktop/role-bundle/agents/inspector.md` *Order of work*, the step that opens **The outgoing records against the tree and the issue.**, lists the records a program, the settle or a person reads after the verdict, and makes a sentence of one a `withheld` reason "where the commit or the issue contradicts it and its reader, acting on it, would settle, merge, publish, run or answer wrongly". The list reaches most of the frame, and the test is a judgment made again for each sentence by each inspector.
- *An open row read two ways.* The same step names "the rows of `gaps.md` `## Not verified`" and states no rule for a row that stands open. `apps/desktop/role-bundle/templates/records/sdd-gaps.md` shows the `answerer:` line as free text, so nothing in the row says whether a later party was to close it before the inspection.
- *A gate's record read before the gate wrote it.* This cannot happen in a chain Owlery runs. `apps/desktop/src/daemon/chain/step.ts` owes the step `gate` wherever a check of the inspector module does not hold at the head, and the step `inspection` only after it. `apps/desktop/src/daemon/chain-command-stages.ts` has the pane's `inspect` refuse where the step owed is not the inspection, and `apps/desktop/src/daemon/stage-records.ts` writes no verdict where the worktree's head moved during the inspection. The plugin started the inspector beside the gate's run, which Owlery never does.

**The seven changes, each weighed.** The commits are AgenticSeal's, read in a clone at `v0.67.0`.

- `952dcb9b`, the inspector withholds on the change alone: **taken, fitted**. H1 and H2 are the fit. Three things differ from the plugin's rule. The memo stays a ground, as the issue's second *Done when* item asks and as issue #1792's H2 leaves it. A row of `## Rule changes` gives a record note and not a read of the document, because under the Owl Chain the settle writes the document. The route stays a ground, because the daemon has no orchestrator that reads a note and raises a route. Its other part, a preflight that refuses a crafter's work item with no frame, is **left**: Owlery's order owes the frame and the plan before a build (`apps/desktop/src/daemon/chain/step.ts`, the steps `frame` and `unplanned`).
- `4234ce51`, the four kinds of defect only the inspector caught, and the records arm: **taken in part**. The read of a removal for a sentence that still states the removed rule (S4) and the read of a claimed case in the tree (S6) are taken. The re-run of a mutation claim, the read of a case the inspector runs, and the listing of paths a run wrote are **left**: Owlery's inspector runs no case. The records arm is **left**: it is a script of the plugin, and issue #1370 holds the daemon's own checks of the records before the inspection.
- `a7e72c6f`, a run after a verdict audits as a first run does where a round record follows: **already taken**. The definition's rule that opens **The inspection covers the audited commit, and a later run audits what came after** ends with that sentence, and `apps/desktop/test/role-bundle-review.test.ts` pins it. `git log --oneline -S'a round read the repair' -- apps/desktop/role-bundle/agents/inspector.md` names the commit of #1188 (executed).
- `8875e23b` and `b679c425`, the broad run's row and the pull request checks' row: **taken, fitted** as S8. The plugin read what each row's cells mean, and later removed that reading. Here the kind is the opening that issue #1792's H1 gives, so the inspector decides by a spelling and reads no meaning.
- `ecdc82ad`, the inspector waits on the gate's process: **left**. No inspector runs beside a gate here (the third producer above).
- `a94572c7`, a gate that records no run beside the inspector stops it: **left**, on the same ground. S16 holds the result the issue asks for.
- `615ab9af`, a run that failed only in cases the base also fails: **filed as an issue of its own** (the next fact).

**A run that failed at the base.** What happens today: a check that fails alone is handed to a crafter's pass, which closes the failure `fixed` or `rejected` (`apps/desktop/src/daemon/chain/failed-gate.ts`, `apps/desktop/src/daemon/gate-failure-record.ts`). After a `rejected` close the check runs again. Where it passes, the gate's record says so above the run block and the inspector reads the close's `answer:` against the diff. Where it fails again, the chain stops and names the record. So a failure that stands at the base stops the chain until the base is mended and merged into the branch, which changes the gate's input and owes the run again. What produces the failure stands in the base of the repository the work item belongs to, outside Owlery's code, and no run of Owlery's adds to it.

Recording such a run needs what the daemon does not hold:

- *Evidence.* The daemon reads a check's exit code and names no case. `apps/desktop/src/daemon/chain/failed-gate.ts` matches a case's name only as a string in what a run printed. A red run at the base and a red run at the head say nothing of whether the change made a case fail.
- *A run at the base.* A second run of a heavy command, in a tree at another commit with its dependencies installed.
- *A reader who can run a case.* The plugin's inspector runs each named file at the base and at the audited commit. Owlery's inspector reads files only, so a file a role named by hand would be taken on that role's word.
- *A change of the guarantee.* `docs/product.md` *What an inspection guarantees and what it doesn't* says the broad gate passed.

No record shows how often the daemon's chain stops there: the plugin's count of 17 grounds on the gate holds 9 failures, 4 files that failed in one run of two and 4 records read early, and names no run that failed at the base. So the change is filed, with the answers a frame of it starts from, in the scratch file the report names. Issue #1718 holds the neighbouring defect, that the stop on a block the plugin's gate wrote names no way past it.

What stands at the commit read, for whoever frames that issue: `pr-check/lib/fields.py` and `apps/desktop/src/daemon/record-blocks.ts` read a run block's `on-base:` and `on-base-by-hand:` lines for their shape alone, the pull request check decides nothing on the files they name and takes such a block as the broad gate's newest run, and `apps/desktop/src/daemon/chain/standing.ts` stops the daemon's chain on it.

**Who reads each record after the verdict.**

- `apps/desktop/src/daemon/github.ts` composes the pull request's body from the newest verdict block, `changelog.md` whole, the newest run block of the gate and the decisions and steps of `decisions.md`. `apps/desktop/src/daemon/release-note.ts` reads `changelog.md` too. No part of the body is read from a table of the inspector's section.
- The settler reads `## Rule changes` and the open rows of each memo (the clause above). It reads no closed row.
- No file under `apps/desktop/src` or `pr-check` reads the headings or the tables of a run's section: `git grep -n -i -e 'outgoing records' -e 'Claims checked by reading' -- . ':!agentory/threads'` prints lines of the bundle's texts and of two test files alone (executed). `apps/desktop/src/daemon/inspection-records.ts` takes a section from its heading `## Run <N>` to the answer's end and reads its one verdict block.

So a closed row of the memo is the one record sentence that no reader meets after the verdict and whose falsehood hides that a part of the change went out unverified. That is why S9 keeps it a ground where no round read it.

**The plan's structural assumptions.**

- `apps/desktop/src/daemon/closing-memo.ts` reads a memo's text into rows that each hold an id, a state and a `closure:`, or into a reading that is not rows. *Scope* item 4 compares two such readings.
- `apps/desktop/src/daemon/stage-records.ts` composes the inspection's prompt for the daemon's chain and for the chain command's `owed` alike, and already passes the last round record's target and what no round read. *Scope* item 5 adds one input there.
- `apps/desktop/src/daemon/chain/prompts.ts` holds each line of the inspection's prompt that stands only where its condition holds, with the constant that names the paragraph of the definition for the gate's notes. H3 takes that shape.
- `apps/desktop/src/daemon/memo-openings.ts` does not stand at the commit read. Issue #1792's frame, read on 2026-12-22, places the openings there, and S19 reads it.
- `apps/desktop/test/role-bundle-review.test.ts` holds the cases that pin the sentences of the inspector's definition, the form and the template, and `apps/desktop/test/chain-prompts.test.ts` the cases of the prompt.

**What a check of the tree holds a phase's commit to.** `scripts/file-sizes.mjs` names a file under `apps/desktop/src` and `apps/desktop/test` past 800 lines and refuses one past 1,000. At the commit read, `wc -l` gives `apps/desktop/src/daemon/chain/prompts.ts` 763 lines, `apps/desktop/test/chain-prompts.test.ts` 774 and `apps/desktop/test/role-bundle-review.test.ts` 597 (executed). `node scripts/documents-check.mjs` reads the policy documents and their Korean editions, which phase 2 writes.

**The search of S19.** `git grep -c -i 'outgoing' -- apps/desktop/role-bundle` at the commit read prints five files and exits 0 (executed): `agents/inspector.md`, `agents/proofer.md`, `docs/forms/the-inspection.md`, `skills/code-review/when-a-case-acts.md` and `templates/records/sdd-inspection.md`, each under `apps/desktop/role-bundle/`. *Scope* items 1 to 3 rewrite each line, so the design keeps none and the frame holds no keep file. The search is kept to the bundle because a case may name the word to assert it gone.

**Which texts' release can move.** `node scripts/agenticseal-changes.mjs --repo <clone> --to 0.67.0`, `<clone>` being a clone of AgenticSeal at `v0.67.0`, listed the commits since each text's release (executed). Each was set against the commits that the issues #1522, #1790, #1791, #1792, #1793, #1794 and #1795 name, read on 2026-12-22.

- `skills/code-review/when-a-case-acts.md` lists `4234ce51` alone, weighed above. It moves to 0.67.0.
- `templates/records/sdd-inspection.md` lists `952dcb9b`, weighed above, and `d6d098fb`, which issue #1522 names. It moves where the base holds that weighing.
- `agents/inspector.md` stays. No issue of the release names `55acff59`, `fc2cfed0` or `49dd3153`, which are left for issue #1469. `e58f1b5a`, `7255c0c2` and `edbd5818` are named by issues #1790, #1795 and #1794.
- `docs/forms/the-inspection.md` stays. Left for issue #1469: `ead72190`, `55acff59`, `81b34164`, `43f758e6`, `fc2cfed0` and `49dd3153`.
- `agents/proofer.md` stays. Left for issue #1469: `c2520eb8`, `fc2cfed0` and `49dd3153`.
- `skills/core/SKILL.md` stays in this work. Each commit it lists is named by this issue, by #1522 or by #1795, so the work item that weighs the last of them moves it.
- `skills/verify/SKILL.md` is not changed. The issue names it among the texts the seven changes changed, and the listing shows none of the seven under it (executed, the same command). `skills/verify/failing-on-base.md` is a file `615ab9af` added, which no entry of `taken.json` is taken from.

**The reading of `frame/design.md` *The reading that shows the change acted*.** `git log --all -S'rules: owlery ' --oneline -- 'agentory/threads/*/inspection.md'` prints no line (executed), so no commit of this repository holds a verdict block the daemon wrote: its work items run under the AgenticSeal plugin. The reading is taken in a repository whose work items the daemon ran, after the release that carries this work, by the session that settles that release or by the person. unverified: whether such a repository holds enough verdicts for the split, which that reader answers.

**Numbers.** The frame sets no number from runs. The counts it cites are AgenticSeal's reading of 2026-12-19, `docs/experiments/2026-12-19-what-the-inspector-caught-since-0600.md` at `v0.67.0`.

**The two frames this work stands beside** were read on 2026-12-22 on local branches that no remote held, so the frame names each by its issue and no commit.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Keep the list of outgoing records and the test of what their reader would do, and add a rule for an open row | Two inspectors judge one sentence of a frame two ways, and each `withheld` on it costs a mend and a second inspection. | It keeps what produces the first symptom. The rounds already read those records at each target. |
| Take the plugin's rule whole: the memo is a record of the run, and no row of it is a ground | A row closed after the last round on a run that never reached its item goes out as verified. No round, no settler and no program reads it again. | The issue's second *Done when* item keeps the open rows as grounds, and issue #1792's H2 leaves the words after a closed row's opening to the inspector. |
| The inspector reads each closed row of the memo, whichever commit closed it | It repeats the reading of the rounds, and the adequacy of a closure is judged twice by two parties. | The rounds read the memo's rows at each target, and the prompt can name the rows they did not read. |
| An open row is read for whether it is truly of the kind its opening spells | The reading of a row's cells is the judgment two inspectors made two ways, which the plugin later removed. | A spelt row stays open and visible, and the settler decides it against the tree. A misfit the inspector meets is a record note. |
| A row of `## Rule changes` whose `to` the code contradicts is a `withheld` reason | A withhold on a frame's row, where the settler reads the same row against the code before it writes it and says in the settle's pull request what it wrote otherwise. | A second reader exists after the verdict, and it writes the document. |
| The route becomes a record note, as in the plugin | A diff larger than the route that carried it merges with no review round, and no party of the daemon's chain reads the note. | Nobody acts on that note after the verdict. |
| A new line of the verdict block carries each record note, so the body shows it | A pull request check of an earlier build refuses a field it does not know, as it refused the gate's `on-base:` line before #1687. | It breaks a form another build reads. *What the daemon could do beyond the issue* item 1 holds the way that does not. |
| The inspector finds the closed rows no round read by its own `git diff` of the memo | Two inspectors diff from two commits, and one misses a row. | `docs/aicd.md` has the daemon compute what no round read. |
| Build the record of a run that failed at the base in this work, on the crafter's `rejected` close | A red suite is cleared on the word of the party that built the change, which no party that can run a case reads. | *Facts*, **A run that failed at the base**. |
| Build it in this work with the daemon's own run at the base | The work grows by a contract with every repository's gate command, a run in a second tree and a new reading of the gate's record, before any count shows what it saves. | `CLAUDE.md`, the rule that opens "A unit of work stays small enough to finish". Q1 puts it to a person. |
| Place the comparison of the two memos in `apps/desktop/src/daemon/stage-records.ts` | The file that writes and reads the stages' records gains a judgment over a memo's rows. | A new subject lives in a module of its own. |
| Add a wait on the gate to the inspector's definition, as `ecdc82ad` does | The definition names a process that never runs beside its session. | The order already holds the gate before the inspection. |
