# Grounding: a question for the person is not dropped

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on a step a stage's answer leaves | A refused block fails its stage and the steps that read are kept, so *Scope* leaves that as it is, and H2's step goes the way every step of an answer goes |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on what a stage met outside its work item | A `met:` block that does not read is a step and fails nothing. H2 follows it for the other blocks |
| `docs/aicd.md` *The record blocks*, the item on a field a script reads | A record's block stands outside every other fence behind one of two openers. It is the records' form, shared with the pull request check, so H1 is a reading of answers and the plan's block keeps its form |
| `docs/architecture.md` *License and code from other projects* | It rules on code taken into the tree and forbids GPL and AGPL code. `commonmark` is a dependency under BSD 2-Clause and none of its code is taken in |
| `docs/architecture.md` *Overall layout*, the rules on a subject's module and on a file's length | H1 is a module of its own, and phase 3's cases of `fix-pass` do not go into `apps/desktop/test/chain-command-stages.test.ts` |

## Facts

What produces the symptom:

- The reader of an answer keeps of the record reader's refusals only those of a block it could place, and drops the rest on purpose (`apps/desktop/src/daemon/chain/answers.ts`). A fence it cannot place, an unclosed one and one behind another opener are all in the rest.
- The record reader's walk gives up at the first line it cannot place, and nothing below that line is a block to it (`apps/desktop/src/daemon/markdown-walk.ts`). For a record that is safe, since the refusal is reported. For an answer it is where the loss comes from.
- `executed`: a probe bundled the readers from the branch of #2015's second part as it stood on 2026-12-27 and ran them on 34 texts, each with one well-formed block or a quotation of one. Every place of the issue's table reads 0. **So does a well-formed `asks:` block at the start of its line, in no list and no quote, below a closed `<details>`, below a `<br>` and below a quoted fence.** The issue does not name these three, and an agent that folds a log above its question comes to them.
- `executed`, in the same probe: `asks:` as the first line of a block whose opener is `~~~aicd`, four backticks, or `aicd` with a word after it reads 0, and so does a block whose first line is `question:` or an empty block.
- `fix-pass` takes `open` alone from the recorder of a fix pass and `comments` takes nothing from its own, though both return the questions (`apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/src/daemon/chain-command-comments.ts`). `round` prints them. The daemon's chain reads the questions of all three before it records.
- The `rest` of an answer drops the lines of each `met:` block (`apps/desktop/src/daemon/chain/met-findings.ts`), and each refusal counts in `rest`.

What the plan stands on:

- `executed`: `commonmark` 0.31.2 parsed the same 34 texts. It gave each block of the issue's table as a fenced block with its lines and its opener's line, but for the block inside `<details>` with no empty line, which it gave inside an HTML block, and it gave each quotation inside the longer fence or the comment. A second probe read H1 on 21 texts with it and gave the results of S1, S2, S3 and S5.
- `executed`: `commonmark` 0.31.2 bundled with esbuild is 226 KB, takes 1.3 MB of heap once loaded, and parsed an answer of 490,000 characters in 147 ms, 50,000 opening brackets in 50 ms and 80,000 characters of nested emphasis in 102 ms, on the owner's Mac with other work on it.
- `executed`: `mdast-util-from-markdown` 2.0.2 with `micromark` 4.0.3 gave the same blocks on the same texts, and took 8.4 s on the answer of 490,000 characters and 83 s on the nested emphasis. The daemon would answer nothing meanwhile.
- `executed`: `npm view commonmark@0.31.2 license dependencies` gives BSD-2-Clause, `entities`, `mdurl` and `minimist`; the last serves its command line alone. The app already ships packages under permissive licences other than MIT and Apache-2.0: `sax` under BlueOak-1.0.0 and `argparse` under Python-2.0 come with `electron-updater`.
- The packaged app holds `dist/**` and the packages of `dependencies` (`apps/desktop/src/package/package.ts`). That a package's licence file stays in the package is `unverified`: phase 1 answers it by the build of the packager's file list or by the packager's own rule.
- The daemon's chain and the chain command take an answer's steps through one module, for every role, and both write a step the same way (`apps/desktop/src/daemon/chain/answer-steps.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/chain-command-left.ts`).
- A step that is no step of a finding holds a delegated merge while it stands `left` (`apps/desktop/src/daemon/pull-request-watch.ts`).
- A step in the words of one that stands `left` is not added again, which `docs/architecture.md` states and `apps/desktop/test/stage-outcome.test.ts` holds.
- The role texts tell a role to write a block at the start of a line, in no list and no quote (`apps/desktop/role-bundle/skills/agent-contract/SKILL.md`), and nothing tells it when it did not.
- `apps/desktop/test/chain-command-stages.test.ts` holds 996 lines, under the limit of 1,000 that `scripts/file-sizes.mjs` states and `apps/desktop/test/file-sizes.test.ts` holds.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Report the line and read no more places than today | A question below a closed `<details>` stands in plain text by any reader's eye, and the person is handed raw lines in place of a question the orchestrator could have ruled on | The walk's surrender is what loses the block, and the report alone treats the symptom |
| Widen the hand-written walk, or the scanner of `met:` blocks, to `asks:` and `leaves:` | Each nesting is a rule of our own, and each round finds the next. The scanner took nine rounds | It writes Markdown's grammar a second time, which a parser already holds |
| `mdast-util-from-markdown` | One answer with nested emphasis holds the daemon for more than a minute | The times above |
| `markdown-it` | None met: it gives a block's lines and its fence too | It brings a link recogniser and a renderer this work does not use, and it carries `entities` under BSD 2-Clause as well |
| Use the parser for records too | The pull request check reads the same records in Python with a port of the walk, and the two would part | A record that does not read is refused with its line, so nothing is lost there |
| Fail the stage on an opening that was not read | A crafter that shows a block in `<pre>` loses the build's run, and the person presses again | The step says the same and costs one look |
| Take an opening that was not read as a question for the orchestrator | A `leaves:` line in `<pre>` would be ruled on as a question | What it is cannot be told, since it was not read |
| Read a block behind `>` as a quotation | An agent that writes its question in a quote box loses it, which the issue's table names | The issue asks that it reach the person, and an agent that quotes has two forms that say so |
| Count the lines of the `met:` blocks back into each refusal | Each reader's sentence would need the map, and the next reader forgets it | H3 keeps the count in the text itself |
| Have `fix-pass` and `comments` refuse an answer that asks | The pass's record waits on a ruling it does not need | `round` prints and goes on |
| Read `build-after:` through H1 in place of refusing | The person's taking of an issue out of the block rewrites its line by the record's form, inside a list as well | The form stays one, and the framer is told where to write it |
