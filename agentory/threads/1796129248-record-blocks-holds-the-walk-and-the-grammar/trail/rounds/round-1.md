# Review round 1: 1796129248-record-blocks-holds-the-walk-and-the-grammar

```iadd
target: d800dc15 against origin/release/v0.3.2
```

This is the first round, so no earlier record carries a coordinate or a verdict into it, and every fact below was established at the target. The branch's merge base with `origin/release/v0.3.2` is that branch's tip after `git fetch origin`, `5caba7c8`, which holds the squash merges of #546 (`1c83a1b8`) and #564 (`ec9d0fbe`). So the frame's *Overlap with the release* rows have been met, and the reviewed code is `git diff 5caba7c8 d800dc15`, the branch's own commits from `b73a62a1` on. The merge `0c52be17` resolved no path by hand and stands before the build, so it holds no resolution to review.

## Findings

No finding. The round reviewed the promises the caller named: the move is a move, every importer and citation follows, the new case compares what it says and can fail, and the sizes hold.

## Confirmations

What matched: the move is byte for byte, apart from what the frame allows. `diff` of the base's lines 27 to 254 of `apps/desktop/src/daemon/record-blocks.ts` at `5caba7c8` against `apps/desktop/src/daemon/markdown-walk.ts` prints only the new opening comment, doc comments on `COMMENT_OPENER`, `SPACES` and `leftStripped`, the word `export` on `COMMENT_OPENER`, `SPACE`, `SPACES`, `leftStripped`, `FENCE_RUN` and `containerOf`, and the walk's closing brace from base line 255. `diff` of the base file with lines 27 to 255 cut out against `record-blocks.ts` at the target prints only the rewritten opening comment and the new import line. No body, signature or name of a moved unit changed (H1). This confirms the phase record's claim of the same diff (executed).

What matched: `COMMENT_OPENER` and `COMMENT_CLOSER` moved, though they stood above the comment on Python's white-space list where G2 opens the walk part. The phase record claimed this was judged against G2 and *Scope* item 1. The code agrees: `markdown-walk.ts:15` and `:16` declare them, the walk reads both, and `record-blocks.ts:25` imports only `COMMENT_OPENER`. G2 counts "the patterns of a comment's opener" among what the grammar reads from the walk part, and *Scope* item 1 asks that each unit of that part is declared once (read).

What matched: H1 holds word for word. `markdown-walk.ts` declares and exports `gfmLines`, `walk`, `Walk`, `fenceOpener`, `fenceCloses`, `Fence`, `stripped` and `NOT_SPACE` under their base names (`markdown-walk.ts:27`, `:36`, `:60`, `:63`, `:76`, `:84`, `:134`, `:146`). `grep -nE '^export (\*|\{|type \{)'` over both files prints nothing, so `record-blocks.ts` exports none of them again. Its further exports `SPACE`, `SPACES`, `leftStripped`, `COMMENT_OPENER`, `FENCE_RUN` and `containerOf` are the A14 choice left to the build, and no file outside `record-blocks.ts` imports them (executed).

What matched: every importer and citation follows. At the target, search S1 of `frame/plan.md` *Phases*, widened to the six further exports and `COMMENT_CLOSER`, printed nothing and exited 1. Search S2, widened the same way, printed nothing and exited 1. `node apps/desktop/scripts/citations.mjs` printed "Each citation of a unit names a file that declares it." and exited 0. `git grep -n 'record-blocks'` outside `agentory/threads/` and outside import lines prints only citations of grammar units (`isSessionId`, `ROUTE_BLOCK`, `ROUND_BASE`, `ISSUE_BLOCK`, `VERDICT_BLOCK`, `RUN_BLOCK`), comments that name the file for the `iadd` blocks, and the `check:` lines of `docs/architecture.md` and its Korean edition. No dynamic import, `require` or mock names `record-blocks`. `blocks.py` is cited only from `markdown-walk.ts` and `markdown-walk.test.ts` outside `pr-check/`. The ten import lines of G4 and the three citations of G5 each name `markdown-walk.ts` in the diff. No file under `docs/`, `pr-check/`, `scripts/` or `.github/` changed (executed).

What matched: the new case compares what it says. `apps/desktop/test/markdown-walk.test.ts` hands its 23 texts to `gfmLines` and `walk` and, through `python3 -B`, to `blocks.gfm_lines` and `blocks.walk` of `PR_CHECK_LIB`, and compares lines, kinds, uncertain lines, unclosed openers and paired fences, each text by its name. Its second assertion checks that the texts together reach each kind of line *Scope* item 4 and A16 name. The file's first line names the layer `process`, which `docs/testing.md` *The layers* gives a case that starts a process. It opens no document of the tree (read).

What matched: the case can fail. In the round's scratch clone at `d800dc15`, with `fenceCloses` changed to need a closer longer than its opener, the case failed at the comparison with Python, on the text "a fence of backticks with an info string, and prose around it". That confirms the phase record's `seen red` claim for one of its seven mutants (executed, `## Probes`).

What matched: the sizes hold. `wc -l` gives `markdown-walk.ts` 245 lines, `record-blocks.ts` 582 and `markdown-walk.test.ts` 92, each under 800. `markdown-walk.ts` and the test stand under the aim of about 500, and `record-blocks.ts` above it. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` printed that no file grew past the guide and exited 0. `agentory/config.json` has no `File length` key (executed).

What matched: the listing names the new file. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/markdown-walk.ts` exited 0 and printed 104 files, `markdown-walk.test.ts`, `record-blocks.test.ts`, `issue-record.test.ts`, `citations.test.ts` and `file-sizes.test.ts` among them (executed).

What matched: the new case covers what no case of its group covered. The other cases that reach the walk are `record-blocks.test.ts`, through the reader, and one case of `issue-record.test.ts`, on the issue record (G8). Neither compares paired fences or uncertain lines with `blocks.py` (read).

What matched: the records a later step acts on agree with the target. `routing.md`'s squash merges `1c83a1b8` and `ec9d0fbe` are ancestors of `5caba7c8`, and its cut commit `5e71528b` is an ancestor of the branch's first commit. `frame/plan.md` *Phases* closes phase 1 at `cf18281b`, and only records follow it. `pr.md` quotes the title-prefix row of *Judgments of the run* word for word in both cells. The repository has no contribution guide and no pull request template. `gaps.md` `## Not verified` names the orchestrator for the broad gate. Each claim in `changelog.md` matches the code (executed for the commits, read for the rest).

The doc comment on `SPACE` (`markdown-walk.ts:18-24`) moved byte for byte and still says "this module spells it out and uses neither `trim` nor `\s`". The shape of a value it names is now decided in `record-blocks.ts`, which uses neither and reads the list through its import. The comparisons with `fields.py` in `record-blocks.test.ts` hold that, so the sentence is no finding.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, which S2 of the issue's first *Done when* item rests on: contract rule 2 keeps it out of a round. The phase record labels its own run at `cf18281b` as executed. | `apps/desktop`, `pnpm run typecheck` | the orchestrator's broad run |
| The built-app suite, `OWLERY_BACKGROUND=1 pnpm run test:app`, which the phase record labels executed at `7ab8d38a`. This round did not run it again. | `apps/desktop` | the orchestrator's broad run |
| The broad gate, `node scripts/gate.mjs` | the work item's tree | the orchestrator's broad run |

This round leaves nothing open. Next come the orchestrator's runs on the real path, then its broad run, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/markdown-walk.test.ts test/record-blocks.test.ts test/issue-record.test.ts test/citations.test.ts test/file-sizes.test.ts` in `apps/desktop` of the worktree at `d800dc15` | exit 0; 5 files and 52 cases passed |
| The same runner on `test/markdown-walk.test.ts` alone, in the round's scratch clone at `d800dc15`, with `found.run.length >= opener.length` in `markdown-walk.ts#fenceCloses` changed to `>` | exit 1; the case failed with an `AssertionError` on the text "a fence of backticks with an info string, and prose around it" |
