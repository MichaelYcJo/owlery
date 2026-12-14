# Plan: 1797208134-a-file-open-for-editing-in-the-files-tab-draws-no-caret

The work item has no frame of a framer (`routing.md`, Planning: the session). This file holds the orchestrator's judgments of the run alone.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-14 | Which prefix the pull request's title takes, and which issues it closes: `fix:`, closing #1224 | The diff mends a defect a person meets in the window, a file open for editing that draws no caret, which #1083 left when it made the Files tab's drawing take typing and kept the rule #1210 wrote for a drawing only read; `fix:` is the prefix the repository's history gives a defect mended, as #1217 took | The owner's convention for commits and pull requests, and #1224's *Done when* |
| 2026-12-14 | Where the caret's colour comes from: `--ink`, the colour of the drawing's text, and not the editor component's own base theme | The component's base theme draws the caret black in a light theme and white in a dark one, which it reads from its own dark flag the window never sets, so a black caret would stand on the dark themes' sunken ground; `--ink` is the text's colour in every theme, so the caret reads as the text does | `docs/design.md` *The file being edited* as the release's settle writes it ("drawn as the file read-only is, with a caret"), and `apps/desktop/src/renderer/themes.css` |
| 2026-12-14 | Whether the screenshot run takes a shot of the change: no | A shot holds no caret: the caret blinks and draws only while the window has the system's focus, which the screenshot run's app started in the background never has, so a shot would read the same with the change and without it. The case of `test/file-edit.test.ts` reads the caret's computed colour, and the owner's typed run of the editor, taken again after this work, reads it on screen | `CLAUDE.md` *Work items across sessions and machines*, the rule that a heavy check runs where its input changed |
