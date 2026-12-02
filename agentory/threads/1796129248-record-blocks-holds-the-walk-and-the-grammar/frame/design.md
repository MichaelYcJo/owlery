# Design: record-blocks.ts holds the Markdown walk and the iadd blocks' grammar (#582)

This work moves the Markdown walk out of `apps/desktop/src/daemon/record-blocks.ts` into a module of its own, leaves the `iadd` blocks' grammar where it stands, points each importer and each citation at the module that declares what it reads, and gives the walk a test file of its own. No behaviour changes.

## Grounding

The tree as read at `5e71528b`, the commit this branch was cut at. The two branches this work waits on are read at their tips on 2026-12-02 with `git show`: `origin/fix/546-the-check-refuses-the-kind-and-recurs-lines` at `3f182d26` and `origin/refactor/564-importers-and-comments-still-name-the-old-paths` at `505a6810`. Both have `5e71528b` as their merge base. Merged into `5e71528b` one after the other in a scratch clone, they merge with no conflict, and a fact below labelled *after both* is read in that merge.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the rule that each subject of the code stands in a module of its own | The walk and the grammar are two subjects (G2), so the walk gets a module of its own (*Scope* item 1), and its cases a test file along it (*Scope* item 4). |
| `docs/architecture.md` *Overall layout*, the bound on a file's size | A file stands around 800 lines, and past 800 the round judges whether it holds one subject. Both files end under 800 (*Scope* item 5, G3). |
| The rule #564 adds to `docs/architecture.md` *Overall layout*, as its `frame/design.md` *Rule changes* states it at `505a6810`, unsettled | A file imports each name from the module that declares it, no module exports a name another module declares, and a citation of a unit names the file that declares it. This fixes H1 and *Scope* item 3, and `apps/desktop/test/citations.test.ts`, which that work adds, reads every citation this work moves. |
| `docs/testing.md` *The layers* | A case that starts a process is of the layer `process`. The walk's case starts `python3` (*Scope* item 4). |
| `docs/testing.md` *A document the suite reads* | A case opens no document `scripts/suite-reads.mjs` does not name, and a change of documents alone runs no suite. The walk's case holds its own texts and opens no document of the tree (`frame/plan.md` A10). |
| `docs/testing.md` *The runs of a work item* | The phase runs the test files the listing names for the paths it changed, the typecheck once, and the built-app files, since it changes `apps/desktop/src/`, what the built app is built from (`frame/plan.md` *Phases*). |

Facts the scope, the decisions and the order stand on:

| # | Fact | Label | The command or the file that gave it |
|---|---|---|---|
| G1 | `record-blocks.ts` holds 797 lines at `5e71528b` and 807 *after both*. #546 adds its ten lines inside the grammar part, at the finding block. #564 rewrites four comments of the grammar part line for line. Neither changes a line of the walk part. | executed | `git show <tip>:apps/desktop/src/daemon/record-blocks.ts \| wc -l` for each tip, and `diff` of each against `5e71528b` |
| G2 | *After both*, the file holds the walk part from the comment on Python's white-space list through the end of the walk, under the comment heading *The walk*, and the grammar from the comment heading *The kinds* on. The grammar reads from the walk part the line split, the walk, Python's strip and its white-space list, and the patterns of a comment's opener, a container's marker run and a fence run. The walk part reads nothing of the grammar. | read | `apps/desktop/src/daemon/record-blocks.ts` *after both* |
| G3 | The walk part spans 226 lines *after both*. Moved with an opening comment of its own, the walk's module stands at about 250 lines, and `record-blocks.ts` at about 590. | executed | `awk 'NR>=30 && NR<=255' apps/desktop/src/daemon/record-blocks.ts \| wc -l` *after both*, the range read from the file |
| G4 | *After both*, ten files import a name of the walk part from `record-blocks.ts`: `build-stages.ts`, `chain/answers.ts`, `decision-record-text.ts`, `github.ts`, `plan-record.ts`, `records-migration.ts`, `round-record.ts`, `routing-declaration.ts` and `stages-before-build.ts` under `apps/desktop/src/daemon/`, and `apps/desktop/test/issue-record.test.ts`. `github.ts`, `plan-record.ts` and `stages-before-build.ts` import names of the walk part alone. Every other mention of `record-blocks` under `apps`, `scripts`, `.github` and `pr-check` is an import of grammar names alone, a citation of a grammar unit, or a comment that names the file for the `iadd` blocks. | executed | search S2 of `frame/plan.md` *Phases* with `-l`, and `git grep -n 'record-blocks' -- apps scripts .github pr-check`, *after both* |
| G5 | *After both*, three lines outside `agentory/threads/` cite a unit of the walk part through `record-blocks.ts`: in `apps/desktop/src/daemon/plan-record.ts` and `apps/desktop/src/daemon/stages-before-build.ts`, each citing the walk, and in `apps/desktop/src/daemon/records-migration.ts`, citing the line split. The other citations of `record-blocks.ts` name units of the grammar and stay. | executed | search S1 of `frame/plan.md` *Phases*, *after both* |
| G6 | No file under `pr-check/` names `record-blocks`. The citation of the port, `pr-check/lib/blocks.py#walk`, stands only in the opening comment of `record-blocks.ts` and in the comment heading its walk part. So the citation moves with the walk (*Scope* items 1 and 2), and no file of `pr-check/` changes. | executed | `git grep -n 'record-blocks' -- pr-check`, which printed nothing; `git grep -n 'blocks\.py' -- apps` |
| G7 | The walk and the line split *after both* return what `pr-check/lib/blocks.py`'s `walk` and `gfm_lines` return, kinds, uncertain lines, unclosed openers and paired fences, over each of the 86 tracked Markdown files of the merge and 13 shapes of the record fixtures: 10,306 lines, no text that differs. With one rule of the walk changed, an indented line read at five columns instead of four, three texts differ. So a case that compares the two walks passes at the moved code and can fail. | executed | the probe `test_tmp_walk_parity.mjs` under the framer's scratch directory, run once with `node --experimental-strip-types` (Node 22.14.0) against `python3` 3.12.11, and again on the changed copy |
| G8 | No case of `apps/desktop/test/record-blocks.test.ts` calls the walk. Its cases call the reader, the writer and the grammar's helpers, and reach the walk only through the reader. One case of `apps/desktop/test/issue-record.test.ts` calls the walk and the reader, on the issue record. | read | the two files *after both* |
| G9 | `record-blocks.test.ts` runs `python3 -B` on `pr-check/lib` by its path, and `apps/desktop/test/record-texts.ts` exports that path. `scripts/suite-reads.mjs` names no file of `pr-check/lib`, so the listing names no test file for a change to a file of `pr-check/lib` alone. | read | the three files *after both* |
| G10 | *After both*, the listing names, beside the test files whose imports reach a path, `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts` for every path under `apps/desktop/src`. | read | `apps/desktop/scripts/tests-reading.mjs` and `apps/desktop/scripts/citations.mjs` *after both* |
| G11 | No other module under `apps/desktop/src` splits a text at CR and LF or walks fences. `apps/desktop/src/daemon/daemon-text.ts` holds the daemon's cuts of a text and its joins of names. | executed | `git grep -nP 'split\(/\\r\\n\|\\r\|\\n/\)' -- apps/desktop/src`, which printed `record-blocks.ts` alone; `ls apps/desktop/src/daemon`; the opening comment of `daemon-text.ts` |
| G12 | `agentory/config.json` holds no `Policy root` key, so the policy root is `docs/`, and `docs/README.md`, its index, does not exist. No policy document names the module that holds the walk. The documents name `record-blocks.test.ts` only in `check:` lines of `docs/architecture.md` and its Korean edition, and those cases stay in that file (*Scope* item 4). | executed | `ls docs`; `git grep -n 'record-blocks' -- docs` |

## Scope

In scope:

1. **The walk's module, `apps/desktop/src/daemon/markdown-walk.ts`.** It holds the walk part as G2 bounds it: Python's white-space list and strip, the GFM line split, the fence delimiter's rules and the walk with its result. Each unit of that part is declared once, in this module. Its opening comment cites `pr-check/lib/blocks.py#walk` as what it ports, names `apps/desktop/test/markdown-walk.test.ts` as the case that compares the two, and says a change to the walk is a change to both. The comment heading the walk part in `record-blocks.ts` goes with it.
2. **`record-blocks.ts` keeps the grammar.** It keeps the kinds, the reader, the writer, the refusals' and the notices' sentences and their helpers, and imports from `markdown-walk.ts` what it reads of the walk. Its opening comment keeps the citation of `pr-check/lib/fields.py` and `test/record-blocks.test.ts`'s comparison with it, says the module reads a text's lines through `markdown-walk.ts`, and no longer cites `pr-check/lib/blocks.py`. Its sentence that the module imports nothing is rewritten in place to say that it imports the walk's module alone and reads no file. It exports no name of the walk part (H1).
3. **Each importer and each citation names the module that declares what it reads.** Each import line of G4 imports each name of the walk part from `markdown-walk.ts` and each name of the grammar from `record-blocks.ts`. Each citation of G5 names `markdown-walk.ts` and the same unit.
4. **The walk's test file, `apps/desktop/test/markdown-walk.test.ts`, of the layer `process`.** It holds the walk's case: the walk and the line split, called in the case's process, return what `pr-check/lib/blocks.py`'s `walk` and `gfm_lines` return in `python3` over texts the file holds, which reach each kind of line the walk tells apart (`frame/plan.md` A8). `record-blocks.test.ts` keeps every case it holds, since each calls a unit of the grammar (G8). The case of `issue-record.test.ts` that calls the walk stays there, since its fact is the issue record, with its import split as item 3 says.
5. **Neither `markdown-walk.ts` nor `record-blocks.ts` passes 800 lines** (G3).

Out of scope:

- **A unit renamed on the move.** The moved names keep their names (H1, `frame/plan.md` A6 and A7).
- **Any file of `pr-check/`.** No file there names the TypeScript module (G6).
- **The listing's reach into `pr-check/lib`.** A change to a file of `pr-check/lib` alone lists no test file (G9), the reader's cases and the walk's case alike. That gap stands before this work and beside it, and *What the daemon could do beyond the issue* below names it for an issue of its own.
- **A further cut of the grammar.** At about 590 lines (G3), `record-blocks.ts` holds one subject, the `iadd` blocks' grammar, and stands under the guide.
- **A change of behaviour.** The walk and the reader return what they return at the base. G7 shows the comparison with Python holds at the moved code, so the case of *Scope* item 4 asks for no fix.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Records read as before | Given any record text, when the daemon or the chain command reads its `iadd` blocks, its tables or its routing, then it returns what it returned at the base, refusals and notices word for word. | `record-blocks.test.ts`'s comparisons with `pr-check/lib/fields.py`, unchanged, and each test file the listing names for the paths the phase changed, passing |
| S2 Each importer reads the declaring module | Given the tree after the build, when the typecheck reads the project, then it passes while `record-blocks.ts` exports no name of the walk part, no import line names a name of the walk part from `record-blocks.ts`, and no citation names a unit of the walk part through `record-blocks.ts`. | `pnpm run typecheck` in `apps/desktop`; searches S1 and S2 of `frame/plan.md` *Phases* each printing nothing; `node apps/desktop/scripts/citations.mjs` at the top exiting 0 |
| S3 The walk has cases of its own | Given `markdown-walk.test.ts`, when it runs, then its case passes against `pr-check/lib/blocks.py` in the tree, and fails where one rule of the walk is changed. The listing names it for `markdown-walk.ts`. | the file's run, shown red as contract rule 15 asks; `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/markdown-walk.ts` |
| S4 Both files under the guide | Given the tree after the build, then `markdown-walk.ts` and `record-blocks.ts` each hold 800 lines or fewer, and the notice names neither. | `wc -l` of both; `node scripts/file-sizes-notice.mjs --grew <base>`; `apps/desktop/test/file-sizes.test.ts` |
| S5 A branch cut before this merge | Given another work item's branch that imports a name of the walk part from `record-blocks.ts`, when it merges the base after this work merged, then its typecheck fails at that import, and it imports the name from `markdown-walk.ts` under the same name (H1). | `pnpm run typecheck` on that branch, which reads each import against the modules as they stand |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/src/daemon/markdown-walk.ts` declares and exports `gfmLines`, `walk`, `Walk`, `fenceOpener`, `fenceCloses`, `Fence`, `stripped` and `NOT_SPACE`, each under the name it holds in `record-blocks.ts` at `5e71528b`, with the same signature and the same results. `record-blocks.ts` declares none of them and exports none of them again. Every other name `record-blocks.ts` exports keeps its name and its module. | The importers of G4 and the citations of G5; another work item's branch that imports one of those names, at its merge of the base; the citations command of #564, which reads `markdown-walk.ts#<name>` as a citation of these units |

## Rule changes

- nothing
  why: The split follows `docs/architecture.md` *Overall layout* as it stands and the rule #564 adds there, and no policy document names the module that holds the walk (G12).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The walk part, with the comment that heads it | `apps/desktop/src/daemon/record-blocks.ts` *The walk* | `apps/desktop/src/daemon/markdown-walk.ts` (*Scope* item 1) |
| The line split | `apps/desktop/src/daemon/record-blocks.ts#gfmLines` | `apps/desktop/src/daemon/markdown-walk.ts#gfmLines` (H1) |
| The walk | `apps/desktop/src/daemon/record-blocks.ts#walk` | `apps/desktop/src/daemon/markdown-walk.ts#walk` (H1) |
| The walk's result | `apps/desktop/src/daemon/record-blocks.ts#Walk` | `apps/desktop/src/daemon/markdown-walk.ts#Walk` (H1) |
| A fence's opener | `apps/desktop/src/daemon/record-blocks.ts#fenceOpener` | `apps/desktop/src/daemon/markdown-walk.ts#fenceOpener` (H1) |
| A fence's closer | `apps/desktop/src/daemon/record-blocks.ts#fenceCloses` | `apps/desktop/src/daemon/markdown-walk.ts#fenceCloses` (H1) |
| A fence | `apps/desktop/src/daemon/record-blocks.ts#Fence` | `apps/desktop/src/daemon/markdown-walk.ts#Fence` (H1) |
| Python's strip | `apps/desktop/src/daemon/record-blocks.ts#stripped` | `apps/desktop/src/daemon/markdown-walk.ts#stripped` (H1) |
| A character that is no white space | `apps/desktop/src/daemon/record-blocks.ts#NOT_SPACE` | `apps/desktop/src/daemon/markdown-walk.ts#NOT_SPACE` (H1) |
| The opening comment's citation of `pr-check/lib/blocks.py` and its sentence that the module imports nothing | `apps/desktop/src/daemon/record-blocks.ts`, its opening comment | The citation stands in the opening comment of `markdown-walk.ts`, and the sentence is rewritten in place (*Scope* items 1 and 2) |
| The names of the walk part in the import lines of G4, and the three citations of G5 | The ten files of G4 and the three of G5 | Each names `markdown-walk.ts` (*Scope* item 3) |

The walk's case of *Scope* item 4 is a case of the suite and no gate, so nothing goes in its return: the walk had no case of its own, and was held only through the reader's cases (G8).

## What the daemon could do beyond the issue

- **Name a file a frame will grow past the guide while the frame is drawn.** This issue exists because #546's first round named `record-blocks.ts` past 800 and deferred the split, after the frame and the build. The daemon knows each file's count and the files a frame's *Scope* names, so the frame stage could hand the framer each such file standing near the guide, and the split would be framed inside the work or filed before the build. Outside this issue's scope: an issue of its own.
- **List the test files that run a file of `pr-check/lib` by its path.** The listing names none (G9), so the daemon's build prompt names neither the reader's comparison nor the walk's for a change to `pr-check/lib/fields.py` or `pr-check/lib/blocks.py` alone, and that change meets its cases first at the broad gate. Outside this issue's scope: an issue of its own, on `scripts/suite-reads.mjs` and the listing.

Nothing from this list is cheap enough and inside this issue's scope to take into this work.

Framed 2026-12-02 by framer, before the build.
