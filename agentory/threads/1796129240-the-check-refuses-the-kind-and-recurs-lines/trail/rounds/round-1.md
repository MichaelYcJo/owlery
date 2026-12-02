# Review round 1: 1796129240-the-check-refuses-the-kind-and-recurs-lines

```iadd
target: 38e20b0 against release/v0.3.2
```

The diff read is `origin/release/v0.3.2...38e20b0f`, with the base at `5e71528b`, the commit the branch was cut from; the base has not moved since. No earlier round stands, so no fact is carried from one. The coordinates the frame names were opened, not carried: AgenticSeal 0.45.0's `lib/fields.py#FINDING_BLOCK`, `dcdc35b9` on #570's branch, and the paths of *Technical context*.

## Findings

### 1. The pull request closes `#546` with no judgment that reads each *Done when* item, while the second item's run on GitHub waits for the release's next pull request

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/pr.md:1`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/plan.md:65`
evidence: read `docs/roadmap.md:109`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/pr.md:1-5`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/plan.md:37`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md:8`; executed `gh issue view 546 --json body`
```

Why it matters: `docs/roadmap.md:109` (*Releases and the tracker*) says a pull request closes an issue only where it meets every item of the issue's *Done when*, and that "the judgment that closes it says how it reads each item". Where an item waits on a run nobody has made, `pr.md` carries `Part of #N` and the issue stays open naming that run. `pr.md:1` reads `Closes `#546``. `pr.md` quotes one judgment, the title's prefix, and `frame/plan.md` *Judgments of the run* holds no row that decides whether the pull request closes `#546`. The row at `frame/plan.md:64` reads the frame against the issue at the spawn, before any build. It names which *Scope* items hold which item, and says nothing of what the build showed.

The second *Done when* item is the one a reader has to weigh. It reads "The workflow clones the tag or branch that holds that reader, and the pin's move is in the same change." The frame makes its run on the real path the `inspection` check of the release's next pull request after this one merges (`frame/plan.md:37`, *Verified by* of phase 2). `gaps.md:8` holds that run open for the orchestrator. Nobody can make it before the merge, and this pull request's own `inspection` check refuses its rounds' `kind:` lines (`frame/questions.md` Q1). So at the merge GitHub closes `#546` on a `Closes` line whose reading of that item nobody wrote down. The orchestrator merges on it, and the inspector and the owner read it as every item met. The same class of finding went to round 1 of #573, whose answer stands as a row of that work item's *Judgments of the run* ("Whether this pull request closes `#532` or is a part of it").

The fix is the orchestrator's choice between the two readings the clause allows. The row below takes `Closes` and states the reading. The other reading writes `Part of #546` in `pr.md` and leaves the issue open, naming the run on GitHub.

```markdown
| 2026-12-01 | Whether this pull request closes `#546` or is a part of it: it closes it. The first *Done when* item: both readers take `kind:` and `recurs:` as AgenticSeal 0.45.0's `lib/fields.py#FINDING_BLOCK` spells them. The head's reader read every round record under the plugin's `agentory/threads/` and every round record this repository has committed, and refused none (phase 1; round 1's *Probes*). The second: the item states where the pin points and that it moves in the same change, which the diff holds (`75fa2e3d`): at the merge the workflow clones `v0.3.2`, then `release/v0.3.2`, which then holds the reader. Its run on GitHub's runner can only be made by the release's next pull request after the merge; `gaps.md` `## Not verified` names it for the orchestrator, and the issue's close does not wait on it. The third: S1 and S2 of `apps/desktop/test/pr-check.test.ts`. | `frame/plan.md` *Phases*; `gaps.md`; `gh issue view 546` | `docs/roadmap.md` *Releases and the tracker* |
```

`pr.md` then quotes the row's `Judgment` cell beside the title's, as it quotes that one.

```iadd
verdict: fixed 17f16c09
answer: The orchestrator took the first reading the finding allows, `Closes `#546``, and wrote the judgment of the pull request's close as a row of `frame/plan.md` *Judgments of the run*, in the finding's own words: it reads each *Done when* item and says the second item's run on GitHub is the release's next pull request's, which `gaps.md` `## Not verified` holds open for the orchestrator. `pr.md` now quotes that row's `Judgment` cell beside the title's, as it quotes the title's. Both paths of the finding's `location:` changed in the commit. The finding's `evidence:` names no command that lists the places stating a fact, so no list is rerun.
```

### 2. *Scope* item 3 promises a new fixture of a finding block holding neither line, which the build rightly did not add

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/design.md:37`
evidence: read `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/design.md:37`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/trail/phases/phase-1.md:14`, `apps/desktop/test/record-blocks.test.ts:122-136`
```

Why it matters: *Scope* is a record a later step acts on. `frame/design.md:37` says `apps/desktop/test/record-blocks.test.ts` "gains `ROUND_FIXTURES` for each line, for a block holding neither, and for each refusal of H1". The diff adds no fixture of a block holding neither line. `phase-1.md:14` claims the existing fixtures already hold such blocks. `record-blocks.test.ts:122-136` confirms the claim: "a finding block with every key but a reopening" and the fixtures after it hold neither line. Adding one more would be a case its group already covers. So the build is right and the sentence is wrong. The phase record names the difference, but the frame was not folded at the target, and `gaps.md` `## Not done` reads "nothing". The inspector reads *Scope* item 3 as a promise and finds it unkept. A fix pass that takes the sentence at its word adds a duplicate fixture.

The sentence is the framer's, folded by the orchestrator for a sentence a crafter's hand-back names that HEAD contradicts. It replaces item 3's second sentence:

```markdown
`apps/desktop/test/record-blocks.test.ts` gains `ROUND_FIXTURES` for each line and for each refusal of H1, and keeps the fixtures of a finding block holding neither line that it held before this work (S3, S4).
```

```iadd
verdict: fixed 8bb1af35
answer: The framer folded *Scope* item 3 of `frame/design.md` with the replacement sentence the finding gives: the item no longer promises a new fixture of a block holding neither line, and says that the fixtures of such a block held before this work stay (S3, S4). No fixture was added, so the build stands as it was. The finding's `evidence:` names no command that lists the places stating a fact, so no list is rerun.
```

### 3. `record-blocks.ts` grew past the guide of 800 lines and holds two subjects: the Markdown walk and the grammar of `iadd` blocks

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-blocks.ts:29-256`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, `git grep -l` for the files importing from `record-blocks` that use `walk`, `gfmLines`, `fenceOpener` or `fenceCloses`; read `apps/desktop/src/daemon/record-blocks.ts:1-21`, `docs/architecture.md:56`, `docs/architecture.md:59`
```

Why it matters: the notice reads "apps/desktop/src/daemon/record-blocks.ts: 807 lines, past the guide of 800, and 797 at the merge base with origin/release/v0.3.2." `docs/architecture.md:59` makes it the round's to judge whether such a file holds one subject, and a file that holds two is a finding to split. The file holds two.

- **The walk** (`record-blocks.ts:29-256`): which lines of a Markdown text stand inside a fenced code block or an HTML comment block, where the walk cannot say, and how GFM ends a line. It is a port of `pr-check/lib/blocks.py#walk`, and it uses the white space list `SPACE` and `stripped`.
- **The grammar of `iadd` blocks** (`record-blocks.ts:257` to the end): the kinds and their keys, the refusal sentences, `read` and `assemble`. It mirrors `pr-check/lib/fields.py`.

The module's own header names the two sources: it "follows the grammar of `pr-check/lib/fields.py` and the walk of `pr-check/lib/blocks.py`". The check keeps them in two files. The walk is also a subject the daemon uses on its own. `apps/desktop/src/daemon/plan-record.ts:10` and `apps/desktop/src/daemon/stages-before-build.ts:56` import `gfmLines`, `stripped` and `walk` alone. `apps/desktop/src/daemon/github.ts:28` imports `gfmLines` alone. None of these three reads an `iadd` block. `build-stages.ts` also takes the walk, with `isSessionId` beside it. The diff's ten lines belong to the grammar and are placed right. The file crossed the guide because of what it held before, and `docs/architecture.md:56` says a feature is no reason for a file to grow.

The cut falls at the separator line `record-blocks.ts:257`. Lines 29 to 256 move to a module of their own, with these exports: `SPACE` (exported, since `PLACE` and `SESSION` use it), `NOT_SPACE`, `stripped`, `gfmLines`, `Fence`, `fenceOpener`, `fenceCloses`, `Walk` and `walk`. The module's header cites `pr-check/lib/blocks.py`. `record-blocks.ts` imports what it uses from the new module. Its header sentence "It reads no file and imports nothing" becomes "It reads no file, and imports only the walk", since a test and the daemon still read alike. Each importer of a moved name re-points: `build-stages.ts`, `chain/answers.ts`, `decision-record-text.ts`, `github.ts`, `plan-record.ts`, `records-migration.ts`, `round-record.ts`, `routing-declaration.ts`, `stages-before-build.ts`, and the tests `issue-record.test.ts`, `record-blocks.test.ts` and `role-bundle.test.ts`. That list came from one `git grep` on the four names, which is a sample under contract rule 12. The compiler's typecheck makes it whole. The parity fixtures of `record-blocks.test.ts` reach the walk through `read` and stay where they are. No operating-system boundary is involved.

```ts
// apps/desktop/src/daemon/markdown-walk.ts   NAME NOT IN TREE: the new module's name is the build's
// The walk over a markdown text: which lines stand inside a fenced code block
// or an HTML comment block, and where the walk cannot say. A port of
// `pr-check/lib/blocks.py#walk`, whose docstring holds the reasons for each rule.
// It reads no file and imports nothing.
//   ... record-blocks.ts:29-256, moved whole, with `SPACE` exported ...

// apps/desktop/src/daemon/record-blocks.ts, under its header
import { NOT_SPACE, SPACE, gfmLines, stripped, walk } from "./markdown-walk";   // NAME NOT IN TREE
```

`origin/refactor/564-importers-and-comments-still-name-the-old-paths` changes the import lines of many of the same importers. The orchestrator weighs whether the split is this work item's or an issue of its own that follows #564. Either way, the close names where it went.

```iadd
verdict: deferred #582
answer: The split is the issue #582, in the milestone `release: 0.3.2`, which moves the Markdown walk of `apps/desktop/src/daemon/record-blocks.ts` to a module of its own after #564 re-points the importers, so this pull request, which the release's other work items wait on, stays small. The grounds are in `frame/plan.md` *Judgments of the run*, the row of the fold after round 1. The finding's `evidence:` command, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, was run again at this head and still prints one line, `apps/desktop/src/daemon/record-blocks.ts: 807 lines, past the guide of 800, and 797 at the merge base`; that place stands until #582 merges.
```

## Confirmations

What matched: H1 holds word for word in the check's reader. Read side by side, `pr-check/lib/fields.py:105-115` and `:183-212` give `FINDING_KINDS`, the `kind:` and `recurs:` specs, their counts, their order and their sentences as AgenticSeal 0.45.0's `lib/fields.py#FINDING_BLOCK` does. The pair `regression:` and `reopens:` is unchanged, and `recurs:` stays outside it (read).

What matched: the two readers give one answer, the sentences included. The probe in *Probes* gave 164 texts to the head's Python reader, to AgenticSeal 0.45.0's and to the daemon's `record-blocks.ts`. The texts were eight edge cases, 0.45.0's `templates/records/sdd-round.md`, the 32 round records under the plugin's `agentory/threads/`, and the 123 round records this repository's history committed. The daemon's reader returned the head's Python answer for all 164. The head's Python reader returned AgenticSeal 0.45.0's for every edge case: `kind:` after `location:`, CRLF line ends, an empty `kind:`, two spaces or a tab after the key, `recurs: round-1#0`, and `recurs:` beside both pair keys (executed).

What matched: S6 and the first *Done when* item, every round record written before still reads. The head's reader refused none of the 32 plugin records and none of the 123 committed records. The base's reader refused 6 plugin records and 2 committed ones, each at a `kind:` line. The 2 committed ones are round 1 of `1796129243-a-gh-stand-in-spins-for-ever` and of `1796129246-the-role-bundles-texts`, so this repository already holds 0.45.0 rounds the old check refuses (executed). The design's *Grounding* and `phase-1.md:47` say the old reader refused "17 of" the 32 plugin records. The probe found 17 `kind:` lines in 6 records. Neither record is one a later step acts on, so this is no finding.

What matched: S1 to S5 and S8 hold. `pnpm --filter @owlery/desktop run test test/record-blocks.test.ts test/round-record.test.ts test/pr-check.test.ts test/records-place-workflow.test.ts` exited 0, with 4 files and 67 cases passed (executed). Each new case was read against its group. S2 is the only case of `pr-check.test.ts` that holds `confirms: none`, and the issue's third *Done when* item asks for it. The new fixture in `round-record.test.ts:108` compares the two readers only, and the case at `:272` asserts no refusal, so they hold different facts. The `why` fixtures of `record-blocks.test.ts` pin H1's two sentences and the finding kind's new key list, which no earlier fixture held (read).

What matched: H2. The lines of `75fa2e3d` in `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml` are identical to those of `dcdc35b9` on #570's branch (executed, `diff` of the two commits' changed lines). The workflow triggers on `pull_request`, so it runs from the merge commit, as the design's *Grounding* says (read, `.github/workflows/owlery-inspection.yml:11-14`).

What matched: each `from:` of `## Rule changes` stands verbatim in its section: `docs/iadd.md:111` and `:118`, and `docs/iadd.ko.md:111` and `:118` (executed, `grep -F`). The `to:` texts state what the two readers now do (read).

What matched: the phase records' seen-red claims, as far as reading and the probe settle them. The base's reader refuses the 0.45.0 template and each new edge text at its `kind:` or `recurs:` line, which is the red `phase-1.md:16-21` describes. The mutation runs of `phase-1.md:25-30` were read as the build's claims and not run again.

Note, no finding: `apps/desktop/role-bundle/docs/forms/the-round-record.md:14` calls its grammar "the one statement of their grammar, which the pull request check reads", and it names neither new line. The frame keeps the role bundle out of scope (`frame/design.md:44`), because Owlery's proofer writes neither line until #542 and #543. No reader of the form does anything wrong before then. The sentence's home is #542 and #543.

Note, no finding: `changelog.md:6` says the parity case "now compares each refusal's sentence as well as its line". The parity case compared the two readers' sentences before this work (`record-blocks.test.ts:257`). What is new is a sentence each fixture expects where it gives `why`. No reader of the changelog acts differently on that wording.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole: this round ran four files and no broad gate, so the suite stands `unverified` | `agentory/config.json` `Broad gate` | the orchestrator, by its broad run after the rounds settle |
| The check over this work item's own rounds at the head, `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2`, without `--post` | `gaps.md:7` | the orchestrator, after this round, as `gaps.md` names it |
| The `inspection` check of the release's next pull request after the merge, on GitHub's runner | `gaps.md:8` | the orchestrator |
| Whether this pull request may merge while its own `inspection` check refuses only its rounds' `kind:` lines | `frame/questions.md` Q1 | the owner |
| The mutation runs of phase 1, read as claims and not run again | `trail/phases/phase-1.md:25-30` | the inspector, where it weighs them |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` at the worktree's top | exit 0; one line, for `apps/desktop/src/daemon/record-blocks.ts` at 807 lines, 797 at the merge base |
| `pnpm --filter @owlery/desktop run test test/record-blocks.test.ts test/round-record.test.ts test/pr-check.test.ts test/records-place-workflow.test.ts` | exit 0; 4 files, 67 cases passed |
| `test_tmp_texts.py` built 164 texts: 8 edge cases, 0.45.0's round template, the plugin's 32 round records, and 123 round records from `git log --all` of this repository; `test_tmp_readers.py` read them with the head's `pr-check/lib`, the base's `pr-check/lib`, and AgenticSeal 0.45.0's `lib`, each under `python3 -B -I` | head: no refusal of the 155 real texts or the template. Base: 6 plugin records and 2 committed ones refused, at `kind:` lines. 0.45.0: the same answer as the head for every edge case and the template |
| `node --experimental-strip-types test_tmp_ts_reader.ts texts.json head.json` over a copy of the head's `record-blocks.ts` | 164 texts, 0 differ from the head's Python answer, sentences included |
| `diff` of the changed lines of `dcdc35b9` and `75fa2e3d` in the two pin files | no difference |
