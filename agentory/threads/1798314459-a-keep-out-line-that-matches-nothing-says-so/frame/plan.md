# Implementation Plan: a keep-out line that matches nothing says so (#2036)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| C1. The Save is stored, and its answer names the idle lines | A work item made between the Save and the correction gets the file | chosen: refusing the Save would not keep the file out either, and a line for a file that does not exist yet may stay. The person is told before they leave the settings |
| C2. The settings stay open at such an answer, and the status line takes the text too, as it takes every `said` | A person who only wanted to save presses once more to close | chosen: the line is corrected where it is read, and a person who closed the settings meanwhile still meets the text |
| C3. Every line of the person's is judged, one that adds among them | A person who names a file that does not exist yet, such as `.env` in a fresh clone, is told at each Save that changes the patterns | chosen: a line meant to keep a file out can read to git as one that adds, and no list of such spellings is whole (`frame/grounding.md` F3) |
| C4. A leave-out line is judged by the end result: it is idle where nothing it matches is kept out once every line has acted | One more question to git for each line at a Save | chosen: it is what the person asked of the line, and the order and the overlap of lines give no false word (S7) |
| C5. The lines are read at a Save that sets the patterns, and the answer waits for the reading | In a repository whose texts name a large folder, "Save" stays off for as long as the folder's names take to read | chosen: each creation of a work item already waits for the same reading (`frame/grounding.md` F9), and the Save is stored before it |
| C6. A line that is idle at a work item's creation is named in that work item's view, from one optional field stored with its setup | The word comes once the file is copied, and a person who does not open the view does not meet it | chosen: it is reached by every way to a work item, the hand-overs with no form among them, and the copy has the reading already (`frame/grounding.md` F9, F11). A place before the creation reaches the form alone |
| C7. The view names leave-out lines alone | A line with a space before `!`, saved under an earlier build, is not named | chosen, as the orchestrator decided: a take-in line that names nothing copies nothing, and `.env` in a fresh clone would be named at each work item |
| C8. For a worktree kept ready the lines are read at the take | The take asks git one question more for each leave-out line | chosen: read at the making, the word can be false by the take (`frame/grounding.md` F12, S16) |
| The names and arguments through which phase 1's module gives H2 | Phase 2 calls a name that does not stand | left to the build: phase 2 stands on them, and reads them in `trail/phases/phase-1.md` under `## What this phase found` |
| The words of the texts, of the documents and of the READMEs, beyond what S1, S10, S13 and H1 state | Either wording says what holds | left to the build: no program reads them |
| How the new module takes its readings from `apps/desktop/src/daemon/included-paths.ts`, how often git is asked, and how the settings take the answer that does not close them | Either way gives the rows of the design | left to the build: no other person, program or later phase reads them. `apps/desktop/src/renderer/renderer.ts` stands near the limit of `scripts/file-sizes.mjs` (`frame/grounding.md` F10), so what the settings do with the answer stands with the settings |
| A line in a folder that nobody can read now, where a match cannot be told | The line is told of though its file could not be copied either, or it is passed over | left to the build: the copy of that folder fails and says so either way |
| Each further place, outside the policy root, that states R1 or R2 of the design and that its searches did not print | A comment goes on stating the old fact | left to the build: the proofer stands on which places each phase rewrote, and reads them in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A person who saves a line of "Your files to copy" that does nothing now is told so in the settings, with the line, and corrects it or keeps it. *Scope* items 1 to 3, and items 5 and 6 for the settings; H1 and H2; the rows of `## Rule changes` for the Save and the settings; and the statements of R1 | From `apps/desktop`: `pnpm run typecheck`, and `node scripts/test-in-electron.mjs <files>` over the files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` lists from the top. The built-app files whose cases drive a repository's settings, by the same command: `test/setup-approval-window.test.ts` and `test/dialog-keeps-place.test.ts`. From the top: `node scripts/documents-check.mjs`. For the first *Done when* item, one run on the real path: a case of `apps/desktop/test/setup-approval-window.test.ts` saves a mistyped leave-out line in the settings of the built app, reads the text with the line in the open settings, corrects the line, sees the settings close, and creates a work item whose worktree holds no such file. For the second, one case for each way the issue lists (S1 and S3 to S6), over real git and real files. `pnpm --filter @owlery/desktop run screenshots`, for the view `settings-setup`, whose shot the work item commits. No run is given to the orchestrator | 120eee39b |
| 2 | H2 | A person whose keep-out line kept nothing out of a new worktree reads so in that work item's view, with the line, also where the line stopped to match after its Save. *Scope* item 4, and items 5 and 6 for the view; H3; the rows of `## Rule changes` for the setup and the section "Setup"; and the statements of R2 | From `apps/desktop`: `pnpm run typecheck`, and `node scripts/test-in-electron.mjs <files>` over the files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` lists from the top, and over `test/setup-approval-window.test.ts`. From the top: `node scripts/documents-check.mjs`. One run on the real path: the built-app case of phase 1, before it corrects the line, keeps the mistyped line by a second press, creates a work item, and reads the line under "Setup" in its view, with the file in the worktree. `pnpm --filter @owlery/desktop run screenshots`, for the view `setup-failed`, whose shot the work item commits. No run is given to the orchestrator | ab049c362 |

## Overlap with the release

Read on 2026-12-27, each frame as it stood in its worktree. The frames of items 9, 10, 11 and 12 were not drawn yet, so their rows and their silence are read from their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| Item 6, #2044 and #2053 | `apps/desktop/src/shared/protocol.ts`; other rows of `docs/design.md` *Components and their states* and other paragraphs of `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*. `apps/desktop/src/renderer/view/facts.ts`, in another section of the view. It moves the characters behind the showing of a setup's text, which phase 2 calls and does not change | #2036 | This work is the smaller diff, and the other changes no line it writes |
| Item 1, #2016 and #996; item 2, #2017; item 5, #2013 | Other paragraphs or rows of the same sections of `docs/product.md` and `docs/design.md`; in item 1 `apps/desktop/src/shared/protocol.ts`, in items 2 and 5 `apps/desktop/src/shared/protocol-work-item.ts`, and in item 5 `apps/desktop/src/renderer/view/facts.ts`, each in another part of the file | Either | No sentence is shared, and the later one merges the base |
| Item 11, #2012 | Its issue changes what the ask for a setup command's approval says or knows. That can meet the settings' rows of `docs/design.md`, the paragraphs of `docs/architecture.md` *State lives in three places*, `apps/desktop/src/renderer/repository-dialogs.ts` and `apps/desktop/test/setup-approval-window.test.ts` | #2036 | Its frame was not drawn, and this work is likely cleared first |
| Item 4, #2021 and #2022 | `apps/desktop/src/renderer/shared.ts`, which draws the view's sections: that work's part is the steps for the person, and this one's is "Setup" | Either | No line is shared |
| Item 10, #583 | Its issue asks for one place that says how the daemon runs git past the person's configuration. This work asks git through the calls of `apps/desktop/src/daemon/included-paths.ts` and adds no `git log` | Either | Neither reads what the other changes |

Of the milestone's issues with no work item yet, #2072 meets this work: it asks for one place that says which answers a dialog draws once a held press ends, and this work adds an answer the settings draw. This work merges first, and #2072 reads that answer with the others.

## Operational impact

- No migration, no new dependency and no new environment variable. The setup stored with a work item in `repositories.json` gains one optional field (H3), and H1 uses a field the protocol has, so a window and a daemon of two builds work together.
- A Save that changes "Your files to copy" waits for a reading of the folders the patterns name, as each creation of a work item does. A creation asks git one question more for each line that starts with `!`.
- The work carries no move of the version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issue propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame as the framer first handed it back, before its first commit; this commit holds it with the fold of the row below | "`skills/implement/frame-reading.md` *The frame is read against the issue at the spawn*" |
| 2026-12-27 | Which cases left out are built? One: a line that became idle after its Save | a file meant to stay out reaches a new worktree with no word, which is the harm the issue describes, and renaming the file is an ordinary way there; the framer folded it as phase 2, S13 to S18 | "`skills/implement/frame-reading.md` *Each case left out is decided before the build*" |
