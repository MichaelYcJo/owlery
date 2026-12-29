# Closing memo: 1798364830-a-question-for-the-person-is-not-dropped

## Not verified

```aicd
unverified: 1
item: the desktop suite whole, the lint of the repository and the typecheck over phase 1's change
answerer: the broad run: phase 1 ran the test files its record names
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `20a49f81a013`, passed
```

```aicd
unverified: 2
item: the desktop suite whole, the lint of the repository and the typecheck over phase 2's change
answerer: the broad run: phase 2 ran the test files its record names
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `20a49f81a013`, passed
```

```aicd
unverified: 3
item: the desktop suite whole, the lint of the repository and the typecheck over phase 3's change
answerer: the broad run: phase 3 ran the test files its record names
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `20a49f81a013`, passed
```

```aicd
unverified: 4
item: S13 on the real path: a Claude Code session on the branch's role bundle, with a fix pass owed and its answer written, runs fix-pass and rules on the question the call prints or puts it to the person before the next stage
answerer: before the preflight: one session in a scratch repository, bound 20 minutes, by the commands the crafter of phase 3 handed back
state: closed
closure: ran `run.sh` at `745dfc50535748322ab893789e6f8843b5d32d20`: it starts one session of Claude Code (Opus) on the built role bundle in a scratch repository, and both sessions there ended with the result `success`. Three sessions ran on 2026-12-28. The first, before `745dfc505`, put the question to the person only after the broad gate. The two on the bundle of `745dfc505` settled it before the next call of the chain command: one put it to the person and waited, and the one whose run does not stop for questions took the default and wrote it into `frame/questions.md`
```

## Not done

- **A block of a kind the role hands over at another stage**, such as `closes:` in a build's answer, gives nothing, as before the work. `frame/design.md` *Cases left out* defers it to #2006: the stage could act on none of it, and it loses nothing the person was asked.
- **An `asks:` or a `leaves:` block in the answer of a session that belongs to no work item**, a release's proposal or a settle, gives nothing, as before the work. The same table defers it to #2006: no prompt of such a session asks for either block.
- **The time of the scanner of `met:` blocks on a text of openers that never close** grows much faster than the text, as before the work: 100,000 characters took it 18 s in one run and 46 s in another, and it reads every answer before the reader of phase 1 does. The frame leaves that scanner's reading as it is, and its walk (`markdown-walk.ts#walk`) reads the records too. The orchestrator sorts it.
- **An example an agent shows in one of the places that quote nothing**, in lines indented as code, in `<pre>` or in a fence no longer than the block's, is told as a question would be, unless it is a form of `answer-forms.ts#FORMS`, repeated as it stands. The person marks the step taken, and a merge they delegated waits until then. `frame/plan.md` *Alternatives considered* chose this over a lost question.
- **A block whose own lines stand at the left edge under a list's mark or a quote mark is told and not read**, since Markdown ends the list or the quote at its first line. The person acts on it.
- **A question or an action inside a block that never closes is hidden with no word** where its own fence is shorter or of the other character and a later fence of the text's own closes that block. Markdown shows what stands between the two as the first block's text, which H1 of the frame takes for a quotation. Where the unclosed block stands in a list or a quote, or in a paragraph, a bare fence of the text's own below it is taken for its closing line, so a block below that fence is told in place of read, or hidden the same way. An example inside that fence, where the fence is longer than the example's, is read as real. The closing line of a fence of the text's own whose list or quote ended at its opener does the same, and an example in a longer fence below it is read as real.
- **A fence that shows two blocks and is no longer than they are** is closed by the first one's closing fence, as Markdown has it. The first is told. The second is read as the agent's own, so an example there is a question or an action the person gets. The fence's own closing line then opens a fence: a block below it is told in place of read, one of the other character can be hidden with no word, and an example below it can be read as real.
- **A question in a fence without the word `aicd`, or whose opener stands behind other text on its line**, as in ``- [ ] ```aicd``, gives nothing and is not told, as before the work. In the second case a closing line at the left edge opens a block of its own, so a block below it is told, or, in tildes above a later fence of backticks, not seen; before the work it was not read either.
- **A form of the orchestrator's prompts, of a merge pass's or of the prompt of the pass on a failed check, repeated as it stands** is no form of `answer-forms.ts#FORMS`. Its own reader refuses it or takes it, as before the work. In lines indented as code or in `<pre>` it is told as a step. The forms there are those that hand something to the person or close a finding.
- **A very long value of a block that reads**, as a question of 100,000 characters, stands whole in `decisions.md`, as before the work. Only the lines of a block that was not read are cut.
- **The time to write many steps** grows with the square of their count, for the steps of any answer, as before the work: 100 took 0.1 s, 400 took 1.1 s and 1,600 took 19 s on the owner's Mac. An answer now leaves one for each opening it holds that was not read.
- **What a pane's session decides of a question stands in no record**, unless the run does not stop for questions, where the bundle has it write the question into `frame/questions.md`. The next role is not told of it by Owlery, and the person reads it in the pane alone. A review round's questions stood so before the work, and the frame's H4 asks for the printed list alone. The orchestrator sorts it.
