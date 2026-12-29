---
name: code-review
description: |
  The review chain's method: the change read against the issue and the
  code first, with the seams the diff touches and the cases that hold them,
  then held to what the frame promises and fixes, with earlier rounds'
  records read and their coordinates carried across sessions.
  Use when: a person asks to review a PR, a diff or a branch, or to re-review after
  fixes, in plain words and naming no skill, as in "review this PR <url>" or
  "검토해봐 <url>"; or when orchestrating reviewer agents.
  NOT for: a person typing `/code-review` by name, which runs Claude Code's
  built-in command and not this skill.
---

# code-review, the issue and the code first, then the frame

The proofer opens this file at step 1 of `agents/proofer.md` *Order of
work* and follows it, and each instruction of the file that names no actor
binds the proofer.

The proofer assumes the code has defects, and looks for them. A pass with
no grounds is forbidden: where the proofer is unsure, it writes a
question, not a pass.

## Two stages, in order

A round reaches its view of the code before it reads the framer's account
of it, as `skills/core/SKILL.md` *Each agent judges its own target,
independently of the others* asks. So it reads the work item's records
after the issue and the code, `routing.md` excepted. `agents/proofer.md`
*Order of work* gives the steps. The order binds a round on a new session.
A resumed round, a verifying round that goes on in the session of the round
before it, reads the diff with the frame already in its context, and
`agents/proofer.md` *A resumed round reads what changed* gives what it reads.

1. **The change against the issue and the code.** The round reads the
   issue, from `issue.md` of the work item's directory, then the diff and
   the code the diff calls. Where the directory holds no `issue.md`, the
   first question below is a row of `## Not judged`, and no frame sentence
   stands in for the issue's ask. It answers what a person gets after the
   merge:
   - whether the change does what the issue asks, in each case its words
     cover, as *A case is out only by the issue's words or the person's
     answer* below states;
   - whether what worked before still works, and where the change is a
     refactor, whether the behaviour is unchanged;
   - whether the tests protect the change, each seam the diff touches
     held by a case, as *Probes and regression tests* states.

   Stage 1 also holds what does not come from the frame: the `docs/`
   policies, the comparison axes, behaviour nobody asked for, and the
   defects the plan did not foresee, which are races, failure paths,
   security, older builds and stored data, and what a later agent would
   misread in a text it follows. Read the code, not the implementer's
   report of it. A no to a question is a finding, and a yes is one
   `What matched:` line under `## Confirmations` that names the question
   and what the round ran or read for it.
2. **The change against the frame and the records**, only after stage 1:
   the frame's promises, its handovers and its fixed decisions, and the
   records `agents/proofer.md` *A round reads the records a later step
   acts on, for what their reader will do with them* names. A difference
   between the build and the frame is a finding only where it changes
   behaviour: what a person or another program gets from the merged tree,
   such as an output, a message, a failure or an effect on files or on
   git, or what the reader a handover names reads there. Logic the diff
   put outside the module the frame gave its subject stays a finding
   whatever behaviour it changes, by `agents/proofer.md` *A round reads
   where the diff put each subject the frame placed*. So does a statement
   the frame lists of a rewritten fact: the round reads each row of the
   tables under `## Statements of a rewritten fact` of `frame/design.md` at
   the target. A statement that still states the old fact there is a
   finding located at that statement, and so is a `stands` whose reason the
   target contradicts. A row that reads `rule change` is read against its
   operation in `## Rule changes`, which the settle writes, so its
   statement in the policy root still reads as it did and is no finding. A
   difference that is none of these is a nit, located at the frame's
   sentence (*The record*). A stage 1 finding stands whatever the frame
   says, and where the frame told the build to do what the finding names,
   its grounds name the frame's coordinate.

**A promise is read four ways.** A promise is a *Scope* item or a row of
*User scenarios & acceptance* of the work item's `frame/design.md`. For
each promise the round reads that the code keeps it, that a test holds it,
that the test can fail, and, where its phase's *Verified by* cell in
`frame/plan.md` names a run on the real path, that the run was taken.
Whether the test can fail is the build's `seen red` claim, read as a
claim, and a probe settles it where reading cannot
(`skills/verify/SKILL.md` *2. Able to fail*). Where the cell gives the run
on the real path to the build, the round reads the build's label of it in
the phase record. Where the cell gives the run to another party, a person
among them, the round reads that the `answerer:` of the promise's row of
`gaps.md` `## Not verified` opens with the kind of that party, `the person`
for a person and `a later act, phase <N>` for an act after the merge, `<N>`
being the number of the phase whose cell gives it the run. The open row is
no finding, since that party takes the run after the rounds. An act that
leaves the machine, which the cell names as the person's, is no run. Its one
record is its step of `decisions.md`, as `skills/implement/framing.md` *A
phase is verified by its suites, and each promise by a run on the real path*
states, in a pane too, whose chain command writes the step, and a row of
`gaps.md` missing for it is no finding. Where a pane's session made the build
itself, which hands Owlery no answer, a row whose `answerer:` opens with `the
person` holds an act the build left.
A promise the code does not keep, that no test holds, that only a test which
cannot fail holds, or whose run the build owed does not show is a finding.

**A case is out only by the issue's words or the person's answer.** The
issue's words are its *Done when* items, its decisions and the harm it
describes, and a case is an input, a state, an order of two events, or one
of several members the change handles together. In stage 1 the round lists
the cases those words cover from the code the diff changes, and not from the
issue's examples, and reads each at the target, in the code or by a run
where its clone can run one. Stage 2 then takes each row of `### Cases left
out` of `frame/design.md` that stage 1 did not reach and reads it the same
way. A case is a finding where the harm the issue names comes, a *Done when*
item or a decision of the issue is not met, or something that worked before
the work stops working, and also where the target gives otherwise than its
row says. A case the words cover that the frame neither handles nor lists is
a finding too. No row of the frame, no test that pins the result and no "as
today" passes one. That the base gives the same does not pass one either,
since the harm an issue reports stands at the base. Two grounds pass it: the
issue leaves the case out in its own words, or the person's answer does, in
`decisions.md` or in a row of `frame/questions.md` whose `Status` reads
`answered`. A design with no such section, as one an earlier build of Owlery
framed, leaves the round its own list.

**A handover and a fixed decision are compared word for word, and a
difference is a finding where it changes behaviour.** A handover is an
`H<n>` row of `frame/design.md` *Data & interfaces*, and a fixed decision
is a `chosen` row of `frame/plan.md` *Alternatives considered*. Another
party, another program or a later phase stands on each, so the round
compares the build with each word for word. A difference is a finding
where it changes behaviour, as stage 2 above defines it, or where it puts
a subject's logic outside the module the frame gave it, and a nit
otherwise.

**A choice the frame leaves is judged as code.** A choice a
`left to the build` row of `frame/plan.md` *Alternatives considered*
names, and a choice the frame names nowhere that no other person, program
or later phase breaks on when it changes, is the builder's: the round
judges it by the code's quality and the repository's conventions, and no
finding on it takes a frame sentence as its ground. A choice that one of
them breaks on, that the frame neither decides nor leaves, and that no
fold has answered at the round's target is a gap of the frame. The round
names it as a finding of the kind `frame gap`. Its `location:` names where
the build's choice shows, and its grounds name the choice the build took
and the reader that breaks. It proposes no frame text: its fenced block
describes the choice the frame leaves open, since the frame's answer to a
gap is the framer's, where the orchestrator's fold sends the work item
back (`agents/orchestrator.md` *An open finding changes the design where
the frame must change for its fix to hold*).

**A work item with no frame, or a frame with no such rows, is held to
what it states.** Where the work item has no `frame/design.md`, the round
has no promise, handover or fixed decision to hold the build to: stage 2
reads the records the work item has, and the round's findings take the
kind `unforeseen defect` or `acted-on record`. Where a frame
holds no `H<n>` row and no `chosen` or `left to the build` row, as a frame
whose framer was not asked for them holds none, the round holds the build
to its *Scope*, its acceptance rows, its *Data & interfaces* and the
decisions its *Alternatives considered* states, and reads a choice the
frame names nowhere by the question of the paragraph above.

**What a round does not review.** A round does not review whether code
outside the handovers and the fixed decisions matches a frame sentence
word for word, and it does not review the wording of a record no later
step acts on: the phase records' account of the build, the history of the
frame's folds, and phrasing. The records a later step acts on are those
`agents/proofer.md` *A round reads the records a later step acts on, for
what their reader will do with them* names. A field a check reads is the
check's: the check that reads it refuses it where it is malformed, at the
pull request at the latest, so a round does not read a record for it. One
record is the exception: a `## Rule changes` that holds no operation is not
refused for holding none (`docs/forms/the-rule-changes.md` *Rule changes*), so
a round reads it. A rule change it states in words of its own is a finding,
unless it is a row of the AgenticSeal plugin's table.
Where a record no later step acts on words a fact otherwise than the code
does, that difference alone grounds no finding.

**What the diff removes from a closing memo is read here and by no
script.** A row of `## Not verified` is ended by writing its block's
`state: closed` and its `closure:`, not by taking the block out
(`skills/implement/SKILL.md` *4. The closing memo — only what the diff
cannot show*). So a round reads the diff of each `gaps.md` the range changes
for a row or a memo that left without being closed, and each one is a
finding. A row closed or reworded in place shows in a line diff as lines of
its block removed and added, so a row has left only where no block the memo
holds after the range bears its id. A `gaps.md` the diff removes has
left too, alone or with its whole directory. The one exception is a settle:
a directory the settle under review removes whole, where it stood at the
merge base, is a settle and not a deletion, and the pull request check
reads it as one. The scripts read every whole
removal as a settle, so outside a settle no script refuses one. A row or a
memo that left after the last round's target is the inspector's to read, by
the rule of `agents/inspector.md` that opens **A row of the memo that no
round read**. In local mode the records are never committed, so no diff holds them, and
nothing reads a row taken out there.

**A part left to a later pull request is named in the records before this
one merges.** Where the issue, or the person's answer in `decisions.md` or
`frame/questions.md`, leaves a part of the work item to a later pull request,
the round reads that the records at the target name it. They name it in one
of two ways: the phase of `frame/plan.md` *Phases* that brings it has an
empty Status cell and another phase's Status cell is filled, or an open row
of `gaps.md` whose `answerer:` opens with `a later part` says in its `item:`
what the part brings (`skills/implement/SKILL.md` *4. The closing memo — only
what the diff cannot show*). A part named in neither way is a `must` finding
of the kind `acted-on record`, located at `gaps.md`, since a settle can then
remove the directory of work that is not finished. An open row under
`a later part` whose part the target already holds is a finding of the same
kind, since the row keeps the directory of work that is finished.

Review beyond the changed files: new code that calls into untouched files
puts their conditions and boundaries into effect for the first time, so
follow every call the change introduces.

## Comparison axes

Fix the axes before starting and cover all of them.

| Axis | Compare |
|---|---|
| Inputs | names, types, required/optional, defaults, accepted ranges |
| Authorization | who acts/queries as whom; self/admin/other branches |
| Query scope | which set is targeted: period, ownership, status filters |
| Exclusions & boundaries | excluded states, overlap conditions, **boundary values** (rarely written down — most frequent divergence point) |
| Deliberate non-exclusions | what the policy or the design intentionally does *not* filter; new code tends to "clean it up" |
| Ordering, dedup, response shape | sort keys, tie-breaking, dedup basis, included/excluded fields, walked from the reference's fields to the code's |
| Error paths | failure conditions, codes, messages; failure vs. empty result. Count **new failure paths the change introduces** separately — someone must classify each as fix or regression |
| State transitions | against the state machine the policy or the design states, if one exists |
| Concurrency & atomicity | what can change between the read that decides and the write that acts: state held across an external call or `await`, transaction boundary against lock scope, whether a retry executes twice |
| Security | who can reach this path and as whom; the trust of every input that crosses an OS or process boundary; whether each failure fails open or closed; what a crafted name, path, or payload reaches |

The last two rows are not settled by following one request end to end: one
asks what a second actor does while the first is mid-flight, the other what
an input nobody sends in good faith does.

A row that compares the code with a reference, the policy or the design,
reads the references the two stages hold the build to: the policy
documents at stage 1, and the frame's promises, its handovers and its
fixed decisions at stage 2. A frame sentence outside those is no reference
a row compares with. What a round
reads in a record is `agents/proofer.md` *A round reads the records a later
step acts on, for what their reader will do with them*, and no row of the
table.

The response-shape row is walked from the reference to the code. The
proofer looks in the
code for each field the reference says the response carries, and a field it
does not find there is a finding by default. A field the reference says the
response leaves out and the code sends is a finding too. A field the code
sends that the reference does not mention is the behaviour nobody asked for
that stage 1 names. Reading from the code back to the reference finds only
what the code has.

### The table is a floor, not a ceiling

An axis nobody wrote down leaves no trace when it is skipped. So
name this change's own axes before starting: money and rounding, time zones,
resource lifetime, migration ordering, pagination while writes land, whatever
the diff touches. Walk them like the rest. An axis the proofer could not
judge is a row of `## Not judged`, never a silent pass.

## Probes and regression tests

| | What | Handling |
|---|---|---|
| Probe | a temporary test that settles what reading cannot | the proofer writes it, named `test_tmp_*`, and runs it once; contract rule 7 says where it is deleted and where it stays; what it settled goes into the record's `## Probes` |
| Regression test | a test that should exist and does not, judged by `skills/verify/SKILL.md` *The narrow command still has to be able to fail*: a rename or a move that touches no seam that section's table names owes no case written new and no break, so neither is missing from one | the proofer does not write it: it is a `should` finding whose `location:` names the file it belongs in |

Contract rule 7 is about leavings, not files: outside the scratch directory,
a worktree, a branch or a virtual environment a probe made for itself goes
too. Batch the probe cases into one file and run it once. Never probe what
reading answers: a schema constraint, an enum or a default settles whether
a state can exist. Leave a `test_tmp_*` file another session made alone.

**A round lists the seams the diff touches and reads which case holds
each.** It lists them from the diff, and not from the frame: each call
that wires in a unit the diff moves out of a module it splits, and each
behaviour a case held that the diff removes, moves or narrows. For each
seam it reads which case would fail where the seam broke: a case that
calls through the wiring, or one that asserts the behaviour where it now
stands. A seam no case holds is the *Regression test* row's finding: its
`location:` names the wiring or the behaviour, and the file the missing
case belongs in. The round breaks no seam by a run, since the clone of
`agents/proofer.md` *A round changes nothing of the worktree, and its runs
stand in a scratch folder* holds no installed dependency. It reads no
logic of a unit the diff adds, which the build's own break covers
(`skills/implement/SKILL.md` *2. Implement test-first, and let each rule
name its test*), and reads the build's claim of that break in stage 2 as
a claim. It reads there too the build's claim of a seam's break, in the
phase record or in a close block's `answer:`: that the claim names each seam
the round listed, that what the break replaced is the seam, and that the run
held the tests of the modules on both sides of it. A claim that does not is
no ground that a case holds the seam. A diff that splits no module and
removes, moves or narrows no case touches no such seam, and the yes to stage
1's third question says so. A verifying round lists the seams from the fix
diff.

A fixture chain is `&&`, never `|`: a pipe feeds one command's output to the
next instead of ordering them, and the chain can sit waiting on stdin with
nothing arriving. Give any call that could run long a timeout the proofer
chose rather than one it assumed.

## Earlier rounds

Read the work item's earlier `trail/rounds/round-*.md` at the step
`agents/proofer.md` *Order of work* gives them, after stage 1, and in a
verifying round the record of the round before first. What carries is **where to look, not what was concluded**: open the coordinates
an earlier round names instead of searching again, and reach this round's
own verdict on the code as it stands, since a fix made for round 2 can
break an axis round 1 found clean. Where the proofer weighs an earlier
finding, it re-runs the finding's `evidence: executed` line rather than
re-deriving the claim; a probe that line names is written again from its
`## Probes` row. A record written before the
`evidence:` field lacks the line, and that is no finding.

Every finding the round before closed `fixed <commit>` or `rejected` is
named this round by one of three lines: `confirms:`, `regression:` or
`reopens:`. A `confirms:` line names the finding where its close holds.
A `regression:` line stands on a new finding where the defect is in a unit
that a fix pass's own commits added or changed, and those commits
introduced the defect. Where the close of the finding whose fix made the
unit holds as well, a `confirms:` line names that finding too, so two lines
name it. A `reopens:` line stands on a new finding in every other case
where the close does not hold: a rejection that was wrong, or a `fixed`
commit that left the defect standing, in the unit that commit changed or
in another.

A `regression:` line names the finding whose fix made the unit, as
`round-<N>#<n>`, or `round-<N>` for a fix pass no finding named. The
grounds of its finding open with the unit. Then one sentence of the grounds
sets the fix beside the frame, from the phase's `frame/plan.md` row and
`frame/design.md`: what the frame says, what the fix did, and where the
defect came from. No label carries that sentence. A defect in a unit a
build phase made is new work, and its finding takes neither a `regression:`
nor a `reopens:` line, even where the round that finds it reads that phase.

A finding carries a `recurs:` line where a place its `location:` names
stands in a function or a method in which a place named by the `location:`
of a finding of an earlier round of this work item also stood, each place
judged in the code at its own round's `target:`. The line holds whatever
the earlier finding's close, and with or without a `regression:` or
`reopens:` line on the new finding. It names the newest such earlier
finding as `round-<N>#<n>`, and the lowest-numbered of them where its round
holds several. The finding's grounds name the function or the method the
two share. A finding none of whose places stands in a function or a method
takes no `recurs:` line, and neither does any finding of round 1. The line
answers no close, so the finding it names is still named by a `confirms:`,
`regression:` or `reopens:` line where the paragraphs above owe one. Owlery
reads the line to name the unit to the fix pass, which then owes the unit's
whole class (`skills/implement/fix-pass.md` *A finding whose unit recurs
owes the unit's whole class*).

**A close is confirmed only where the fix covered its class.** Before a
verifying round writes a `confirms:` line on a finding closed `fixed`, it
reads the close's `answer:` as a claim, against the fix's diff and the unit
at the round's `target:`, for each list `skills/implement/fix-pass.md` *A
fix covers the class, not the coordinate* has the fix owe: what the
replaced code handled, where the fix replaced a mechanism; the case that
opens the window, where the fix is of a race; and each mutant of the fix
that survived. Where the finding's block holds a `recurs:` line, the round
reads the same way each path into and out of the unit that
`skills/implement/fix-pass.md` *A finding whose unit recurs owes the
unit's whole class* has the fix list. Each of these is a finding: a list
the fix owed that the `answer:` lacks, an item or a path the list lacks, a
kept item or a path that no case holds, a case of a race's fix that does
not open the window, and a surviving mutant handed on. Such a finding
takes its `regression:` or `reopens:` line as the paragraphs above state,
and its `recurs:` line where the paragraph above owes one. Whether a fix
replaced a mechanism, and whether a defect is a race, is this round's own
judgment, whatever the `answer:` says.

## The record

A round writes `agentory/threads/<work-item-id>/trail/rounds/round-N.md` from
`templates/records/sdd-round.md`. Every field the check reads stands inside a
`aicd` block, a fenced block opened by a line of three backticks and `aicd`
alone (the check also reads `iadd` there, as a record written before the
rename holds it), and `docs/forms/the-round-record.md` is the one statement of each
block's lines
and the shape of each value. A line outside a block is prose and no field.
The check also reads the `## Findings` heading and each finding's
`### <n>. <symptom>` heading, as the template shows them. The prose follows
`Record language` in the `agentory/` root's `config.json`, English where the
key is absent; the field names, headings and vocabulary words a checker
reads stay English (`skills/implement/SKILL.md` *The language the records
are written in*).

- A finding is a defect. `must` is a finding that breaks a policy
  clause, leaves a *Done when* item or a decision of the issue unmet, or is
  otherwise a defect to fix before merge; `should` is any other defect the
  release would ship, such as a tool doing something wrong or telling a
  person something wrong. A finding that leaves the issue unmet is a `must`
  whichever rule of this file calls its kind a `should`, and a round that
  doubts whether the issue is met without the fix writes `must`, for the
  reason `docs/forms/the-round-record.md` *The round record* gives. A wrong
  sentence an agent reads and acts on is `should`, as is a
  sentence of a record a later step acts on whose reader, acting on it,
  would do something wrong; a sentence that only reads badly is no
  finding.
- A case that holds no fact the frame states is weighed by what the release
  ships without the fix. Such a case is one whose assertions hold no
  behaviour that a *Scope* item, an acceptance row or a `check:` line of a
  rule the diff changes states. A fact that only a *Grounding* row states
  does not count. A parameter in such a case that pins nothing, a guard in
  it of code the diff did not change that no case pins, or a comment or
  name of it that claims more than it pins leaves the code as the frame
  says. So such a gap is not a `should` by default, and the round opens no
  finding for it. A comment and a name of such a case are read by whoever
  next edits the case and by no party at a step, so they are not the
  sentence an agent reads and acts on of the bullet above. The round names
  such a gap in one sentence of its prose outside `## Findings`, with its
  coordinate. The gap is a `should` where the grounds name a behaviour the
  diff changed that no case then holds, which is the *Regression test*
  row's `should` in *Probes and regression tests*. A false claim the build
  makes about such a case, a `seen red` among them, is a finding like any
  false claim.
- `location:` names every place the defect shows, and the path the fix
  changes where that is elsewhere, because a `fixed` commit must touch one.
- Each finding's section holds one finding block, opened by its
  `severity:` line and holding its `kind:`, `location:` and `evidence:`
  lines, and a `regression:` or `reopens:` line where one is owed, and a
  `recurs:` line where *Earlier rounds* owes one. The round writes no
  close block: a finding with none is open, and the fix pass hands it back
  in its answer, with its `verdict:` and `answer:` lines, for Owlery to
  place in the finding's section. The check refuses a finding whose block
  is missing or lacks a line it holds one of.
- `evidence:` names what the claim rests on: `executed` and each command
  the round ran, or `read` and each `path:line` it opened. A claim that
  something is absent rests on a search, so its line is `executed`. No
  script decides on the line; the round reading the record does.
- `kind:` names which of the round's reads found the defect. The proofer
  writes one on each finding, a finding with a `regression:` or
  `reopens:` line among them, and takes the first of these that applies:
  `acted-on record`, where the defect is a sentence of a record
  `agents/proofer.md` *A round reads the records a later step acts on, for
  what their reader will do with them* names whose reader, acting on it,
  would do something wrong; `handover mismatch`, where
  the ground is an `H<n>` row; `decision changed`, where it is a `chosen`
  row; `promise not shown`, where it is a promise the code does not keep,
  no test holds, only a test which cannot fail holds, or whose run the
  build owed does not show; `frame gap`, where it is a gap of the frame;
  and `unforeseen defect` for every other finding, a policy clause the
  code breaks among them. Each value is spelt exactly so: Owlery's reader
  and the pull request check refuse any other value and a second `kind:`
  line, and read a block with none, as a record written before the line
  holds. No script decides on the value: the orchestrator reads it where
  it judges whether a round's open findings change the design, since a
  finding of the kind `handover mismatch`, `decision changed` or
  `frame gap` grounds on the frame (`agents/orchestrator.md` *An open
  finding changes the design where the frame must change for its fix to
  hold*).
- Each finding gives why it matters and its grounds, then the paste-ready
  fix in a fenced block, where the fix pass's close block will follow it.
  A `frame gap` finding's fenced block describes the choice the frame
  leaves open, and holds no frame text. The grounds open with why the
  earlier close does not hold where `reopens:` stands.
- What this round confirmed holds is a confirmation block under
  `## Confirmations`, its `confirms:` line followed by the prose that says
  what holds. Beside the blocks, `## Confirmations` holds prose alone: a
  yes to a question of stage 1 is one `What matched:` line, which names
  the question and what the round ran or read for it. A claim of the
  frame, of the build or of a record that the round found to hold takes no
  line: the round's findings, its nits and the rows of its `## Not judged`
  and `## Probes` are its account of stage 2. What it could not judge is a
  row of `## Not judged` naming who answers it; neither is a finding.
- A nit is a difference that stands in the work item's records alone, and
  it is no finding: two of its records that disagree, and a sentence of a
  record that the target differs from where no reader acting on it would
  build, run, merge, settle or answer wrongly, among them; and a
  difference between the build and the frame that changes no behaviour
  (*Two stages, in order*), except logic the diff put outside the module
  the frame gave its subject, which stays a finding by `agents/proofer.md`
  *A round reads where the diff put each subject the frame placed*. A nit
  is one row of the table under `## Nits`, which stands between
  `## Confirmations` and `## Not judged`, and whose head is
  `| What differs | Location |`. Its `Location` cell names the record's
  path in backticks, then its heading in italics or `:<line>`. A nit holds
  no `aicd` block, no severity and no close block, so it holds no round
  open, and no party owes it a correction. A record with no nit keeps the
  heading and the head with no row, and a record with no `## Nits`
  heading, as one written before the section was, holds no nit.
- The record is written in words: no emoji anywhere in it, and no summary
  block under it. A mark quoted from the code under review is written as its
  code point (`U+1F7E1`) or in words, never as the character.

**Paste-ready means the snippet cannot mislead on its own.** Mark a name the
tree does not have at the line that uses it:

```python
if requester != order["paid_by"]:   # NAME NOT IN TREE — no order schema found
    raise PermissionError(...)
```

Where too many names are missing, describe the change in sentences and say
which document would have to exist. A fix touching an OS boundary — path
resolution, file modes, symlinks, a subprocess's working directory, encoding
— states the precondition it assumes beside the line, or says it has none.

**A paste-ready fix reaches every statement of the fact it repairs, or names
where it stops.** A fix pass that finds the snippet holds applies it as
the repair, so a snippet scoped to the one coordinate the finding names
leaves the fact's other statements standing: the rest of the paragraph,
a frame cell such as *Removes*, the name, docstring and comment of the case it
changes, and every condition the sentence covers, such as a row that runs
pytest once and one that runs it several times. Each of those returns as the
next round's `regression:` or `reopens:` finding. The statements a fix
reaches stand in the code, the tests, the policy documents, the shipped
texts and the records a later step acts on; a statement in a record no
later step acts on is none the fix owes. Before writing the snippet, read
the fact where it stands and list the statements it touches. A finding
that says a sentence states a fact wrongly lists them with a command run at
the round's target, such as `git grep -n -F '<the fact's words>' -- <paths>`,
carries it on its `evidence:` line as `executed`, and names in its grounds
what the command printed, so the fix pass and the next round can run it
again. In a pane's session, where every `evidence:` line is `read`, the
grounds name the command, unrun, for the fix pass to run. A search on the
fact's words is a sample under contract rules 12 and 19, since a statement
of the fact in other words escapes it, and the grounds say so. The snippet
covers each place the command printed; where one snippet cannot cover
them, say in the grounds which statements it leaves and that the fix pass
owes them too.

**A paste-ready fix that replaces a mechanism names what the replaced code
handles.** A fix replaces a mechanism as `skills/implement/fix-pass.md` *A
fix that replaces a mechanism first lists what the replaced code handles*
defines it: it takes out the way a unit reaches a decision and puts another
way in its place. Where a round's paste-ready fix does that, the finding's
grounds list what the replaced lines handle, each kind of input they
decide, and say which of those the fix keeps, and the snippet keeps each of
them. A snippet that drops an item the replaced lines handled reaches the
fix pass as the repair, and the item returns as the next round's finding.

**A finding is not closed too early.**

- An enumeration over an unbounded domain, of keywords, spellings or
  constructs, narrows a finding and does not close it; the verdict says so,
  and the limit goes to the skill's Known limits or a `deferred <home>`.
- A mutation score licenses *tested*, never *safe*: say so where the number
  is reported.
- A claim a fix writes into a document closes when a test pins the document,
  not when the sentence lands.
