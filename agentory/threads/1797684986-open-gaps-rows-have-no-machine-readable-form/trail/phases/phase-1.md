# Phase 1: 1797684986-open-gaps-rows-have-no-machine-readable-form

## What this phase found

**The frame holds.** It was read against the tree at `84b4fa709` before the build. These hold as stated: the coordinates of `frame/plan.md` *Technical context*, G3's block reader and its refusals in `apps/desktop/src/daemon/record-blocks.ts`, G9's close in `apps/desktop/src/daemon/settle.ts#readSettledAt`, G10's sizes, and G13's search, which printed 14 lines of `settle.ts` there. `frame/plan.md` *Judgments of the run* holds no correction row. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**A choice from the `left to the build` row "What `closing-memo.ts` exports to `settle.ts` and to the check of *Scope* item 6".** `apps/desktop/src/daemon/closing-memo.ts` exports these:

- `readClosingMemo(text)` gives the reading of H2 as `MemoReading`. It is `{ is: "old form", line }`, `{ is: "unread", problems }` with each problem's line and the readers' sentence in line order, `{ is: "no block" }`, `{ is: "rows", rows }` with each row's `id`, `item`, `answerer`, `state`, `closure` and the line of its block's opener, or `{ is: "none", grounds }`.
- `memoKeeps(reading)` gives one sentence for each reason the memo keeps its directory. It gives none for `none`, and none for `rows` with no open row. Each sentence names `gaps.md` and the line where the reason stands on one.
- `CLOSING_MEMO_FILE` is `gaps.md`, `OLD_FORM_HEAD` is the old table's head, and `REWRITE_SAYS` is A8's clause "each row is rewritten as an `aicd` block of the closing memo's form".

`settle.ts#readCommit` hands `memoKeeps(readClosingMemo(memo))` to `DirectoryAt.gaps`, which keeps its type, a list of sentences, so `apps/desktop/src/shared/protocol-settle.ts` keeps its shape (*Scope* out item 7). For phase 3: the check commits where `reading.is` is `rows` or `none`. For every other reading, the sentences of `memoKeeps` carry the file, the line and the reason A7 asks the stop to name. The old form's sentence already ends with `REWRITE_SAYS`, which A8 asks for. Reader: phase 3's builder.

**Decisions taken while writing the code.** Each was judged against `frame/design.md` H1 and H2:

- **One kind for both blocks.** `record-blocks.ts#CLOSING_MEMO_BLOCK`, named `closing memo`, holds a row and the block `unverified: none`. `record-blocks.ts#blockAt` picks a block's kind by the key of its first line alone, and both blocks open with `unverified:`. The kind's own check refuses a row without `item:`, `answerer:` or `state:`, a row with `grounds:`, a closed row without `closure:`, an open row with one, and a block `unverified: none` with a row's key or without `grounds:`.
- **The order of the keys is checked by the kind's own check.** H1 gives the fields in order. The reader's own order rule, `Spec.placed`, is documented for keys a block holds any number of, and every key of this kind is held once at most.
- **A placeholder is refused by the shape of the value.** The shape holds the refusal, so the block reader refuses it at its own line.
- **The old form's head is read on the walk's lines** (`markdown-walk.ts#gfmLines`). The white space after it is the walk's list (`markdown-walk.ts#stripped`), so a line's number is the one the block reader gives, and the white space is the list the Python reader takes.
- **The sentences the dialog shows.** The frame says what each reason names (A1, A3, A4) and leaves the words. An open row reads `row <id> of gaps.md is open at line <line>; item: <item>; answerer: <answerer>`. A problem reads `gaps.md cannot be read at line <line>: <the reader's sentence>`. The old form names the line of its head and ends with `REWRITE_SAYS`. A memo with no block reads `gaps.md holds no row block and no \`unverified: none\` block of the closing memo's form`. Reader: the person, through the settle's dialog, and the round.

**A gap of the frame, filled: an HTML heading over a row.** A2's case was first written with the line `<h2>Not verified</h2>` above an open row. That line opens an HTML block, so the walk refuses each fence line after it, and the memo reads `unread` with two problems, not `rows`. The directory is still kept, with the line and the reason. The shape now stands in A3's case of `apps/desktop/test/closing-memo.test.ts`. A2's case holds the shapes A2 names: an entity, a letter of another script and an inline tag. Reader: the round.

**A departure from the frame: A5's link and cut object stand in the case that replaced the removed one.** A5 says the cases that hold the link and the object git cannot read today keep holding them. Both stood inside the case `frame/design.md` *Removes* takes out. So the case that replaces it, in `apps/desktop/test/settle-removal.test.ts` and opening "keeps a directory whose `gaps.md` holds an open row block", holds them again with memos in the new form. Its title names its rows as #1609's, since the file's other titles name rows of #139's design.

**The search of phase 1** (`frame/plan.md` under *Phases*), run from the repository's top at `d085bd129`, printed no line. `git grep` exits 1 where nothing matches. The same pattern with `-c` at `84b4fa709` printed `84b4fa709:apps/desktop/src/daemon/settle.ts:14`, so the search can fail.

```
git grep --no-color --no-line-number -P 'openGapsOf|MEMO_PROSE|MEMO_SECTIONS' -- . ':!agentory/threads/1797684986-open-gaps-rows-have-no-machine-readable-form'; echo "grep exit $?"
grep exit 1
```

**The new case of `settle-removal.test.ts`, seen red** against `settle.ts` and `record-blocks.ts` as `84b4fa709` holds them, run in `apps/desktop` with `OWLERY_BACKGROUND=1`:

```
agentic red --from 84b4fa709 --tests "node scripts/test-in-electron.mjs test/settle-removal.test.ts -t 'holds an open row block'" src/daemon/settle.ts src/daemon/record-blocks.ts
agentic red: red (exit 1 with the paths as 84b4fa709 holds them, exit 0 at HEAD d085bd129; 0 of 2 paths did not stand at 84b4fa709, and 0 files of HEAD's were taken out; 242.3s)
```

**The changed case of `settle-dialog.test.ts` failed against the code before the change, a run not taken for that.** The first `pnpm run test:app` built the app while the run of `agentic red` above held `settle.ts` and `record-blocks.ts` as `84b4fa709` holds them. The built app's dialog then showed the old reader's sentence `gaps.md's Not verified cannot be read: line 5 is no line the closing memo's form writes there` for the open row block. It also removed the directory of the old form's memo, and both cases of the file failed. That run measured the base, so the phase ran `test:app` again at `d085bd129`, below.

**The mutants of the reader, `closing-memo.ts`**, under its cases, run in `apps/desktop` with `OWLERY_BACKGROUND=1`, `<scratch>` being the phase's scratch directory. The pairs break: the old form's head, the white space after it, the refusal of `unverified: none` beside a row, of a second `unverified: none` and of a repeated id, the reading `unread`, the reading `no block`, a closed row's state, the open rows' filter of `memoKeeps`, the notices, the order of the problems, and a closed row's closure. Mutant 11, which took the order of the problems out, survived. The A3 case then gained a memo whose own reader's refusal stands above a block reader's refusal, in `d085bd129`.

```
agentic mutate src/daemon/closing-memo.ts --replace 'if (head !== -1) return' 'if (head === -2) return' --replace 'stripped(line.slice(OLD_FORM_HEAD.length)) === ""' 'line.slice(OLD_FORM_HEAD.length) === ""' --replace 'if (anyRow) problems.push' 'if (false) problems.push' --replace 'else if (none !== null) problems.push' 'else if (false) problems.push' --replace 'if (seen.has(id)) {' 'if (false) {' --replace 'if (problems.length > 0) return' 'if (problems.length > 99) return' --replace 'if (got.blocks.length === 0) return { is: "no block" };' '' --replace 'state: closed ? "closed" : "open"' 'state: "open"' --replace '.filter((row) => row.state === "open")' '.filter(() => true)' --replace '...got.notices];' '];' --replace 'problems: problems.sort((a, b) => a.line - b.line)' 'problems' --replace 'closure: closed ? value("closure:") : null' 'closure: null' --tests "node scripts/test-in-electron.mjs test/closing-memo.test.ts --bail=1" --out "<scratch>/mutants-closing-memo"
agentic mutate: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (16.2s)
```

Mutant 11 again, after the case was added, red. The line quoted is the verdict, which a call of one pair prints first:

```
agentic mutate src/daemon/closing-memo.ts --replace 'problems: problems.sort((a, b) => a.line - b.line)' 'problems' --tests "node scripts/test-in-electron.mjs test/closing-memo.test.ts --bail=1" --out "<scratch>/mutants-closing-memo-2"
red: the cases failed against the mutation (exit 1) (2.6s)
```

**The mutants of the kind, `record-blocks.ts#CLOSING_MEMO_BLOCK`**, under the reader's cases. The pairs break: the order of the keys, a `none` block's row key and its missing `grounds:`, a row's `grounds:`, a row's missing key, a closed row without `closure:`, an open row with one, the placeholder, the state's shape and the id's shape.

```
agentic mutate src/daemon/record-blocks.ts --replace 'if (early !== undefined) return' 'if (false) return' --replace 'if (stray !== undefined) return `the closing memo block reads' 'if (false) return `the closing memo block reads' --replace 'return has("grounds:") ? null : "the closing memo block reads' 'return true ? null : "the closing memo block reads' --replace 'if (has("grounds:")) return "the closing memo block is a row' 'if (false) return "the closing memo block is a row' --replace 'if (lacks !== undefined) return `the closing memo block is a row' 'if (false) return `the closing memo block is a row' --replace 'if (closed && !has("closure:")) return' 'if (false) return' --replace 'if (!closed && has("closure:")) return' 'if (false) return' --replace 'const MEMO_TEXT = `(?!<[^<>]*>$)${TEXT}`;' 'const MEMO_TEXT = TEXT;' --replace 'spec("open|closed", "at most one", "a row' 'spec("open|closed|done", "at most one", "a row' --replace 'spec(`(?<id>${ID})|none`, "one", `it is the row' 'spec(`(?<id>[0-9]+)|none`, "one", `it is the row' --tests "node scripts/test-in-electron.mjs test/closing-memo.test.ts --bail=1" --out "<scratch>/mutants-record-blocks"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (15.5s)
```

**The seam this phase touches, `settle.ts#readCommit` calling `closing-memo.ts#readClosingMemo` and `closing-memo.ts#memoKeeps`**, broken under the cases on both sides. The call was taken out, and the memo's text was replaced by the empty text. Each break was red on the case of `apps/desktop/test/settle-removal.test.ts` opening "keeps a directory whose `gaps.md` holds an open row block". That case replaces the two cases *Removes* takes out, and it holds the wiring they held.

```
agentic mutate src/daemon/settle.ts --replace 'gaps: memo === null ? [] : memoKeeps(readClosingMemo(memo))' 'gaps: []' --replace 'gaps: memo === null ? [] : memoKeeps(readClosingMemo(memo))' 'gaps: memo === null ? [] : memoKeeps(readClosingMemo(""))' --tests "node scripts/test-in-electron.mjs test/settle-removal.test.ts test/closing-memo.test.ts --bail=1" --out "<scratch>/mutants-settle"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (91.7s)
```

**The phase's runs**, in `apps/desktop`, each with `OWLERY_BACKGROUND=1` before the launcher:

- `pnpm run typecheck` exited 0.
- `node scripts/test-in-electron.mjs` ran the 294 files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's changed paths, at `d085bd129`. Those files include `test/closing-memo.test.ts`, `test/settle-removal.test.ts` and the tree-wide `test/citations.test.ts` and `test/file-sizes.test.ts`. It exited 1: `Test Files  1 failed | 290 passed | 3 skipped (294)`. The failed file, `test/daemon-work-items-archive-panes.test.ts`, failed its case opening "archives a work item whose pane runs only where the archive names the pane". The pane's replay held `[process exited with code 0]` and not the text the pane printed before the archive. The same command over that file alone passed: `Test Files  1 passed (1)`. So it failed in one run of two, under the load of 294 files, and its failing assertion reads a pane's replay output, which no sentence of a closing memo or of the settle enters. The phase did not chase it.
- `pnpm run test:app` at `d085bd129`, with nothing else writing the worktree, exited 0: `Test Files  57 passed | 7 skipped (64)`. That run included `test/settle-dialog.test.ts`, the run on the real path of the issue's second *Done when* item. The dialog kept `agentory/threads/2-t`, whose memo is of the old form, with the old form's sentence. It also kept `agentory/threads/3-y` with the open row block's sentence.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/settle-dialog.test.ts` exited 0: `Test Files  2 passed (2)`. `docs/testing.md` asks for that slowed run of a changed case of the layers `process` and `app`.
- `agentory/config.json` declares no `Fast checks` key, so no run over the tree was made at the hand-back.
