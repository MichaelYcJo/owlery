# Design: the typed runs' bar names a full stop or a Space as the sentence's own (#1228)

## Grounding

The tree as read at `60a6a3634`, the routing commit on `origin/release/v0.8.0` at `7914d1658`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, the bullet opening **Each release is built on a release branch of its own.** | The first pull request into the release branch moves the version. This work item is that pull request, so phase 1 carries the move (`frame/plan.md` *Operational impact*). |
| `docs/roadmap.md` *Releases and the tracker*, the bullet opening **A settle runs the `Broad gate` after the version moves, and not before.** | The move lands in a commit of this work item before its broad gate, so the gate reads the moved version. |
| `docs/roadmap.md` *Milestones*, the paragraph opening **The Korean input regression test runs two ways, and each covers what the other cannot.** | A replay does not stand for a macOS input source, so only a person's typed run shows how a person reads the bar. That reading is row Q1 of `frame/questions.md`, and the build ships on the cases of *User scenarios & acceptance*. |
| `docs/testing.md` *The layers* | The bars are composed by functions that start no process, so their cases are of the layer `logic` and read the fixture in the tree. |
| `docs/testing.md` *The runs of a work item* | The phase runs the test files that `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for its change, and `pnpm run typecheck`. |

What produces the misreading, read from the tree:

- G1, read: three places compose a typed run's bar from a fixture line, not one. `apps/desktop/test/editor-korean.ts` composes a line item's instruction as `type <text> (keys: <keys>), then press Return`. `editors:typed` shows it through its own bar function (`apps/desktop/test/editor-typed.test.ts` reads it from `editor-korean.ts`), and the window's editor's run, the second command of `korean:typed`, shows it through its own (`apps/desktop/test/korean-file-edit.ts`). The terminal pane's run, the first command of `korean:typed` (`apps/desktop/test/korean-input.test.ts`), composes its bar in `apps/desktop/test/korean-pane.ts` as `Click the terminal, then type <text> (keys: <keys>) and press Enter. The terminal shows nothing of what you type.`, and reads nothing of `editor-korean.ts` for it. The issue's sentence that `editor-korean.ts` composes all three bars holds for the two editors' runs only.
- G2, read: each of the three writes the line's `text` and `keys` of `apps/desktop/test/fixtures/korean-input.json` bare into an English sentence that ends with its own full stop. For the line `글.` the editors' bar reads `Type 글. (keys: r m f .), then press Return.`: the line's full stop stands where a sentence's would, and the key `.` stands just before the closing bracket. For the line `한 글` the space of the text stands as the gap between two words of the sentence. The keys of a space already read `Space`; the keys of a full stop read `.`. This wording produces the item the owner did not type. The producer stands in the repository, and it is what the issue asks to change.
- G3, executed: the fixture's characters and keys a person can read past. `node -e` over `apps/desktop/test/fixtures/korean-input.json` listed every character of a line's `text` that is not a Hangul syllable, and every token of its `keys` that is not one letter. The characters are a space in `한 글` and in `안녕하세요 반갑습니다`, `1` in `한1` and `.` in `글.`. The tokens are `Space` in the two spaced lines, `1`, `.`, and `Backspace` in `할`. Each space of a text stands where its `keys` hold `Space`, and the full stop where they hold `.`, in the same order. The fixture holds no `typedRun` record.
- G4, read: what produces the person typing `글.` three times in the terminal pane's run (#1228's comment, and #1222's closing comment of 2026-12-14). `apps/desktop/test/fixtures/receiver.sh`, the pane's process, sets its terminal raw and without echo and writes every byte to a file, so the pane draws nothing a person types. The run reads that file only once a Return arrived (`apps/desktop/test/korean-pane.ts`). The bar's sentence that the terminal shows nothing has stood since `f77c8b8e8` of 2026-11-19, before the owner's run, and the person still typed the line three times. So nothing in the run shows a person that a line arrived. This producer stands in the repository too, and #1222's closing comment hands it to #1228 ("#1228 takes both").
- G5, read: the receiver's silence is what the pane's measurement stands on. Its comment reads "Raw and without echo: no byte is changed, held back or answered", and every case that starts the app with `SHELL` set to it reads the bytes it was handed. The run's own process reads the same file the receiver writes, so the run can show what arrived without changing the receiver.
- G6, read: the endings' and the Hanja conversion's instructions in `apps/desktop/test/editor-korean.ts` name one syllable and its letter keys, and their last key by name (`press Space`, `press 1`), so neither holds a character a sentence can swallow. The window's editor's item for a save while composing rewrites an ending's instruction from its first `, then ` (`apps/desktop/test/korean-file-edit.ts`), and the ending's instruction holds no other.
- G7, executed: `git grep -n -e '(keys:' -e 'keys: r m f' -e 'then press Return' -e 'press Enter\. The terminal' -- . ':!apps/desktop/test/*.ts'` at `60a6a3634` printed nothing, so no document, measurement or script outside the test helpers states a bar's wording. Inside them, the cases that pin a bar's text stand in `apps/desktop/test/editor-korean.test.ts`, `apps/desktop/test/korean-pane.test.ts` and `apps/desktop/test/korean-file-edit-run.test.ts`, each of the layer `logic`.
- G8, read: the limit a check of the tree holds the phase's commit to. `scripts/file-sizes.mjs` sets a guide of 800 lines and a limit of 1000 for files under `apps/desktop/test`. At `60a6a3634` (`wc -l`, executed) `apps/desktop/test/korean-pane.ts` holds 477 lines, `apps/desktop/test/editor-korean.ts` 380 and `apps/desktop/test/korean-input.test.ts` 224.
- G9, read: the version move of release 0.7.0 changed two files, in the squash merge `c29b40e82` of #1200 on `origin/release/v0.7.0`: `version` of `apps/desktop/package.json`, and in `.github/workflows/owlery-inspection.yml` the name of the clone step and the tag and the release branch it clones. `apps/desktop/test/records-place-workflow-text.test.ts` holds this repository's workflow to the one a setup writes for the app's version, so the two files move in one commit.

## Scope

1. A line's said form, H1, in a module of its own, `apps/desktop/test/korean-said.ts`. It answers one judgment: how a fixture line's text and keys are told to a person. Both composers of G1 read it, and so does item 3.
2. The two editors' runs, `editors:typed` and the window's editor's run, say a line by H1, as H3 states. Their endings and the Hanja conversion keep their wording (G6).
3. The terminal pane's run says a line by H1, asks for it once, names the key Return, and shows what the pane's process has received of the typing so far, as H2 states.
4. The cases that pin a bar's text (G7) are rewritten to H1, H2 and H3, and cases hold each row of *User scenarios & acceptance* whose *Verifiable how* cell names a case.
5. The version move to the release's number, as `frame/plan.md` *Operational impact* states.

Out of scope:

- The fixture's `text`, `keys` and `steps` stay as they are. H1 names a key at the bar, so no line changes, and a typed run's rewrite of the fixture writes the form it writes now.
- The receiver stays silent (G5). Showing what arrived is the run's, item 3.
- Keeping the events of a terminal pane's line that failed, so a lost key is told from a key nobody pressed. The window's editor's run keeps them and the pane's run does not (#1222's comment). The work is filed apart, and the hand-back names its text.
- What #1230 changes in `editors:typed`: keeping the record when the pane check fails.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 The full stop in the editors' runs | Given the fixture's line `글.`, when `editors:typed` or the window's editor's run shows its bar, then the instruction reads `Type 글, then a full stop (keys: r m f, then the . key), then press Return.`, after the component and the place as before (H3). | A case that composes each run's items from the fixture in the tree, read by the fixture's own reader, and each bar from them. |
| A2 The full stop in the terminal pane's run | Given the line `글.` and nothing received, when the terminal pane's run shows its bar, then it reads `Line 8 of 10. Click the terminal, then type 글, then a full stop (keys: r m f, then the . key) once, and press Return. The terminal shows nothing of what you type, so this bar shows what it received: nothing yet.` (H2). | A case that composes the bar from the fixture's line in the tree. |
| A3 A space in every run | Given the lines `한 글` and `안녕하세요 반갑습니다`, when any of the three runs shows its bar, then the line is said `한, then a space, then 글 (keys: g k s, then Space, then r m f)` and `안녕하세요, then a space, then 반갑습니다 (keys: d k s s u d g k t p d y, then Space, then q k s r k q t m q s l e k)`. A text that opens with a space is said with no empty part before `a space`. | The cases of A1 and A2, and a case of H1 with a line that opens with a space. |
| A4 A line with nothing to name | Given a line whose text holds no space and no full stop, such as `한글` or `한1`, when a bar says it, then it reads `<text> (keys: <keys>)` as the fixture holds them. | A case of H1 over the fixture's lines. |
| A5 What arrived, while the person types | Given the terminal pane's run waiting for a line, when the pane's process receives bytes before a Return, then the bar's last part changes to say them by H1's text rule. `글.` received once reads `this bar shows what it received: 글, then a full stop.`, and `글.` received three times reads its parts three times. Where what arrived equals the line's text, the last part reads the same words as the instruction's text part. | A case of the bar with received bytes, and the person's run, Q1. |
| A6 The bar after a line's wait | Given a line whose Return arrived, when the run moves to its next bar (the replay's, the next line's, or the run's end), then no change of the received part lands after it. | A case of the wait that reads a receiver's file under a temporary folder, as `apps/desktop/test/korean-pane.test.ts` reads one now. |
| A7 A received character with no name | Given the pane's process received a character that is neither a letter, a digit, a space nor a full stop, or bytes that are not UTF-8, when the received part says them, then each such character reads `the character U+<hex>` (H1), as a comma reads `the character U+002C`, and the run goes on. | A case of H1's text rule. |
| A8 A fixture line the bar cannot say | Given a fixture line whose text holds a character that is neither a letter, a digit, a space nor a full stop, or whose spaces and full stops do not stand in the order its keys' `Space` and `.` tokens do, when any run composes its items, then it throws an error that names the line's text, and no bar prints the line bare. | A case of H1 with each such line. |
| A9 The replays and older fixtures | Given the replayed cases of the terminal pane, the window's editor and the editors' measurement, when they run, then they send the same steps and read the same bytes as before, since no replay reads a bar. A fixture an earlier typed run wrote reads as before, since its form is unchanged. | The files `node apps/desktop/scripts/tests-reading.mjs` prints for the change, run by the phase. |
| A10 The version | Given the merged pull request, then `apps/desktop/package.json` holds the release's version, and `.github/workflows/owlery-inspection.yml` clones the tag of that version, or its release branch until the tag exists, under a step named for it. | `apps/desktop/test/records-place-workflow-text.test.ts`. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A fixture line's said form is `<said text> (keys: <said keys>)`. The said text splits the line's `text` at each space and each full stop. Each run of other characters stands as it is, each space reads `a space`, each full stop reads `a full stop`, empty runs are dropped, and the parts are joined by `, then `. The said keys split the line's `keys`, read as tokens between single spaces, at each token `Space` and `.`. Each run of other tokens stands as the fixture writes it, joined by single spaces, `Space` reads `Space`, `.` reads `the . key`, empty runs are dropped, and the parts are joined by `, then `. A line has no said form where its text holds a character that is neither a letter nor a digit (the Unicode categories L and N) and is neither a space nor a full stop, or where its sequence of spaces and full stops differs from its keys' sequence of `Space` and `.` tokens. Composing such a line throws an error that names the line's text (A8). The received part of H2 says bytes by the said text's rule alone, decoded as UTF-8. There each character outside the categories L and N that is neither a space nor a full stop reads `the character U+<hex>`, its code point in upper-case hex of at least four digits (A7). | The person, through each bar; H2 and H3. |
| H2 | The terminal pane's bar reads `Line <n> of <count>[, once more: the bytes differed]. Click the terminal, then type <said line> once, and press Return. The terminal shows nothing of what you type, so this bar shows what it received: <received>.` `<received>` is `nothing yet` until a byte of this typing arrives, and then the said text of every byte the pane's process received since this typing's bar was shown, up to the Return. It changes while the person types and stops changing once the line's wait ends (A5, A6). The bars the run shows after a line, the replay's and the run's end, keep their wording. | The person typing the run's lines. |
| H3 | A line item's instruction in `apps/desktop/test/editor-korean.ts` reads `type <said line>, then press Return`. So the bar of `editors:typed` reads `<component>, <n> of <count>[, once more: the document read otherwise]. Type <said line>, then press Return.`, and the window's editor's bar reads `The window's editor, <n> of <count>[, once more: the file read otherwise]. Type <said line>, then press Return.` | The person typing the two editors' runs. |

## Rule changes

- nothing
  why: the bar's wording is the test harness's, its cases hold it, and no policy document states it (G7).

## Removes

- nothing
  why: the bar's composers and their cases change in place, and no case is removed, moved or narrowed.

## What the daemon could do beyond the issue

- The daemon could run a release's typed runs as steps of the release: start each command in a pane of its own, show the bar's instruction in the inbox beside the run, and file the printed verdicts into the release's records, so the owner does not copy them by hand.
- It could keep every event a typed run records for each line that failed, the terminal pane's run's among them, so a lost key is told from a key nobody pressed without asking the person afterwards.
- It could read a person's typing across runs, such as a line typed several times before its Return, and flag a bar that people misread before anyone files it.

Framed 2026-12-14 by framer, before the build.
