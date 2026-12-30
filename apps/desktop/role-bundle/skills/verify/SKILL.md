---
name: verify
description: |
  Evidence protocol for completion claims (the Inspection Test): name the proving
  command before running it, show the check can fail, bind the result to a
  tree state, and label every claim executed, read or unverified.
  Use when: about to say done, fixed, passes, or complete; before a commit;
  before handing work to the review chain.
---

# The Inspection Test

Each party opens the section its own text cites, at the step that cites it.
The broad gate is Owlery's to run, as
`agents/inspector.md` *Owlery holds that the gate passed on the audited
commit's input* states, or the check's on GitHub that the work item's base
names, as the rule after it there states. Each instruction below that names no actor binds the
party making the claim.

A completion claim is a mark, and a mark must be *earned*: **a check that
cannot fail proves nothing, and evidence that outlives its tree state proves
less than nothing.** Freshness alone accepts any green command as proof; this
protocol asks more of the command.

A claim stands only when all four conditions hold.

## The four conditions

### 1. Named before run

State the proving command **before** executing it, next to the claim it
proves. Choosing the command after seeing what passes is how a test suite's
green becomes "feature works": the mapping from claim to command is the
verification, and the run only executes it.

### 2. Able to fail

Show the check CAN go red. For a bug fix: the reproduction failed before the
change (or fails when the change is reverted). For a new test: it was
observed failing against the pre-change code, or, for a test of a unit the
change adds, against a break of that unit, as *A unit: a break by hand*
states, except that a new test
asserting that something is not named, counted, read or let through, where
it passes there, is shown red the way contract rule 15 states. A run against
the code before the change, or with the change reverted, reaches that code
as contract rule 22 states. A check that has never been seen red is a
counterfeit pass. This is the condition generic gates skip, and the one that
catches assertion-free tests, mocked-away behavior, and wrong-file test runs.

#### An absence claim is only as good as the search behind it

"There are no callers", "the original has no such branch", "nothing reads
this column": these are claims about the whole tree, and their entire
evidence is that one search did not find something. An existence claim comes
with a coordinate anyone can open; an absence claim comes with nothing to
open, so the cost of checking it is asymmetric and it tends to pass unread.

Condition 2 applies to the search itself: **run it against a case known to be
present.** A pattern that finds nothing there was broken, not the tree empty.
Report the command and the scope it ran over, so the next session re-runs it
instead of re-inventing it.

**A search that is to print lines the design keeps compares them with a
keep file.** A phase has at most one content search that is to print
lines the design keeps at its close, and its *Verified by* cell in
`frame/plan.md` names it. Where the design keeps lines of several patterns
in one phase, the cell joins them into one pattern, as `-P 'first|second'`,
over one pathspec, the union of their pathspecs where they differ. That
search has the keep file `frame/keep-<N>.txt`. A search that is to print
no line stays a search of its own and has no keep file. A *Verifiable how*
cell in `frame/design.md` that rests on a search that keeps lines names
the phase whose search it is, and runs no search of its own. The keep
file of phase `<N>` holds each line its search is to print
at that phase's close, written as `git grep` prints it with no line
number, `path:content`, and sorted under `LC_ALL=C sort`. Those lines are
the lines the design keeps and the lines a later phase changes or removes.
Where an earlier phase runs the same search, a phase's own lines are the
lines its keep file lacks and the earlier phase's keep file holds. Where
the old spelling stands in a path, `frame/keep-<N>-paths.txt` holds, the
same way, each path the path search is to print. A keep file names each
line it keeps, so a second line in a file that holds a kept line is
printed. A file named in the cell, a pathspec that excludes the file, or a
pattern narrowed past the kept line would hide that second line.
`frame/design.md` gives the reason for each kind of kept line, as a table
of kinds where many lines share one, and names the lines a later phase
changes or removes by that phase's *Scope* items. It does not copy the
lines.

The commands below run from the repository's top level, because `git grep` run
from a subdirectory searches that subdirectory alone and prints paths
relative to it. `--no-color --no-line-number` keep a person's git
configuration from adding colour and line numbers to what `diff` compares.
`<dir>` is the work item's directory from the top level,
`agentory/threads/<work-item-id>`, which the commands exclude because the
frame quotes the search's pattern. `<pathspec>` states what the search is
about, `.` for a rename.

```
git grep --no-color --no-line-number -P '<pattern>' -- <pathspec> ':!<dir>' | LC_ALL=C sort | diff - "<dir>/frame/keep-<N>.txt"
git ls-files -- '<pathspec of the old spelling>' ':!<dir>' | LC_ALL=C sort | diff - "<dir>/frame/keep-<N>-paths.txt"
```

Each command prints nothing and exits 0 when the phase is done, and its
exit code is `diff`'s. A line that opens with `<` is a line the tree holds
and the keep file does not: a leftover, or a line the phase wrote that
holds a kept kind. A line that opens with `>` is a line the keep file
holds and the tree does not: a kept line the phase changed or removed.
Where the records root is local, the work item's directory stands outside
the tree, the exclusion is dropped, and `<dir>` in the `diff` operand is
the directory's path under that root.

**The framer writes each keep file before the build, and the builder keeps
it in step with the kinds the design keeps.** The framer writes it from
the commands' output at the commit `frame/design.md` `## Grounding`
names. Where a phase rewrites a kept line, as a rewrap does, or writes a
line that holds a kept kind, the builder writes the line, in the same
commit, into each keep file of its own phase or a later one that holds the
line by the statement of what a keep file holds, above. A kept line the
tree no longer holds leaves those keep files the same way.
A line of no kept kind goes into no keep file. A new kind is a departure
from the frame: the builder names it in the phase record, and the framer
folds it. The phase record names each line the phase added, changed or
removed in a keep file, with its kind, and the round reads each against
the reasons `frame/design.md` gives.

An absence that no search shown to find a known case has demonstrated is
`unverified` and reads "not found", which is a different sentence from "not
there". Never promote one to a document: a policy or a rule built on a
search nobody could repeat is the same defect as a `read` reported as
passing, and the defect shows later, when a reader acts on the document.

#### A unit: a break by hand

A party proves condition 2 of one unit by breaking it by hand, since the
bundle ships no command that breaks one. Commit first. Run the cases that
cover the unit on the committed file, and go on only where they pass: a case
that already fails would read as a case that noticed the break. Break the
unit with one `Edit`, in whatever way makes it wrong: a constant, a flipped
comparison or a sentence a case pins. Run the same cases and see one fail on
the break. Undo the break with one `Edit`, and run `git -C "<worktree>" diff
--quiet -- "<file>"`, which exits 0 once the file is the committed one
again. A unit that stays green while broken has nothing behind it.

**A run of one break stops at its first failing case.** One red case answers
the break, and each case after it costs time and shows nothing more. So the
command of that run carries the runner's option that stops at the first
failure, such as `--bail 1` under Vitest or `-x` under pytest, where the
runner has one. The run on the committed file carries none. A run that has
to show one named case failing selects that case alone.

**Several breaks may share one run where each has a case of its own.** Name
beforehand the one case that has to fail for each break, and share the run
only where none of those cases runs the code of another break. The shared
run carries no option that stops it, and goes on to its end. Each break
counts only where its own case failed. A break whose case did not fail, and
one whose case cannot be told apart from another's, is run alone. Undo every
break before the next run, and check each file as above.

### 3. Bound to the tree

Evidence attaches to a tree state, not to a session. Note the state the
proof ran against (commit + dirty files); **any edit after the run voids
the claim**: re-run, don't re-tell.

### 4. Each claim labelled executed, read or unverified

Every claim carries one of three labels:

- `executed`: ran it, read the full output, checked the exit code.
- `read`: inferred from reading code, which is a judgment and not proof.
- `unverified`: names who or what can answer it.

Reporting a `read` as passing is the lie this whole skill exists to prevent.

## Procedure

1. List the claims this response is about to make.
2. For each, name the proving command (condition 1). Where no command exists,
   label the claim `read` or `unverified`, never "should work".
3. Run fresh; read the FULL output; record the exit code and the line that
   proves or refutes (conditions 2 and 3).
4. Where any claim is red or unproven, report the actual state. The claim is
   withheld, not negotiated.

## The hand-back's labels carry the claims, and the one inspection is the inspector's

An agent hands its claims back under condition 4's three labels, and a
proofer's report says what its review looked at. Neither holds an
inspection's verdict block: the inspector's `inspection.md` is the one
record that holds one.

Two properties tell the inspector's inspection apart from every other
account of a run.

- **Scope.** An agent's hand-back covers what that agent touched. The
  inspector's inspection covers a tree nobody is still editing, which is why the rule
  that nothing edits between the broad run and the pull request
  (`agents/inspector.md` *Owlery holds that the gate passed on the audited
  commit's input*) is one that inspection rests on. Where the work item's base
  names the check on GitHub that runs the broad gate, that tree is the
  audited commit's, which only the closing records follow.
- **Form.** The inspector's inspection is the only mark drawn, and only over a verdict
  that earned it: Owlery draws the inspection from the records, from the
  inspector's `inspection.md` reading `cleared`. The broad gate draws nothing:
  its line reads `BROAD GATE PASSED` or `BROAD GATE FAILED` and judges
  nothing. So seeing the drawing means the last inspection was earned.

A text that names an instance of an inspection says whose it is, as "the
inspector's inspection" does, by the rule `skills/writing-style/SKILL.md`
*여럿이 가질 수 있는 것은 누구 것인지 밝힌다* states.

## Scope: cheap and often, broad and once

Condition 3 decides where a broad check belongs. Evidence binds to a tree
state, so **any run followed by an edit was spent, not banked**.

Review rounds are edits already scheduled. Running the whole suite before
them measures a tree that is going to change.

| When | What runs | Label |
|---|---|---|
| Each slice | the tests for what the slice just wrote | `executed`, narrow |
| Phase boundary | the cases the phase's plan row names, each test file the phase changed, each test file that reads a path the phase changed, and the repository's tree-wide test files, with one command for each suite that owns a file of the set: the commands the phase's *Verified by* cell names; and each heavy command the prompt names as owed, whose input changed since the newest building stage ended or whose input the phase changes | `executed`, scoped |
| Handoff to review | nothing broad but the command of `Fast checks`, where the prompt names one, as *The command of `Fast checks`* below states | the suite is `unverified`, and says so |
| Review rounds 1..n | the *Phase boundary* set, drawn over the paths the fix changed, and each heavy command the prompt names as owed | `executed`, scoped |
| **Before a phase or a fix pass hands back** | the typecheck contract rule 2 owes: where its checker takes files, over the files each commit changed, before that commit; where it reads a project, over each project a file the phase or the pass changed belongs to | `executed`, by the party that commits |
| **After the rounds settle** | full suite, lint, **once** | `executed`, broad, once |

The last row is Owlery's: it runs the broad gate, as `agents/inspector.md`
*Owlery holds that the gate passed on the audited commit's input* states.
Where the work item's base names in `Test runner` of the `agentory/` root's
`config.json` the check on GitHub that runs the broad gate, Owlery takes no
such run, and that check takes it on the pull request's head after the
inspection.

**The command of `Fast checks` is the crafter's to run, before it hands
back.** `Fast checks` of the `agentory/` root's `config.json` names
the checks that read the whole tree in seconds, and the crafter's prompt names
their command. In every phase and every fix pass, run it once over the tree,
after your other runs and before you hand back, and name the run in the
hand-back with its command and exit code. Where it fails on a path the
branch changed outside the work item's directory, repair that path, commit
the repair, and run the command again until it names no such path. In the
work item's directory, correct only a record your definition's *Job* lets
you write, and leave it uncommitted, since Owlery commits it. Name a failure
on any other record there as a failure on another path, and repair nothing
in it. Where it fails on another path, as one a merge of the base brought,
repair nothing there, and name the path and the check in the hand-back and,
in a build, in the phase's record. A value that chains
its checks with `&&` runs none after the first failure, so run each check
after that one on its own. A command you cannot run, because the sandbox
refuses it or its tool is missing, is one row of `gaps.md` *Not verified*,
whose `item:` quotes the line that refused it and whose `answerer:` opens
with `the broad gate`. The run is no broad gate, and the suite stays
`unverified`.

**The command of `Tests reading paths` is the crafter's to run, once its last
commit stands.** `Tests reading paths` of the `agentory/` root's `config.json`
names the command that lists the test files that read given paths, and the
crafter's prompt holds the line that runs it. Owlery runs it for no prompt: it
is the branch's own code, which an earlier session can have written and which
no party may have read, so it runs in your session alone, as your other
commands do. Run the line as the prompt gives it. It writes the list to a file
of your scratch directory and prints its exit code. Then run each test file it
lists that the worktree holds, under the suite that owns it, but for one that
a run of yours has run since the last commit that changed a path it reads.
Leave out a file that the repository's document on its tests gives to another
run. An entry of `Heavy commands` that runs the whole suite takes no file off
the list. Where you commit again after the line ran, run the line again, and
run once more each file the command lists for the paths of that commit. Name
in the hand-back and, in a build, in the phase's record the exit code, how
many test files the line listed, how many of them you ran, and which run takes
each of the others.
Where the code is not 0, the command's own words say why. Where they name a
file the branch changed, as one that holds an import the command cannot read,
change that file as they say, commit it, and run the line again. Where they
name anything else, as a file the sandbox refuses, a tool that is missing or a
file the branch did not change, no list stands, and you make one: search the
suite with `git grep -l` for the path and for the name of each unit the branch
changed, run each test file the search names, and write one row of `gaps.md`
*Not verified*, whose `item:` says the list was made by such a search and
quotes the line that refused the command, and whose `answerer:` opens with
`the broad gate`. Never hand back as though the list were empty.

**A suite's command runs to its exit code in one call.** The party running
a set types each suite's command in one call that ends when the command
does, with its output in a file under its scratch directory (contract rule
17), reads the exit code as contract rule 1 states, and opens the file for
its failing lines where the code is not 0.

**A run that lasts longer than one call may run starts in the background, and
the party waits on it with a bound inside its command.** Any other run the
party starts to work beside, such as a timing script or a probe, starts the
same way. The command that starts it writes the run's PID to a file under the
scratch directory as its first act, and the run's exit code to a file there
as its last act. Each run has two such files of its own. A command that holds a
single quote stands in a script under the scratch directory, which `<command>`
then names, and a double quote in `<command>` stands as it is. Each path in
these commands stands in double quotes, a path that `<command>` names among
them, since a scratch folder's path can hold a space:

```
sh -c 'echo $$ > "<scratch>/<run>.pid"; <command> > "<scratch>/<run>.txt" 2>&1; echo $? > "<scratch>/<run>.exit"'
```

The party waits with a foreground call, whose timeout is 600,000 ms, the most
one call may run. Its command ends at the first of three: the exit-code file
stands, the run's PID is gone, or the bound of 540 seconds has passed:

```
i=0; until [ -f "<scratch>/<run>.exit" ] || kill -0 "$(cat "<scratch>/<run>.pid")" 2>&1 | grep -qi 'no such process' || [ "$i" -ge 540 ]; do sleep 5; i=$((i+5)); done
```

The command reads the words `no such process` and not the exit code of
`kill -0`: in a role session each call runs in a sandbox of its own, which
refuses `kill -0` on a run that another call started, so its exit code says a
running run is gone. Where the call ends with no exit-code file and the PID
still stands, the party takes the next such call. Where it ends with no file
and the PID gone, the run was killed before its last act. No call waits on a
run while another call waits on it, and no wait waits for a line of the run's
output, which a run that dies first never prints. No call polls a run or reads
its output before it ends, since each such call pays the party's whole context
again. The party opens the output after that, for its failing lines or for why
the run died.

**A test file reads a path when its cases open it, import it or load it,
directly or through another test file.** A file that writes the path's name
only into a fixture it builds, a parameter or a docstring does not read it,
and the change cannot move its result. A file that builds fixture
repositories holding a records directory is the common case, and often the
costliest to run for nothing. No test file names a new work item's records
by their path, so only a file that walks the records directory reads them,
and that file is one of the tree-wide test files.

**The tree-wide test files are the ones the repository's contribution guide
names as reading its whole tree**, so a rule the tree is held to runs at
every phase boundary and every fix pass, whatever path the change touched.
Where the guide names none, they are the test files that glob the
directory holding a changed path.

**A suite is a command the repository runs test files with**: a unit
runner, a built-app or end-to-end runner, an eval harness. A test file
belongs to the suite whose command runs it. A file named to a runner it
does not belong to is not run as its suite runs it: the runner can collect
nothing from it, or skip it, and still come back green. So the *Phase
boundary* set runs under each suite that owns one of its files, and
`frame/plan.md`'s *Verified by* cell for the phase names those commands.

Narrowing is not permission to go quiet. A suite the party making the claim did
not run is `unverified` with who answers it, never omitted: condition 4 is what makes
the smaller scope honest rather than a loophole. The loophole reopens three
ways, below.

### The narrow command still has to be able to fail

Condition 2 does not relax when the scope shrinks. A smaller command is still
a command being chosen, and it is easier to choose wrong: it can come back
green because it examined nothing. A Python linter aimed at a directory that
holds no Python reads this way:

```
$ ruff check docs/
warning: No Python files found under the given path(s)
All checks passed!                                        (exit 0)
```

Exit 0, nothing read, and a green line in the hand-back. Before a narrow
command counts, say which files it opened. If the answer is none, the honest
row is `unverified`, not a passing one.

What can fail depends on what changed, which is the axis worth picking the
command from:

| What changed | What can fail |
|---|---|
| Prose only: docs, comments, docstrings | Whatever actually parses those files. Often nothing does, and then there is no inspection to earn here. |
| A comment or docstring inside source | That the module still imports. |
| Logic | The tests covering that file. |
| Names or places only: a unit, file or directory renamed or moved, with its body, signature and output unchanged | Every file that named the old name or path. The existing cases, run at the new name or path, prove it, with a census showing the old spelling is gone from the files no case imports: an entry in the census of old spellings where the repository keeps one, and otherwise the search for the old spelling and its empty result in the phase record. It owes no case written new and no break of a unit, because it adds no behaviour. A move that touches a seam of the next row owes that seam's break. A case only re-pointed to the new name or path, with its assertions unchanged, touches no seam. A unit whose body, signature or output changes beside its name is the *Logic* row. |
| A seam the change touches: a call that wires in a unit the change moves out of a module it splits, or a behaviour a case held that the change removes, moves or narrows | A break of the seam that a case left after the change fails on: the call taken out or turned into a failed try, or the code changed so that the removed assertion would be false. A call a split wires in is held by the cases of the modules on both sides of it, and a case that holds only the extracted unit does not hold the call. Where no case fails on the break, the seam is unheld: the case or the assertion that held it stays, or a case that fails on the break is written, whether or not a case at the base failed on the same break. No party breaks a seam at the base to decide whether a case is owed. |
| A merge, or a dependency bump | What reads a path the merge changed: each test file that reads one, each heavy command whose input, as `Check inputs` of the `agentory/` root's `config.json` names it, holds one, and the broad gate, which Owlery runs after the rounds, or which the check on GitHub that the work item's base names runs on the pull request's head. A run whose input the merge did not touch still holds, and a crafter's prompt names those it touched since the newest building stage ended. |

A merge is the moment the tree stops being the one that was tested, at the
paths its diff changed and nowhere else. A heavy command whose runs make
files a work item commits in its directory, such as the screenshot run, runs
again at a merge only in a work item that commits such a file and where the
merge changed a path of its input, and opens and compares those files alone.
A work item that commits none runs it at no merge.

### The answerer has to exist

`unverified; CI covers it` satisfies condition 4 on its face and voids it
underneath. The row names an answerer, and nothing checked there was one: a
repository's workflows can assign reviewers, deploy on push and validate a
migration graph while none of them runs the suite, and a pre-commit hook runs
on the committer's machine alone.

Resolve the answerer before writing the row, in the repository's CI files
and hooks. Three outcomes stand apart, and a reader otherwise collapses them
into one:

- a CI file runs the check the row defers;
- a local hook runs it on the committer's machine only;
- nothing runs it.

Only the first answers the row, and only where its trigger does: a workflow
that runs on push to the default branch alone, or on a schedule, runs after
the change merges and answers no deferral made before that.

### And something has to read the row afterwards

An answerer that exists still answers nothing if nobody returns to the row.
Close an item by writing its row's `state: closed` and a `closure:` that
says what closed it, as `skills/implement/SKILL.md` *The `closure:` of a
closed row names exactly what closed the item* states; the row stays.

A row or a memo deleted rather than closed is the proofer's to read, in the
closing memo's diff (`skills/implement/SKILL.md` *4. The closing memo — only
what the diff cannot show*), and after the last round's target the
inspector's, whose prompt names it.

## The cost of a run that repeats

Scope decides how often the expensive command fires. It does nothing about
what the command costs, and the narrow run is the one that multiplies: every
slice, every round.

So before paying a check's cost at every slice and round, measure where the
time goes, since the part that looks slow is often not the part that is, and
look for a faster path the project already has: a parallel runner in the
lockfile, installed and unused, a target in the Makefile that is not the
default, or a recipe in a README line or a comment. A recipe in a comment is
not a recipe: nobody runs it, and an agent least of all. Repairing one is
cheaper than paying its absence once per round.

**Capture once, filter locally.** A command re-run to see its output a
different way returns nothing the first run did not already have. Redirect to a file
and read the file:

```
out="<scratchpad>/<work-item-id>/run.txt"; mkdir -p "$(dirname "$out")"
uv run pytest <scope> > "$out" 2>&1; tail -8 "$out"
grep '^FAILED' "$out"                # same run, second question
```

The sign of a repeat is a second call that differs from the first only
after the pipe. The file is under the scratchpad and carries the work item
id, never a name every session on the machine would also pick: agents of
one session share one scratchpad, so a generic name is overwritten by a
sibling work item's run.

## Counterfeits (stop on sight)

- Output quoted from an earlier run: freshness is per tree state, not per
  conversation.
- "Tests pass" for a claim no test covers: green suite, unproven claim.
- Satisfaction vocabulary before the run: should, probably, seems, likely.
- A new test that passed on first run and was never seen red (condition 2).
- Partial evidence generalized: one endpoint checked, "API works" claimed.
- A broad run reported as the gate's pass when edits followed it, including
  the one small fix made after it.
- A pre-existing failure counted as this work's, or waved past without
  being named. Both need the base comparison; neither survives it.
- A narrow command that was green because it opened no files: a linter
  pointed at a directory holding none of its language, a test path that
  collected zero tests. Condition 2 does not relax with the scope.
- A check that stopped before reaching the code it was aimed at: a config
  error, a collection error, two modules under one name. The run ends early
  and cheaply, and "it was fast" reads as "it was clean". It is neither a pass
  nor somebody else's problem: that axis now has no answer, and the honest row
  is `unverified` with the cause named.
- A failure count with no base state behind it. "1 failed" is a claim about
  a change only where what the tree failed before the change is known.
- A deferral to an answerer nobody resolved. "CI covers it" in a repository
  where nothing runs it is the `unverified` label doing the opposite of its
  job: it reads as handled.
