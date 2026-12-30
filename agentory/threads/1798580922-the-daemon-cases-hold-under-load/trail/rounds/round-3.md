# Review round 3: 1798580922-the-daemon-cases-hold-under-load

```aicd
target: d265f39e8a0a9667043e8a36468cc1cb740d597b against origin/release/next
```

This round reads the work item's second pull request, phases 3 and 4, for #1670 and #1644. The base stood at 43a972a84. The findings of rounds 1 and 2 were closed in the first pull request and round 2's is named below, since no later record names it.

## Findings

### 1. The same case over the pane's chain command still fails with a first line that stops before what the record says of the process

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-command-stages.test.ts:546`, `agentory/threads/1798580922-the-daemon-cases-hold-under-load/changelog.md:31`
evidence: executed `node scripts/test-in-electron.mjs` over `test/chain-gate.test.ts` and `test/chain-command-stages.test.ts` with `-t "a child the command.s program left running names"`, with the word "left" of `apps/desktop/src/daemon/gate-leftovers.ts:396` replaced
```

Why it matters: two cases hold that the committed record names the child a check left running. One runs the daemon's gate (`chain-gate.test.ts:591`), the other the gate a pane's chain command runs (`chain-command-stages.test.ts:531`). They held the record by the same assertion. The build changed the first, so its failure opens with the whole sentence, and left the second as it was.

With the sentence reworded in the app, the first case's failure opened with "Once its command had ended, the run below kept 1 process running: …, not ended: nothing shows that the run started it)." The second's opened with "expected '# Broad gate: 1795388700-greet\n\nOnc…' to match /\n\nOnce its command had ended, t…". That is the loss F12 of `frame/grounding.md` describes, where what the record said of the child was not kept.

`changelog.md` says that the first line holds the sentence "where the test of a process that a check leaves running fails". That is true of one of the two tests. The change below makes the sentence true, and it takes the file from 995 lines to 998, under the limit of 1000.

```ts
    // The paragraph directly above the run block is compared by itself and stands in the failure's first line whole, as in `chain-gate.test.ts`.
    const paragraphs = git(on.repo, "show", `HEAD:${DIRECTORY}/trail/gate.md`).split("\n\n");
    const says = paragraphs[paragraphs.findIndex((paragraph) => paragraph.startsWith("```aicd\nrun: ")) - 1];
    expect(says, says).toMatch(new RegExp(`^${named}[0-9:-]+, [0-9:.]+ of CPU, not ended: (?:nothing shows that the run started it|it belongs to a run that still runs)\\)\\.$`, "u"));
```

```aicd
verdict: fixed 76ba0bf8b
answer: The pane's case compares the paragraph above the run block by itself, with the record's text, so its failure opens with the whole sentence.
```

### 2. The rule on removing a folder says that the removal throws where a process wrote into the folder, and it throws only where such a write kept the folder from going

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:94`, `docs/testing.ko.md:94`, `apps/desktop/test/remove-folder.ts:47`
evidence: executed a probe that writes a line into a file that stood and makes a new file in a folder the removal had not reached, both during `removeFolder`, and `git grep -n -E 'wrote into the folder|wrote into it during|폴더에 썼으면' -- docs apps/desktop/test`
```

Why it matters: both editions now say "where a process wrote into the folder during the removal it throws". In the probe both writes came during the removal, the folder went, and nothing was thrown. Only `ENOTEMPTY` makes the helper throw. So a person or an agent who reads the rule takes a removal that passed for a sign that no process was left writing, which is what the rule asks a case to make sure of. The sentence before this change spoke of a file that came into the folder. The new words widen it to each write, and a write into a file that stood seldom stops a removal.

The search printed the two documents, the doc comment of `removeFolder` and the error's own words with the cases that quote them. The error's words are right, since it is thrown only at `ENOTEMPTY`. The search is a sample: a statement in other words escapes it.

In `docs/testing.md`, in place of "lists a folder's paths, removes the folder with one `rmSync`, and where a process wrote … no second try hides it.":

```markdown
`apps/desktop/test/remove-folder.ts#removeFolder` lists a folder's paths and removes the folder with one `rmSync`. Where something a process wrote during the removal keeps the folder from going, it throws, naming each path that stands after the removal and came into the folder or was written during it, or saying that nothing written stands any more. So the failure shows a writer the case did not wait for, and no second try hides it. A write that the removal still took raises nothing, so a removal that passed does not show that no process was left writing.
```

In `docs/testing.ko.md`, in place of the sentences from "`apps/desktop/test/remove-folder.ts#removeFolder`는" to the end of the paragraph:

```markdown
`apps/desktop/test/remove-folder.ts#removeFolder`는 폴더의 경로를 적어 두고 `rmSync` 한 번으로 폴더를 지웁니다. 지우는 사이에 어떤 프로세스가 쓴 것 때문에 폴더가 지워지지 않으면, 지운 뒤에 남은 경로 가운데 그사이 들어왔거나 쓰인 것을 하나하나 짚으며 예외를 던지고, 쓰인 것이 하나도 남지 않았으면 그렇다고 말합니다. 그래서 실패는 테스트가 기다리지 않은 쓰기 주체가 있었음을 보이고, 두 번째 시도가 그것을 덮지 않습니다. 지우기가 함께 지운 쓰기는 아무 예외도 내지 않으므로, 지우기가 통과했다고 해서 쓰는 프로세스가 없었다는 뜻은 아닙니다.
```

In the doc comment of `removeFolder`:

```ts
 * `remove` a case gives in its place. Where something a process wrote during
 * the removal keeps the folder from going (`ENOTEMPTY`), it throws an error
 * and leaves what stands. A write the removal still took raises nothing. The
```

```aicd
verdict: fixed 76ba0bf8b
answer: Both editions and the doc comment take the record's text.
```

### 3. The changelog says that no test got a second try, and two lines later that three files ask git again

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798580922-the-daemon-cases-hold-under-load/changelog.md:28`, `agentory/threads/1798580922-the-daemon-cases-hold-under-load/changelog.md:30`
evidence: read `apps/desktop/test/worktrees-listed.ts:16`, `apps/desktop/test/ready-keeper.ts:169`, `apps/desktop/test/daemon-ready-worktree.test.ts:44`
```

Why it matters: the release note takes this text. "No test got a longer limit or a second try" stands beside "They now ask again after two of the three such failures seen so far", and the second is what the code does: a poll whose list git could not give reads again, where before that failure ended the case. What holds is that no limit moved and no failed test is run again. The count "two of the three" is true of the target. It is false once this branch takes the helper with git's third wording, so the words below hold in both states.

```markdown
No test got a longer limit, and none that failed is run again.

- **Five test files wait for what they read.** `daemon-accounts.test.ts` could read an added account before the daemon had sent it. `daemon-ready-worktree.test.ts`, `ready-worktree.test.ts` and `ready-worktree-ports.test.ts` could fail where git was making or removing a worktree while they asked it for the list. Where git's error is one the helper `worktrees-listed.ts` knows for that moment, they now read the list again. Any other error still fails the test. `daemon-record-reads-pane.test.ts` gave itself a tenth of a second to read a session at work, and now keeps that session at work until it has read it.
```

```aicd
verdict: fixed 76ba0bf8b
answer: The changelog takes the record's text, which holds with git's third wording too.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: a listing that fails prints its error alone, on one line, before any other, and exits with 1 (`apps/desktop/scripts/tests-reading.mjs:239`). The round ran it with a computed `import()` added to `remove-folder.ts` and a path that names nothing beside it. The one line named the module and said how to mark the import. The case at `apps/desktop/test/tests-reading.test.ts:337` holds both kinds of failure and the path that names nothing.

What matched: #1670 is answered in each case its words cover. A run whose first reading misses the process is kept with its memory: with the first reading dropped on purpose, the case #1670 names passed on the target's module and failed on the base's. It passed with each reading 2 s late. A reading that finds the process with no memory, or that fails, leaves the next one to come (`heavy-runs.ts:128` to `:143`). A run that ends before any reading found it says "not read", which the frame defers and the changelog names.

What matched: #1644 is answered. What the case waited on is named from a run in `trail/phases/phase-4.md`: the lists the daemon sends after its answer `done` (`daemon-accounts.ts:269`). `daemon-made-accounts.test.ts` may stay unchanged against the issue. The issue names a case of `daemon-accounts.test.ts` alone, and in the other file the word that a sign-in ended is sent on the same socket after the lists that hold the account (`daemon-accounts.ts:344`), so each read stands behind its sign. Both files passed with the CLI's answer 2 s late.

What matched: what worked before still works. The readings add nothing a run waits on.
- Cost: six readings more for a run of any length, one at a time, since each pause starts after the reading before it has ended. `ps` took 27 ms at the median and 81 ms at most at a load of 50, with 590 processes, and the sum over the largest tree there is took 1.4 ms.
- A `ps` that hangs ends the early readings, and the readings of every five seconds go on as at the base.
- A run that ends between two readings clears both timers, a reading under way then starts none, and the timers hold no process open. A daemon that stops ends its runs first, and what is left ends with it.
- Only the command's process and what descends from it is counted, as at the base.

What matched: each place that shows a memory was read. `memoryWords` has five callers, all in `apps/desktop/src/shared/machine.ts`. Four name the machine's own memory or the 16 GB of the proposal, which are far over 1 GB. The fifth is the line under "What ran". It reads "less than 1 MB", "999 MB", "1023 MB" and "1 GB" across the bound, and "not read" for null, and a screen reader is given that text and no other. A stored 0 would read "less than 1 MB", and no reading keeps a 0.

What matched: the tests protect the change, and no changed case holds less. The lists of an account sent before the account is added failed `daemon-accounts.test.ts` at the wait's bound. A failed `ps` that ends the readings failed `heavy-run-memory.test.ts`. The record's sentence reworded failed both cases of finding 1. In `chain-gate.test.ts` the paragraph is taken from directly above the run block and matched whole, which is what the expression before it held. A list that git can never give runs a poll to its bound, which names it, and an error of other words is thrown at once.

What matched: `remove-folder.ts` hides no first error and names no path at rest. An error other than `ENOTEMPTY` passes as it came, and the error it words keeps the first as its `cause`. A folder that cannot be read threw before this change too, since the paths were read then as well. Over 20,200 paths the reading of the marks took 0.26 to 0.29 s beside 0.20 to 0.23 s for the listing alone and 2.5 s for the removal. No call hands the helper a second argument by accident. No test file replaces `lstatSync`: those that replace parts of `node:fs` keep the rest.

`apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `paired`: `chain-command-stages.test.ts:531` beside `chain-gate.test.ts:591`. Both stand. The first runs the check in a pane's command (`chain-command-stages.ts:688`) and the second in the daemon (`daemon-gate.ts:486`), and each hands the paragraph to the record itself, so a break of one leaves the other green.

One subject: `apps/desktop/test/chain-gate.test.ts` holds the broad gate of a work item's chain and nothing else, and grew by three lines.

Cases that drive another program:
- `apps/desktop/test/daemon-accounts.test.ts` "names an account handed over by the email": each read of an added account, at lines 376, 377, 378, 384 and 389, stands on the lists that hold it having come, shown reached by the wait in the same line; the reads of the refusals and of the CLI's calls stand on the daemon's answers, shown reached by `request`
- `apps/desktop/test/daemon-ready-worktree.test.ts` "is kept once a client turns keeping on": the read at line 104 stands on git having removed the ready worktree, shown reached by the poll at line 103
- `apps/desktop/test/daemon-ready-worktree.test.ts` "makes the ready worktree again at a plan": the read at line 123 stands on the same, shown reached by the poll at line 122
- `apps/desktop/test/daemon-ready-worktree.test.ts` "removes at its start a ready worktree": the read of its folder stands on git having dropped it, shown reached by the poll at line 162, since git removes the folder before its record
- `apps/desktop/test/daemon-ready-worktree.test.ts` "makes the creation's worktree as before": the read at line 234 stands on the new ready worktree standing and the old one's record gone, shown reached by the waits at lines 232 and 233
- `apps/desktop/test/ready-worktree.test.ts` "fails where the command exits with another code" and "fails where an included path cannot be copied": the reads after the removal stand on git having removed the worktree, shown reached by the polls at lines 87 and 222
- `apps/desktop/test/ready-worktree-ports.test.ts` "is held while git makes the worktree": the read of the ports stands on git being inside the making, whose hook the case holds, shown reached by the poll at line 58
- `apps/desktop/test/daemon-record-reads-pane.test.ts` "writes a decision into the record": the reads of the lists stand on the other session being at work, which the case ends itself, and on the lists of the hello having come, shown reached by `listsRead` at line 31; the start of the session sends no lists of its own (`daemon-role-sessions.ts:746`)
- `apps/desktop/test/chain-gate.test.ts` "runs the command with `TMPDIR`": the reads of the child and of the record stand on the chain at rest, shown reached by the wait on `rested`
- `apps/desktop/test/remove-folder.test.ts` "throws once where a second process writes files": the removal stands on the writer having begun, shown reached by the wait for its first file
- `apps/desktop/test/ready-setup-run-pty.test.ts` "ends the shell and the job it leads": the read of the kept run stands on the run's end, shown reached by the awaited run
- none in `apps/desktop/test/heavy-run-memory.test.ts`: `watchMemory` over a stand-in for `ps` and a clock of the case's own; `apps/desktop/test/view-machine.test.ts`: a function of values; `apps/desktop/test/worktrees-listed.test.ts`: git's list over files the case writes, and stand-ins that throw git's words; `apps/desktop/test/worktrees-listed.ts`, `apps/desktop/test/ready-keeper.ts`: one reading of git's list, with no wait; `apps/desktop/test/remove-folder.ts`: one removal, with no wait

## Nits

| What differs | Location |
|---|---|
| The row "The pause between two readings that found nothing" grounds its choice on repeats that stop at the first reading that finds the process. The early readings go on after it, as the `chosen` row above says. Read it as "The pauses between a run's first readings" | `agentory/threads/1798580922-the-daemon-cases-hold-under-load/frame/plan.md` *Alternatives considered* |
| H3 gives two cases of a peak that is null. The tree has two more: every reading failed, and the connection of a pane's runner closed before it said how its command ended (`apps/desktop/src/daemon/turn-socket.ts:345`), which `heavy-run.test.ts` holds | `agentory/threads/1798580922-the-daemon-cases-hold-under-load/frame/design.md` *Data & interfaces* |
| Both rows of *Removes*, and the row of *Operational impact* on phase 1, speak of the first pull request, #2183. The body of this pull request copies them, so each needs the words "in #2183" | `agentory/threads/1798580922-the-daemon-cases-hold-under-load/frame/design.md` *Removes*, `agentory/threads/1798580922-the-daemon-cases-hold-under-load/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the built-app files and the typecheck over the two phases | `gaps.md` *Not verified*, rows 4 to 6 | the orchestrator, from the first broad gate of this pull request |
| `worktrees-listed.ts` with git's third wording, which was not at the target | `apps/desktop/test/worktrees-listed.ts:13` | the orchestrator, once this branch takes the two files again. The last item of *Not done* in `gaps.md` is false from then on |

## Probes

`<scratch>` is the round's folder outside the repository. The runs stood in a clone there, in one turn of the launcher: a probe file, and a script it started that wrote one break at a time, ran the named cases and put the file back.

| Command | Result |
|---|---|
| `heavy-run-memory`, `view-machine`, `remove-folder`, `worktrees-listed` and `daemon-record-reads-pane`, unbroken | 42 cases passed |
| `heavy-runs.ts` with its first reading dropped, over `ready-setup-run-pty.test.ts` with `-t "past its bound"` | `at the base:` failed, the kept run has no number for its peak memory; `at the target:` passed |
| `heavy-runs.ts` with each `ps` 2 s late, over the same case and "keeps one line for the run" of `heavy-run.test.ts` | Both passed |
| `heavy-runs.ts` with a failed `ps` ending the early readings, over `heavy-run-memory.test.ts` | "go on within the first five seconds while none has found the process" failed |
| `gate-leftovers.ts` with "left" worded "kept", over the two cases of a child left running | Both failed, with the first lines finding 1 quotes. Both passed unbroken |
| `daemon-accounts.ts` sending the accounts before it adds the handed folder, over "names an account handed over by the email" | Failed as its wait ran out |
| `daemon-accounts.ts` with the CLI's answer on the login 2 s late, over `daemon-accounts.test.ts` and `daemon-made-accounts.test.ts` | Both files passed |
| `removeFolder` with a line written into a file that stood and a new file made in a folder not yet reached, both during the removal | No error, and the folder was gone |
| `removeFolder` over 20,200 paths, its reading of the marks alone, twice, and then whole | 264 and 289 ms; a listing alone 234 and 200 ms; the whole removal 2,450 ms |
| `watchMemory` over four commands of the machine's shell | 0.05 s: one reading, 1 MB. 0.3 s: two readings, 1 MB. 2 s with 300 MB made and copied: five readings, 489 MB. 1 s with 200 processes: four readings, 227 MB |
| `node apps/desktop/scripts/tests-reading.mjs docs/design.md no/such/path`, with a computed `import()` in `remove-folder.ts` | Exit code 1, and the sentence that names the module is the one line printed |
| 30 readings of `/bin/ps -axo pid=,ppid=,rss=` at a load of 50 | 27 ms at the median, 81 ms at most |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | One file, `chain-gate.test.ts`, 842 lines after 839 |
