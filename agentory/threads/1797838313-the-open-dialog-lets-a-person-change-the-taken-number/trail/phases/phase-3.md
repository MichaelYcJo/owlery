# Phase 3: 1797838313-the-open-dialog-lets-a-person-change-the-taken-number

## What this phase found

**What phase 4 reads.** The views of H4 read these, each in `apps/desktop/src/renderer/view/release.ts` unless it says otherwise:

- The ids of a release's row, where `<id>` is the release's id: the field `release-word-<id>`, an `input` whose `data-word` holds the id; the press `release-word-press-<id>`, a quiet button whose label is `TAKE_NUMBER`, "Take this number"; the hint `release-word-hint-<id>`, a `p.field-hint`; and the refusal `release-word-refusal-<id>`, a `p.refusal` with `role="alert"`, hidden while no refusal stands. The field and the press stand in a `span.row` after the row's sentence, `li > span.sentence`, and before the answers again on the merge, "Continue", the presses of a draft and the milestone's issues. The row's `li` gains the class `word`, whose rules stand in `apps/desktop/src/renderer/index.html` under the comment that names #1699.
- The texts: `numberSays` composes the row's sentence of the number (R1), after the close's sentence. `WORD_HINTS.beforeStep` is the hint of a release whose number is not taken yet, and `WORD_HINTS.waits` the hint where the close waits for the word. `WORD_EMPTY` is the window's own sentence for a press with an empty field, and `RELEASE_WORD_OLDER_SAYS` its sentence for a daemon of an earlier build (R4). A refusal from the daemon is a sentence of `WORD_REFUSED` of `apps/desktop/src/daemon/release-number.ts`, drawn with its code spans as code. The close's own sentence of the wait is `NUMBER_SAYS.waitsForWord` of the same file.
- The grounds stand in the sentence as one code span written by `apps/desktop/src/renderer/view/inspection.ts#asCode`, so a backtick inside them shows as written.
- A release kept as planned with the daemon's sentence of why (the view `release-number-kept`) holds a `numberTaken` whose `proposed` and `grounds` are null and whose `says` is a sentence of `NUMBER_SAYS`, such as `NUMBER_SAYS.unread`. Its row then says that sentence alone after the close's sentence, since its number is the planned one.
- Every open release whose number is not taken yet now offers the field with the hint before the step, so the open release 0.2.1 of the screenshot run's scene offers it. The view `release` of `apps/desktop/test/screenshots-release.ts` waited for exactly one `span` and two enabled buttons in that release's row. This phase changed those two waits: the rows are read as `> li > span.sentence`, and the count of enabled buttons reads `"0,2,3,2"`. The screenshot run is phase 4's heavy command, so no run of this phase read the changed waits.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- The wording of the row's sentence and of the field's hint (the row on wording). R1 and the `add` row of `docs/design.md` ask for one sentence that names the planned number, the proposal with its grounds or the sentence of why there was none, the person's number and the sentence of a rename that failed. The last two of those are whole sentences the daemon wrote. So the row says one sentence of its own and then the daemon's sentences as they stand: `says`, then `milestoneSays`. Where a release kept its planned number with no word and no proposal, the row says the daemon's sentences alone. The readers are the round and phase 4.
- Where the case of F1 stands (the row on F1). It stands in a file of its own, `apps/desktop/test/release-dialog-word.test.ts`. Its app starts on a run folder and a stand-in for `gh` of its own, and `apps/desktop/test/release-dialog.test.ts` already starts two apps one after the other. A file of its own runs beside the other built-app files. The stand-in for `gh` is the case's own: the stand-in `apps/desktop/test/release-gh.ts` gives fails the close's read of the pull requests into the branch, so the close never reaches its wait. `docs/testing.md` *Stand-ins* names a stand-in a case names as one of the two a built-app case may run.
- Whether a file past the guide stays whole (the same row). `node scripts/file-sizes-notice.mjs --grew origin/release/next` named `apps/desktop/src/renderer/index.html` alone, which `scripts/file-sizes.mjs` excepts. `apps/desktop/src/renderer/renderer.ts` is unchanged: the daemon's refusal of a word reaches the dialog through the existing `takeReleaseRefusal`, and the lists through the existing call of `showRelease`.

**Gaps of the frame filled, each read by the round.**

- A press with the field empty. R3 names a field that holds a text. Decision: the window sends nothing and says `WORD_EMPTY` under the field, as the dialog's press that opens a release says "Type the version of the release." for an empty version. Grounds: no other program reads that case, and the daemon would quote an empty fence. Judged against `frame/design.md` R3.
- Return in the field. The field stands inside `#release-form`, whose submit opens a release, so a Return would send `openRelease`. Decision: Return in the field sends the word and is kept from the form. Judged against `frame/design.md` R3 and the row *The number of a release in the dialog that opens a release* of `docs/design.md`.
- A redraw while the person types. `showRelease` makes each row anew, at each lists the daemon sends among other times, and a field taken out of the page loses the keyboard. Decision: the field the keyboard was in takes the keyboard and its selection back once drawn. Judged against `frame/design.md` R3.
- The window's writer of a code span. The daemon's `codeSpan` stands in `apps/desktop/src/daemon/release-close.ts`, which the window does not import. Decision: `asCode` stands beside the reader in `apps/desktop/src/renderer/view/inspection.ts`, and its case reads each text back whole. `apps/desktop/src/renderer/failing-case-issue.ts` holds a writer of its own for the Markdown of an issue on GitHub, which this phase left as it stands. Judged against `frame/design.md` R1 and C1.
- The dialog keeps what it holds of a release's word after the daemon took the word. Decision: nothing drops it, since a release that took a word takes no other (`protocol-release.ts#takesWord`) and its row draws no field whatever the dialog holds. Judged against `frame/design.md` W3 and R3.

**Cases changed, and why.** Four selectors of `apps/desktop/test/release-dialog.test.ts` read every `span`, `p` or `button` of a release's row, and an open release's row now holds the parts of the word too. They now read `li > span.sentence`, `li > p` without the ids `release-word-`, `li.asks > button` and the buttons that are children of the row. Each assertion is unchanged, and the file ran green after the change (*Commands*).

**The census of the places that state the window's reading of backticks** (the frame's `left to the build` row on further places). It is a sample of spellings: `git grep -n -I -E "between (two )?backticks|run between backticks|single backticks|backtick with no partner|between backticks" -- apps/desktop/src apps/desktop/test apps/desktop/role-bundle docs`. Changed: the docstrings of `codeParts` and `codeNodes`, the comment of the release's sentence in `apps/desktop/src/renderer/release-dialog.ts`, and the comment of the dialog's rules in `apps/desktop/src/renderer/index.html`. Kept: the comments of `apps/desktop/src/renderer/adoptions.ts` and `apps/desktop/src/renderer/dialog.ts`, and the helpers `said` of `apps/desktop/test/adoptions-dialog.test.ts` and `apps/desktop/test/shared-github-dialog.test.ts`, which speak of texts the daemon fences with one backtick; the hits under `apps/desktop/src/daemon` and `docs`, which name what a writer writes or what a record's reader reads; and the title of the reader's first case in `apps/desktop/test/view-inspection.test.ts`, whose cases hold under C1. The search over `apps/desktop/src/renderer` and `apps/desktop/src/shared` for code that reads a backtick printed `apps/desktop/src/renderer/view/inspection.ts` and `apps/desktop/src/renderer/failing-case-issue.ts`, which writes Markdown and reads none, so the window holds one reader of code spans.

**Statements HEAD contradicts.** None was found in `routing.md` or in the frame.

**Commands.** Each ran in `apps/desktop` unless it says otherwise, and `<scratch>` stands for the builder's scratch directory. `node apps/desktop/scripts/tests-reading.mjs <the phase's changed paths>`, run at the repository's top at `64edf669e` over the paths `git diff --name-only 440f4dca1 HEAD` printed, printed 85 files: `<scratch>/notapp.txt` holds its 13 files of the layers other than `app`, and `<scratch>/app.txt` its 72 files of the layer `app`. The two lists ran at `64edf669e`. `fe4db8996` changed one comment of `apps/desktop/src/renderer/release-dialog.ts` after them, and the typecheck, the slowed run and the documents' leg ran at `fe4db8996`.

```
node scripts/test-in-electron.mjs $(cat <scratch>/notapp.txt)
      Tests  296 passed (296)
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <scratch>/app.txt)
      Tests  440 passed | 18 skipped (458)
pnpm run typecheck
tsc --noEmit  (exit 0)
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog-word.test.ts test/release-dialog.test.ts
      Tests  7 passed (7)
node scripts/documents-check.mjs  (at the repository's top)
The documents' leg passed: 8 documents, each with its Korean twin.
```

The run on the real path of F1 is `test/release-dialog-word.test.ts` in the second and the fourth runs above, on the built app, with the person's own git, a bare remote of the case's own, and the case's stand-in for `gh`. The repository declares no `Fast checks` key and no lint or format tool, so neither ran. One earlier run of `test/release-dialog-word.test.ts` failed before its case, when the app's page did not load while another worktree's whole suite ran, and the next run passed.

**Mutation claims.** The new cases of `apps/desktop/test/view-inspection.test.ts`, `apps/desktop/test/view-release.test.ts` and `apps/desktop/test/release-dialog-word.test.ts` are cases of units this phase adds or rewrites, and their red is the mutants below. None was shown red with `agentic red`, since each reads a function or a part of the page the old code lacks. The breaks of the reader of code spans and its writer ran at `af9bec85f`:

```
agentic mutate apps/desktop/src/renderer/view/inspection.ts --replace 'while (close !== null && close[0].length !== fence) close = runs.exec(text);' '' --replace 'runs.lastIndex = open.index + fence;' '' --replace '? code.slice(1, -1) : code' '? code : code' --replace 'code.endsWith(" ") && code.trim() !== ""' 'code.endsWith(" ")' --replace 'run.length)) + 1);' 'run.length)) + 2);' --replace 'const pad = text.startsWith("`") || text.endsWith("`") ||' 'const pad =' --replace '|| (text.startsWith(" ") && text.endsWith(" ") && text.trim() !== "")' '' --replace 'if (open.index > at) parts.push' 'if (open.index > at + 1) parts.push' --replace 'if (at < text.length) parts.push' 'if (at < text.length - 1) parts.push' --tests "node scripts/test-in-electron.mjs test/view-inspection.test.ts --bail=1" --cwd apps/desktop --out <scratch>/mutants-inspection
agentic mutate: 9 mutants, 7 red, 1 SURVIVED, 0 with no verdict (313.9s)
```

The second mutant, the reader that goes on after a run no run of its length closes, gave no verdict: without that line the reader reads the text again from its start and has no end, and the run timed out after 300 s. The eighth survived, since no case held one character of words before a span. The case written for it at `8f1d78259` is red under the same break:

```
agentic mutate apps/desktop/src/renderer/view/inspection.ts --replace 'if (open.index > at) parts.push' 'if (open.index > at + 1) parts.push' --tests "node scripts/test-in-electron.mjs test/view-inspection.test.ts --bail=1" --cwd apps/desktop --out <scratch>/mutants-inspection-2
red: the cases failed against the mutation (exit 1) (1.8s)
```

The breaks of the row's sentence, the field of the word and the dialog's state of it ran at `7441d9ef3`. In order, they are: the release with no taken number; the planned number; the grounds; the word; the proposal after a word; the sentence of a word before the step; the proposal before a word; the planned number with nothing else; each of the two daemon's sentences; the release that takes the word; the hint of the wait; the press off; the typed text; the refusal; the join of a sentence after another; the field of the row; the sentence of the number after an open, a closing and a closed release's close, and after a later build's; and, of the state, the press that waits, the trim, the empty field, the refusal cleared at a press, the empty refusal, the request matched, the refusal of no request, the window's own sentence, the press let go at a refusal, the press let go at the connection's close, and the field held.

```
agentic mutate apps/desktop/src/renderer/view/release.ts (30 --replace pairs, one for each break above in that order) --tests "node scripts/test-in-electron.mjs test/view-release.test.ts --bail=1" --cwd apps/desktop --out <scratch>/mutants-release
agentic mutate: 30 mutants, 29 red, 1 SURVIVED, 0 with no verdict (34.3s)
```

The mutant that survived is the sentence of the number after a later build's sentence. The case written for it at `505c0fb74` is red under the same break:

```
agentic mutate apps/desktop/src/renderer/view/release.ts --replace 'so this window offers nothing for it.`, numberSays(release)) };' 'so this window offers nothing for it.`, "") };' --tests "node scripts/test-in-electron.mjs test/view-release.test.ts --bail=1" --cwd apps/desktop --out <scratch>/mutants-release-2
red: the cases failed against the mutation (exit 1) (1.8s)
```

The seams this phase touches are the dialog's draw and send of the word in `apps/desktop/src/renderer/release-dialog.ts`, which the case of F1 holds on the built app. They ran at `64edf669e`, in order: the draw of the field; the keyboard taken back after a redraw; the selection taken back; the typed text kept; the Return that sends; the Return kept from the form; the press off while it waits; the sentence of an empty field; the send of the word; the refusal taken; the refusal hidden while none stands; and the press let go at the connection's close.

```
agentic mutate apps/desktop/src/renderer/release-dialog.ts (12 --replace pairs, one for each break above in that order) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog-word.test.ts --bail=1" --timeout 900 --cwd apps/desktop --out <scratch>/mutants-dialog
agentic mutate: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (640.8s)
```

The mutant that survived is the call of `wordsUnanswered` at the window's connection to the daemon closing. No built-app case closes the daemon while a press of a word waits, and the unit itself is held by the case of R3 in `apps/desktop/test/view-release.test.ts`. No case was written for the call, and `gaps.md` `## Not done` names it.
