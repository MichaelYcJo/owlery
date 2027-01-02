# What a review round leaves

The proofer's answer is this record, Owlery writes and commits it, the
crafter's answer closes its findings and Owlery places those closes in it,
and the pull request check reads it.
Owlery is the daemon in a chain the daemon runs, and the chain command in a
chain a pane's session runs.

## The round record

**A round is one file, and its text is the proofer's.** The proofer answers with the record, from `templates/records/sdd-round.md`, and Owlery writes that answer whole to `agentory/threads/<id>/trail/rounds/round-N.md` in the work item's worktree and commits it. A path of the answer in the worktree or in the main checkout then stands from the repository's top, and one in the home opens with `~`. The record holds an `aicd` block with its `target:` line, then `## Findings` with one `### <n>. <symptom>` section per finding, `## Confirmations` where the round confirmed something or answered a question of its first stage yes, `## Nits`, `## Not judged` and `## Probes`. A finding holds one `aicd` block of its fields, why it matters with its grounds, the paste-ready fix in a fenced block, and, once it is closed, its close block. The record is written in words, and no
emoji stands anywhere in it. No report file stands beside it and nothing
generates, copies or derives any part of it.

**The record's fields stand in `aicd` blocks, and this section is the one statement of their grammar, which the pull request check reads.** An `aicd` block is a fenced block opened by a line of three backticks and `aicd`, with nothing before or after them. Prose above it hides no block, but for a `<pre>`, a `<script>`, a `<style>` or a `<textarea>` that has not ended above it. A line behind `>`, and a closed fence of four or more backticks, or of tildes, that opens at the line's start, quote a block, and nothing is read from them. Such a fence closes with as many backticks or tildes as it opens with. A block that may be a quotation, as one inside any other fence, inside a comment or inside such HTML, is refused at its line. So is each block below a fence that is never closed and, where that fence has no word after its marks, each block above it. A fence outside every list that is never closed, and such HTML that never ends, is refused at its own line also where it hides no block, since a finding's close is written below it. The readers take a line of three backticks and `iadd` alike, the spelling a record written before the method's rename to AICD holds; a record is written with `aicd`. The first line of a block names its kind. `target:` opens the round's one block, which stands outside every finding and holds at most one `original:` line. `severity:` opens a finding's one block, which stands in the finding's `### <n>. <symptom>` section with its `location:` and `evidence:` lines, at most one `kind:` line, and at most one of a `regression:` and a `reopens:` line, and at most one `recurs:` line beside either. A `kind:` line names the read of the round that found the defect, as `skills/code-review/SKILL.md` *The record* states, and its value is one of `promise not shown`, `handover mismatch`, `decision changed`, `frame gap`, `unforeseen defect` and `acted-on record`, spelt exactly so; a block with no `kind:` line, as a record written before the line holds, reads as before. `verdict:` opens a finding's close block, at most one in its section, with its `answer:` line and a `location:` line where the fix went to a path the finding does not name. `confirms:` opens a confirmation's block outside every finding. Every line of a block is a field its kind takes, written `<key>: <value>` with the key exactly as this section spells it and the value matching the key's shape whole; a line that is not, a key over its count and a blank line are refused at their line, and the block is not read past it. Nothing outside a block is a field: a line shaped like one in prose decides nothing and is named by nothing, and where a field is owed its absence is refused. A finding with no close block is open. The record holds one `## Findings` heading, under which each `### <n>. <symptom>` heading opens a finding, and no two findings share a number. No `Record language` translates a key, a value's fixed words or the info string. A list of the ways a label is written grows by one row for every near miss a round finds and never converges, and a block leaves a reader nothing to guess: inside it every line is the form, and outside it none is (`skills/core/SKILL.md` *Judgment is spent where meaning is the question, and a script answers the rest*).

**A finding's `verdict:` decides it, and its `severity:` says whether the merge waits for its fix.** A finding with no close block is open; the fix pass's close block answers it with `fixed <commit>`, `rejected` (the finding does not hold, and `answer:` says why) or `deferred <home>`. `severity: must` is a
finding that breaks a policy clause, leaves a *Done when* item or a decision
of the issue unmet, or is otherwise a defect to fix before merge.
`severity: should` is any other defect the release would ship. A round that
doubts whether the issue is met without the fix writes `must`, since where
Owlery's daemon runs the chain a `should` is put off to the person unless
its fix is small, and in a pane the fix pass takes it. The agents judge
which of the two a finding is, and the daemon decides on the word: it reads
another word as it reads a `must`. What this round confirmed holds is a `confirms:` entry of
`## Confirmations`, a difference that stands in the work item's records
alone a row of `## Nits`, as `skills/code-review/SKILL.md` *The record*
gives it, and what it could not judge a row of `## Not judged` with who
answers it; none of them is a finding. A wrong sentence an agent reads and acts on is `should`, unless it leaves the issue unmet. So is a wrong sentence of a work item's own record that a later step acts on, where its reader, acting on it, would do something wrong; the records a later step acts on are the list of `agents/proofer.md` *Rules*, in the rule that opens **A round reads the records a later step acts on**, and the lines Owlery copies into the pull request's body join them: the changelog, a finding's heading with its close's verdict, the newest verdict block of `inspection.md`, the newest run of `trail/gate.md`, and a decision's words. A line that a check reads is the check's, which refuses it where it is malformed, so a round raises no finding on it. A sentence of such a record that restates another such record's fact and has drifted from it is a finding where its reader, acting on it, would do something wrong, answered by removing the copy and citing the home, never by correcting the copy, and a nit otherwise; one that has not drifted is no finding, since no template holds a place for a copy (`skills/implement/SKILL.md` *3. The SDD file set*). A sentence of a record no later step acts on is no finding where its only defect is that its wording differs from the code, and a sentence in any record that merely reads badly is not a finding.

**A finding's `location:` names where the defect shows, and a `fixed` commit
touches it.** Its coordinates are each place the defect shows, and the file
its paste-ready fix changes where that is elsewhere, each path from the
root. A line the check cannot read is refused whatever the verdict. A
`fixed <commit>` changes at least one named path, or a path under one;
whether a fix that touched one of three is complete is the verifying round's
to judge. It errs where a commit touches a named path and fixes nothing,
which the verifying round reads.

**A finding's `evidence:` line names what its claim rests on.** `executed`
names each command the round ran for it, and `read` each `path:line` it
opened, so a later reader repeats the act instead of trusting the prose.
A finding that says a sentence states a fact wrongly names, as
`executed`, the command that lists each place stating that fact, and its
grounds say what it printed; a search on the fact's words is a sample. In
a pane's session, where every `evidence:` line is `read`, its grounds name
the command, unrun. A claim resting on neither is no finding but a row of
`## Not judged`. No
script decides on the line: the check takes it in any words, or a finding
without it.

**A claim of absence is `executed` only.** A finding that says something is
missing, that nothing catches, calls or states it, names the search that
found nothing, because no coordinate opened can show an absence. The
proofer who writes the line and the round that reads it judge whether a
claim is one of absence.

**A later round re-runs an `executed` line rather than re-deriving the
claim.** Where it weighs an earlier finding, it runs the commands the line
names again. A probe the line names was deleted under the agent contract's
probe rule, so the round writes it again from its `## Probes` row. The inspector runs no line again: it reads each `fixed` finding's claim
against the tree (`agents/inspector.md` step 2).

**The fix pass hands back one close block per finding it answers and edits no line of the record.** Each block stands in the pass's answer as an `aicd` block whose first line is `closes: <n>`, with `<n>` the finding's number, and Owlery places the lines after that one as the close block at the end of the finding's section, after its paste-ready fix. The block holds its `verdict:` line, with the commit for `fixed`, and its `answer:` line: what was done, why the finding does not hold, or where it went. Where the finding's `evidence:` line names a command that lists the places stating a fact, the fix pass runs it again after its fix, and `answer:` names each place it still prints and why that place stands. Where its fix went to a path the finding's `location:` does not name, the close block carries a `location:` line naming it, and its answer says so. The finding's own block is the proofer's and is never edited.
A repair a commit made, a correction to a record among them, closes
`fixed <commit>`, with the record's path on `location:`. A repair made
outside the tree, an issue or a pull request body edited, makes no commit
on the branch and closes `deferred <where it was repaired>`, such as
`deferred #<issue>`, with `answer:` saying what changed there; it owes the next
round nothing. `rejected` means only that the finding does not hold.

**Each round answers to the next by reference.** A reference names an
earlier record by its number and one of its findings by the finding's
heading number, or, for a round's fix pass that no finding named, the
record alone; the table's rows say which line takes which. A round names an
earlier finding by one of three relations, each its own line: `confirms:`
where its close holds; `reopens:` on a new finding where the close does not
hold and no fix pass's commit made the defect; `regression:` on a new
finding where a fix pass's own commit introduced it. A `reopens:` line
names a finding, since a fix pass no finding named closed nothing to
reopen. A `recurs:` line stands on a new finding that stands in a function
or a method an earlier finding of the work item named
(`skills/code-review/SKILL.md` *Earlier rounds*), names that finding as
`round-<N>#<n>`, and closes nothing: a finding it alone names is still
owed one of the three lines above. Owlery reads it to tell the fix pass
that the unit recurs. A yes to a question of the round's first stage is
one `What matched:` line of prose under `## Confirmations` and holds no
block, and a claim the round found to hold takes no line
(`skills/code-review/SKILL.md` *The record*).
Every finding of round N at `fixed <commit>` or `rejected` is named by a
`confirms:`, a `reopens:` or a `regression:` line of round N+1, and one
left unnamed is refused at its own heading in round N's record; a
`deferred <home>` finding owes nothing. Round 1 has no earlier record, so
it writes no `confirms:`, `reopens:`, `regression:` or `recurs:` line. A round with
nothing to confirm leaves `## Confirmations` out.

**Every round file stays, so a finding can be followed from the round that
found it to the commit that closed it.** The next round's proofer reads the
earlier records directly; nothing summarises them. They leave with their
work item's directory, which the settle after its release removes.

**`target:` names a commit, not a content anchor, because a round records a
moment.** The record's one `target:` line names the reviewed commit, with
the base a round that read the branch read it against, or the fix range a
verifying round read. A squash or a rebase leaves the commit on the merged
branch alone. Where the work item goes on in a later pull request, the check
reads the record the base already holds in place of that commit, and in place
of the commit of each `fixed` close that record holds unchanged.

**Each finding's close block has one writer, and the blocks written at one step reach the branch in a single commit.** A finding a fix pass answers is the pass's to close: it writes the close block in its answer last, after
its fix commits and the corrections its sweep made, because a `fixed`
verdict names a commit that is already there, and it edits no line of the
record. Owlery places each block of the answer in the round record as it
was committed before the pass, at the end of its finding's section, and
commits it, once for the whole pass, before the verifying round starts,
which can read only what a commit holds. It refuses the pass, and commits
nothing of the record, where the record in the worktree differs from the
committed one, where two blocks of the answer close one finding, where a
block closes a finding the record does not hold open, where the work
item's `gaps.md` does not read in the closing memo's form or the memo the
branch held was removed, and where an open row of the memo, or a row the
pass closed, does not open as `skills/implement/SKILL.md` *4. The closing
memo — only what the diff cannot show* gives it, or names a phase, a
commit or a path that is not there. A finding stays
open until a fix pass's answer closes it, or the orchestrator's settlement
rejects or defers it, or a settlement or a weighing puts it off to the
person as `follow-up`. Owlery writes the close block of such a judgment at the
end of the finding's section too. A second
hand on a close block gives a reader nothing: made before Owlery's commit
it leaves no trace in the history, and made after it the round pays one
more record commit.
