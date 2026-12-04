# Phase 1: 1796342848-a-repository-cannot-name-the-inspectors-it-accepts

## What this phase found

The phase is built in one commit, `36a825c0`, which holds the code, its cases and the texts.

### The frame held against HEAD

The frame was read at `89fd0110`, before #348 merged. The build judged it at `e5b4d201`, the merge of the base that holds #348's squash `b092afeb`. Every fact phase 1 stands on holds there:

- #348's H7 holds. `apps/desktop/src/daemon/stage-records.ts#recordVerdict` reads the module through `workflow-choice.ts#inspectorChoiceAt` at the inspected commit, and `inspection-records.ts` writes it on the block's `inspector:` line. `pr-check/lib/fields.py` still reads `inspector:` as one word, at most once in a block.
- No arm of the check read `FIELDS.INSPECTOR` at `e5b4d201`, as *Grounding* says of `89fd0110`.
- The check's reader of `config.json`, the order of the titles in `chain_check.py#outcome`, and the rows of both READMEs are as *Grounding* reads them. #347's change to the two title rows of each README, which *Overlap with the release* names, is in the base.

So the build follows the frame's H1 to H4 and adds no departure from them.

### Decisions, with their grounds

**The module judgment is part of the inspection arm.** `chain_check.py#judge` reads the newest verdict block of each judged work item after `inspection`, and adds the list's refusals to that arm's problems. So `--inspecting`, the broad gate's own run, prints them and fails nothing, as it does for every other refusal of the inspection arm. The list is read once, at the first newest verdict block the check judges (H2). A list that does not read is refused once, on `agentory/config.json`, line 0. A left-out module is refused on its block's `inspector:` line, and a block with no such line on its opening line. Judged against `frame/design.md` H2 to H4 and `chain_check.py`'s docstring of `--inspecting`.

**The two titles stand in `outcome` after the draft's title.** `Judged` gains `unlisted` and `unaccepted`. `outcome` gives the first title of H4 where the list did not read, and the second where a module was left out, before the lapsed title. Judged against H4.

**The case of acceptance row 13 reads both READMEs through `own-repository.ts#ownFile`, so `scripts/suite-reads.mjs` names `README.md` and `README.ko.md`, with `apps/desktop/test/pr-check-post.test.ts` as their reader.** This is a gap of the frame, filled. `frame/plan.md` asks for "a case that reads `README.md` and `README.ko.md` in the tree". `docs/testing.md` *A document the suite reads* has every such case open the document through `ownFile`, which throws for a path `SUITE_READERS` does not hold. What follows from it, and the frame names nowhere: `scripts/gate.mjs` and the job `changes` of `check.yml` now run the suite for a change of either README, which a settle makes. The case of `apps/desktop/test/repository-gate.test.ts` that showed a change of documents alone with `README.ko.md` among them now writes `agentory/follow-up.md` in its place, a document the suite does not read. The reader of the result is the proofer, and the framer, who may weigh the cost against moving the check of the titles elsewhere.

**The inputs of acceptance row 14 stand in a helper of their own, `apps/desktop/test/accepted-inspectors-cases.ts`.** This is a gap of the frame, filled. Row 14 asks the two readers to read "the same inputs", and H7 names the test file of phase 2 and no place for the inputs. The helper holds each input of rows 1, 2 and 6, with the empty array, a name written twice and a byte order mark, and the answer each reader gives: the names, or which case of row 6 refuses the input. It holds no sentence, since the two readers' sentences are each their own. Phase 2's `accepted-inspectors.test.ts` imports `LIST_INPUTS` and `configWith`. The case in `pr-check.test.ts` hands every input to `pr-check/lib/config.py#accepted_inspectors` in one `python3` process, as `docs/testing.md` *A case that only reads an input is a call* has a reader called. The readers of the result are phase 2's builder and the proofer.

**Which case of row 6 a list with more than one defect is refused at, a `left to the build` row.** The reader refuses at the first of: a file that is no JSON object, the key written twice, a value that is no array, then each member in its order, a member that is no string before one outside the grammar. The order is written in `accepted_inspectors`'s docstring.

**The comment sample, a `left to the build` row.** `git grep -n -E 'Not cleared:|each title|every title|title of a (cleared|lapsed)|titles? (it|the check) posts' 36a825c0 -- apps scripts pr-check README.md README.ko.md CLAUDE.md .github ':!agentory'` prints:

- the title rows of both READMEs, `pr-check/README.md`, the title constants and `outcome`'s docstring in `chain_check.py`, and the comment in `scripts/suite-reads.mjs`, each of which this phase wrote;
- the route's title in `apps/desktop/role-bundle/skills/inspection/SKILL.md` and its pin in `test/role-bundle.test.ts`, which name a title this work keeps, and hold;
- the cases of `test/pr-check-post.test.ts` and `test/pr-check-shots.test.ts` that pin titles this work keeps;
- lines of `test/chain-run.ts`, `test/daemon-run.ts`, `test/notifier.test.ts` and `test/view-lists.test.ts` where "each title" means a work item's or a notification's title, and not the check's.

The search is a sample by wording. The texts under `docs/` are the settle's, from `frame/design.md` *Rule changes*.

**No file grew past the guide.** `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` before the commit printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `test/pr-check.test.ts` holds 715 lines.

### What phase 2 needs

- `accepted-inspectors-cases.ts#LIST_INPUTS` and `#configWith`, above, and `pr-check-cases.ts#configOnMain(repo, text, branch)` and `#moduleLines(module)`.
- The case "posts a branch a pane's session cleared through the chain command under a repository's own module…" in `test/pr-check-post.test.ts` inspects under the module `m` with no list on `main`, and writes the list after the inspection, so phase 2's refusal at each step does not stop it.
- The `check:` lines of `frame/design.md` *Rule changes* name `apps/desktop/test/accepted-inspectors.test.ts`, which phase 2 adds.
- `apps/desktop/package.json` holds `0.4.0` at `e5b4d201`, the version phase 2 compares with for acceptance row 15 (`frame/plan.md` *Alternatives considered*).

### How each new case was seen to fail

With `pr-check/lib/config.py`, `chain_check.py`, `README.md` and `README.ko.md` put in `git stash` before the commit, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pr-check.test.ts test/pr-check-post.test.ts` exited 1, with the ten new cases failed and 35 passed. The reader's case failed on a traceback, since `accepted_inspectors` did not stand. The cases of rows 1 to 7 in `test/pr-check.test.ts` failed at their lines that expect each refusal. The title cases of rows 3, 5, 6, 8 and 9 and the case through the chain command failed at their title or refusal lines; row 9's at `expected 'Inspection lapsed: …' to be 'Not cleared: inspected by m, …'`. The README case failed at `README.md: expected false to be true`. `git stash pop` put the four files back.

The case that holds H2's "only where it judges a verdict block" asserts that something is not read, so it passed against the old check as well. It was shown red by the mutant below that reads the list before any block is judged: it failed at `expected '…' not to contain 'accepted inspectors'`, the line of that guard.

The changed case of `test/repository-gate.test.ts` was shown red by putting its old line back, a change of `README.ko.md`, through `agentic mutate`: it failed at line 103, where the gate now runs the suite.

### Mutation, through `agentic mutate` after `36a825c0`

Each run used `--tests "env OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/pr-check.test.ts test/pr-check-post.test.ts -t #352"`, which runs the ten new cases.

- `pr-check/lib/config.py`, 9 mutants, 9 red: the key written twice read as absent; the array test removed; the string test removed; the grammar test removed; a name written twice kept twice; a grammar that takes capitals and spaces; the byte order mark not stripped; the object test removed; an absent key read as an empty list. One mutant run alone printed its output: the reader's case and the case of row 6 failed, at the line of the doubled key.
- `chain_check.py`, 12 mutants, 12 red: the list read at HEAD in place of the base; no block judged; an unreadable list not refused; `unlisted` never set; a module named twice in the title; the membership test inverted; an empty list read as no list; a block with no `inspector:` line accepted; each of the two titles taken out of `outcome`; a left-out module not refused; the title's modules sorted in place of the order judged.
- `chain_check.py`, 1 mutant, red: the list read for every work item, before the check knows whether it judges a block (H2).

### The boundary runs

`node apps/desktop/scripts/tests-reading.mjs` over the 11 paths `36a825c0` changes named 94 test files: 68 of the layers `logic`, `process` and `pty`, and 26 of `app`. The listing names so many because `scripts/suite-reads.mjs` is imported by `test/own-repository.ts`, which most files import. The 68 ran in one `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` call at `36a825c0` and exited 0: 1087 cases passed. `pnpm run typecheck` exited 0 at `36a825c0`. `node scripts/documents-check.mjs` exited 0 before the commit, so both READMEs hold one count of rows.

The 26 files of the layer `app` did not run. The phase changes no path the `test:app` entry of `Check inputs` selects, so `docs/testing.md` *The runs of a work item* owes no `test:app` run, and `gaps.md` names the broad gate for them.

The phase changes no path the `screenshots` entry of `Check inputs` selects, so no screenshot run is owed.

### The run on the real path

The check is the real path here: `python3` running `pr-check/skills/code-review/scripts/chain_check.py`, as the workflow of a connected repository runs it, over records Owlery's chain command wrote. The case "posts a branch a pane's session cleared through the chain command under a repository's own module…" ran in the boundary run above. Its repository's `main` holds the module `m` (#348's `MODULE_M`), the chain command inspects the branch, and the block reads `workflow: mine` and `inspector: m`. With no list on `main` the check passes, as `test/pr-check.test.ts`'s case of acceptance row 10 of #348 holds. Once `main` holds `["owl-chain"]`, `--post` sends a failure titled `Not cleared: inspected by m, which the repository does not accept`. Once `main` holds `["owl-chain", "m"]`, it sends a success titled `Cleared at` and the cleared commit. No real `claude` login runs in it.
