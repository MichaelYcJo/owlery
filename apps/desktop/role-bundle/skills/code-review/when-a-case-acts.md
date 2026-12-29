# code-review, a case that drives a window or a process it does not own

The proofer opens this file where the diff a round reviews adds or
changes a case that drives a window or a process it does not own. The
inspector opens it where a fix whose close it confirms, or a commit no
round read, adds or changes such a case, at the step of
`agents/inspector.md` *Order of work* that opens **The change against
the issue, and the records a verdict stands on.** The party that builds,
in a phase, in a fix pass, in a pass on line comments or on a failed
check, or in the pass on a merge of the base that stopped in conflict,
opens it before it writes or changes such a case, as
`skills/implement/SKILL.md` *2. Implement test-first, and let each rule
name its test* states. No party opens it otherwise. A case drives a
window or a process when it sends the program an act, such as a press, a
keystroke, a command or a signal, and then reads what the program did.
The case does not own the program when another program runs it and
answers in its own time: a built application, a daemon, a browser, a
subprocess that works after the act returns.

**A case of this class is read for when it acts, besides what it asserts.**
Its cause is one: the case's next act or its next read stands on a state
that the other program reaches in its own time, and the case goes on
without seeing that state reached. The case then holds only while the
program is ahead of it. An agent runs a case on a fast machine, one file
at a time, where the program is always ahead, so a pass there shows nothing
of this class. A slower runner, or the suite's own load, lets the case get
ahead of the program, and the case fails there, on a run no agent took. A
pass of the case at full speed on the agent's own machine is therefore no
ground to clear it.

The reader reads the case for three forms of the cause. A form outside the
three is read by the same cause: what state the next line of the case
stands on, and what in the case shows that state reached.

- **An act sent before the state it assumes is reached.** A press on a
  control before the program drew it, enabled it and let it stand still, a
  keystroke before the editor measured its lines, an act before a chain of
  earlier acts came to rest. The program drops the act or takes it at the
  wrong place, and the case's next read finds nothing wrong with the case.
  It fails on a machine where the program was one step behind.
- **A state awaited on a deadline shorter than the harness's own bound, or
  on a span of time.** A wait that gives up at five seconds where the
  harness would wait longer, or that sleeps a span and then reads. A span
  fits the machine it was chosen on. On a slower one the state arrives
  after the deadline, and the case fails for the program's speed and not
  for a defect of it.
- **A state outside the program read before the program that changes it
  has answered the act that changed it.** What git, a file or a socket
  holds moves when the other program has finished its act, which the
  case's act returning does not say. On a fast machine the program has
  finished before the case reads, so the read finds the result. On a slower
  one the read lands while the program is still mid-act. A read between
  the program's own two steps, such as the index between an add and a
  commit, sees a state that was never the program's result.

A case that waits for its state to stand, through the harness's own wait
for a condition the program sets, reaches its next act or read on the state
and not on the clock, and holds on any machine. Where the case does that,
it is no finding of this class.

**What the reading finds is a finding of the round.** The proofer takes its
severity and `kind:` as `skills/code-review/SKILL.md` *The record* states,
and its `location:` is the line of the case's act or read that stands on
the unreached state. For the inspector, a case that passes only where the
program is fast does not hold the first of the two judged clauses of a
small change that `agents/inspector.md` *Order of work* names, that a case
fails with the change taken out: its pass shows the machine's speed and not
the change. For the party that builds, the reading is no finding: it writes
the wait into the case before the commit that holds the case.

## The statement of a case

**The party that builds states what each such case waits for, and a round
reads the statement as a claim.** The statement is one list item for each
case of this class that the phase or the pass added or changed. A case is
changed where any line of it changed, its title alone among them, or where a
helper it acts or waits through did. A case that was only renamed or moved
with its file is not. The party reads the case whole, with the helpers it
acts and waits through, and writes:

```
- `<path of the test file>` "<the opening words of the case's title>": <the act or read> stands on <the state>, shown reached by <the wait>
```

The item names each act and each read that stands on a state the other
program reaches in its own time, parted by `;`. Acts and reads that stand on
one wait share one entry. A build writes the items in its phase record,
under `## What this phase found`. A fix pass writes them, on the one line
that an `answer:` is, in the close block of the finding whose fix changed
the case, and a pass whose hand-back has no `answer:` for the change writes
them in `gaps.md` `## Not done`. The pass on a merge of the base writes no
file of the work item's directory, so it writes each item as a comment above
its case. A phase or a pass that added or changed no such case writes
nothing.

The proofer reaches its own reading of the case before it opens the
statement, and then holds each item against the case at the target. A wait
the item names and the case does not make leaves an act that stands on no
state shown reached, which is a finding of the class above. A statement that
is missing or leaves a case out is no finding of its own, since the round
reads each such case itself. The inspector holds an item against the case it
reads the same way.
