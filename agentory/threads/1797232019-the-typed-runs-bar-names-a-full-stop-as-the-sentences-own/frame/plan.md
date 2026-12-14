# Implementation Plan: the typed runs' bar names a full stop or a Space as the sentence's own (#1228)

## Technical context

The tree as read at `60a6a3634`.

- `apps/desktop/test/editor-korean.ts`: the instruction of each line item, which `editors:typed` and the window's editor's run show (`frame/design.md` *Grounding* G1, G6).
- `apps/desktop/test/korean-pane.ts`: the terminal pane's bar, and the reading of the receiver's file the terminal pane's run waits on (G1, G4).
- `apps/desktop/test/korean-input.test.ts`: the terminal pane's typed run, which shows the bar and waits for each line (G4).
- `apps/desktop/test/korean-file-edit.ts` and `apps/desktop/test/editor-typed.test.ts`: the two editors' bars, which read the instruction and keep their own frame of it (G1, G6).
- `apps/desktop/test/fixtures/korean-input.json`: the lines, unchanged (G3).
- `apps/desktop/test/fixtures/receiver.sh`: the pane's process, unchanged (G5).
- `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`: the version move (G9).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Name each key a sentence can swallow in words, by H1, at the bar | A later fixture line that holds a comma or a question mark would have no name; A8 makes its composition throw on the commit that adds it, so no bar prints it bare. | chosen: the issue asks for it, and the fixture keeps the form the typed runs write and the replays read. |
| Quote or bracket the line's text, as `Type "글." (keys: r m f .)` | An English reader takes a full stop just inside closing quotes as the sentence's own, and the key `.` still stands bare before the keys' closing bracket. | rejected |
| Rename the fixture's key token `.`, as `Period` | The text `글.` still prints bare in the sentence, and the change rewrites the data that every replay and #1230's run read, for no gain over naming the key at the bar. | rejected |
| The issue's example word for word, `Type 글 and then a full stop (keys: r m f, then the . key)` | It joins the text's parts with ` and then ` and the keys' parts with `, then `, two joiners for one list, and a line of three parts reads `한 and then a space and then 글`. | rejected |
| H1 in a module of its own, `apps/desktop/test/korean-said.ts`, read by both composers of G1 and by H2's received part | A composer that writes a line bare without the module is not caught by the module; the cases of A1 to A3 compose every run's bar from the fixture and catch it. | chosen: both composers stand in files that answer for other subjects, the pane's case and the editors' items, and two copies of the wording drift, as G1 shows the issue's account already did. |
| H1 written twice, in `apps/desktop/test/korean-pane.ts` and in `apps/desktop/test/editor-korean.ts` | The two wordings drift, and a fix to one leaves the other bar misread. | rejected |
| H1 added to `apps/desktop/test/korean-pane.ts`, which both composers already import | The file answers for the pane's case and its typed run's record, and would hold a second subject. | rejected |
| The terminal pane's run shows, in its bar, what the pane's process received of the typing so far, read from the receiver's file (H2) | The run changes the bar's text while the person composes in the terminal. A page script that sets another element's text moves no focus, so the composition should stay as it is; only a person's run at a Korean input source shows it (Q1). | chosen: it changes what produces the repeated typing (G4), and it leaves the receiver that every pane case stands on as it is (G5). |
| The bar's sentence alone: the line is typed once, and the terminal shows nothing | The bar already said that the terminal shows nothing (G4), and the person typed `글.` three times; a sentence leaves the person with no sign that the line arrived. | rejected: the fix of the symptom alone. Q2 of `frame/questions.md` offers it to the owner as a narrowing. |
| Replace the receiver's silence: the receiver echoes what it receives to its terminal | Every case that starts the app with the receiver as `SHELL` draws the echo. An echoed escape sequence can make the terminal answer with bytes that the pane's process then receives, so the measurement would read bytes nobody typed. | rejected: the premise that keeps the receiver silent is checked in its own comment (G5), and the run reads the same file without it. |
| A fixture line that H1 cannot say throws (A8) | A fixture author who adds such a line meets the throw in the logic cases, and adds the character's name to H1 in the same change. | chosen: a person cannot type a key from a code point. |
| A fixture line that H1 cannot say reads its character as `the character U+<hex>` | The person reads a code point where a key's name was owed, and types nothing, as with `글.`. | rejected |
| The terminal pane's bar names the key Return, and asks for the line once | None found: the key's label on a Mac keyboard is return. | chosen: the editors' bars name it so, and #1228's comment asks that "a line is typed once and ended with Return". |
| How the received part stays current during the wait, its interval included | The person sees the part change late by the interval at most. | left to the build: no person, program or later phase breaks on either way, since A5 and A6 hold the result and the line's verdict reads the bytes, not the bar. |
| Whether the window's editor's item for a save while composing keeps rewriting an ending's instruction from its first `, then ` | None: H1 adds no `, then ` to an ending's instruction (G6). | left to the build: no person, program or later phase breaks on either way, since the item's bar reads the same and `apps/desktop/test/korean-file-edit-run.test.ts` pins it. |
| A place outside the policy root that states a bar's wording and that G7's search did not print | A comment or a case keeps the old wording beside the new. | left to the build: the proofer reads each such place the build found, in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The typed runs' bars name a full stop and a space in words, the terminal pane's bar asks for a line once and shows what arrived, and the version moves to the release's number. *Scope* items 1 to 5; H1, H2 and H3. | `pnpm run typecheck` in `apps/desktop`. The test files `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run with `node scripts/test-in-electron.mjs test/<file> …` in `apps/desktop`: the layer `logic` for the cases of A1 to A8 and A10, and the layer `app` for A9's replays. A file of the layer `app` whose case the phase changes runs once more under `OWLERY_TEST_SLOW=1` (`docs/testing.md` *The runs of a work item*). The promises A1 to A8 are what the composers write from the fixture, and each is held by a case that reads `apps/desktop/test/fixtures/korean-input.json` in the tree through its own reader, never a copy. A10 is held by `apps/desktop/test/records-place-workflow-text.test.ts`, which reads both version files in the tree. The run on the real path of A1, A2, A3 and A5 is a person's `pnpm --filter @owlery/desktop run korean:typed` and `pnpm --filter @owlery/desktop run editors:typed` at a macOS Korean input source. It needs a platform no machine of the run has, since an agent's input reaches no Korean input method, so the orchestrator takes it as Q1 of `frame/questions.md`. | 76563017b |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1230 (`test/1230-no-persons-run-of-the-editors-typed-run-has-finished`) | Read on 2026-12-14: its branch holds its routing and no frame. Its issue asks that `editors:typed` keep its record and print its verdicts when the pane check fails, which likely changes `apps/desktop/test/editor-typed.test.ts`, `apps/desktop/test/memory.ts` and the typed run's functions of `apps/desktop/test/editor-korean.ts`. This work changes the line items' instruction in `apps/desktop/test/editor-korean.ts` and its cases in `apps/desktop/test/editor-korean.test.ts`, and may change `apps/desktop/test/editor-typed.test.ts` where it composes the bar. | #1228 | This item carries the version move, so it is the release's first pull request. #1230's issue asks for #1228 first, so the owner's run of `editors:typed` reads the new bar. #1228 is the smaller diff, and #1230 meets the integration when it merges the base, inside rounds it spends anyway. |
| #266 (`feat/266-the-installed-app-does-not-update-itself-from-github-releases`) | Read on 2026-12-14: its branch holds its routing and no frame. An update from GitHub Releases reads the app's version, and the work may change `apps/desktop/package.json`, which this work's version move changes. | #1228 | The version move is the release's first pull request, and #266 reads the moved version once it merges the base. |

The other open items of the milestone, #919, #147, #917, #811, #135, #73, #70 and #1082, were read on 2026-12-14 by their issues, whose bodies name none of the files above, and none of their branches holds a frame. None meets this work beyond the version move, which each takes by merging the base.

## Operational impact

- This pull request carries the release's version move. Phase 1 makes it, in the phase whose commit adds `changelog.md`, by the crafter that writes the changelog entry. It writes `version` of `apps/desktop/package.json`, and in `.github/workflows/owlery-inspection.yml` the name of the clone step, the tag `v<version>` and the branch `release/v<version>` it clones (G9). The phase reads the number from the milestone of #1228, `gh issue view 1228 --json milestone`, which read `release: 0.8.0` on 2026-12-14, and from the release branch the pull request merges into.
- Nothing else. The change is to the test harness's typed runs and adds no migration, no environment variable and no dependency. A person who runs `korean:typed` or `editors:typed` reads the new bars.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-14 | What did the orchestrator's reading of the frame against the issue at the spawn propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. The issue's instances, `글.` and the Space of `한 글`, stand in rows A1, A2 and A3; the three runs of the issue's last paragraph stand in *Scope* items 2 and 3; H2's received part goes past the issue's words on the producer G4 names, and Q2 offers the narrowing. | The frame at `b1454c170`; issue #1228's *What would fix it*. | The plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*. |
| 2026-12-14 | Which frame statement this corrects: `frame/design.md` *Data & interfaces*, H1, the sentence opening "The received part of H2 says bytes by the said text's rule alone". In its place: in the received part, each character outside the Unicode categories L and N that is neither a space nor a full stop is a part of its own, read `the character U+<hex>` with its code point in upper-case hex of at least four digits, and joined to the parts beside it by `, then ` as every other part is; so `글,` received reads `글, then the character U+002C`. | Phase 1's builder filled the gap: H1 said how such a character reads and not how it joins the run beside it, and joined bare `글,` would read `글the character U+002C`. Recorded in `trail/phases/phase-1.md` at `76563017b`. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, the paragraph opening **A decision made after the frame is committed**. |
