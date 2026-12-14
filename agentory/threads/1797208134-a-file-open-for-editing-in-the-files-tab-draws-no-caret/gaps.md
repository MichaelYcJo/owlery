# Closing memo: a file open for editing in the Files tab draws no caret (#1224)

## Not verified

| Item | Who must answer |
|---|---|
| closed The caret seen on screen, blinking, in the app as it ships: the case of `apps/desktop/test/file-edit.test.ts` reads the drawing's computed caret colour in an app started in the background, which never has the system's focus, so the caret is never drawn there | The owner, in the editor's typed run of release 0.7.0's second part taken on this branch (`OWLERY_KOREAN_TYPED=1 node scripts/test-in-electron.mjs test/korean-file-edit.test.ts` at `fd4b092f3`, whose code is the broad gate's), asked whether the Files editor showed the caret and whether it blinked, answered on 2026-12-14: "깜빡이" (it blinks). In that run the item ended by a press of the pointer, which the owner's earlier run failed for want of a caret, read as typed. |
