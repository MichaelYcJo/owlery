# The inspector's verdict

The inspector answers with this verdict, Owlery writes it, and the pull
request check reads it. Owlery is the daemon in a chain the daemon runs,
and the chain command in a chain a pane's session runs.

## The inspection

**The inspector is the final, independent guarantor**, and what it verifies
against is `agents/inspector.md` *Job*'s. Its stage is owed after the
review rounds settle and Owlery's own run of the repository's broad
gate has written `trail/gate.md`. It reads that record and never runs the
broad gate itself, and its order of work and where its commands run are
`agents/inspector.md`'s. Where a later commit lapsed
an earlier inspection, the inspector's prompt hands it the part that changed since
that inspection's commit, it stands on the earlier run's section for the rest,
and its verdict still covers the whole branch against its base.

**It checks a claim against the tree, and the outgoing records against the
tree and the issue.** The acts are `agents/inspector.md` step 2's and step
3's, and this section names none of them, so the list has one home. The
outgoing records are those a program, the settle or a person outside the
run reads after the verdict, and step 3 lists them. Each act is one row of
`### Claims checked by reading` or `### The outgoing records` in its run's
section of `inspection.md`, the second table's head reading
`| Record | What its reader acts on | Read against | Result |`. Every other
sentence of the records is a claim the inspector compares with no other
and with no commit. It does not re-judge the design or the code's quality.

**Its answer is its run's section of `inspection.md`, from `templates/records/sdd-inspection.md`**: the heading `## Run <N>`, the claims checked by reading and the outgoing records read, in tables for people, and one `aicd` block. Owlery appends the section below the sections of earlier runs, under the file's heading `# Inspection: <work item>`, and no section is edited after its run. The inspector's block holds `target: <sha> against <base>`, each one word, as its prompt gave the line, then a `confirms: round-<N>#<n>` line for each finding whose close it confirmed in place of a verifying round, and one `Verdict:` line, `cleared`, `withheld reason: <the claim, its party, its coordinate>` or `undecided question: <the question>`, written exactly so. The prompt names the findings owed a confirmation where the commits after the last round are small by the count of `Small change` in `agentory/config.json`: each finding of the last round record closed `fixed`, but one located in the work item's records alone and fixed by a commit that changed them alone. A `cleared` verdict confirms each of them, and one the inspector does not confirm is named in a `withheld` reason, after which the next start owes the verifying round. Owlery writes no verdict whose `confirms:` line names no finding of the last round record closed `fixed`, and no `cleared` verdict that leaves a finding the prompt named unconfirmed. Owlery writes six lines more into the block, before its closing fence: `built-by:`, each session that built the work, `inspected-by:`, the session that inspected it, `model:`, the inspecting model, `rules:`, the version of Owlery, and `workflow:` and `inspector:`, the workflow and the inspector module that produced the inspection. A session that built the work gives no verdict: Owlery writes none where the inspecting session is one of the builders. The last block is the newest run. An inspection with no verdict block, or with a line of a block that does not parse, is refused naming the file and the line.

**The verdict decides what the chain does next.** A `cleared` verdict rests the chain. A `withheld` verdict stops it with the reason. What the reason names is fixed, and the chain is started again on the fixed head, in the pane's session or by Owlery's daemon. The question of an `undecided` verdict is first decided from the code and the policy, by Owlery's orchestrator agent in the daemon's own run, which records the decision in `decisions.md`, and by the pane's session in a pane. One they cannot answer waits for the person in a pane. In the daemon's own run, the orchestrator rules on the first questions the same way, and past the ceiling of rulings it may carry a question to the person, who reads it under `Read before merging` before the merge, and the inspector then offers `cleared` and `withheld` alone. The inspector then runs on the new head and appends its block, and the broad gate runs first only where the commits since its newest run changed a path of its input, which `Check inputs` of `agentory/config.json` names.

**A ready pull request passes only where the newest verdict block of `inspection.md` reads `cleared` and names a commit that only the closing records follow, a merge of the base whose resolution git made aside.** The closing records are `trail/gate.md`, `inspection.md`, `trail/refusals.md`, `pr.md` and each file directly in the work item's directory whose name matches `pr.*.md`, the `pr.<lang>.md` beside `pr.md`:
every other file on the branch is one the inspector audited, the rows `trail/refusals.md` gains with the verdict are Owlery's account of the inspector's own stage, and `pr.md` and `pr.<lang>.md` are a text Owlery copies into no body, which a run under the AgenticSeal plugin writes after the cleared verdict as a report that no party clears. A merge of the base is not a commit of the branch's own: the base's commits it brings were each inspected in their own pull request, and its resolution is what the merge commit changed against git's own merge of its two parents. A merge git made changes nothing, so a commit after the inspected one owes a new run where it changes more than the closing records, and a merge a person resolved by hand or one whose resolution cannot be read does. A newest block reading `withheld` or `undecided`, one whose `inspected-by:` session is one of its `built-by:` sessions, an unfilled template, a block that does not parse or a stale commit each fail naming the file; a draft prints them.

**How it errs.** It checks each claim by reading, so a claim that only a
run would refute passes: a case that was never red, a command that does
not pass. Each row says what was read, so the miss can be found afterwards.
Whether an outgoing record's reader, acting on a sentence, would act wrongly
is a judgment, so a sentence whose wrong it does not see is missed.
