---
name: inspection
description: |
  How the session of a Claude Code pane runs the Owl Chain on the branch it
  built, through the chain command its environment names in `OWLERY_CHAIN`.
  Use when: before the first edit of the work a person hands the session, to
  ask the route; and when the work on the branch is built and committed,
  before its pull request is opened or the work is called done.
  NOT for: a role's own rules (`agents/<role>.md`), or a session whose
  environment names no `OWLERY_CHAIN`.
---

# inspection: the Owl Chain in a pane

The session of a pane opens this file before its first edit of the work a
person hands it, and where its branch is built and owes an inspection. A
role of the chain never opens it.

**Owlery's code runs the Owl Chain, and your session carries it.** The
chain command is the program your environment names in `OWLERY_CHAIN`. It
reads the records the branch's head holds and says which step they owe. You
run that step and hand its answer back, and the command writes and commits
the record. You type no record, choose no order and skip no step: the order
is the command's, and this file restates none of it. Where your environment
names no `OWLERY_CHAIN`, the pane carries no chain: tell the person so, and
run nothing of this file.

## The route, before the first edit

**Before your first edit of the work a person hands you, run
`"$OWLERY_CHAIN" choose-route`.** It prints one JSON object whose `stands` says
whether the work item's route stands. A conversation that edits nothing is
no such work, and you run nothing of this section for it.

- Where `stands` names a route, the route stands: ask the person nothing of
  it, and start the work. It came from the work item's `routing.md`, from
  the "New work item" form or the work item's view, or from an earlier
  answer in a pane.
- Where `stands` is null, put the call `ask` holds, unchanged, as the input
  of one `AskUserQuestion` call, with the one question *The models of the
  stages* below adds after its questions where you recommend a model. Where
  the person chose the option that stands for the two routes of `apart`, put
  the call `apart` holds the same way. `choose-route` prints `apart` only where
  `ask` holds that option, which a workflow that runs no review round does
  not, since `ask` then offers the inspection alone and direct as options of
  their own. Then run `choose-route` with
  `--answer <label>` for each label the person chose in the questions the
  command printed, as it was printed, and with no other label. `choose-route` prints the
  route it kept. For the direct route it also prints `direct`, the sentence
  you then work by, and you run nothing more of this file.
- Where `choose-route` refuses, its sentence says why. Where it says that no daemon
  answers, ask the person nothing of the route: `start` then writes the
  route the work item's workflow writes where nobody chose one, the whole
  Owl Chain or, under a workflow that runs no review round, the inspection
  alone.

Ask nothing else at the start but the one question of the models that
*The models of the stages* adds to that call: not whether the run stops for
a question, which the route decides, not the branch, which is the
worktree's, and not the base, which `OWLERY_BASE` names. Where the person says in this run,
unasked, whether the run stops for a question, *A run under `Automation`
`yes`* below says what `start` takes.

## The loop

Run each call in the work item's worktree, as `"$OWLERY_CHAIN" <subcommand>`.
A call prints one JSON object on its first line and exits with 0, or prints
a sentence on its error output, exits with 1 and has recorded nothing of
yours. That sentence says what the command refused and why. Do what it names,
but for what it says is the person's to decide, and do not work around it.

1. Commit what you built. The chain reads a committed tree.
2. Run `owed`, and do what the table below says for the `step` it prints.
3. Settle each question the step's call printed under `asks`, as *What you
   judge* says. Then run `owed` again, until it prints `cleared` or
   `reviewed`. Where a stage has ended and its answer is not recorded yet,
   record it with the call the table names before you run `owed` again.

**The person can change the work item's route in Owlery while you work.**
`owed`, `gate` and `body` then wait until Owlery has committed that change,
and go on at the new route. Such a call prints `routeChanged`: the `route`
and the `destination` the person chose, their `grounds`, the `commit`, and
`says`. The new route replaces every route you were given before, whoever gave
it. Tell the person which route you go on at. Then do what the table says for
the `step` that call printed, or run `owed` where it printed none. Where
Owlery could not commit the change yet, the call refuses, and its sentence
says what holds it. Start no further step then: no review, no fix pass, no
broad gate, no inspection and no pull request. Do what that sentence says.

| `step` | What you do |
|---|---|
| `start` | Run `start`. It makes the work item's directory and commits its `routing.md`, with the route that stands and the `Automation` row that route gives. *The models of the stages* says when it takes `--models`. |
| `route` | The person left the work item's route to the orchestrator, and its judgment is owed on the branch as it stands. Start the orchestrator's subagent as *A role is a subagent of the bundle* says, write its answer, unchanged, to a file outside the worktree, and run `route "<file>"`. The command writes the route judged into `routing.md` and commits it. Where the route judged is `direct` and the branch holds a build, the command also writes the step left for the person's look into the work item's `decisions.md`, in the same commit. `built` says whether the branch holds a build yet. Where it is false, build the work and commit it before you run `owed` again: the command does not wait for the build, and would hand round 1, the broad gate or the inspection on the records alone. Where `owed` prints `left`, the orchestrator already judged the route, as `left` names it, and the commit of that judgment was cut or refused: start no subagent, and run `route` with no file, which commits that judgment as it stands. Where the command refuses because `routing.md` holds a change no commit holds, that change is not the orchestrator's: tell the person, and run `owed` again once they committed it or took it back. |
| `round` | Start the role as *A role is a subagent of the bundle* says. Write its answer, unchanged, to a file outside the worktree, and run `round "<file>"`. The answer's `asks` holds each question the proofer asked: decide each as *What you judge* says. |
| `fix-pass` | The round left open the findings `open` lists. `chains` lists each open finding that stands at a chain's third finding, as the chain's findings oldest first, the open finding last, and is empty where none does. Judge first what *What you judge* asks before a fix pass. Then make the pass yourself, or start the role, as *The fix pass* says, write its answer, unchanged, to a file outside the worktree, and run `fix-pass "<file>" --by <id>`. The answer's `asks` holds each question the crafter asked: decide each as *What you judge* says. |
| `comments` | The person sent a batch of line comments, and batch `batch` holds the comments `open` lists with no close block. Start the role, or make the pass yourself, as *The fix pass* says, write its answer, unchanged, to a file outside the worktree, and run `comments "<file>" --by <id>`. The answer's `asks` holds each question the crafter asked: decide each as *What you judge* says. |
| `ceiling` | Round `round` left open the findings `open` lists, and the chain stops for the person from round `ceiling` on, with no judgment. Tell the person the round, its open findings and what the rounds kept finding, and run nothing more of the chain. Once the person has said in this run, after that stop, to go on, run `owed --persons-word <round>` with the round the step named, and pass the same option to `fix-pass` for that pass. Pass the option on no other ground. |
| `gate` | Run `gate`. The command runs the check `check` names itself, the repository's broad gate or another check of the work item's inspector module, and reads its exit code, so a run of yours is no gate. Where the work item's base names in `Test runner` of `agentory/config.json` the check on GitHub that runs the broad gate, `owed` prints no such step for the broad gate, and that check runs on the pull request's head. Where the gate fails, the command prints what the gate printed: fix that, commit, and run `owed`. |
| `memo` | The work item's `gaps.md`, as the head holds it, has an open row the inspection cannot clear. `says` names each such row and why, and `before` the step the stop stands before, `gate` or `inspection`, which has not started. Mend each row `says` names, as `skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* gives it. Close the row where a run or a record answered its item. Where nothing has answered it yet, take the run it names and close it on that run, or spell the kind the row is where it stands open at the inspection. Commit the memo alone and run `owed`. The command reads the memo the head holds, so `owed` prints `memo` again until the mend is committed. |
| `inspection` | Start the role. Write its answer, unchanged, to a file outside the worktree, and run `inspect`, as `inspect "<file>" --inspected-by <id> --model <name>`: the id your subagent tool gave for the inspector, and the model it ran on, which `owed` printed as `model`. A session that built the work judges none of it, so the command refuses `the session` and the id of a fix pass's subagent. Where the `verdict` it prints is `withheld`, `says` holds the inspector's reason and `repair` says how far its repair goes: change what the reason names, within what `repair` says, commit it, and run `owed`. |
| `cleared` | The branch is cleared at the commit `commit` names. `destination` says where the work goes, and stands above any answer you were started with. At `pull-request` and `merge`, run `body` right before you open the pull request, and hand the file its `body` names to `gh pr create --body-file`; at `merge`, Owlery merges that pull request, and you do not. At `stop`, open no pull request, and tell the person that the work stays on the branch. Where it is null, run `body` and open the pull request where the work goes to one. |
| `reviewed` | The work item's route takes no inspection, so the chain ends here. At a round of 1 or more, round `round` left nothing open. At round 0, the route takes no review round either. Where the orchestrator judged the route `direct`, as `route` printed it and as `choose-route` prints it, the step of the person's look is left: tell the person that their look decides whether the work is done, and that the work item's view in Owlery lists the step, which they mark taken there. At the `destination` `stop`, tell the person that the work stays on the branch. Open no pull request unless the person asks for one in this run. Such a pull request fails the check `inspection`, titled `Not cleared: the work item's route takes no inspection`. |
| `parked` | The work item's `decisions.md` holds a question that waits for the person. Tell the person, and run nothing more until it is answered. |

**Records in the earlier form are moved with `migrate`.** Where the
worktree's work records stand in the form Owlery read before IADD, `owed`
refuses with a sentence that names `migrate`. Run `migrate`, which takes no
option. It moves those records to AICD's forms under `agentory/` in one commit
on the branch, removes the earlier pull request check's workflow where the
worktree holds it, writes Owlery's of the app's version where the worktree
holds none, and prints `migrated`, `moved`, `removed`, `written` and
`commit`. Commit nothing else with it. An inspection cleared before the move
lapses at the move's commit, so run `owed` after it and do what the step it
prints asks.

**The base is named once, before round 1.** The chain reads the branch
against the base your environment names in `OWLERY_BASE`. Where the branch
is to be read against another, pass `--base <branch or commit>` to `owed`,
`start` and `round` until round 1's record stands. From then on the chain
follows the base that record names, whatever is passed.

**Another work item's work is taken through the base, once it has
squash-merged.** Merge no other work item's branch before it has
squash-merged into the base: its commits carry that work item's
routing trailers, which the pull request check refuses, and they
stay on the branch after its squash merge. Read that work with
`git show <branch>:<path>`, and once it has squash-merged, merge the base.
Where the branch already took such a commit, `owed` refuses with a sentence
that names the commit that took it, the commit it took and that commit's
work item, and says to rebuild the branch without the commit that took it.
That rebuild rewrites the branch, which is the person's to decide, as
`skills/implement/SKILL.md` *A work item's branch is never rewritten, and a
correction is a new commit* states: tell the person what `owed` said,
rewrite nothing on your own, and rebuild the branch only on the person's
word.

**A merge you resolved names what it dropped before you commit it.** Once
every conflict of a merge is staged, and before you commit the merge, run
`drops` in the worktree. It takes no option, reads what is staged and
changes nothing. It prints `merged`, the commit the merge brings in;
`runs`, each run of lines that commit inserted since the two sides last
shared a commit that the staged result does not hold, with its `path`, its
`first` and `last` line in that commit's file, its `lines` and the
`commits` that added them; `notRead`, each path of the resolution it could
not read, with `why`; and `unstaged`, each tracked path whose file differs
from what is staged, which a commit of what is staged does not hold.
Restore each run you did not mean to drop, stage each edit the merge is to
hold, those of the paths `unstaged` names among them, and run `drops`
again. Then write in the merge commit's message, for each run left, where
its lines went, or that you dropped them on purpose and why. A run is no
defect by itself: a run you moved elsewhere is named too, and your message
says where it went. `drops` refuses, with the reason, a worktree with no
merge under way, a path still in conflict, a merge of more than one commit,
and two sides that share no commit or more than one.

## The models of the stages

**At routing you recommend which model each stage still to run is worth,
and the person decides.** Before the call that asks the route, run
`models`, which takes no option. It prints `stages`, each stage with the model it runs on now and
`from`, as `owed` names them, and `record`, a line for each stage and model
that Owlery's ledger holds for this repository: `runs`, `stopped`, the runs
that failed or were stopped, `meanCostUsd`, with `converted` true where a
cost was converted at API prices and `guessed` true where the mean
counts a cost the agent held no price for, whose amount is a guess, and
for `round`, `workItems` and `meanRounds`, the work items whose every
round ran on that model and the mean of their last round, and where some
work item cleared Owlery's inspection with every round on that model,
`cleared`: `workItems`, how many cleared, `meanRounds`, the rounds they
took on average, and `above`, how many of them took more rounds than
that mean, which a recommendation of a less costly model weighs.
`unnamed` counts the entries that named no model. The ledger holds the
stages Owlery's daemon ran, and the stages a pane ran that its chain
command told the daemon ended; a pane's entry names the model `owed`
handed the stage, and reports no cost.

- Where every stage's model fits the work, say so in one sentence and
  recommend nothing.
- Where a stage still to run is worth another model, a more capable one for
  work at the core of a design or a less costly one for a small change, and
  `choose-route` printed `stands` null, add one question headed "Models" to
  the call `ask` holds, after its questions and with them unchanged. What it
  asks names each stage you recommend as `<stage>: <model>`, with your
  grounds and what the record says it costs. Where the record holds too few
  runs to say, say so, and give the size of the change as your grounds. Its
  options are "Take the recommendation" and "Keep the models", and a person
  who wants another model for a stage writes it as the tool's own other
  answer.
- Where `stands` named a route, ask nothing at the start, of the models
  either: say your recommendation in one sentence, and pass `--models` only
  where the person answers it, unasked, in this run.

Keep the person's answer until `start`, which is owed after the build, and
pass it there as `--models`: the stages you recommended where the person
took the recommendation, the stages the person wrote where they wrote their
own, such as `--models 'round: sonnet, inspection: fable'`, and no
`--models` where the person kept the models. The models are `fable`, `opus`, `sonnet` and
`haiku`, and the stages are the ones `stages` names. `start` writes the work
item's `Models` row, and `owed` then prints its model with `from`
`routing`. After `start` nothing moves a stage to another model. Where the
person asks for another later in the run, the row is changed in
`routing.md` and committed, and `owed` refuses a row that does not read
with a sentence that names it.

## A role is a subagent of the bundle

For `route`, `round`, `fix-pass`, `comments` and `inspection`, `owed` prints these values beside
the step: `agent`, the name of the bundle's agent, `model`, the model the
stage runs on, the work item's choice in the `Models` row of its
`routing.md`, the person's default from Owlery's Settings or the stage's
own, or null where none names one, or the nearest end of the person's range
of the stage from Owlery's Settings where one of the last three stands
outside it, `from`, which of them it is (`routing`, `person`, `workflow`,
`cli` or `range`), `rules`, the path of the role's rules file,
and `prompt`, the path of the stage's prompt. The step `route` that prints
`left` holds none of them, since it hands you no role. Start a subagent of
the type `agent` names, on the model `model` names where it names one, and
with no model where it is null, so that it runs on the model your subagent
tool gives it by default. Tell it to read the file at
`rules` to its end, and then to do what the file at `prompt` says. Give it
nothing else: no summary of the work, and no finding you expect. What it answers is the role's
answer, and you hand that answer to the command as it stands.

The subagent may run in the background. Wait for its answer, and run
nothing of the chain until it arrives. Where your harness hands you the
answer inside a frame that indents each line, the answer is the text inside
the frame, without that indentation.

**Tell the person each step an answer leaves them.** `route`, `round`,
`fix-pass`, `comments` and `inspect` commit, with the record, a step of the
work item's `decisions.md` for each `leaves:` block of the answer, an act that
is the person's to take, and for each `met:` block, a finding the role met
outside the work. What each step asks stands under `left` in what the call
prints. Tell the person each of them, and that the work item's view in Owlery
lists the steps, where they mark one taken. A refused call names in its
sentence each step of the answer that no commit holds. Keep the file, mend
what the sentence leaves to you, and run the same call again, which records them. Tell
the person each step a refusal named that no later call prints under `left`.

The id that `--by` and `--inspected-by` take is the `agentId` your subagent
tool's result names for that subagent. Passing it to the command is no
reply to the person.

## The fix pass

**Whoever makes a fix pass commits its fixes, hands back one close block
for each finding it answers in its answer, and edits no line of the round
record.** Each block is an `aicd` block whose first line is `closes: <n>`,
as `skills/implement/fix-pass.md` *The close blocks, last* shows it.
`fix-pass "<file>"` reads the blocks from the answer in the file, places
each at the end of its finding's section of the record as it was committed
before the pass, and commits the record, with the pass's session in the
commit's trailer. It refuses, and commits nothing of the record, where the
record in the worktree differs from the committed one, where two blocks
close one finding, where a block closes a finding the record does not hold
open, where the work item's `gaps.md` does not read in the closing
memo's form or the memo the branch held was removed, and where an open row
of the memo, or a row closed since the round's record was last committed,
does not open as `skills/implement/SKILL.md` *4. The closing memo — only
what the diff cannot show* gives it, or names a phase, a commit or a path
that is not there; its refusal says
which, and you mend the answer, undo the record's edit or mend the memo,
and run it again. `--by` takes the id your subagent tool gave
for the crafter, or `the session` where you made the pass yourself, and
then the file holds the blocks you wrote. `skills/implement/fix-pass.md`
is the pass's procedure, and it is yours where you make the pass. For each
decision `owed` lists under `reversals`, the answer holds one `reversal:`
block too, as that file's *A reversal is answered in a block of its own*
shows it, and `fix-pass` refuses one that does not read, one for another
decision and one whose commit the branch does not hold.

**Tell the person what became of each reversal.** Once `fix-pass` committed
the record, it prints under `reversals` one entry for each decision that
stood reversed, with the decision's id as `decision`. For one whose `became` is
`returned`, tell the person that the pass did not carry their reversal out,
give the reason `why` holds, and say that the work item's view in Owlery holds
the step for it: "Reverse" on the decision says it again in other words, and
"Mark taken" on the step leaves the decision as it was made. For one that is
`applied`, name the `commit`. One that is still `reversed` goes to the next fix
pass, which `owed` hands out.

The pass of a batch of the person's line comments is a fix pass on the
batch's record, `trail/comments/batch-<n>.md`, whose comments are its
findings: its fixes are committed and its answer hands back a close block
for every comment as a fix pass's does, and `comments "<file>" --by <id>`
places them and commits the record once every comment holds one.

## What you judge

You judge the convergence of the rounds and the questions of a stage, which
Owlery's daemon asks its orchestrator agent in its own chain.
`agents/orchestrator.md` holds the rule of each, and you judge by that rule.
The route of a work item the person left to the orchestrator is the
orchestrator's subagent's to judge, at the step `route`, and never yours:
the session that builds would otherwise choose whether its own build is
reviewed.

- Before a fix pass on the record of round 2 or a later round below the
  ceiling of rounds, judge whether the review rounds are converging, by
  *The rounds are converging where each round leaves less to do than the
  round before it*. `owed` counted the chains of findings as that rule
  defines them, and a chain its `chains` names is a `no`, with that chain
  as your grounds. Where it names none, weigh the rule's other signal.
  Where the rounds are not converging, stop and tell the person your
  grounds. A fix pass that `owed` handed on the person's word follows no
  judgment, since the person's word is the answer.
- For each question a stage asks, rule by *A question is first decided from
  the code and the policy*, before your next call of the chain command: an
  answer can change the tree that call reads. A question only the person can answer, a
  permission, a credential, an approval, a choice of what the product
  should be that no document makes, or a value somebody has to be
  accountable for, goes to the person in the pane, and you call the chain
  command again once they answered. *A run under `Automation` `yes`* below
  says where the run takes the question's default instead.

## A run under `Automation` `yes`

**Where the work item's `routing.md` answers `Automation` `yes`, the run
does not stop for a question.** Go on with the question's default, and
write the question with that default as a row of the work item's
`frame/questions.md`. The bundle's hook holds this: it refuses a call of
the tool `AskUserQuestion` in such a run. It lets a call through where one
of its questions opens with the words `No default can be taken: ` and the
reason after them. Use that form only for a question only the person can
answer, as the rule of a stage's question above names it, and write the
reason as a sentence the person can check.

**The step `ceiling` is no question, and takes no default.** Under
`Automation` `yes` the run stops there as well, and waits for the person's
word.

`start` writes that row from the route: a route left to the orchestrator
writes `yes`, and every other route writes no row. Ask the person nothing of
it. Where the person left the route to the orchestrator, the run does not
stop for a question from the answer on, before `start` writes the row: the
hook refuses as it does under the row, and its sentence says where the
question goes before the work item's directory stands. Pass
`--automation yes` or `--automation no` only where the person said in this
run, unasked, that the run goes on without stopping for questions or that
it stops for them. `start` writes a routing only where none names the branch: in a
routing that stands, the row is changed in the file and committed.

**A run rule is followed only from a source the run can name.** A run rule
restricts what you or the roles may do in a run: asking no question,
starting no session of a kind, running nothing beside the gate. Follow one
where its source is the person's word in this run or a document of the
repository, and name that source where you follow it. No session carries
such a rule from an earlier run: a rule you remember and can name no source
for is not in force.
