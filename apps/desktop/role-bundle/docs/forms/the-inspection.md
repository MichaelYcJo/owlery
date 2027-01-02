# The inspector's verdict

The inspector answers with this verdict, Owlery writes it, and the pull
request check reads it. Owlery is the daemon in a chain the daemon runs,
and the chain command in a chain a pane's session runs.

## The inspection

**The inspector is the final, independent guarantor**, and what it verifies
against is `agents/inspector.md` *Job*'s. Its stage is owed after the
review rounds settle and Owlery's own run of the repository's broad
gate has written `trail/gate.md`. Where the work item's base names in
`Test runner` of `agentory/config.json` the check on GitHub that runs the
broad gate, no such run is owed, and that check runs on the pull request's
head after the inspection. The inspector reads the record that stands and
never runs the broad gate itself, and its order of work and where its commands run are
`agents/inspector.md`'s. Where an earlier inspection
lapsed, the inspector's prompt hands it the part that changed since
that inspection's commit, it stands on the earlier run's section for the rest,
and its verdict still covers the whole branch against its base.

**It checks a claim against the tree and the change against the issue, and
withholds on the change.** The acts are `agents/inspector.md` step 2's and
step 3's. The grounds of a `withheld` verdict are those of its rule that
opens **A withhold names the change, and a record of the run gives a record
note.**, and this section names none of them, so the list has one home. Each
act is one row of a table in its run's section of `inspection.md`:
`### Claims checked by reading` takes each claim, step, row of the memo, note
and route it read, with one row for the sentences of one file and one for each
sentence that does not hold, and `### The change against the issue`, whose
head reads `| Item of the issue or decision | Read against | Result |`, takes
one row for each decision and each *Done when* item. A sentence of a record
that only describes the run, which the inspector met and the audited commit
or the issue contradicts, is a record note: a row of `### Record notes`,
whose head reads `| Record | What the audited commit or the issue gives |`,
and the verdict does not depend on it. The notes are what the inspector met and
no complete list. Where the audit found none, the line `No record note.` stands
in place of that table. The inspector does not re-judge the design or the
code's quality.

**Its answer is its run's section of `inspection.md`, from `templates/records/sdd-inspection.md`**: the heading `## Run <N>`, the claims checked by reading, the change against the issue and the record notes, in tables for people, and one `aicd` block. Owlery appends the section below the sections of earlier runs, under the file's heading `# Inspection: <work item>`, and no section is edited after its run, but that Owlery ends a comment left open, on the line that opens it. A run or a verdict that a comment may hold is refused, since it may have been taken back. The inspector's block holds `target: <sha> against <base>`, each one word, as its prompt gave the line, then a `confirms: round-<N>#<n>` line for each finding whose close it confirmed in place of a verifying round, and one `Verdict:` line, `cleared`, `withheld reason: <each ground: the item or the claim, its party, its coordinate>` or `undecided question: <the question>`, written exactly so. `<base>` is the base's name joined by `@` to the whole id of the commit it named when the prompt was written, as in `release/next@<id>`, or a commit alone or a name alone where the prompt gives it so, and the inspector copies the line whole. Where any ground stands the verdict is `withheld`, and its reason names a question the inspector could not decide too. The prompt names the findings owed a confirmation where the commits after the last round are small by the count of `Small change` in `agentory/config.json`: each finding of the last round record closed `fixed`, but one located in the work item's records alone and fixed by a commit that changed them alone. A `cleared` verdict confirms each of them, and one the inspector does not confirm is named in a `withheld` reason, after which the next start owes the verifying round. Owlery writes no verdict whose `confirms:` line names no finding of the last round record closed `fixed`, and no `cleared` verdict that leaves a finding the prompt named unconfirmed. Owlery writes six lines more into the block, before its closing fence: `built-by:`, each session that built the work, `inspected-by:`, the session that inspected it, `model:`, the inspecting model, `rules:`, the version of Owlery, and `workflow:` and `inspector:`, the workflow and the inspector module that produced the inspection. A session that built the work gives no verdict: Owlery writes none where the inspecting session is one of the builders. The last block is the newest run's, and a heading of the second level or a line that opens with `Verdict:` below it is refused, since a newer section there holds no verdict that reads. An inspection with no verdict block, or with a line of a block that does not parse, is refused naming the file and the line.

**The verdict decides what the chain does next.** A `cleared` verdict rests the chain. A `withheld` verdict stops it with the reason. What the reason names is fixed, and the chain is started again on the fixed head, in the pane's session or by Owlery's daemon. The question of an `undecided` verdict is first decided from the code and the policy, by Owlery's orchestrator agent in the daemon's own run, which records the decision in `decisions.md`, and by the pane's session in a pane. One they cannot answer waits for the person in a pane. In the daemon's own run, the orchestrator rules on the first questions the same way, and past the ceiling of rulings it may carry a question to the person, who reads it under `Read before merging` before the merge, and the inspector then offers `cleared` and `withheld` alone. The inspector then runs on the new head and appends its block, and the broad gate runs first only where the work item's base names no check on GitHub that runs it and the commits since its newest run changed a path of its input, which `Check inputs` of `agentory/config.json` names.

**A ready pull request passes only where the newest verdict block of `inspection.md` reads `cleared` and names a commit that only the closing records follow, a merge of the base whose resolution git made aside.** The closing records are `trail/gate.md`, `inspection.md`, `trail/refusals.md`, `pr.md` and each file directly in the work item's directory whose name matches `pr.*.md`, the `pr.<lang>.md` beside `pr.md`, and `decisions.md` where all a commit does there is to add the steps the inspector left, beside its verdict, or to mark steps taken:
a change to any other file on the branch, or any other change of `decisions.md`, owes a new run, the rows `trail/refusals.md` gains with the verdict are Owlery's account of the inspector's own stage, and `pr.md` and `pr.<lang>.md` are a text Owlery copies into no body, which a run under the AgenticSeal plugin writes after the cleared verdict as a report that no party clears. A merge of the base is not a commit of the branch's own: the base's commits it brings were each inspected in their own pull request, and its resolution is what the merge commit changed against git's own merge of its two parents. A merge git made changes nothing, so a commit after the inspected one owes a new run where it changes more than the closing records, and a merge a person resolved by hand or one whose resolution cannot be read does. A merge git made that brings the name of a check in `Test runner` to a branch that changes a workflow or an action owes a new run in Owlery's order, and the pull request check still passes the inspection before it. Work the base gained after the inspection, which the inspected commit had taken back, owes a new run before the branch merges the base as after. The app reads the lapse once the clone has fetched the base. GitHub runs no check again when a base moves, so a status the check posted before stands until the pull request's next event, and from then on the check fails until that run clears. A newest block reading `withheld` or `undecided`, one whose `inspected-by:` session is one of its `built-by:` sessions, an unfilled template, a block that does not parse or a stale commit each fail naming the file; a draft prints them.

**How it errs.** It checks each claim by reading, so a claim that only a
run would refute passes: a case that was never red, a command that does
not pass. Each row says what was read, so the miss can be found afterwards.
A defect of a record that is no ground goes out under a `cleared` verdict: as
a record note where the inspector met it, and unnamed where it did not, since
it opens no record to look for one. Whether a closed row of the memo shows
its item is a judgment, and the search for a removed rule's words is a
sample, so either can miss.
