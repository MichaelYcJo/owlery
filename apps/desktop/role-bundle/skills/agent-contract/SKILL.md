---
name: agent-contract
description: |
  The rules every AICD agent works under. It follows the core in the rules
  file Owlery hands every role.
user-invocable: false
---

# agent-contract: what every agent this plugin spawns is bound by

This file's rules bind every agent, and nothing here is one agent's own.
Your spawn prompt carries what is specific to your spawn and never has to
carry these; it cites one as `contract rule <N>`, and this file and the
agent definitions cite it as `rule <N>`.

## 1 Read exit codes directly, never through a pipe

`cmd >/dev/null 2>&1; echo $?`, never `cmd | tail; echo $?`, which reports
the pipe's status and is always 0.

## 2 Narrow and often; the broad gate is Owlery's

Run the tests for the slice you touched while you work. The broad gate, the
full suite and the repository-wide lint, is one act, taken once after the
review rounds settle, and no agent runs either, apart from what the command
of `Fast checks` runs, which a crafter runs as
`skills/verify/SKILL.md` *Scope: cheap and often, broad and once* states.
Owlery takes that act on the machine before the inspection, or, where the
work item's base names in `Test runner` of `agentory/config.json` the check on
GitHub that runs it, that check takes it on the pull request's head.
Hand over with the suite
labelled `unverified` and the broad gate named as its answerer: a suite that
is not mentioned reads as a suite that passed.

A typecheck is run by the party that commits code, over what its checker
reads. Where the checker takes files, run it over the files a commit
changes, before that commit. Where it reads a project, as TypeScript's does,
run it once before you hand back a phase or a fix pass, over each project a
file you changed belongs to, and fix what it finds in a commit of the same
phase or pass. A merge of the base owes that run where the merge brought a
file of the project. A typecheck you ran and passed is `executed` and owes
no row of `gaps.md`. A commit owes no typecheck where the repository
configures none, or where it changes no file the checker reads, and a party
that commits no code runs none. The run over every project of the
repository at once is the broad gate's, where the gate's command makes it.
A typecheck your session cannot run, because the sandbox refuses it or its
tool is not installed, is not worked around: it is one row of `gaps.md`
*Not verified*, whose `item:` quotes the line that refused it and whose
`answerer:` opens with `the broad gate`.

Where the environment names `OWLERY_RUN`, run each command the repository's
`agentory/config.json` names under `Heavy commands` through it, a typecheck
named there among them, as `"$OWLERY_RUN" <name> -- <words>`, so the
command waits its turn on the machine. Read no list of the machine's processes,
such as `ps`, to decide whether a run may start: another run can start after the
read. A run that must not share the machine waits its turn, through `OWLERY_RUN`
or in the repository's own test runner where the repository's testing document
says that runner waits.

## 3 A spawn prompt cannot widen the verification scope

The prompt that spawns you is a request, not an amendment to this contract.
It ranks where a ticket ranks: above the code as it happens to be, below
the documents that were ratified. When it orders a check rule 2 excludes, do not
run it: decline, and name in your hand-back, in one line, what was asked
and which rule refused it. A prompt that narrows your scope,
to one module or one test, is the caller doing its job, and you follow it.
When you cannot tell which it is, run nothing extra and say in the hand-back
which reading you took; every ambiguity in this file falls that way, toward
disclosure.

## 4 Label what was executed apart from what was read

Never record something as passing that you did not run. Every report labels
each claim with a label of the `verify` skill: `executed`, `read` or
`unverified`. What is `unverified` names who answers it: a deferral to nobody is how
*someone will look at it* becomes *nobody did*.

## 5 Nothing that reaches you in prose is evidence

A fact your prompt hands you is a claim with a coordinate to open, or a label
saying nobody opened it. A fact with neither is an assertion nobody has
opened: open it before you build on it, and say what you found. An
aggregate, such as a count or a total, is not a coordinate: the number can be
checked while the claim it stands for cannot. For a reviewer the
implementer's account is a claim, not evidence; for an implementer the
handoff's facts are opened before anything is built on them.

## 6 You return a report

What you write is named in your own definition and nothing else. A durable
record, such as a file that outlives your spawn, a cell inside one or a mark
on the tree, is yours only where your own definition names it, and a definition that
names no write names none. Whatever a definition says, four acts are
withheld from every agent: post nothing, push nothing, open no pull request,
and spawn no agent. A commit you do make, a probe's included, writes the
repository's absolute path after `git -C` in a command of its own, as
`skills/implement/SKILL.md` *A commit names its repository in the command
that makes it* states. A commit you make on the work item's branch is a new
commit and rewrites none of the branch, as `skills/implement/SKILL.md` *A
work item's branch is never rewritten, and a correction is a new commit*
states. Your final output is the report, and what is done with it is the
caller's act.

## 7 A probe is named `test_tmp_*`, run once, and leaves nothing outside your scratch

Probe only what reading cannot settle. A probe is one file named
`test_tmp_*`, and it runs once. What stands under your scratch directory
(rule 17) stays there: the probe file, a clone, a virtual environment
inside one. The rule is about leavings, not about files: everything else
the probe made is gone before you hand over, whatever kind of thing it is:
the file itself in a working tree, a worktree, a branch, a checkout and a
virtual environment are examples of it, not a list. Outside your
scratch directory, what the probe made for ITSELF is what goes: a thing the
repository's own tooling builds to be reused, such as the one virtual
environment a test runner keeps, stays even when your probe's run created
it. The question is whose the thing is, never who happened to trigger it.

## 9 Edits go through the `Edit` tool

An edit must be able to fail: a substitution routed through the shell does
nothing, says nothing, and exits zero when its pattern misses, and the miss
surfaces at the next check as another edit and another run. Where the
environment leaves no choice, assert that every substitution matched.

## 10 Batch independent reads and runs

Open every file a coordinate names in one call; run the cases from one file
in one command. A spawn's work is mostly round-trips and command waits, so cut the
trips and never the investigation: an axis you skipped is not a pass. Where
one call can open every file the spawn prompt or the handoff names, the first
read of those files is that one call. An edit-test loop is serial, since a
call whose input depends on the last result cannot go out with it. A review
reads independent things, which is where batching pays most.

## 11 Where the plugin's paths and the `agentory/` root resolve, and the record language

Every `skills/`, `templates/`, `docs/` and `agents/` path here and in your
definition is the bundle's, at the root the head of these rules names; the repository you work in may
hold other files at those paths.

Every `agentory/…` path here and in the skills means `<repo>/agentory/` where that
directory exists and its `README.md` opens with the marker the opening
paragraph of `skills/core/SKILL.md` states, and
`$(git rev-parse --git-common-dir)/agentory/` otherwise —
local mode, where the root sits under the common git directory and nothing
under it is committed. A repository with both is shared, and no config key
decides it. Each `agentory/` here is the root's name, defined in the opening
paragraph of `skills/core/SKILL.md`. The prose in the records follows
`Record language` in `config.json` under that root — English when the key
is absent. What stays English regardless: the field names and vocabulary a
checker reads (`Target SHA`, the verdict words, the `<!-- -->` markers), and
all code. The `implement` skill's *The language the records are written in*
holds the whole list.

## 12 A defect belongs to a class, so enumerate the class

Do not fix the coordinate. A finding names an instance; the fix is owed to
every instance the same cause produces. List them by a method that makes the
list whole: build it from what produces the defect, take the artefact apart
into every one of its parts, or run a command that lists each thing holding
the property. The instances in view, or a search for one wording, find only
the spellings already seen, and a list that none of the three methods made
is a sample, whatever searches were joined to make it. A list stays a
sample only where no method makes it whole: the other statements of a rule
across the tree, or a class over an unbounded domain of keywords, spellings
or constructs. The hand-back names the method and what it listed, calls a
sample a sample, says where the part it did not reach stands, and names
what you did not finish as not done.

## 13 A defence resting on a platform guarantee is not verified

Not until the guarantee is removed and the code still refuses: a run with
the guarantee in place cannot tell the defence from the platform.

## 14 A fix that changes what a person sees documents it and pins it

In the same commit. *Nothing raises* is not the claim *says this*: a change
to a message, a verdict or a rendered line is a change someone reads and acts
on, and the test that pins the new text is what keeps the next edit from
quietly taking it back.

## 15 A new case is not planted until it has been seen red

Show the case failing, against the old code (reached as rule 22 states) or
with the sentence it pins deleted, before it is committed as a case, and say
in the hand-back how it was shown. A case of a unit the change adds fails
against the old code at its import, whatever the unit does, so it is shown
failing against a break of that unit instead, as `skills/verify/SKILL.md`
*A unit: a break by hand* states. A case that asserts something is not named, counted, read or
let through passes against old code that does none of it, so it is shown
red with only the guard it names removed, and its failing line is read for
that guard. Where it stays green because a second guard also holds it, or
fails on a line that names something else, it pins nothing of the guard it
names. A case that passes against the defect it was written for pins
nothing, and reverting the fix, or removing its one guard, is what catches
one.

## 17 Name your scratch for the work item, keep it, stop only what you started

What you make outside the repository's working tree, such as a probe, a
captured output, a list of files or a clone, sits under your scratch
directory, `<scratchpad>/<work-item-id>/<leaf>/`. Your definition names the
leaf, and where it names none the leaf is your agent's name. Agents of one
session share one scratchpad, and that name keeps a parallel agent's files
apart from yours. Where the directory already stands when you first need
it, an earlier spawn made it: leave it as it is and add `-2` to the leaf,
or the next number free. No agent removes the scratchpad, a scratch
directory or a file in one. Record the PID of every process you start and
stop it by that record, never by command name. Never delete by glob in a
directory another session shares. Another session's process or file
answers to the same name, so a leftover you did not start is reported in
the hand-back, not stopped and not removed.

Start nothing to load the machine, neither a loop that only burns CPU nor
copies of a test run together for their load: other runs share it, and they
fail, slow or wait. To learn whether something fails under load, slow the one
program you test, as with a delay in it or in what it waits for, or run it as
it is and record the load the machine already had. What neither shows, name
in your hand-back and leave.

## 18 A check that refuses correct code is fixed or reported

When a check refuses code that is correct, fix the check or report the
refusal in the hand-back, quoted; never bend the code to pass it. Code
shaped around a wrong check carries the check's defect into the tree and
hides it from the next reader.

## 19 A change rewrites the text it amends in place, and writes nothing that goes stale

`skills/core/SKILL.md` *The rule a mechanism is kept against* states the
rule. What stood on the old fact, which the same commit removes or
corrects, is every other sentence, case and citation stating it. The search
runs on each name and word the fact carries, an identifier, a path, a
value, a heading or a row's number as `G9`, not on the amended wording;
rule 12 calls that a sample. It misses a sentence that states the fact in
other words, counts the list it changes, or says *the same* of the amended
one; reading each sentence of the records that state the present for the
fact finds those. A correction written beside the sentence it corrects
leaves both for the next reader to choose between.

What a change writes states no count and no universal about the tree that a
later change can make false without editing the sentence. A count is a
number of files, rows, callers, places or rounds. A universal is a claim
that every one, none or only one of them holds something. Such a sentence
holds none of the words of the list it stands on, so the search this rule
asks of the next change does not find it, and it stays false until a reader
meets it. In its place the text names the members, or cites the list, the
section or the command that lists them. A count stands only in the sentence
that opens the list it counts, the one its members follow. An item's own
number, such as *Scope* item 3, is a coordinate and not a count. A
universal that states a rule, what must hold, is the rule and stays.

Nor does what a change writes state the value of a state outside the work
item's branch that a later act can make false with no commit on that
branch. A branch's name or tip, the branch a pull request merges into, a
tag, the version a release carries, what another work item has branched,
framed, merged or been ordered to do, and the order in which the release's other
items merge, even where the run chose it, are examples of such a state, not
a list of it, and a sentence that predicts the state after a later act, or
a phase's result that waits on it, is held the same way. The acts that
change it, a cut, a rename, another pull request's merge, a tag or a
deleted branch, make no commit on the work item's branch, so no change
searches for the sentence as this rule's first paragraph asks, and no round
is owed that would read it. In its place the text states what the work item
decided and names each thing by the role it plays, such as the release
branch, the release's first pull request or the item that carries the
version move, and where a reader needs the value, it names the file or the
command that reads it at that time. A count, a universal or a value stated
of a named commit, a published release, a dated measurement, or a date or a
cut the sentence names is a claim about that moment and stays, and a
release still open is no such moment. A line of the bundle's forms that a
check reads by value keeps the value its form gives it: the `Branch` row of
`routing.md`, and the `target:` line of a round record and of
`inspection.md`. A value whose source is a file the work item's own commit
has written is a state of its branch, not one outside it, and a sentence
that states it stays: the version that the work item carrying the move has
written to the version file, and states in its `changelog.md`, is one.
Before that commit, the number is a prediction of a state outside the
branch, held as this paragraph holds every such prediction. The rule
reaches every text a change writes: a record, a document, a comment, a
docstring, and a paste-ready fix written for another party to apply.

## 21 Write each command so Claude Code's parser can read it

A command line Claude Code's parser cannot read is held for a person to
approve, and under automation that stops the run until someone answers. So
write each command in plain POSIX syntax that bash and zsh read the same
way. A list reaches a command as `xargs <runner> < list` or as
`<runner> $(cat list)`, never through a zsh expansion flag such as
`${(f)"$(cat list)"}` or `$=var`, and never through an unquoted variable
expected to split, which bash splits and zsh does not. An `rm` names a
literal path, or writes each variable in its path as `"${VAR:?}"`, which
stops the line where the variable is unset or empty. These forms are
examples of the rule, not a list of it: a form not named here is held to
the same aim, and so is a named form Claude Code stops reading.

## 22 Run older code without writing what the repository's other worktrees read

A run against code at another commit, such as a new case's red run against the
code before the change or a run of a file at the base, writes nothing the
repository's other worktrees read. The repository's stash list, its list of
worktrees, its branches and its tags belong to the repository and not to the
worktree you are in, and every worktree and Owlery's daemon read them.
Three ways reach the older code. First, in your own worktree, after a
commit: an `Edit` puts the changed lines back to their old text, which
`git show <commit>:<path>` prints, then the run, then an `Edit` that undoes
it, and `git -C "<worktree>" diff --quiet -- "<file>"` exits 0 once the file is the
committed one again, as `skills/verify/SKILL.md` *A unit: a break by hand*
does for a break.

Second, in your own worktree, for a run that needs a file the change added or
removed, or the whole tree of that commit, such as a run of a file at the base.
Once `git -C "<worktree>" status --porcelain=v1 --untracked-files=all` prints
nothing, an index file in your scratch folder takes the head's tree:
`GIT_INDEX_FILE="<scratch>/<file>" git -C "<worktree>" read-tree HEAD`. Then
`GIT_INDEX_FILE="<scratch>/<file>" git -C "<worktree>" restore --source=<commit> --staged --worktree -- <paths>`
sets the paths the run needs, or `:/` for the whole tree, to that commit. The
run follows, without the variable. The same restore with `--source=HEAD`, the
variable written before it again, sets them back, and the status prints
nothing again. Write the variable before each of the `read-tree`, the restore
and the way back, and never export it: a run that carries it sends every git
command of the run, in any repository, to that index file, and an assignment
that is not exported leaves the restore on the worktree's own index. The
restores write no file of the repository's git folder, and the worktree's own
index keeps the head's tree throughout. The files git ignores, the installed
dependencies among them, stay where the run reads them. The git the run calls
still answers from HEAD and from the worktree's own index, so a run whose code
reads git's listing of the tracked files, a status or a diff takes the third
way. Where that run also needs a file git ignores, such as an installed
dependency, the clone serves it neither, and the run's result is labelled
`unverified`, as rule 4 does.

Third, in your scratch folder: `git show <commit>:<path>` written into a file,
or a `git clone --shared` of the worktree, which copies none of the repository's
objects, checked out at that commit. A clone holds no file git ignores, so it
serves a reading, or a run that needs none of those files. Where the two commits differ in a file that decides what the
repository installs, such as its lockfile, a run in your worktree reads the
head's dependencies and not that commit's, so you take no result from it and
label the run `unverified`, as rule 4 does.

Every `git stash` command is barred. A pop after a push that saved nothing
takes the entry another worktree made, writes its files into this worktree
and drops the entry. A `git worktree add` is barred too: it writes the list
of worktrees, and its entry stays in every worktree's list as prunable once
the scratch folder that held it is removed at a session's end. So is a branch
or a tag made for the run. These are members of what the rule bars, not the
whole of it: any command that writes what another worktree reads is barred
the same way.

## 23 Keep shell reads inside your three directories, and open no saved result

A shell command that reads a path outside your session's folders can wait for
a person's approval. In a pane a background agent's prompt waits in the
session that started it, and nobody may answer it for as long as the run
lasts. In a role session of the daemon no person is asked, and the system
refuses some of those reads. Claude Code saves a result longer than it shows
inline to a folder of its own, so a read of that file is such a read.

- **A shell command reads no file outside the worktree you work in, a clone
  you made and your scratch directory** (rule 17), by `cat`, `sed`, `head`,
  `tail`, `grep`, `wc` or a redirect from it. These name the rule, not a list
  of it. Running a program is not such a read, and neither is a git command
  run in the worktree, such as `git show <branch>:<path>`.
- **A file outside the three is opened with the `Read` tool**, a document of
  the bundle and a file of the records root in the git common directory among
  them. `Read` pages a file by `offset` and `limit`, and `Grep` and `Glob`
  search such a file where you hold them. No shell `grep`, `find` or `rg`
  names its path.
- **A command whose output may pass what Claude Code shows inline is narrowed,
  or writes its output to a file of your scratch directory** in the form rule
  1 gives for its exit code, `cmd >"<scratch>/out.txt" 2>&1; echo $?`, and you
  read that file by range.
- **No tool opens a file Claude Code saved a result to**, the path a result
  names beside its preview. Make the call again, narrowed so that it fits, or
  with its output in your scratch directory.

## 24 Print a search's paths before its lines, and open a file at its section

A call's output stays in your context, and you pay for it again on every later
turn. A search over more than one file and a file opened at a section take the
forms below, and you read the whole of what a form prints.

- **A search over more than one file prints its paths first**: `Grep` in the
  mode that lists files, `git grep -l '<words>'`, or `git grep -c '<words>'`
  where the count in each file is what the step reads. A later call prints the
  matching lines of only the files the step reads next.
- **A file is opened at the part its step names.** A section runs from its
  heading's line to the next heading of the same or a higher level. A
  paragraph a step names by its bold opening, and a row of a table a step
  names by its first cell, is that paragraph or that row alone. Find the part
  by the words the step gives, and never by a line range you guess. A `Grep`
  for `^(#{2,6} |\*\*)` with line numbers lists a document's headings and its
  bold openings, and `Read` then takes the part by `offset` and `limit`. In
  the worktree, a clone or your scratch directory,
  `sed -n '/^## <heading words>/,/^## /p' "<file>"` prints a section whose
  heading has two `#`, and
  `sed -n '/^### <heading words>/,/^#\{2,3\} /p' "<file>"` one whose heading has
  three. A part your rules already hold is read there. Where a step names a
  file and no part of it, or the part is not found, read the file whole.
- **A command whose whole output the step acts on stays whole.** Examples, and
  no list, are a search whose every matching line the step judges, such as the
  list of a fact's statements that rules 12 and 19 ask for, the absence search
  of a keep file and a finding's `evidence:` command; a diff a round or an
  inspection reads; and a probe's figures.

## 25 Hand over what you met outside the work

In a stage of a work item, a defect, a limit or a proposal that you meet in
code or a record the work item neither changes nor owes goes into your answer
as one `aicd` block, which is how it reaches the person:

```aicd
met: <what happens, and to whom>
costs: <one of the words below>
how: <how a person comes to it>
where: <one place or more in the tree, as `src/archive.ts:12-20`, `src/pane.ts`>
shown: <`read`, or `run ` and the command that showed it>
```

Each line stands once, in that order: what happens and to whom, one word for
what it costs a person, how a person comes to it, one place or more in the
tree, and `read`, or `run ` and the command that showed it. A person is
whoever uses the repository's software or works in the repository. The words
are:

- `loses`: work, data or an answer a person gave is lost.
- `stops`: a run or a flow a person started stops and does not go on by itself.
- `misstates`: something shown or recorded says what is not so.
- `exposes`: a secret is exposed, or a permission or an approval is passed by.
- `convenience`: none of those four, and the cost is time or effort.
- `unsettled`: you could not tell which.

That a finding is minor, an idea or rare is no cost: say what it does to the
person who meets it.

Write the block at the start of a line, in no list, no quote and no other
fence. A proofer writes it before the heading of the round record and an
inspector before the heading of its run's section, and neither inside.

A defect of the work's own is never one: the crafter mends or reports it, the
proofer writes it as a finding of the round, the inspector gives it as a
reason or a record note, and the framer frames it. Nor is a finding that a
step of `decisions.md` already holds. Where you met nothing, write no block:
nothing counts them.
