# Closing memo: 1797602920-an-unsaved-edit-is-lost-at-quit-or-reload

## Not verified

- nothing
  why: phases 1 and 2 left no run of their *Verified by* cells untaken, and gave none to the orchestrator.

## Not done

- U14's second half, that the daemon sends no answer after its close, has no case of phase 1. The subject checks `isClosed` before it handles a request and before it sends the answer (`apps/desktop/src/daemon/daemon-unsaved-edits.ts#UnsavedEditsSubject.answer`), and the store writes and removes its files synchronously, so a hand-over under way cannot cross the close. The daemon's close ends each client's socket, so a client of a case has no socket left on which an answer after the close could arrive, and no case can watch for one. U14's first half, the file holding the earlier edit or the new one whole, is held by `apps/desktop/test/daemon-unsaved-edits.test.ts` and `apps/desktop/test/unsaved-edits.test.ts`.
