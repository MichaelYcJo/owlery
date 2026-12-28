# Phase 1: 1798364830-a-question-for-the-person-is-not-dropped

## What this phase found

### What phase 2 reads

`apps/desktop/src/daemon/chain/answer-blocks.ts` exports:

- `answerBlocks(answer: string): AnswerBlock[]`, every block of a text in its order, whatever its kind. `AnswerBlock` is `{ line: number; lines: string[] }`: the opener's 1-based line in the text, and the lines under it without the marks of the list and the quote around them. An empty block has no lines, and a block of no kind, such as one that opens with `Asks:`, is given as any other. So a block S6 names is one of these that no reader takes. It takes any text, so it reads a plan for S11 too.
- `blocksOpening(answer: string, kind: Kind)`, the blocks whose first line opens as the kind does, each as `{ opens, got }`: that first line, and the block or its refusal.

`record-blocks.ts#blockOf(content, opener, kinds)` reads one block's lines as one of the kinds, by the opener's line. It is the check `read` ran on a record's block, and a record's block still goes through it. `chain/answers.ts#blocksRead`, now exported, gives the blocks of one kind beside a sentence for each refusal, and `blocksOf` throws the first.

The module gives no opening that was not read. The parser's nodes that hold one are the ones `collect` passes over: a closed fence that is no block, an indented code block, and an HTML block of the kinds that hold their text as written. A line stands there cut as `cut` leaves it, and of empty lines one after another the first alone is there, so H2's lines are taken from the answer by their number.

The table of the kinds Owlery reads in each role's answer still stands in `chain/met-findings.ts#handsOver`.

### Departures from the frame

- **The text below an HTML block's first line is read in place, together with what follows it, and not to the end of the HTML block alone, as H1 has it.** An HTML block that opens with `<details>` ends at the first empty line. Read by itself, a longer fence or a comment in it that holds an empty line never closes, and the block it quotes was read as a question. S3 asks for a quotation below a `<details>`. In place, both close where the answer closes them. The one text that reads otherwise is a fence left open inside HTML: it now reaches the next closer below the HTML, and a block between the two is an opening of S5's third place. Judged against S3 and the third row of *Alternatives considered* in `frame/plan.md`.

### Gaps of the frame filled

Phase 2's builder and the round read each.

- **Which HTML holds its text as written.** H1 names `<pre>`. The specification's kinds of an HTML block that end at a closer of their own are taken so, but for the comment: `<script>`, `<pre>`, `<style>` and `<textarea>`, a processing instruction, a declaration and CDATA.
- **A comment that opens at the end of a line of HTML**, as `<summary>An example</summary> <!--`, and closes below is a quotation as one at the start of a line is.
- **The empty lines at the end of a block that never closes are none of its lines.** Without that, S1's block at an answer's end was refused for a blank line wherever the answer ends in one.
- **A line's leading marks are read to 100 characters and a fence's run to 100, of empty lines one after another the first alone is read, and no inline mark is read.** The package alone took 19 s on a line of 100,000 characters of list marks, 38 s on a deep list above as many empty lines, and more than 15 s on 500,000 characters of links that never close. A block in a list nested deeper than 100 characters still reads.
- **A merge pass's answer that holds a `no-merge:` block that reads and one that does not** gives the reason that reads.

### Choices the plan left to the build

- The parser's lines reach the kinds' own check through `record-blocks.ts#blockOf`, and the names are those above. Judged against `docs/architecture.md`'s rule that a fact has one home: the refusals keep one text.
- The parser's types are declared in `apps/desktop/src/daemon/chain/commonmark.d.ts`. It names what the module takes of the package's inside, `blocks`, `lineNumber` and `inlineParser`, which its documentation does not promise and which stand under an exact version.
- No statement of R1 or R2 outside the searches was found.

### The package

`commonmark` 0.31.2 with `entities` 3.0.1, `mdurl` 1.0.1 and `minimist` 1.2.8 are the four packages the install added. It ships no types. `node build.mjs` puts it into `dist/daemon.js` and `dist/chain.js` and into no other script. `pnpm run package` copies the folder of each of the four into the app with its `LICENSE`, since they stand under `dependencies`, and `pnpm run package:verify` ended with 0 on that `.dmg`. No check of the repository reads a licence.

### What was read before still reads

The old and the new reader over the 256 Markdown files of `agentory/`, `docs/`, `apps/desktop/role-bundle/` and the cases' fixtures, for each kind of block, gave the same blocks and the same refusals but at three places, each an example in a rule text and none in a record:

- `apps/desktop/role-bundle/agents/crafter.md`, line 222: the example of a `leaves:` block, which stands in a list, now reads.
- `apps/desktop/role-bundle/templates/records/sdd-gaps.md`, lines 11 and 18: the template's rows, below a line that opens with `<`, are now found, and refused for their placeholders.
- `apps/desktop/role-bundle/templates/records/sdd-plan.md`, line 35: the template's `build-after: none`, below such a line, now reads.

Over the 3,621 versions of a record under `agentory/threads/` that a commit of the build's clone holds, they gave no difference.

### The time of a reading (S10)

`answerBlocks` in Electron's Node on the owner's Mac, on 2026-12-28, over 81 shapes of hostile text: an answer of prose of 500,000 characters took 15 ms and one of blocks alone 40 ms. The worst was 194 nested lists that each open a fence which never closes: 0.74 s at 500,000 characters, and at 5,000,000 between 7 s and 14 s in three runs, by what else ran on the machine. The scanner of `met:` blocks, which reads every answer first and which this work leaves, is not held so: 100,000 characters of openers that never close took it 18 s in one run and 46 s in another, and each doubling of the text took about three times as long.

### The real path

The built `dist/chain.js` with Electron's Node, in a scratch repository on a branch with one commit: `start`, `owed`, then `round` with an answer that holds a quoted question in a comment, a `met:` block, a question in a numbered list and an action below a closed `<details>`. With the action's `how:` line left empty, `round` ended with 1, committed nothing and named line 35, the line of the file. With it filled, `round` printed the one question under `asks` with its option, and "Publish the page." first under `left`. The commit it named holds that step in `decisions.md`.

### The cases shown able to fail

Each command ran in `apps/desktop`. The new cases of the four files below were seen red on the readers before the change, 27 of them. Three cases of long texts were left out of that run, since the old reader does not end on them.

```
agentic red --from eedd6dbd7 --tests "node scripts/test-in-electron.mjs test/answer-blocks.test.ts test/answer-steps.test.ts test/put-off-costs.test.ts test/met-findings.test.ts -t '^(?!.*(more list marks|long run of spaces|more fences)).*$'" src/daemon/chain/answers.ts src/daemon/chain/put-off-costs.ts src/daemon/chain/met-findings.ts
agentic red: red (exit 1 with the paths as eedd6dbd7 holds them, exit 0 at HEAD a76405eff; 0 of 3 paths did not stand at eedd6dbd7, and 0 files of HEAD's were taken out; 9.6s)
```

The cases of S3, and those of S2 that read at the base, pass on the old readers. They were seen red with the rule each names broken. The breaks of `answer-blocks.ts`, in the order of the command: a comment that never closes not read again, a comment in a list read again though it closes, the empty lines at a block's end kept, a fence never closed not read again, a closed fence read again, the numbers of the lines, those of a text read again, and a word in capitals. The second command breaks a tag's open comment that never closes, and the run of empty lines.

```
agentic mutate src/daemon/chain/answer-blocks.ts --replace 'if (node._htmlBlockType === 2 && !literal.includes(COMMENT_END) && last > first) collect(' 'if (false) collect(' --replace 'node._htmlBlockType === 2 && !literal.includes(COMMENT_END) && last' 'node._htmlBlockType === 2 && last' --replace 'while (!closed && content.at(-1)?.trim() === "") content.pop();' '' --replace '} else if (!closed && content.length > 0) collect(content, numbers.slice(first, last), found);' '}' --replace '} else if (!closed && content.length > 0) collect(' '} else if (content.length > 0) collect(' --replace 'numbers.push(index + 1);' 'numbers.push(numbers.length + 1);' --replace 'collect(content, numbers.slice(first, last), found)' 'collect(content, numbers.slice(first - 1, last), found)' --replace '[0] ?? "").toLowerCase()' '[0] ?? "")' --tests "node scripts/test-in-electron.mjs test/answer-blocks.test.ts test/answer-steps.test.ts --bail 1"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (35.9s)
```

```
agentic mutate src/daemon/chain/answer-blocks.ts --timeout 200 --replace 'if (type >= 6 && ends && leavesOpen' 'if (type >= 6 && leavesOpen' --replace 'if (blank && was) continue;' '' --tests "node scripts/test-in-electron.mjs test/answer-blocks.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (88.2s)
```

Four more breaks leave the reading of a long text without an end, so each run was ended at its bound with no verdict: the cuts of the marks and of the fence's run, the closer of the other character taken for a fence's own, and the inline marks read.

The seams: the empty lines of `met-findings.ts`, the reasons of `merge-pass-stages.ts`, the check that `record-blocks.ts#read` hands on, and `put-off-costs.ts`'s call.

```
agentic mutate src/daemon/chain/met-findings.ts --replace '/[\r\n]*$/u.exec(each)?.[0] ?? ""' '"\n"' --replace 'rest.push(...raw.slice(at, next).map(' 'rest.push(...raw.slice(at, next - 1).map(' --tests "node scripts/test-in-electron.mjs test/answer-steps.test.ts test/met-findings.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.7s)
```

```
agentic mutate src/daemon/merge-pass-stages.ts --timeout 2400 --replace 'return refused === undefined ? "" :' 'return refused !== undefined || refused === undefined ? "" :' --replace 'const because = noMergeSays(answer);' 'const because = "";' --tests "node scripts/test-in-electron.mjs test/merge-record.test.ts test/merge-pass-stages.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (1041.4s)
```

```
agentic mutate src/daemon/record-blocks.ts --replace 'blockOf(lines.slice(first + 1, last), first + 1, kinds)' 'blockOf(lines.slice(first + 1, last), first, kinds)' --replace 'end: opener + content.length + 1' 'end: opener + content.length' --replace 'const number = opener + 1 + index;' 'const number = opener + index;' --tests "node scripts/test-in-electron.mjs test/answer-blocks.test.ts test/answer-steps.test.ts test/met-findings.test.ts test/chain-answers.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (10.5s)
```

```
agentic mutate src/daemon/chain/put-off-costs.ts --replace 'blocksRead(answer, SETTLEMENT_BLOCK, "its costs")' '{ blocks: [] as Block[] }' --tests "node scripts/test-in-electron.mjs test/put-off-costs.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (5.1s)
```

### The runs

Each of these ran on the tree of `69b8d3ea2`, the phase's last commit of code, in `apps/desktop` where it is the app's.

- `node scripts/test-in-electron.mjs` with the 118 files listed below ended with 0: 1,869 cases passed, and `role-session-resume.test.ts` was skipped whole, with its one case.
- `OWLERY_BACKGROUND=1 pnpm run test:app` ended with 0: 627 cases passed, and 13 files with their 22 cases were skipped, which run where a variable asks for them.
- `pnpm run typecheck`, `node scripts/documents-check.mjs` and `node scripts/file-sizes.mjs` ended with 0.
- The run on the real path above was taken on that tree. `package` and `package:verify` ran on the working tree before `04d285a6e`, which holds the same packages.

`tests-reading.mjs` prints 593 files for the phase's paths, since nearly each file of the suite reads `package.json`, and 422 without it. Of those the run took the ones outside the layer `app` whose text names a changed reader, its refusal, the form of an answer's block or an answer with one, and beside them the files that read the whole tree or the package. The files, each `apps/desktop/test/<name>.test.ts`: `added-sentences`, `agenticseal-changes`, `answer-blocks`, `answer-steps`, `branch-record`, `budget-hold`, `build-stages`, `came-back`, `case-candidates`, `chain-answers`, `chain-build-cut`, `chain-command-inspection-reads`, `chain-command-left`, `chain-command-memo`, `chain-command-ruling`, `chain-command-setup`, `chain-command-shared-commits`, `chain-command-stages`, `chain-command`, `chain-failed-gate`, `chain-failed-questions`, `chain-failed-steps`, `chain-frame`, `chain-gate-failures`, `chain-gate`, `chain-handover-cut`, `chain-handover`, `chain-inspection`, `chain-judgment-cut`, `chain-judgments`, `chain-merge-cut`, `chain-merged-meanwhile`, `chain-met-findings`, `chain-no-request`, `chain-odd-base`, `chain-orchestrator`, `chain-planted-gitlinks`, `chain-prompts`, `chain-pull-request`, `chain-role-signing`, `chain-route-left`, `chain-routing`, `chain-run-files`, `chain-settlement`, `chain-stage-cut-worktree`, `chain-stage-cut`, `chain-stage-questions`, `chain-standing`, `chain-start-stopped`, `chain-usage-hold`, `citations`, `closing-memo`, `comment-batch`, `comment-stages`, `cut-commit`, `cut-files-merge`, `daemon-creation-issues`, `daemon-files-starts`, `daemon-files`, `daemon-merge-pass-left`, `daemon-merge-pass`, `daemon-new-inspection`, `daemon-reads-records`, `daemon-release-proposal`, `daemon-repositories-records-place`, `decision-carry`, `disk-hold`, `documents-check`, `file-sizes`, `finding-step`, `gate-checks`, `gate-failure-pass`, `gate-failure-record`, `gate-failure-stages`, `gate-folders-left`, `gate-stage`, `gh-stand-in`, `import-closure`, `inspection-records`, `issue-record`, `judgment-records`, `kept-findings`, `layers`, `left-steps`, `limits`, `loose-records`, `markdown-walk`, `memo-hold`, `merge-pass-stages`, `merge-record`, `merged-rounds`, `met-findings`, `package`, `pr-check-shared-commits`, `prerequisites-record`, `put-off-costs`, `record-blocks-text`, `record-blocks`, `record-closes`, `release-number`, `release-opening-proposal`, `release-proposal`, `role-bundle-findings`, `role-bundle-frame`, `role-bundle-review`, `role-bundle-texts`, `role-session-resume`, `round-commits`, `screenshot-command`, `should-weighing`, `slowed-process`, `stage-outcome`, `stage-questions`, `stage-records`, `tests-reading`, `view-machine`, `view-records`, `view-release-proposal`.

Cases that drive another program: none in

- `apps/desktop/test/answer-blocks.test.ts`, whose cases read texts with the module's functions
- `apps/desktop/test/answer-steps.test.ts`, whose changed case reads an answer with the readers of a stage's answer
- `apps/desktop/test/met-findings.test.ts`, whose changed case reads a text
- `apps/desktop/test/put-off-costs.test.ts`, whose changed case reads an answer
- `apps/desktop/test/merge-record.test.ts`, whose changed cases read an answer with the merge pass's reader of a reason
