---
name: implement
description: |
  Spec-driven implementation methodology: document layout (docs/ + agentory/), policy-first
  judgment, the test-first cadence, and review incorporation.
  Use when: implementing a feature, starting a ticket or deciding how to
  start one, incorporating review feedback, or when a repo needs its document
  layout bootstrapped.
---

# implement, spec-driven implementation

Methodology for implementing against a written design, leaving a case behind
each rule, and closing the loop with review. The crafter opens the parts of
this file that `agents/crafter.md` *Order of work* names, each at the step
that names it. The file is also usable directly.

**`skills/agent-contract/SKILL.md` binds a session that drives the work
directly too, and reaches it only where that session loads it.** Such a
session reads this skill and never `agents/*.md`, so the contract every
agent it spawns receives at startup reaches it by being opened rather than
by arriving, and `user-invocable: false` permits the load and does not
oblige it.

## The language the records are written in

**Read `Record language` in `config.json` before writing any of the documents
below.** The root is resolved the way every path in this skill is.

```json
{
  "Record language": "Korean"
}
```

It governs the **prose** in `frame/design.md`, `plan.md`, `gaps.md`,
`questions.md`, `changelog.md`, the cell contents of `trail/rounds/round-N.md` and
`trail/phases/phase-N.md` and the text beneath their tables.

**Every way of not naming one lands on English** — no file, no such key, an
empty value, a file that cannot be read. A config nobody can read must not
stop the work.

**It is independent of `Commit and pull request language`.** Setting one does
not carry the other.

**What stays English whatever it says**, because these are read literally
rather than by a person: every field name, section heading and vocabulary
word the checkers match; the `<!-- -->` markers; the keys and the states
of a closing memo's row, `open` and `closed` among them; and all code — identifiers, comments,
docstrings, file names, test function names. A translated field name is
not a translation, it is a checker that stops reading.

## Document layout — two roots, three lifetimes

Every artifact this skill produces goes to one of two roots, and the second is
laid out by **lifetime**, not by who wrote it:

| Root | Lifetime | Test | Authority |
|---|---|---|---|
| `docs/` | Permanent, cumulative | Must still be true in 6 months | **Norms, ratified by humans.** Read when the repository has them; the documentation convention is the project's. The policy root (`docs/` unless `agentory/config.json`'s `Policy root` names another) is the baseline. A work item whose subject is the policy root itself, its structure or its documents' text, edits the policy root directly in its pull request, as the settle does, and re-points in that pull request every unsettled design's `## Rule changes` operation that names a document or a section it moved. A work item whose subject is the code states the rules its work changes in `## Rule changes`, for the settle, so that work items running side by side do not each rewrite the same section. Which subject a work item has is the framer's judgment, read by the proofer at review. The settle after the release writes the released designs' operations in merge order, each placed as `docs/forms/the-rule-changes.md` *Rule changes* places it and checked against the code, and the policy in force is the baseline plus the unsettled designs' operations, placed the same way, in merge order |
| `agentory/threads/<work-item-id>/` | One work item | Its role ends when this work ships (the frame, the trail, the closing memo) | The contract this work executes against. A human approves `frame/plan.md`, which is why this is a repository document and not tool state |
| `agentory/`, everything above `threads/` | Permanent | Everything this plugin maintains | Written and read by machines |

A `specs/` the project kept before the plugin is neither root: it is a
**reference root**: history
read where the work touches what it describes, cited in `frame/design.md` where it was
read, and never written by anything this skill produces.

The axis is lifetime and authority, **not audience** — humans and AI read all
three. (Labeling policies "for humans" would push sessions away from reading
them, and policy outranks everything else when a repository has it.)

Inside the policy root, documents are grouped by who opens them and at which
step, and any party may open any group.

`agentory/` lives at one of two places, and its presence at either, with a
`README.md` that opens with the marker the opening paragraph of
`skills/core/SKILL.md` states, is what
tells the gates this repository runs the workflow. **Every `agentory/…` path in
this plugin's skills and agents means `<repo>/agentory/` where that directory
exists with the marker, and
`$(git rev-parse --git-common-dir)/agentory/` otherwise.** `agentory/` there is
the records root's name, as the opening paragraph of `skills/core/SKILL.md`
defines it. The first is
shared mode: committed, because gitignored files do not follow worktrees or
other machines. The second is local mode: under the common git directory, so
every linked worktree of the clone shares it, and never a commit candidate.
A repository with both is shared, and nothing else — no config key — is
read. What sits directly under it is permanent; what sits under
`agentory/threads/` lives as long as its work item. Each file of a work
item's directory is in *3. The SDD file set* below.

The review round records live beside the work item they are about, with the
routing declaration and the rest of the SDD set
(`docs/forms/the-round-record.md`).
A work item's directory exists from its first commit, because routing is
written into it before the first edit.

**Nothing else follows them, because there is nothing else.** A round record
carries the SHA it reviewed, so it never asserts a present state and can live
beside the contract. Progress does the same thing one file up, in `plan.md`'s
Status column, where a closed phase carries the commit that closed it — the
same past-state trick, for the same reason. The frame's account of the tree
before the build does it too: the framer names the commit it read once, at
the head of `frame/design.md` *Grounding* and `frame/plan.md` *Technical
context*, so each coordinate and present-tense statement of the tree there
is a claim about that commit, which the build was bound to move and HEAD
does not contradict. A sentence there that says what the work does or
concludes is no claim about that commit: a fold rewrites it with the fact
of the decision it takes in, and a reader holds it against HEAD.

**A record names a commit only after `git` read it, and a pull request or a
workflow's run only as the prompt gives it.** The session that writes the
record reads a commit through `git show` or `git log`, and that the work
item's branch holds it through `git merge-base --is-ancestor <commit> HEAD`
in the work item's worktree, whose exit 0 says the branch holds it, since
`git show` and `git log` still print a commit a rewrite took out of the
branch. A fact the record states of the commit, such as that it exists,
that the branch holds it or what it changed, is one that output printed. A
role session reaches no host but the loopback, so it names a pull request or
a workflow's run only as its prompt gives one, and otherwise labels the
claim `unverified` and names the person as its answerer. A commit taken from
memory, from another record or from a summary is read by `git` again before
it is named, and a pull request or a run so taken is named only as the
prompt gives it, since a mention in a file is no reading of it. The records
this binds are the frame's files, `frame/plan.md` *Overlap with the release*
among them, a phase record, a close block's `answer:`, and the rows of
`gaps.md` and `frame/questions.md`.

**Judgment precedence is policy > SDD > code where policy exists, and
SDD > code where it does not.** Most repositories are the second kind. Do not
manufacture the first by writing policy documents nobody asked for: the SDD set
is the root of judgment, and a policy document is a thing a human decides to
keep.

## Procedure

### 1. Read the documents that outrank the code first

Judgment precedence: **policy (`docs/`) > SDD (`agentory/threads/`) > the ticket >
existing code**.

A work item's design that contradicts policy gets fixed, not followed. **A ticket is a
request, not an authority**: it says what someone wants, which is why it ranks
above the code as it happens to be, and why it ranks below the documents that
were ratified. A ticket asking for something policy forbids is a question for a
person, not an instruction — write it into `questions.md` rather than building
it or dropping it.

- Policy documents delegate to each other. "This document doesn't answer it"
  is not a policy gap until sibling documents in the same domain are checked.
- Read `agentory/follow-up.md` before starting. It holds items
  whose answer exists but which waited on prerequisite work — **this work may
  be that prerequisite.** If so, include the item in this change and delete its
  row; what remains in that file is the definition of remaining scope.
- Verify clause numbers a ticket cites. Tickets are written before (or drift
  from) the documents they cite; a missing clause gets a freshly allocated
  number, as an `add` in the design's `## Rule changes`, or written in place
  where the work item's subject is the policy root (*Document layout — two
  roots, three lifetimes* above).
- A spawn prompt's facts arrive as coordinates rather than prose, each fact
  labelled executed, read, or unverified. What a fact with neither is, and
  why an aggregate is not a coordinate, is contract rule 5.

What needs a person is asked before the first edit as
`skills/core/SKILL.md` *Asking a person is the most expensive step* states.

### 2. Implement test-first, and let each rule name its test

**Each new case is shown able to fail before the phase or the fix pass
closes.** A case that holds code which stood before the change is shown red
against that code, reached as contract rule 22 states. A case of a unit the
change adds is shown able to fail by a break of that unit, as
`skills/verify/SKILL.md` *A unit: a break by hand* states, since against
the code before the change it fails at its import whatever the unit does.
Which of the case and the code is written first is the choice of the party
that builds. A case asserting that something is not named, counted, read
or let through, which passes against the code before the change, takes its
red from contract rule 15. A rename or a move adds no behaviour, and is
proved as `skills/verify/SKILL.md` *The narrow command still has to be
able to fail* says: by the cases it already has, with no case written
new. A rule the work
states or changes ends with a `check:` line naming that case — in its home
under `docs/`, or in the *Verifiable how* cell of the design's scenario table —
so the case is the record that the rule holds, and CI running the suite is
the check. A rule no case can hold carries no check line, and review reads
it. The grammar is `docs/forms/the-rule-changes.md` *Rule changes*.

This is the input for the reviewer and the next ticket: a case somebody can
run rather than a reading somebody did. A judgment settled by opening code
and leaving no case behind gets redone by every session that follows — the
single largest avoidable cost in multi-session work.

**A case that drives a window or a process it does not own waits for each
state it stands on.** Before the party that builds writes or changes such a
case, it opens `skills/code-review/when-a-case-acts.md`, which says when a
case is of this class, what makes it act too early, and how the party states
what each act and read waits for. A pass of the case on the party's own
machine shows nothing of this.

**Commit at the smallest step that stands on its own.** No gate stops a
commit: the pull request check reads the routing at the pull request. What
an intermediate commit costs is a property of the repository rather than a fact about committing: where
feature branches **squash** into their base, every commit the branch wrote
stops existing at the merge and none is left for anyone to read. Read that
off the repository before leaning on it; one that merges without squashing
keeps every commit in its history.

What committing *buys* is a separate matter, and that one holds everywhere. A
review round records the commit it read, so work still sitting in the working
tree is not visible to the reviewer at all — there is no spelling for *and
also the four files that were not committed yet*.

**A commit names its repository in the command that makes it.** Commit with
the repository's absolute path written out after `git -C`, in a command of
its own. Where a `cd` comes first, join it to the commit with `&&` and
nothing else. A file edit is contract rule 9's.

The shell of the party that commits starts in the session's directory at
every call, so a command reaches that party's worktree through a `cd`, and
whatever follows a `;` or a new line after that `cd` also runs where a
failed `cd` leaves the shell: the session's own directory. A commit written with its path out lands where it
says whichever way the `cd` went, and a person reading the transcript can
see where that is.

**A work item's branch is never rewritten, and a correction is a new
commit.** No commit the branch holds leaves its history: none is amended,
the branch is neither rebased nor reset to an earlier commit, and no push of
it is forced. The rule binds the crafter at a build and at a fix pass, and a
pane's session that builds or makes a fix pass, for a commit pushed or not,
since a round record's `target:` line, a close block's `fixed` verdict and a
phase's Status cell name a commit before any push, and the party that
commits cannot tell from its own context whether the commit it is about to
correct was pushed. A correction is a new commit on top, and the base comes
in by a merge. Owlery commits each record as a new commit and pushes with no
force. The reason is one for all four acts: the records name a commit by its
hash, a round's `target:` line, a `fixed` close, a phase's Status cell and an
inspection's verdict block among them, and a rewritten commit leaves each
naming a commit the branch no longer holds. In a chain the daemon runs, it
commits no record of a build or a fix pass whose head does not descend from
the head it read before the stage, and the pull request's check refuses a
record whose `target:` line or `fixed` verdict names a commit the head does
not descend from. The rule's edge is the work item's branch in the
repository and its worktrees: a clone a probe makes in a scratch folder is
not that branch. Where only a rewrite repairs a commit, such as one that
holds a secret's value or one that took another work item's unmerged commit,
no stage rewrites it: the crafter gives the rewrite as one `leaves:` block,
which Owlery leaves to the person as a step, and a pane's session tells the
person and rewrites nothing without the person's word.

**Before each commit, lint and format the files it changes**, with the
tools the repository configures; the repository-wide run of each is the
broad gate's, apart from the run contract rule 2 excepts. The typecheck is contract rule 2's: before each commit where
the checker takes files, and once before the hand-back of a phase or a fix
pass where it reads a project. Nothing runs them when a file is saved, so
the party that commits runs them. The project's own package
manager wins; where it names none, Python runs through `uv` and Node.js
through `pnpm`.

**An edit must be able to fail.** The party that edits prefers the `Edit`
tool: a pattern that does not match is an error that party sees at once.
When the environment routes edits through the shell instead — `sed -i`, a
heredoc, a short script — a substitution whose pattern misses does nothing,
says nothing, and exits zero. The miss surfaces at the next check, and the
cost is another edit and another run of whatever had already been run.

So assert the landing. Every shell substitution states what it expected to
match and fails loudly when it did not:

```python
assert old in text, f"pattern did not match: {old[:60]}"
```

This is `verify`'s second condition — *a check that cannot fail is a
counterfeit pass* — applied one step earlier. An edit that cannot fail is an
unverified edit, and reporting it as made is the same claim as reporting a
`read` as passing.

**Break each seam the change touches, and keep a case that fails on the
break.** After its commit the party that builds lists the seams its diff
touches, by the row of the table of `skills/verify/SKILL.md` *The narrow
command still has to be able to fail* that opens "A seam the change touches".
It breaks each one by hand, as `skills/verify/SKILL.md` *A unit: a break by
hand* states, and runs the narrow tests of the modules on both sides of the
seam against the break. Where no case fails on a break, it keeps the case or
the assertion that held the seam, or writes a case that fails on the break.
Where a row of `frame/design.md` `## Removes`, or a sort the frame gave, had
it remove that case, keeping the case is a departure from the frame, which
goes where the rule of `agents/crafter.md` *The frame is judged before it is
built to* sends one. Each break is a break's claim in the phase record, in the
form *3. The SDD file set* below gives. The sentence that introduces its
fenced block names each seam the run broke: a case by its test file and the
opening words of its title, a call by its `path#unit`. Where a break survived,
that sentence also names the case the party kept or wrote, and the line of the
run that shows it red. A fix pass writes no phase record, so it writes the
seam, the command and the last line it printed in its close block's `answer:`.

**Three failed fixes stop the work.** The same bug through three failed
fixes is the architecture talking: stop, and the next step is the
architecture question, not a fourth fix. Three returns through the broad
gate read the same way: a fourth says the narrow scope misses a class of
breakage.

### 3. The SDD file set

Which files a work item has, and whether it has a `frame/design.md` and a
`plan.md` at all, is its route's, and where the person left the route to
the orchestrator, `agents/orchestrator.md` *The route is judged by who
decides that the work is done, what a wrong result costs, and how large and
how well specified the work is* says what decides it.

`questions.md` is not the route's: it holds each decision only a human can
make, and gains a row whenever one appears, at any size. In a pane's run
under `Automation` `yes`, a question the run meets goes there with its
default, as `skills/inspection/SKILL.md` *A run under `Automation` `yes`*
states. A question is a
row there and never a sentence of `frame/design.md`, because an unanswered question
in prose reads as decided.

**A row's `Who can answer` cell takes one of three values.** **a person**:
what the product should be, or a value somebody has to be accountable for,
and the only kind of row that blocks the build. **a measurement**: a probe,
a command or a count settles it, so a person is the wrong instrument and a
row queued behind one wastes a round trip. **the work**: unknowable at
framing time; the phase that meets it decides it there and records the
decision in its phase record, and it does not travel back to the framer. **The framer
opens rows and does not own their answers**: the `Status` column is written
by whoever answered, as `answered <date> by <who>: **<name>**`, `<name>` the
name in bold of one option of the row's `Options & what each implies` cell,
never by whoever asked. An answerer whose choice is no option of the row adds
it to that cell with its name in bold, then names it.

A work item's directory is `agentory/threads/<unix-epoch-seconds>-<slug>/` (e.g.
`agentory/threads/1784780439-center-list-sort/`), bootstrapped from `templates/`. The
timestamp prefix keeps directories in creation order and collision-free
without a registry — take it from `date +%s` when creating the directory.

| File | Starts from | Written by | Holds | When |
|---|---|---|---|---|
| `routing.md` | no template: Owlery writes it | the session that spawns the work, from the batch it asked — never a subagent, which has no way to put the question to anybody | the routing answer | before the first edit, and so before a framer is spawned |
| `frame/design.md` | `templates/records/sdd-design.md` | the framer | WHAT — scope, mandatory user scenarios & acceptance, grounding clauses, the handovers of *Data & interfaces*, each numbered `H<n>`, the rule changes the settle writes into the policy root (`## Rule changes`), the other statements of each fact the work rewrites (`## Statements of a rewritten fact`), what the work removes (`## Removes`), and the framer's mark at its foot, with a `Reframed … after round <N>.` line under it for each time the review chain sent the work item back | before implementing |
| `frame/plan.md` | `templates/records/sdd-plan.md` | the framer | HOW — the decisions, each a `chosen` row beside the alternatives dropped with their failure scenarios, the choices left to the build, each a `left to the build` row, and the phases as vertical slices, each with the handovers it stands on; this is the Design Gate's artifact, approved by the spawn that builds it. A judgment of the orchestrator stands in no section of it: in a chain the daemon runs, the daemon writes it from the orchestrator agent's answer as a block of the work item's `decisions.md`; in a pane, the chain command writes the route the same way, and the pane's session judges the convergence and a stage's questions itself, tells the person, and under `Automation` `yes` writes a question's default as a row of `frame/questions.md` | before implementing (gated work) |
| `frame/questions.md` | `templates/records/sdd-questions.md` | the framer opens the rows; each row's `Who can answer` cell names who closes it | decisions only a human can make — extracted so nothing ships on a silent assumption | with the frame, then as they arise |
| `gaps.md` | `templates/records/sdd-gaps.md` | the builder | the closing memo — what went out unproved and who answers it, and what was within reach and not taken (below) | written from its template when the first phase closes; every later phase and fix pass adds to it |
| `trail/phases/phase-N.md` | `templates/records/sdd-phase.md` | the builder | what building this phase found, each departure from the frame and each gap of the frame it filled among it — never what the work removes, which the frame's `## Removes` names once, and never the commit or what the phase was asked, which `plan.md`'s Status and Delivers cells own | written when the phase closes |
| `pr.md` | no template | nobody: Owlery writes no `pr.md`, and composes the pull request's body from the records the head commit holds, its inspection section first | nothing a work item owes; a `pr.md` a person commits is a record Owlery copies into no body | never, by Owlery |

The `Starts from` column is not decoration. A template that no shipped
document names is a template a session cannot find: it reads *bootstrapped
from `templates/`*, cannot tell which file that means, and writes one from
scratch.

`Written by` is the same kind of column, for the same kind of reason. The
split it records is what `agents/framer.md` exists for. A table that lists
the set without naming an author reads as a list one session works through. A route may take no framer and no
`frame/design.md`; the session that builds writes whatever the
work item has, and the column is about who holds the pen when both parties
exist.

Reading `plan.md` and spawning the build is the approval, and no line
records it: the phase's Status cell is the trace that the build happened.

**`trail/phases/phase-N.md` holds one section, `## What this phase found`:
what a reader in another context acts on that `plan.md`'s cells do not
hold.** For the framer and the round, it holds each departure from the
frame, a removal the frame's `## Removes` did not name among them, each gap
of the frame the build filled, with what it took and who reads the result,
and each choice it took from a `left to the build` row that names a reader.
For the round, the last phase's record also holds the searches that
`agents/crafter.md` *The last phase searches the tree for each fact the work
changed* asks for, with what they left. For the next phase's builder, and
for a builder that builds the phase again after an earlier stage of it
stopped, it holds a decision settled while writing the code or a constraint
found only by trying that the next phase needs. For the inspector, it holds
each `seen red` claim and each claim of a break. It also holds the suite
commands and the census that steps 5 and 7 of `agents/crafter.md` *Order of
work* send there. A `seen red` claim or a break's claim is two lines in a
fenced block: the command of the run as typed, then the last line it
printed. The words `seen red` stay in the sentence that introduces the
block. Where several breaks shared one run, that sentence names each break
with the case that failed for it. For the round and the inspector, the
section also holds the statement of each case that drives a window or a
process it does not own, in the form
`skills/code-review/when-a-case-acts.md` *The statement of a case* gives.
The record holds no account of what the diff shows, and no sentence about
what a run showed beside the run's own line. Each decision it holds keeps
its grounds and the document it was judged against. A phase that found none
of these writes one sentence that says so. What the phase was asked is the
plan's Delivers cell, and a scope a spawn gives beyond it is a decision the
framer folds into the plan before the spawn, so the record copies neither. A
discovery reaches the next phase only through that section or through the
orchestrator retyping it into the next spawn prompt, and the second goes
missing without a trace when the orchestrator does not.

**`plan.md`'s Phases table is the task list, and there is no other.** Each
phase carries a **Verified by** column, so it cannot be called done the way a
checkbox can be ticked, and a **Status** column that is empty, holds the
commit that closed the phase, or reads `deferred #N` for a phase the work
item handed to issue #N. A commit and an issue each name something someone
can open, so a tick and the word `done` are refused where neither is named.
The party that builds a phase fills its cell as the phase closes, not at the
end. Where feature branches squash, those commits stop resolving at the merge.
Nothing measures from the column, which is why that is tolerable. A rewrite
during the work would orphan them earlier and more quietly, because the
orphaned object still answers `git cat-file` in the worktree that wrote it,
and it would orphan the commits the round records name as well, which is why
a work item's branch is never rewritten, as `skills/implement/SKILL.md` *A
work item's branch is never rewritten, and a correction is a new commit*
states.

**`frame/design.md` ends with its frame's mark**, `Framed <date> by <who>, before the
build.`, where `<who>` is the `Planning` row's answer in `routing.md`,
`framer` or `the session`; the pull request check refuses a `Planning | framer`
work item whose mark names anyone else.

### 4. The closing memo — only what the diff cannot show

`agentory/threads/<work-item>/gaps.md` is not a summary of the work. `git diff --stat`
already holds the file list and the diff holds the detail; re-deriving them at
the end costs the party that writes the memo a re-read of its own change and
lands further from the truth than the command would.

Two things go in it, and after the session closes neither is anywhere else.
The first phase writes it from its template when it closes, and every later
phase and fix pass adds to it. Write each row **when it happens** — a call
made at minute ten is invisible by minute ninety, and reconstruction is the
expensive way to get a worse answer.

1. What was not verified — with **who has to answer it**, written at the
   moment the party decides not to run something (`## Not verified`).
2. What was within reach and deliberately not taken, with its grounds, in
   prose, because those are decisions rather than pending claims
   (`## Not done`). A fix pass that hands back no close block also writes
   here what a close block would have carried, as `agents/crafter.md`
   *Before a fix pass hands back, its range and the work item's records are
   read whole against HEAD* states.

Where a work item has no `plan.md`, `## Scope confirmation` holds the one
line that replaces it. Why the work exists is the
changelog fragment's, and a departure from the frame is the phase record's
that made it. A memo with nothing unverified, no later part to name and
nothing left is correct and short: the block `unverified: none` and
`nothing`.

**Each row of `## Not verified` is one `aicd` block, because a program
reads the rows.** Owlery's settle keeps a work item's directory while its
memo holds an open row or does not read. A row's block holds these lines,
one each, in this order:

```aicd
unverified: 1
item: The run of `test/settle-dialog.test.ts` on GitHub's runner.
answerer: the pull request checks, `.github/workflows/test.yml`: the job `macos`
state: open
```

`unverified:` is the row's id, a whole number from 1 with no leading zero,
and no two blocks of a memo hold one id. `item:` says what was not
verified, `answerer:` names who or what can answer it, and `state:` is
`open` or `closed`.

**The `answerer:` of an open row opens with the kind of row it is.** It
opens with exactly one of the spellings below, in lower case and with
single spaces, and either ends there or goes on with a colon and the
writer's own words, which no code reads:

- `the broad gate`: the run of the broad gate answers the item. Owlery takes
  that run before the inspection. Where the work item's base names in
  `Test runner` of `agentory/config.json` the check on GitHub that runs the
  broad gate, Owlery takes none, and that check on the pull request's head
  answers the item after the inspection. The row opens the same way in both.
- `a later act, phase <N>`: an act that runs only after the pull request
  merges first applies the promise, and `<N>`, a whole number from 1 with no
  leading zero, is the number of the phase of `frame/plan.md` *Phases* whose
  *Verified by* cell gives the run to that act.
- `a later part`: a part of the work item that is to merge in a later pull
  request and that the plan does not name. The row names no run, and its
  `item:` says what the later part brings in place of what was not verified.
  The rule below that opens **A later part the plan does not name** says when
  the row is owed and who writes and closes it.
- `` the pull request checks, `<path>` ``: the checks of the work item's own
  pull request run what the item names, and `<path>` is the path, from the
  repository's top and joined with `/`, of the workflow file that runs them.
  It stands between single backticks and holds none.
- `the person`: a run that a *Verified by* cell gives to the person, because
  it starts an agent or needs a platform the build's machine lacks, which
  the person takes after the inspection. An act that leaves the machine has
  its step of `decisions.md` in its place, in a pane too, whose chain command
  writes the step from the answer it is handed. Only in a build that a pane's
  session makes itself, which hands Owlery no answer, a row of this kind also
  holds such an act, as `skills/implement/framing.md` *A phase is verified by
  its suites, and each promise by a run on the real path* states.
- `before the inspection`: a row of no other kind of this list, which a
  later stage of the chain closes before the inspection.

A row under `before the inspection` does not stand open at the inspection,
and a row of each other kind does. The spelling is what tells a reader the
kind, so `The person`, `the person,` and `person` say none.

**A later part the plan does not name is an open row of the memo before the
first part merges.** A work item can merge in more than one pull request, and
a settle between two of them can remove its directory where the records name
no part still to merge. The plan names a part where the phase that brings it
has an empty Status cell in the table of `frame/plan.md` *Phases* and another
phase's Status cell is filled. Each other part that is to merge later is one
open row under `a later part`. What went to an issue of its own is no part of
this work item and owes no row. The party that builds the part that merges
first writes the row, the crafter or the session that builds, and where the
work is cut after its build, the party that cuts it does. The row stands in
the head the inspector reads, and on a route with no inspection in the head
the pull request opens on. The builder of the later part closes the row once
the branch holds what its `item:` names, as any row is closed. Where the later
part is given up, the person closes the row, at a settle. They can carry it to
an issue there instead.

A memo with nothing unverified and no later part to name holds, in place of
rows, one block that says why:

```aicd
unverified: none
grounds: Every run the phase owed was taken, the run on the real path among them.
```

A block opens with the line of three backticks and `aicd` alone, at the
start of its line, and its lines follow one
after another with no blank line between them. The reader reads each block
wherever it stands in the file, and
every other line as plain prose, from which it reads no row, so the heading
`## Not verified` is where a person looks, and no spelling of a heading or
a table hides a row or makes one. A block the reader refuses for where it
stands leaves the memo unread and keeps the directory, and the settle
names the line and why: a block in a list item, inside a comment or inside a
`<pre>`, a `<script>`, a `<style>` or a `<textarea>`, one that
another fence may be quoting, as any left open above it may, and any with no
word left open below it, and one with no closing line. A fence outside every
list that is never closed, and such HTML that never ends, does the same where
it hides no block. So
write each block at the line's start, and quote an example of one in a
fence of four backticks that closes with four.
The settle reads
a memo as one it cannot read, and keeps its directory, where a block does
not read, where two blocks hold one id, where `unverified: none` stands
beside a row or twice, and where a value is still a placeholder between `<`
and `>`, as the template's is until it is filled in. It keeps the directory
too where the memo holds no block, and where it holds the table head of the
form before this one, `| Item | Who must answer |`: each row of that form is
rewritten as a block.

A row is closed by changing its `state:` line to `state: closed` and adding
its `closure:` line after it, never by deleting the block:

```aicd
unverified: 2
item: The run of the built command where no records root stands.
answerer: before the inspection: the build of phase 2
state: closed
closure: ran `node dist/cli.js list` at `0123abc`: it printed "no records root" and exited 1
```

A row whose `state:` reads `open` counts open whatever its `item:` says, so
the silent direction is "still open". A closed row without its `closure:`,
and an open row with one, are refused. No check at the pull request refuses
a deleted block, or a deleted file: the proofer reads the closing memo's
diff, where a row that left without being closed shows, and so does a memo
that left whole. After the last round's target the inspector reads such a
row, which its prompt names. Those readings are what keep "I verified it"
and "I tidied it away" from being the same edit.

**The `closure:` of a closed row names exactly what closed the item.** For
a run, it names the command as it ran, the commit it ran at, read as
`skills/implement/SKILL.md` *A record names a commit only after `git` read
it, and a pull request or a workflow's run only as the prompt gives it*
states, and what the run showed of the item, in the terms its output gave.
It claims no part of the item that the run did not show: each such part, a
scenario, a case or a platform the run did not reach, stays open in a row of
its own. It opens with exactly one of two spellings, in lower case and with
single spaces, and goes on with a colon and what the run or the record
showed of the item, in the writer's words:

- `` ran `<command>` at `<commit>` ``: a run closed the item. `<command>` is
  the command as it ran, and `<commit>` is 7 to 40 hexadecimal digits in
  lower case, naming a commit the branch holds. Each stands between single
  backticks and holds none.
- `` recorded in `<path>` ``: a record of the work item holds what closed the
  item, such as a round record or a phase record. `<path>` is the record's
  path from the work item's directory, joined with `/`, stands between
  single backticks and holds none, and is never the memo's own.

The opening names where to look, and the words after the colon say what
stood there, so a `closure:` that ends at its opening is not in the form. A
row the settler closes takes neither opening, since the settler closes a row on
grounds of its own, which `agents/settler.md` gives. Neither does a row the
person closes at a settle: Owlery writes its `closure:`, which opens with
`the person, at a settle: ` and goes on with the person's words. Where they
carried the row to an issue there, it is `carried to #<number>`. No code judges
what a `closure:` says after its opening. A `closure:` that says more than its
run showed, or that names who was to answer in place of what answered, is how a
closing goes out unproven, and only a reader catches it.

Nothing is recorded as passing that was not run. Findings from reading and
findings from execution are labeled separately.

### 5. Incorporate review — read the round records first

A fix pass, the crafter's or a session's, opens
`skills/implement/fix-pass.md` before it judges the first finding, and
follows it: where the pass starts, how it reads a finding and a paste-ready
fix, what it runs once the fixes are committed, and the close blocks it
hands back in its answer for Owlery to place in `trail/rounds/round-N.md`.
