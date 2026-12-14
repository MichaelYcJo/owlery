# Closing memo: a file open for editing in the Files tab draws no caret (#1224)

## Not verified

| Item | Who must answer |
|---|---|
| The caret seen on screen, blinking, in the app as it ships: the case of `apps/desktop/test/file-edit.test.ts` reads the drawing's computed caret colour in an app started in the background, which never has the system's focus, so the caret is never drawn there | The owner, in the editor's typed run of release 0.7.0 taken again after this work (`pnpm --filter @owlery/desktop run korean:typed`, its second part), which the release's settle closes this row with |
