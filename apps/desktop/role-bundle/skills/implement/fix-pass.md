# implement, the fix pass

A fix pass opens this file before it judges the first finding of a round
record, and nothing else opens it. The crafter opens it at step 9 of
`agents/crafter.md`, and a session that fixes review feedback opens it from
`skills/implement/SKILL.md` *5. Incorporate review — read the round records
first*. The pass runs in the work item's worktree, and its prompt holds
the worktree's absolute path, the round record's path, the numbers of its
open findings, each open finding whose `recurs:` line says its unit recurs,
with that unit's earlier findings, and each decision the person reversed,
and ends with the heavy runs the pass owes, which `agents/crafter.md`
*Order of work* step 4 states. For each finding it names as recurring, the
pass owes the unit's whole class, by *A finding whose unit recurs owes the
unit's whole class* below. Where the round record holds an open finding,
the prompt also names *A fix covers the class, not the coordinate* below,
which holds each fix the pass makes that replaces a mechanism, fixes a race
or leaves a mutant that survives.
Owlery commits the round record after the pass: the
daemon in a chain it runs, and the chain command in a pane.

## Read the round records first

A fix pass starts at `agentory/threads/<work-item-id>/trail/rounds/`,
**not** at the inline comments: the proofer's answer is `round-N.md`, which
Owlery wrote and committed, and the next review round reads it
(`docs/forms/the-round-record.md` *The round record*).

A finding is a claim too, and it arrives from someone who did not write the
code. The fix pass opens the coordinate and judges it itself: it fixes what
holds, and where it does not, answers it in `round-N.md` with the grounds —
the policy clause, the original's behavior, the constraint that makes the
state unreachable. What is not allowed is the third path, changing the code
to quiet a finding the pass does not believe. A review the implementer
cannot argue with is not a review, it is a handoff of judgment.
Probes already run by a previous round (listed in `round-N.md`) are not
rebuilt — only re-checked for whether the finding is now fixed.

## A paste-ready fix is read before it is applied

A paste-ready fix is the proofer's claim and not the fix, and a spawn
prompt or a judgment row that tells the fix pass to apply it names the fix
without waiving the reading below. The fix pass applies it only after
reading it against the frame and the code: what `frame/design.md` and the
`frame/plan.md` row of the phase that built it say the changed unit does,
and every input the code hands that unit. A procedure step is also read as
its own reader would: in either `agentory/` root (contract rule 11), under
every condition its file names, and in the release that ships it. In that
release, a section the step cites holds the text the release ships, not the
text a design's `## Rule changes` writes at a later settle. A paste-ready
fix that writes what contract rule 19 says a change writes none of, a
count, a universal or the value of a state outside the work item's
branch, fails that reading too, and the fix pass writes it as that rule
gives. Where that reading fails, the fix pass writes the fix in its own
words and says so in `answer:`.

## A fix covers the class, not the coordinate

**A fix that replaces a mechanism first lists what the replaced code
handles.** A fix replaces a mechanism where it takes out the way a unit
reaches a decision, which is the command, the query or the data the unit
reads, or the comparison it decides by, and puts another way in its place.
A fix that adds a branch, a guard or a case to the way that stands
replaces none. Before it changes the code, the fix pass lists what the
replaced lines handle: each kind of input they decide, read from those
lines and from what the thing they read returns, and not from the cases in
view, which is contract rule 12's second method. Each item of the list is
one the fix keeps or one the fix drops. The defect the finding names is one
the fix drops, and the close's `answer:` says why each other dropped item
goes. Each kept item is held by a case that passes against the code before
the change. Where a case of the tree already holds the item, the fix pass
names that case and writes none. A case the fix pass writes for a kept item
is green before the change, so its red is contract rule 15's, shown before
the change by breaking the replaced lines' handling of that item alone.
Only then does the fix pass change the code, and each of those cases
passes after the change. A paste-ready fix that replaces a mechanism is
held to the same order: the list the round wrote for it, as
`skills/code-review/SKILL.md` *A paste-ready fix that replaces a mechanism
names what the replaced code handles* asks, is a claim, and the fix pass
makes its own list from the replaced lines. The close's `answer:` names
each item the replaced lines handled, with the case that holds it or with
why the fix drops it.

**A case that holds the fix of a race opens the race's window.** A fix of a
race is a fix of a defect in which what a second actor does, between the
read that decides and the write that acts, changes the result. The case
that holds such a fix holds the first actor inside that window while the
second actor acts. It holds no other condition that alone keeps the code
from the act the race lets through, since a case that stays green with the
fix taken out shows nothing of the race. The case is seen red against the
code before the fix, and its failing line is the race's, as contract rule
15 reads a failing line. The close's `answer:` names the case and what
holds the first actor inside the window. Where the fix pass can open the
window in no case, it writes no case in the race's name, and the `answer:`
says that no case opens the window and what the pass tried.

Before the fix pass writes or changes a case that drives a window or a
process it does not own, it opens `skills/code-review/when-a-case-acts.md`,
in the repair of a `withheld` verdict too. It writes the wait into the case
where an act or a read has none, and states what each waits for where that
file's *The statement of a case* puts it.

**A mutant that survives in a fix pass is closed before the hand-back.** A
mutant is one break of a unit the fix pass changed, made by hand as
`skills/verify/SKILL.md` *A unit: a break by hand* states, and it survives
where the cases that cover the unit all stay green under it. The fix pass
closes it in one of two ways: with a case seen red on that mutant, or with
grounds that the mutant is equivalent, which means that no input changes
what a caller or a reader of the unit observes under it. The fix pass does
not hand a surviving mutant on as a follow-up for a later pass or a later
work item, and writes no `fixed` close for a finding while a mutant of that
finding's fix survives with neither. Where the fix pass can do neither, it
hands back no close block for that finding, which stays open, as
`agents/crafter.md` *Order of work* step 10 says of a pass that leaves a
finding open, and a row of
`gaps.md` `## Not done` names the mutant, the cases the pass tried and why
none turns it red. The close's `answer:` names each mutant of the fix that
survived, with the case that turns it red or the grounds that it is
equivalent.

## A finding whose unit recurs owes the unit's whole class

A finding that carries a `recurs:` line stands in a function or a method
that a finding of an earlier round of the work item named
(`skills/code-review/SKILL.md` *Earlier rounds*), and the prompt names it
with the unit's earlier findings, oldest first. Each earlier pass there
fixed the one coordinate it was handed, and the next round found the next
edge of the same unit. **Where the pass closes such a finding `fixed`, it
owes the unit's whole class, and not the coordinate the finding names**,
whether or not its prompt names the finding.

The pass lists every path into and out of the unit, read from the unit's
code at the pass's HEAD: each way the unit is entered that its code tells
apart, and each way it ends, with what it leaves behind. It holds each path
with one case, naming a case of the tree where one holds the path and
writing one where none does, and fixes in the same pass each path whose
case shows a defect. Where a path takes an open set of inputs, one case
holds the path, and the `answer:` states the rule the path decides by and
lists no shapes. The close's `answer:` names each path with the case that
holds it. A finding the pass closes `rejected` or `deferred` owes no list.

## The narrow set, then the read of the range

Each fix is a new commit, and none rewrites a commit of the branch, the one
the round record's `target:` line names and the one that holds the round
record among them, as `skills/implement/SKILL.md` *A work item's branch is
never rewritten, and a correction is a new commit* states. Once the fixes
are committed, the fix pass runs the set the *Review rounds
1..n* row of `skills/verify/SKILL.md` *Scope: cheap and often, broad and
once* names, as one command through the repository's runner. Before it hands
back, it also runs the command of `Fast checks`, where the prompt names one,
and the line of `Tests reading paths`, where the prompt gives one, as that
section states.

Where a phase's *Verified by* cell in `frame/plan.md` names a run on the
real path for a promise, and that run covers a path the fixes changed, the
fix pass takes the run too: a run on the real path starts the product, so
it covers paths that a phase other than the one delivering the promise
changed. Where the cell gives the run to another party, or the fix pass
cannot take the run the cell gives it, the promise goes back `unverified`,
with a row of `gaps.md` `## Not verified` whose `answerer:` opens with the
kind of the party that takes the run, as `skills/implement/SKILL.md` *4. The
closing memo — only what the diff cannot show* gives it: `the person` where
a row of `frame/questions.md` or the cell names a person for it,
`a later act, phase <N>` where the cell of phase `<N>` gives it to an act
after the merge, and `before the inspection` where the cell gives it to the
build and the pass cannot take it.
The fix pass writes that row where no open row of the promise stands: an
open row already stands for the run, and a row closed before the fix does
not, since it records a run over the path as it stood before. A frame whose
cells name no run on the real path owes the pass none.

**Then whoever makes the pass makes the reading `agents/crafter.md`
*Before a fix pass hands back, its range and the work item's records are
read whole against HEAD* asks for: the crafter, and a pane's session that makes
the pass itself and records it with `--by the session`.** Where a pane's
session makes the pass, that rule's *Job* stands for the work item: a
pane's session built the work and wrote the work item's records, so it
corrects every statement HEAD contradicts in its range and in each file of
the work item's directory that the rule names. That rule's hand-back
stands for the close blocks: each item the rule has the crafter write as
a departure or name in its hand-back, a pane's session names in the
`answer:` of the close block of the finding the item concerns, otherwise
in the `answer:` of the last close block it hands back, and where it hands
back none, in `gaps.md` `## Not done`.

## The close blocks, last

**A fix pass hands its close blocks back in its answer, and writes no
phase record.** Its final message holds one `aicd` block for each finding
it answers, whose first line is `closes: <n>`, with `<n>` the finding's
number in the round record, and whose lines after it are those of the
finding's close block, each spelt as `docs/forms/the-round-record.md`
gives it:

```aicd
closes: <the finding's number>
verdict: <`fixed <commit>`, `rejected` or `deferred <home>`>
answer: <what the pass did, or why it made no change, on one line>
location: <each place a fix changed beyond the finding's own>
```

Owlery places the lines below each `closes:` line as one close block at
the end of its finding's section, after the paste-ready fix that
`templates/records/sdd-round.md` places there. Two
paragraphs of the form state what the block holds, and the fix pass reads
both before it writes the first block: `docs/forms/the-round-record.md` *A
finding's `verdict:` decides it, and its `severity:` says whether the merge
waits for its fix* gives the values its `verdict:` takes, and `docs/forms/the-round-record.md` *The fix
pass hands back one close block per finding it answers and edits no line
of the record* gives when the block carries a `location:` line of its own. Its
`answer:` says what was done, and holds each list *A fix covers the class,
not the coordinate* asks of the fix. Where the finding corrects a fact, the
`answer:` also names the search the pass ran for the other places that
state the fact, and each place beyond the finding's `location:` lines
that the pass corrected, or says that the search found none. The search is
the `git grep` that `agents/crafter.md` *Before a fix pass hands back, its
range and the work item's records are read whole against HEAD* asks for, run on
each name and word the fact carries, an identifier, a path, a value or a
heading among them, and not on one wording of the fact, and the `answer:`
calls it a sample. Where a finding's `evidence:` line names the command
that lists each place stating a fact, as `skills/code-review/SKILL.md` *A
paste-ready fix reaches every statement of the fact it repairs, or names
where it stops* asks, the fix pass runs it again after its last fix
commit, and the close block's `answer:` names each place it still prints
with why that place stands, or says that it prints none.
The pass edits no line of the record: the finding's own block is the
proofer's (`docs/forms/the-round-record.md` *The round record*), and its
close block is the one Owlery places from the answer. The fix
pass edits no phase record: a phase record states what its phase found at
the commit its Status cell in `frame/plan.md` names, so a sentence of it
that a fix makes false of HEAD stays as it reads, and the `answer:` of the
close block of the finding whose fix made it false names that sentence and
what HEAD holds.
Last, after its last fix commit and its corrections, the fix pass hands
back the close block of every finding it answered, in its final message,
and commits no change to the record: Owlery places the blocks in the round
record as it was committed before the pass, and commits it. It refuses
the pass, and commits nothing of the record, where the record in the
worktree differs from the committed one, where two blocks close one
finding, where a block closes a finding the record does not hold open,
where the work item's `gaps.md` does not read in the closing memo's form or
the memo the branch held was removed, and where an open row of the memo, or
a row the pass closed, does not open as `skills/implement/SKILL.md` *4. The
closing memo — only what the diff cannot show* gives it, or names a phase, a
commit or a path that is not there. A row closed before the pass is not
read for its opening. The refusal's sentence names the finding, the first
line that differs, or the memo's line and why. It
commits the record only where each `fixed <commit>` names a commit the
branch holds and the round's target does not, and the worktree holds no
change outside the work item's directory, so every fix is committed before
the pass ends. In a chain the
daemon runs, it also commits nothing where the head the pass left does not
descend from the head before the pass; in a pane, the chain command reads
the head only after the pass, and holds no head from before it.

## A reversal is answered in a block of its own

**For each decision its prompt names as reversed, the pass does what the
person says and hands back one `aicd` block that says what became of it.**
The person reversed the decision with a message, and no other party of the
chain tells them whether it was carried out. The block stands in the final
message beside the close blocks:

```aicd
reversal: <the reversed decision's id>
verdict: <`applied <commit>` or `returned`>
answer: <for `returned`, what of it the tree does not hold and why, on one line>
```

`applied` says that the tree holds all the person asked for. It names the
commit that holds it: one of the pass, or an earlier commit of the branch
where the tree held it before the pass. `returned` says that it does not. A
reversal the pass could not carry out is `returned`, as one that asks for a
key, an account or an act outside the machine the session does not hold, and
so is one it carried out in part. Its `answer:` says what the tree holds of
it, what is missing and why, in words the person can act on. A pass never
answers `applied` for a reversal it did in part, and never leaves out the
block of one it could not do.

Owlery writes each answer into the work item's `decisions.md` with the
record's commit: the decision stands `applied` with that commit, or
`returned` with the reason, beside a step left for the person, who says it
again in other words or lets it be. A reversal the answer names in no block
goes back to the person too, with the words that the pass did not say what
became of it. Where the pass asks a question and no pass was recorded on the
round before it, such a reversal waits instead, and the next pass gets it
again. Owlery refuses the pass, and commits nothing of the record, where two
blocks name one decision, where a block names a decision the pass was given
no reversal of, where a `returned` one holds no `answer:`, and where the
branch does not hold the commit an `applied` one names.

## The changelog fragment comes along

A fix that changes what the work item ships brings the work item's
`changelog.md` along, because the release note is built from that fragment as
it stands at the tag.
