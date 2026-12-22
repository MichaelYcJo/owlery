# Phase 2: 1797893288-the-chains-withholds-stand-on-how-a-row-is-written

## What this phase found

**What phase 3 and issue #1793 import from `apps/desktop/src/daemon/memo-hold.ts`:**

- `HeldAt`: what rows are held against, `{ worktree, directory, head }`. `directory` is the work item's directory by its whole path, and `head` a commit by its whole hash.
- `openRowsHeld(at, rows)`: the open rows of `closing-memo.ts#MemoRow`s that hold no opening of H1 or whose coordinate does not resolve, as `HeldRow`s. It reads the plan and the workflow file at `at.head`, so phase 3 hands it the rows of the memo the head holds. It does not name a row of H1 (e), `before the inspection`, which phase 3 adds: `memo-openings.ts#answererOpening` gives that kind as `beforeInspection`.
- `closedRowsHeld(at, rows, started)`: the closed rows a stage closed that are held (S4). Phase 3 does not read it, since H3 holds no closed row before the inspection.
- `HeldRow`: `{ id, line, of, why }`, where `of` is `answerer` or `closure` and `why` follows the row's name in a sentence.
- `heldSays(path, held)`: the sentence, with no stop at its end, that names the memo's path, each row and the openings a line of theirs takes.
- `MemoStop`: `{ why, until }`. `until` follows the words "only once" and says what ends the stop, since a held row stands in a memo that reads. `ROWS_HOLD_UNTIL` is that text for a held row.
- `stageRowsStop(at, rows, started)`: the two reads together for a crafter stage's record commit, a `MemoStop` or null.

These names are the choice of the plan's row that opens "The names a later phase imports". `openRowsHeld` and `heldSays` stand apart from the stage's own function because S6 names a row "as S2 does".

**Scope item 4 is built in its first half.** The item has the module also decide which rows stop the inspection's start. The phase's Delivers cell and the third row of `## Rule changes` give that decision to phase 3, so no function of the module names a row of H1 (e) and nothing stops before the gate.

**Decisions taken, each judged against `frame/design.md`:**

- `stage-commit.ts#memoStops` gives a `MemoStop` in place of a sentence, and takes `{ held, started }` in place of the commits alone. S8 keeps each stop of today: its sentences and the constant `MEMO_HOLDS` read as before. The one case of `chain-prompts.test.ts` on the prompt's line hands the prompt that object, and what it expects is unchanged.
- A commit counts as held only where git's name for it starts with the digits the row gives, so a branch spelt in seven hexadecimal digits is no commit (H2).
- A path of either kind is taken only where no part of it is empty, `.` or `..`. A record is read through no link, and the memo is told by the file it is and not by its name, so another case of `gaps.md` on a volume that folds case is refused too.
- A record that stands in the worktree and in no commit resolves, as H2 says "the worktree holds a file there".

**Gaps of the frame, filled. The proofer of the round reads each:**

- The frame does not say what "the commit the stage started from" is in a pane. The chain command reads the order after the pass and holds no head from before it (`apps/desktop/role-bundle/skills/implement/fix-pass.md` *The close blocks, last*). It takes the newest commit that wrote the round's or the batch's record the pass answers, which Owlery made before the pass (`chain-command-stages.ts#passPlaceOf`). So a row that a pane's session closes in a commit between that record and the pass is held as the pass's, which H2 asks of a pane's session too.
- S5 leaves a way past the hold in the daemon's chain. Where a stage committed a memo with a row closed in free text and was then refused, the next stage starts at a head whose memo reads that row closed, so no later record commit holds it. The build keeps S5 as written. An open row has no such way, since each open row is held at every stage.

**Each further place outside the policy root that states, cites or reads a row's `answerer:` or `closure:`, or when Owlery refuses a stage's record**, by the search phase 1's record gives and by `git grep -n -i -e 'memoStops' -e 'memo reads' -e 'refuses the pass' -e 'commits nothing of the record'` over `apps/desktop`. The list is a sample, as phase 1's was.

- Changed beyond *Scope* item 5: the comments of `build-stages.ts`, `comment-stages.ts`, `gate-failure-stages.ts`, `daemon-chain-run.ts` and `memo-openings.ts`, and in `docs/architecture.md` the paragraph that opens **Where the work item's routing names a crafter**, with its Korean twin.
- Left as they stand: `agents/crafter.md`, whose rules name no refusal over the memo; `agents/settler.md`, whose rows H3 does not hold; `skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*, whose words on what no code reads still hold; and the cases of the settle with a row in free text, which the settle reads as before (H3).

**A difference from the plan's cell:** `apps/desktop/test/build-stages.test.ts` stands at the guide of `scripts/file-sizes.mjs`, so the cases of a pane went into a file of their own, `apps/desktop/test/chain-command-memo.test.ts`. A later case of the build stages needs a cut of that file first.

**The run on the real path**, at 5f30eae8b with the command `pnpm --filter @owlery/desktop run build` made, in a repository made for the run and removed after it. `<chain>` stands for the built `apps/desktop/dist/chain.js` under the installed Electron's Node, as a pane's launcher starts it, `<pass>` for the file of the answer, and `<item>` for the work item's directory. No agent ran and no daemon listened. The memo's row 2 read `closure: seen on screen` first, and then `` closure: ran `cat feature.txt` at `<the fix>`: it printed the greeting with a full stop ``.

```
<chain> fix-pass <pass> --by "the session"
The fix pass of round 1 failed: the closing memo <item>/gaps.md holds a row out of its form: row 2 at line 12 was closed since the stage started, and its `closure:` line opens with neither opening of a closed row. In that form a closed row's `closure:` line opens with one of "ran `<command>` at `<commit>`", "recorded in `<path>`". Owlery commits the stage's record only once each row it names opens as the closing memo's form gives it, with a coordinate that resolves; the round record at <item>/trail/rounds/round-1.md stands as committed again, and the pass hands back its closes again: in the daemon's chain the next pass does, and in a pane the same call with the answer's file does once the cause is mended.
exit 1, with the head where the fix left it
<chain> owed
the prompt holds the line "Owlery would not commit this stage's record as the worktree stands: ", with the same row
<chain> fix-pass <pass> --by "the session"
{"recorded":"fix-pass","round":1,"commit":"3a37e538d8c74d927663add38dc40af9ed677841","open":[]}
exit 0, in a commit of <item>/gaps.md and <item>/trail/rounds/round-1.md
```

**Claims.** The changed case of `role-bundle-texts.test.ts` was seen red against the bundle as it stood before the phase:

```
agentic red --from 3baed902d --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as 3baed902d holds them, exit 0 at HEAD 81aeea67f; 0 of 1 paths did not stand at 3baed902d, and 0 files of HEAD's were taken out; 3.1s)
```

The cases of `memo-hold.test.ts` were seen red under breaks of the module: each judgment of an opening, a phase, a path, a commit, a record and a row closed before the stage, and the order of the rows. `<breaks>` stands for the `--replace` pairs. The one that survived took out a filter that decided nothing, since an open row holds no `closure:`. The filter was then removed, and the second run breaks the line that stands in its place:

```
agentic mutate apps/desktop/src/daemon/memo-hold.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/memo-hold.test.ts" <breaks>
agentic mutate: 18 mutants, 17 red, 1 SURVIVED, 0 with no verdict (37.0s)
agentic mutate apps/desktop/src/daemon/memo-hold.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/memo-hold.test.ts" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.3s)
```

The seams were seen red in the same way: `stage-commit.ts#memoStops`' call of the hold and the end of its sentence, and the commit each stage's prompt and record commit take as the start, in `build-stages.ts`, `comment-stages.ts`, `gate-failure-stages.ts`, `chain-command-stages.ts` and `chain-command-comments.ts`, and `chain/prompts.ts#memoLine`'s end:

```
agentic mutate apps/desktop/src/daemon/stage-commit.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/build-stages.test.ts" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (47.0s)
agentic mutate apps/desktop/src/daemon/build-stages.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/build-stages.test.ts test/chain-command-memo.test.ts" <breaks>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (126.4s)
agentic mutate apps/desktop/src/daemon/comment-stages.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-command-memo.test.ts" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.5s)
agentic mutate apps/desktop/src/daemon/gate-failure-stages.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.7s)
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-command-memo.test.ts" <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (14.7s)
agentic mutate apps/desktop/src/daemon/chain-command-comments.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-command-memo.test.ts" <break>
red: the cases failed against the mutation (exit 1) (7.2s)
agentic mutate apps/desktop/src/daemon/chain/prompts.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-prompts.test.ts" <break>
red: the cases failed against the mutation (exit 1) (2.3s)
```

**S9 keeps its two halves.** The settle's reader is unchanged, and the case of `memo-openings.test.ts` that phase 1 wrote passed again. `git grep -n -i -e 'gaps' -e 'not verified' -- pr-check` prints the constant `GAPS` of `lib/optin.py`, which `git grep -n -w GAPS -- pr-check` finds at no other line, and comments of `lib/gitcmd.py`, `lib/items.py` and `lib/lines.py`. The one caller of `nothing_block`, which the comment of `lib/items.py` names, is `rule_changes.py`, over the design's section. So the pull request check reads no row of the memo.

**The runs of the plan's *Verified by* cell**, each over the test files `node apps/desktop/scripts/tests-reading.mjs` prints for the paths changed since 3baed902d, where `<files>` stands for those of the layers named:

```
node scripts/test-in-electron.mjs <files of logic, process, daemon and pty>
Tests  4462 passed | 7 skipped (4469), exit 0
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files of app>
Tests  441 passed | 18 skipped (459), exit 0
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/memo-hold.test.ts test/chain-command-memo.test.ts test/build-stages.test.ts test/gate-failure-stages.test.ts
Tests  43 passed (43), exit 0
pnpm run typecheck
tsc --noEmit, exit 0
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The skipped cases are among them the files that start a paid session, that type by hand and that take the screenshots. This phase changes no path of the `screenshots` entry of `Check inputs`, so it owes no screenshot run.
