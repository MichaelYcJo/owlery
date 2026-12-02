# Implementation Plan: record-blocks.ts holds the Markdown walk and the iadd blocks' grammar (#582)

## Technical context

The tree as read at `5e71528b`, with the two branches this work waits on read at the commits `frame/design.md` *Grounding* names.

- `apps/desktop/src/daemon/record-blocks.ts`, the file the work cuts, read as it stands after #546 and #564 merge (G1, G2, G3).
- The ten importers of G4 and the three citing files of G5, each re-pointed by *Scope* item 3.
- `apps/desktop/test/record-blocks.test.ts` and `apps/desktop/test/issue-record.test.ts` (G8), and `apps/desktop/test/record-texts.ts`, which exports the path of `pr-check/lib` (G9).
- `pr-check/lib/blocks.py`, the original of the port, which the walk's case runs and no phase changes (G6, G7).
- `apps/desktop/scripts/tests-reading.mjs` and `apps/desktop/scripts/citations.mjs` as #564 leaves them (G10).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1. Move the walk part, Python's white-space list and strip among it, into `apps/desktop/src/daemon/markdown-walk.ts` | None found: the walk decides a blank line and a fence's info string by that list, so the list is the walk's first reader, and the grammar imports it from there as it imports the walk (G2). | chosen: the port of `pr-check/lib/blocks.py` then stands in one module, under one citation, and the grammar depends on the walk and not the reverse. |
| A2. Put the white-space list and strip in a third module of their own | Three files to read one port, and a module of about 20 lines whose one job is to make JavaScript read white space as Python does, which decides nothing of its own. | rejected |
| A3. Put the white-space list and strip in `apps/desktop/src/daemon/daemon-text.ts` | That module holds the daemon's own cuts of a text and joins of names (G11). The list's reason is the Python reader, so the port's citation and the list it ports would stand in two modules. | rejected |
| A4. `record-blocks.ts` exports no name of the walk part (H1) | None found: the typecheck names each importer left on the old module. | chosen: the issue's first *Done when* item and the rule #564 adds, that no module exports a name another module declares. |
| A5. `record-blocks.ts` exports the walk's names again, so no importer changes | The issue's first *Done when* item fails, the rule #564 adds is broken, and the listing names every reader of `record-blocks.ts` for a change to the walk. | rejected |
| A6. The moved units keep their names (H1) | None found. | chosen: the split is a move, so another branch re-points a path and not a name, and `walk` and `gfmLines` keep the names of `blocks.py`'s `walk` and `gfm_lines`. |
| A7. Rename the moved units for their new module | Each importer and citation changes in two ways, and a branch cut before the merge imports a name no module declares any more. | rejected |
| A8. The walk's case compares the walk and the line split with `pr-check/lib/blocks.py`'s `walk` and `gfm_lines` over texts the test file holds | None found: G7 shows the comparison holds at the moved code over 10,306 lines and fails with one rule of the walk changed. | chosen: it holds the port to what its opening comment promises, as `record-blocks.test.ts` holds the reader to `fields.py`, and the walk has no case of its own (G8). |
| A9. Give the walk no test file, and leave it held through the reader's cases | A defect of the port in the paired fences or the uncertain lines of a text that holds no `iadd` block, the lines `plan-record.ts` and `stages-before-build.ts` read, passes every case of the reader. The issue's third *Done when* item names no test file for the walk's module. | rejected |
| A10. The walk's case reads the tree's Markdown files as its texts, as the probe of G7 did | A case that opens a document must be named in `scripts/suite-reads.mjs`, a change of documents alone then runs the suite (`docs/testing.md` *A document the suite reads*), and the case's result moves with each edit of a document. | rejected |
| A11. Move the reader's fixtures that exercise the walk, a fence inside a fence, an unclosed fence, an HTML block, a list item and the like, into `markdown-walk.test.ts` | Those cases hold the reader's refusals and notices against `fields.py`, sentence by sentence, which are the grammar's. Moved, the walk's file holds the grammar's facts and the grammar's file loses them. | rejected |
| A12. Leave `record-blocks.ts` whole at 807 lines, past the guide and under the limit | #546's first round judged that the file holds two subjects, and under `docs/architecture.md` *Overall layout* a file past 800 that holds two subjects is a finding to split. The next change to the grammar grows it further. | rejected |
| A13. Split the cut into several phases, the move first and the test file after | The move and the re-pointed imports typecheck only together, and the test file is the move's own evidence, so a phase boundary between them hands a review round a tree that holds half a promise. | rejected |
| A14. How `record-blocks.ts` reaches the walk's private patterns and helpers it reads (G2): exported from `markdown-walk.ts`, or answered by a function there | Neither way breaks a reader, as the verdict says. | left to the build: no importer outside `record-blocks.ts` reads them (G4), each is declared once either way (*Scope* item 1), and `record-blocks.test.ts`'s comparisons with `fields.py` hold what the reader returns. |
| A15. Whether `markdown-walk.test.ts` shares the bridge to `python3` with `record-blocks.test.ts` through a helper module, or holds its own | Neither way breaks a reader, as the verdict says. | left to the build: no other test file and no program reads the bridge, and `apps/desktop/test/record-texts.ts` already exports the path of `pr-check/lib` (G9). |
| A16. Which texts the walk's case holds | Neither way breaks a reader, as the verdict says. | left to the build: they reach each kind of line the walk tells apart, fenced, inside a comment, live, uncertain and an unclosed opener (*Scope* item 4), and the case compares them with Python, which no other reader breaks on. |

## Phases

The work is one phase (A13).

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing of this work. The build first merges the release branch after #546 and #564 merged into it (*Overlap with the release*), and cuts the text as G1 and G2 read it. | *Scope* items 1 to 5; H1 | **Suites**, in `apps/desktop`: `pnpm run typecheck`; the test files that `node apps/desktop/scripts/tests-reading.mjs <each path the phase changed>` prints at the top, run with `node scripts/test-in-electron.mjs test/<file>...`, among them `markdown-walk.test.ts`, `record-blocks.test.ts`, `issue-record.test.ts`, `citations.test.ts` and `file-sizes.test.ts`; and `OWLERY_BACKGROUND=1 pnpm run test:app`, since the phase changes `apps/desktop/src/`. **The issue's first *Done when* item**: `pnpm run typecheck` passing with H1, and at the top each search below printing nothing and exiting 1, then `node apps/desktop/scripts/citations.mjs` printing its line that names no citation and exiting 0. S1: `git grep --no-color --no-line-number -P 'record-blocks(\.ts)?#(walk\|gfmLines\|stripped\|fenceOpener\|fenceCloses\|NOT_SPACE\|Walk\|Fence)\b' -- . ':!agentory/threads/'`. S2: `git grep --no-color --no-line-number -P 'import [^;]*\b(gfmLines\|stripped\|walk\|fenceOpener\|fenceCloses\|NOT_SPACE\|Walk\|Fence)\b[^;]*from "[./]*(src/daemon/)?record-blocks"' -- apps`. **The second**: `wc -l apps/desktop/src/daemon/markdown-walk.ts apps/desktop/src/daemon/record-blocks.ts`, each 800 or fewer, and `node scripts/file-sizes-notice.mjs --grew <base>`, with the remote-tracking release branch as `<base>`, naming neither. **The third**: `markdown-walk.test.ts` passing against `pr-check/lib/blocks.py` in the tree and shown red with one rule of the walk changed (contract rule 15), and `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/markdown-walk.ts apps/desktop/src/daemon/record-blocks.ts` printing `apps/desktop/test/markdown-walk.test.ts` and `apps/desktop/test/record-blocks.test.ts`. No run spawns an agent or needs a platform the build's machine lacks. | `cf18281b` |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #546, pull request #585, read at `3f182d26` on 2026-12-02 | `apps/desktop/src/daemon/record-blocks.ts`, the finding block of the grammar part, and `apps/desktop/test/record-blocks.test.ts`, its fixtures | #546 | The issue orders the split after it, and the other pull requests of the release wait on it. Its lines stand in the grammar part, which stays in `record-blocks.ts`, and none in the walk part (G1), so the build cuts the text it brings with no conflict in the part that moves. |
| #564, pull request #625, read at `505a6810` on 2026-12-02 | Four comments of the grammar part of `record-blocks.ts`; the import lines of G4, which it re-points for #532's splits; and its citations command and case, which read every citation this work moves (G10) | #564 | The issue orders the split after it. Its check of citations reads the whole tree, so it merges before the content it judges moves, and this build re-points the three citations of G5 with that case and command in the tree. |

#570, read at `9296f808`, and #572, read at `35efd472`, change none of the files of *Scope* items 1 to 4, and the three files #572 splits import no name of `record-blocks.ts` (G4), so neither meets this work.

## Operational impact

None. The work adds no migration, no environment variable and no dependency, breaks no compatibility, and carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-02 | What did the reading at the spawn propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject. The issue's *Done when* items stand in phase 1; the branch took `origin/release/v0.3.2` at `5caba7c8` by a merge that resolved no path by hand, which brings the squash merges of #546 and #564 the phase stands on (*Overlap with the release*). | The frame at `b7c5fce1`; issue #582 | the plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*, AgenticSeal 0.46.0 |
| 2026-12-02 | Which candidates of *What the daemon could do beyond the issue* does this work take? None, as the frame says: the first stands as #633 and the second as #584. | `frame/design.md` *What the daemon could do beyond the issue* | `CLAUDE.md` *Framing and research* |
| 2026-12-02 | Which prefix the pull request's title takes: `refactor:`, since the work moves the Markdown walk out of `record-blocks.ts` into a module of its own and changes nothing the walk or the grammar returns; `test:` came closest, for the new comparison of the walk with `pr-check/lib/blocks.py`, but it guards the move. | `frame/design.md` *Scope*; issue #582 | the plugin's `skills/commit-pr-convention/SKILL.md`, AgenticSeal 0.46.0 |
