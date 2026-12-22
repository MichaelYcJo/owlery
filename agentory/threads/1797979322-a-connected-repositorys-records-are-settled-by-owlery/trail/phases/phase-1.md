# Phase 1: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

## What this phase found

The frame holds. The commit is made by `apps/desktop/src/daemon/worktree-stands.ts#commitPaths`, and the texts are quoted by `apps/desktop/src/daemon/issue-record.ts#fenced` and `apps/desktop/src/shared/code-span.ts#asCode`, which stood.

What phase 2 calls, in `apps/desktop/src/daemon/decision-carry-checkout.ts`:

- `readCarryDraft(folder, directory, decision)` gives the `CarryDraft` of H2, `blocked` in it. What it throws is the `error` message.
- `checkCarry(folder, { directory, decision, commit })` throws the sentence of A5. Phase 2 calls it before it calls `gh`.
- `writeCarried(folder, carry, issue, bounds)` checks again and then writes and commits. What it throws after an issue was opened is the `unwritten` of H3. It checks again because the checkout can change while `gh` runs.
- None of the three checks the type of what a client sent, nor that the issue's number is a whole number from 1. `readCarryDraft` and `checkCarry` do refuse a `directory` that is no `agentory/threads/<name>`.
- `CarryDraft` stands in `apps/desktop/src/daemon/decision-carry.ts`, since `apps/desktop/src/shared/protocol-carry.ts` is phase 2's to add. Phase 2 moves the type there.

Departures from the frame:

- Two units stand in files that *Scope* item 1 does not name. `apps/desktop/src/daemon/decision-record-text.ts#decisionLines` gives a block's lines, because the module's reader alone knows where a block ends. `apps/desktop/src/daemon/settle-removal.ts#underWaySays` is the settle's own sentence, taken out of `planSettle` so the carry says the same one.
- A5 lists a checkout on no branch before what is under way there. The carry names what is under way first, since a rebase leaves `HEAD` on no branch and "check a branch out" would then be the wrong advice. The grounds are those `worktree-stands.ts#whyNoCommitFrom` states for the same order.

Gaps of the frame filled. The proofer reads each in the diff, and phase 2 builds on each:

- A draft of a decision that is not `reversed` has an empty title and an empty body beside its `blocked`, since a `decided` block holds no reversal to draft from. Phase 3's window meets it.
- `blocked` also holds, and `checkCarry` also throws, four states A5 does not list: the record is absent from the working tree while git was told to skip it, as a sparse checkout leaves it; it is larger than the daemon reads of such a file (`apps/desktop/src/daemon/repository-file.ts`); it cannot be opened; or it holds a byte that is no UTF-8, which a write of its text would change on another line than the state's. Each would otherwise fail after the issue was opened, against the decision of `frame/plan.md` *Alternatives considered* that every refusal the daemon can read before GitHub is read first. The rule of `frame/design.md` *Rule changes* that opens "A person carries a reversed decision" does not list them.
- Where git makes no commit of the change, as under a clean filter that takes the new state out, `writeCarried` puts the record back and says so. `commitPaths` returns there as after a commit, and H3's `unwritten: null` would then be false.
- A failed carry puts back the text that stood in the file and its permissions, and does not check the file out from the commit as the settle does. The settle removes files, and the carry changes one whose text it has just read. The writer of records leaves a file the user alone can read, and drops an execute bit, which git commits as a change, so the carry sets the permissions again after each write.

Choices taken from the `left to the build` row of the words and of the draft's layout:

- The title reads `Take in the reversal of decision <id>: ` and the first 60 characters of the person's message in a code span. The bound keeps a message of backticks alone, whose span is three times its length, under 256 characters. That GitHub bounds a title at 256 is unverified; phase 2 answers it, as `frame/plan.md` *Alternatives considered* gives it.
- The body's parts are the headings `What was decided`, `Its grounds`, `Who decided`, `The person's reversal`, `Where the record stands` and `The block as the record holds it`, each with one fence. The record's path stands in a fence and not in a code span: a directory's name can hold a blank line, which ends the paragraph a span stands in and lets what follows out as markup.

The phase's *Verified by* cell gives the run every file `apps/desktop/scripts/tests-reading.mjs` prints for the changed paths. At `df575d1e5` it printed 376 files, the built-app files among them, because the changed daemon modules are reached from nearly every daemon file. The run here took the test files that import a changed module directly, `apps/desktop/test/file-sizes.test.ts`, `apps/desktop/test/citations.test.ts`, and the readers of a release's settle, without the built-app files. The rest is a row of `gaps.md`.

In the commands below, `<pairs>` stands for the `--replace` pairs of the breaks the sentence before the block names. Each case was seen red against a break of the unit it holds. In `apps/desktop/src/daemon/decision-carry-checkout.ts` the breaks were each guard of the directory's name, the link at the record's path, the status and its path, the change made before GitHub, the bytes that are no UTF-8, the draft's commit, both throws of `checkCarry`, the literal path, the permissions, the state read after the commit, the text and the index put back, and the bounds handed to `commitPaths`:

```
agentic mutate apps/desktop/src/daemon/decision-carry-checkout.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/decision-carry-checkout.test.ts --bail 1" <pairs>
agentic mutate: 17 mutants, 17 red, 0 SURVIVED, 0 with no verdict (109.3s)
```

In `apps/desktop/src/daemon/decision-carry.ts` the breaks, each seen red, were a fence of three backticks, the path in a code span, a title's span of one backtick, the title's cut and its bound, each part of the draft that can be absent and each blocking state:

```
agentic mutate apps/desktop/src/daemon/decision-carry.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/decision-carry.test.ts --bail 1" --timeout 0 <pairs>
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (246.5s)
```

The commit's subject is held by the first case of "the carry's commit" in `apps/desktop/test/decision-carry-checkout.test.ts`, seen red with the subject's words changed:

```
agentic mutate apps/desktop/src/daemon/decision-carry.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/decision-carry-checkout.test.ts --bail 1" --replace 'chore: carry a reversed' 'chore: carry the reversed'
red: the cases failed against the mutation (exit 1) (8.3s)
```

H1's field was seen red with the field taken off a reversed decision's row and with one put on an open question's:

```
agentic mutate apps/desktop/src/daemon/settle.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/settle.test.ts test/settle-removal.test.ts --bail 1" <pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.0s)
```

The seam in `apps/desktop/src/daemon/settle-removal.ts`, the call of `underWaySays` in `planSettle`, and `decisionLines` without the block's opener, were each seen red in a run of one pair:

```
agentic mutate apps/desktop/src/daemon/settle-removal.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/settle-removal.test.ts --bail 1" <pairs>
red: the cases failed against the mutation (exit 1) (12.9s)
```

```
agentic mutate apps/desktop/src/daemon/decision-record-text.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/decision-record-text.test.ts --bail 1" <pairs>
red: the cases failed against the mutation (exit 1) (4.4s)
```
