# Closing memo: a file open for editing in the Files tab draws no caret (#1224)

## Not verified

| Item | Who must answer |
|---|---|
| closed The caret seen on screen, blinking, in the app as it ships: the case of `apps/desktop/test/file-edit.test.ts` reads the drawing's computed caret colour in an app started in the background, which never has the system's focus, so the caret is never drawn there | The orchestrator's look at the screen in the editor's typed run of release 0.7.0's second part (`pnpm --filter @owlery/desktop run korean:typed`), started on this branch at `fd4b092f3` with the app as it ships in front: with `korean.txt` open for editing at its first item, the Files tab drew the caret at line 1, column 1, where the run's first syllable lands, in the light ink of the text and not in the window's background. |
