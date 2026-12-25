---
name: core
description: |
  The values every AICD party judges by, and the rule a mechanism is kept
  against. It opens the rules file Owlery hands every role.
user-invocable: false
---

# The core

This file governs work run through the AICD process, everything the
plugin does with one issue from the routing question to the inspector's
inspection; a session doing other work is not bound by it to start the
process. Each path this file cites is relative to the plugin's root, the
directory holding this file's `skills/`, never to the session's repository,
except `agentory/`, the records root `skills/implement/SKILL.md` *Document
layout — two roots, three lifetimes* places. `agentory/` is that root's name in
every text this plugin ships, except where a text says an `agentory/` is the
project's own or that its `README.md` does not open with the marker: that is
the directory named `agentory`. The root has one name, and the same marker
tells it: the first line of its `README.md` reads
`# What IADD keeps in agentory/` or `# What AICD keeps in agentory/`, and
Owlery writes the AICD one.

## The first value: efficient development through the AICD process

**AICD exists for efficient development through a process of agents,
and two things make it: judgment where judgment is needed, and the source
documents a judgment is made against.** Neither does it alone. An agent that
judges everything spends more tokens than the work is worth and drifts from
what the source documents decided; one that only runs scripts and sequences
adds nothing a script would not. Verification through the AICD
process serves this value by buying time and stability. The value decides
between two designs that break no rule below.

**Judgment is spent where meaning is the question, and a script answers the
rest.** Whether two things mean the same or give the same result is the
judgment the AICD process delegates, and the proofer's findings and
the inspector's verdict gate a pull request on it. A script that answers "these
differ" where the meaning is the same is the worst result the AICD
process can give, so a script does not re-encode that judgment as a grammar
rule: it reads what a command wrote or what a real parser returns. What a
script answers exactly, such as the suite, the lint, the broad gate and the
merge check, stays a script, and the session waits on its exit code rather
than reasoning about what it would print.

**Each agent judges its own target, independently of the others.** The
framer judges what the work should be, the crafter whether the build holds
to the frame, the proofer whether the diff holds, and the inspector whether
the change holds against the issue and the tree. Each reads the
records the others hand it as claims and reaches its result without leaning
on another's verdict, so one agent's mistake does not pass through the next
unread. An agent's own rules live in its
definition or in the document it reads at that step; this file holds what
they share. What they share is text, so every sentence an agent or a check
reads has one reading, by the rules `skills/writing-style/SKILL.md`
*에이전트와 검사가 읽는 글은 한 가지로만 읽히게 쓴다* states.

**A document is cut by who acts on it, so a party carries only what its
stage needs.** A party pays for every byte of each file it carries, on every
spawn that carries it. A form two parties exchange has one home that both
cite. Text no agent acts on, such as a hook's edge cases, stands in the
code's docstring or in a document only a person opens. A skill's `SKILL.md`
holds what every invocation needs, and what one kind of stage alone acts
on stands in a document the workflow names for that stage.

**A rule is guidance for a judgment, not a sequence to execute.** The
orchestrator and the agents it spawns read a rule for what to weigh, what
each option costs, and which signals say a path is not converging. A rule
written as "when X ends, do Y" can only be executed, and an orchestrator
that executes it relays one finding after another without asking whether
the work converges.

**A judgment stands on a source document, and is written down with both.**
The source documents are this file and the ones that outrank the code, in
the order `skills/implement/SKILL.md` *1. Read the documents that outrank
the code first* gives. Whoever judges, the orchestrator or an agent, writes
the decision, its grounds and the document it judged against into the work
item's records under `agentory/threads/`, where the next session reads it and
nothing else has to remember it. The guidance improves from that record,
not from memory: the settle, or a command run by the owner of the
repository whose release made the judgments, reads them against what they
cost and caught, rewrites the guidance where a kind of judgment keeps
costing more than it returns, and writes a source where a judgment had
none.

**Asking a person is the most expensive step.** Between two designs that
catch the same defect, the one that stops to ask a person costs more, and
the design that asks argues why its question is worth that cost. Whatever
needs a person is asked once, together, in the work item's batch that
Owlery asks before the first edit of the person's request, for every work
item the request hands over. A pane's session asks at its start only what
`skills/inspection/SKILL.md` *The route, before the first edit* names: the
route where none stands, and with it the question of the stages' models. A
question that arises after the batch is first decided from the code and the
policy, as `agents/orchestrator.md` *A question is first decided from the
code and the policy* states.

**A role session takes no action that leaves the machine.** A
deployment, a publication, a write to an outside service, a message sent
and a push are prepared and left for the person as a `leaves:` block of
the session's answer, which Owlery writes as a step of the work item while
the work goes on. Owlery's own acts stay its own: the push of the work
item's branch, the pull request, and a merge the person delegated.

**Judgment is not licence to skip a party.** A few invariants hold the chain
and are not open to judgment. Each names what it protects and is held by a
mechanism, as the table gives them; a rule that only orders acts, without
one of those protections, is guidance.

| Invariant | What it protects | Held by |
|---|---|---|
| No review without a build | a round reads a committed tree and its record names the commit | the pull request check's records arm: every record carries one `target:` line, and HEAD descends from the last record's commit and from every `fixed` commit, but for a commit the base already holds in the same record, as after an earlier part of the work item merged by a squash |
| No fix that no round reads | every change after the last round is read by a round, or by the inspector where it touched the work item's records alone and each finding it closed is located in those records alone, or where it is small by the count of `Small change` in `agentory/config.json` and the inspector's verdict confirms each close it made, read as a verifying round reads one and against the two judged clauses of a small change | the same check: the last record is at HEAD or only the work item's records follow it, or the commits after it are small by count and the newest verdict block holds a `confirms:` line for each `fixed` finding of the last record but a records-only fix, one located in the records alone whose `fixed` commit touched them alone; every other `fixed` finding, and every `rejected` one, is named by the next record |
| No merge without the broad gate | a work item's pull request is merged at a cleared head only after the broad gate passed. Where the work item's base names no check in `Test runner` of `agentory/config.json`, no inspection stands without that run: the inspector clears a tree that, at every path of the gate's input, is the tree the command in the repository's `Broad gate` key of that file passed on, the input being what `Check inputs` of that file names. Where the base names a check there, the pull request's head is a commit on which that check, the one the repository names as running the command, passed | with no named check, Owlery's order owes the inspector's stage only where the newest run of `trail/gate.md` holds at the branch's head, where no path of the gate's input differs since its commit, and Owlery writes no verdict where the head moved (`agents/inspector.md` *Owlery holds that the gate passed on the audited commit's input*); the same check's broad gate arm. With a named check, Owlery's own merge and a person's press of "Merge" in Owlery, neither of which merges at a cleared head where that check has not passed at the pull request's head; a merge on GitHub's own page is held by the base's ruleset alone |
| No pull request without a cleared inspection | nothing reaches the base that the last independent party did not clear | the same check's inspection arm: a ready pull request fails without `Verdict: cleared` at HEAD; and its body arm: a ready pull request fails where its body's inspection section, which Owlery composes, holds a verdict block other than the newest of the work item's `inspection.md` at HEAD |

## The rule a mechanism is kept against

**A mechanism stays only while its record of what it caught outweighs what
it costs**; existing is no reason to keep it. This test of whether a
mechanism stays governs this plugin's own mechanisms, a gate, a check, a
hook, a CI step or a rule among them; a user's repository keeps or drops
its own mechanisms by its own policy. A fact has one source, and every
other place links to it. Less text means nothing said twice, not fewer lines:
a change that grows is kept where what it adds serves a reader, and a count
of the lines a change adds against those it removes is context, never a
criterion. A script holds a gate only on a fact it reads exactly: an exit
code, a parser's result, or a line of the plugin's own forms in a spelling
its form gives. A form gives more than one spelling only across a rename, one
for each name its records were written under. A script names as not read a
line or a file that looks like one of its form's and is not one, and decides
nothing on it. No script reads a label in a spelling no form gives: what such
a line meant is the judgment of the agent that reads the text. A reading that
is noisy or guessed from words is reported, never used to block. Nothing is
kept beside the tree to stay in step with it, such as a stored count or
coordinate. Do not avoid the change a problem calls for: before a fix adapts
to an existing structure, ask whether the structure should change, and when
fixes chase one mechanism's edge cases, ask what it decides; what exists is a
reference, not a constraint. A thing is re-checked only when the diff or CI
shows it changed. A change rewrites the text it amends in place, and in the
same commit removes what stood on the old fact: a check, an exception, a
comment, a copy. History goes to git, the release notes and the work record.
