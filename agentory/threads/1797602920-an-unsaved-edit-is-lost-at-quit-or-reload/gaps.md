# Closing memo: 1797602920-an-unsaved-edit-is-lost-at-quit-or-reload

## Not verified

| Item | Who must answer |
|---|---|
| The restart into an update hands each unsaved text to the daemon before the app quits into the release, run with the main process's own restart through Electron's updater, on a build that can update itself. Phase 3's case of the update's word ran the window's press against a stand-in for the main process's handler of the restart, in an app started in the background, which cannot update itself (`apps/desktop/test/unsaved-edit-kept.test.ts`). The window's order before the word is what that case holds; what the main process does after the word is not run. | the orchestrator, who takes the run or leaves it for a person, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
| "Quit Owlery Completely…" hands each unsaved text to the daemon before the daemon ends: read, not run. Its press runs the same `apps/desktop/src/renderer/removal.ts#endDaemon` as "Restart Daemon…", whose hand-over before the end phase 3's restart case ran, and no case presses it with an unsaved edit. | the orchestrator, as the row above states |

## Not done

- U14's second half, that the daemon sends no answer after its close, has no case of phase 1. The subject checks `isClosed` before it handles a request and before it sends the answer (`apps/desktop/src/daemon/daemon-unsaved-edits.ts#UnsavedEditsSubject.answer`), and the store writes and removes its files synchronously, so a hand-over under way cannot cross the close. The daemon's close ends each client's socket, so a client of a case has no socket left on which an answer after the close could arrive, and no case can watch for one. U14's first half, the file holding the earlier edit or the new one whole, is held by `apps/desktop/test/daemon-unsaved-edits.test.ts` and `apps/desktop/test/unsaved-edits.test.ts`.
