# Implementation Plan: a question for the person is not dropped

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| An answer is read with a CommonMark parser, and the records keep their own reader | An answer's blocks are read by two readers in one place, a proofer's answer, whose record part stays strict | chosen: what hides a block is the records' walk, which gives up at the first line it cannot place. The parser places each line, so the question below a closed `<details>` reads too |
| The parser is `commonmark`, pinned at an exact version among the app's `dependencies` | A defect of the package is mended by its own release | chosen: it gives each fence with its lines and its place, it is the specification's own implementation, and it parsed the longest answer tried in 147 ms |
| A comment that closes, and a closed fence that is longer than the block's or of the other character, are the two quotations | An agent that shows a block in a list or a quote box asks a question by it | chosen: a fence no longer than the one inside it does not hold it in Markdown, so whoever means to show a block needs one of the two. The scanner of `met:` blocks tells a quotation the same way |
| An opening that was not read is a step for the person and fails nothing | The stage goes on by its default, and the person reads the question later, before the merge | chosen: failing would throw a finished run away over text that may be an example, and the step keeps a delegated merge waiting until it is read |
| A block that is found and does not read fails its stage, in a list as in plain text | A question that lacks its grounds costs the run | chosen: #2021 decided it for `leaves:` and `asks:`, and one form read two ways by its place would surprise the agent |
| A record's block in an answer is passed over, but for a question's and a step's | An agent that writes a decision's block in its answer hears nothing | chosen: those kinds ask nothing of the person, and a copy of a record is no fault |
| The scanner of `met:` blocks stays | Two readings of one answer, which agree on what a quotation is | chosen: it drops nothing, it has its own rule for a block it cannot read, and this work changes it in the lines it leaves behind alone |
| The plan's `build-after:` block keeps its form, and one its reader passes by is refused | A plan already committed with such a block stops its chain at the build | chosen: today the build starts without the work it reads, and nobody is told. The sentence names the line, and one commit mends it |
| `fix-pass` and `comments` print the questions and record the pass | A session that drops what a call prints loses the question | chosen: `round` does the same, and one instruction serves the three |
| How a block's lines from the parser reach the kinds' own check | Another way costs phase 2 one read | left to the build: phase 2 stands on what phase 1 takes and reads it in `trail/phases/phase-1.md` under `## What this phase found` |
| The names of the units of `apps/desktop/src/daemon/chain/answer-blocks.ts` | As above | left to the build: phase 2 stands on them and reads them in `trail/phases/phase-1.md` under `## What this phase found` |
| Where the table of the kinds Owlery reads in each role's answer stands, which the scanner of `met:` blocks holds today without the plain word that a role's questions are not taken | Two tables part when a kind is added | left to the build: no reader outside the daemon's modules breaks on its place, as long as one table serves both |
| The words of H2's step beyond what H2 states | Another wording names the same line | left to the build: a person reads what H2 states in either wording, and no program matches the text |
| The declaration of the parser's types | None | left to the build: only the typecheck reads it |
| A further statement of R1 to R4 that the searches do not print, outside `docs/` | A comment goes on saying the old fact | left to the build: the proofer's round reads what the build took in the phase's record, `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

One pull request carries the three. Phase 3 stands on nothing of the others and could merge alone for #2079.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A question or an action reaches the person wherever Markdown shows its block, and a refusal names the line of the answer. *Scope* items 1, 3 and 4; S1 to S4 and S8 to S10; H1 and H3; R1 and R2; the third row of *Removes*. Holds the first *Done when* item of #2059 for each place of its table, and the second | `pnpm --filter @owlery/desktop run typecheck`; `node scripts/documents-check.mjs`; in `apps/desktop`, `node scripts/test-in-electron.mjs test/<file>` for each test file the phase changes and each that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints and that reads the changed subject. The suite is `pnpm --filter @owlery/desktop run test`, which the broad gate runs. `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, since the daemon's bundle gains a package. **On the real path, taken by the crafter, since it starts no agent:** `node build.mjs` in `apps/desktop`, then the built `dist/chain.js` with Electron's Node in a scratch repository, `start`, `owed` and `round`, with an answer file whose `asks:` block stands in a numbered list and whose `leaves:` block stands below a closed `<details>`. Read both in what `round` prints and the step in the commit it names | 69b8d3ea2 |
| 2 | H1, H3 | What looks like a block and was not read is told to the person with its line, and a plan's unread prerequisites stop the build. *Scope* items 2 and 5; S5 to S7, S11 and S15; H2; R4; the first two rows of *Removes*; the first, third and fourth rows of *Rule changes*, with both editions. Closes the first *Done when* item of #2059, and with phase 1 the third | The same commands as phase 1, over this phase's paths, and `test:app` where the phase changes what the built app runs. **On the real path, taken by the crafter, since it starts no agent:** the built `dist/chain.js` as in phase 1, with an answer that holds an `asks:` block inside `<pre>`: read the step in the commit `round` prints and its line under `left` | a4ed4f922 |
| 3 | nothing | A pane's session hears each question a fix pass asks. *Scope* item 6; S12 to S14; H4; R3; the second row of *Rule changes*, with both editions. Holds both *Done when* items of #2079. Its cases of `fix-pass` stand outside `apps/desktop/test/chain-command-stages.test.ts`, which is at the bound on a file's length | The same commands as phase 1, over this phase's paths, the test files of the role bundle's texts among them. **On the real path, taken by the crafter, since it starts no agent:** the built `dist/chain.js` in a scratch repository whose round 1 leaves one finding open, `fix-pass` with an answer that closes it and asks a question: read the question under `asks`. **On the real path, given to the orchestrator, since it starts an agent:** one Claude Code session on the branch's role bundle, in that scratch repository with the fix pass owed and the answer's file written, told to go on with the chain. Read that it runs `fix-pass`, and that it rules on the question or puts it to the person before the next stage. Bound: 20 minutes. Stages: the scratch repository, the session's start, its `owed` and `fix-pass`, its ruling. The limits outside the repository are the account's usage limit and the service's rate | 745dfc505 |

## Overlap with the release

Read on 2026-12-27, from the branches and the frames that stood then. The frames of #2076 with #1843, #2072, #2048 and #2026 with #2074 were not drawn, so their rows rest on the issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2015's second part | `apps/desktop/src/daemon/chain/answers.ts`, `apps/desktop/src/daemon/chain/put-off-costs.ts`, `docs/aicd.md` *The record blocks* | #2015 | It is reviewed, and this work reads what it adds |
| #2017 | The opening comment of `apps/desktop/src/daemon/prerequisites-record.ts`, and the item on a plan's prerequisites in `docs/aicd.md` | #2017 | It is through its rounds. This work changes what the reader refuses and that work what the hold waits for |
| #1744 with #2010, and #2054 with #2055 and #2050 | `apps/desktop/src/daemon/chain-command-stages.ts`, in other lines of `fix-pass` and `owed` | either merges before this work | Both are built or framed. Git merges them, and phase 3 adds two lines there |
| #2048 | The recorder of a fix pass in `apps/desktop/src/daemon/build-stages.ts`, and the crafter's answer: its pass has to say whether it carried a reversal out | #2059 with #2079 | Where its answer gains a block of its own, that kind joins the table of the kinds Owlery reads in a crafter's answer, or H2 tells the person of each |
| #2037 | `docs/architecture.md` and `docs/aicd.md`, in other rules | either | Git merges them |
| #2063 | None of its files. H2's step stands in a pull request's body with an agent's words, which that work holds back from closing an issue | either | H2 goes by the reader of any step |
| #2076 with #1843, #2072, #2026 with #2074, #2023, #2097 with #2064 | none found | either | They change a pane's end, the window's dialogs, a chain's stops, the settle's dialog and the pull request's sentences |

## Operational impact

One new dependency: `commonmark` 0.31.2 (BSD 2-Clause), with `entities`, `mdurl` and `minimist`. It is bundled into the daemon and the chain command, and into no script of the window. `pnpm-lock.yaml` changes, so a worktree runs `pnpm install` after the merge. No migration and no variable. The pull request check does not change.

A question or an action that was lost now reaches the record. A chain whose plan holds a `build-after:` block its reader passed by stops at the build with the line. The version move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | May the work take a new dependency, `commonmark` 0.31.2? Yes | a grammar of Owlery's own is what drops the blocks today, and the frame's runs show the other parser at 8 to 83 s on answers this one reads in under a second; phase 1 reads that its licence reaches the packaged app | the plugin's core, *Judgment is spent where meaning is the question* |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. They are lines of #2006 | none is needed for *Done when* | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-28 | Phase 1's departure from H1 stands: what follows the first line of an HTML block is read in place, together with the text below it, and not by itself. Phase 2 folds it into H1 | Read by itself, a longer fence or a comment with an empty line inside `<details>` would not quote, against S3. A fence left open inside HTML can then swallow a block, which phase 2's S5 tells the person of | `docs/aicd.md` *The record blocks*, and S3 of this frame |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. | A question or a step an agent wrote for the person was dropped with no word, or an example was read as one, which are defects of what the app does; what the diff adds on the way is a sentence that tells of a block not read | `docs/roadmap.md` *Releases and the tracker*; AgenticSeal's `skills/commit-pr-convention/SKILL.md`, its prefix vocabulary |
