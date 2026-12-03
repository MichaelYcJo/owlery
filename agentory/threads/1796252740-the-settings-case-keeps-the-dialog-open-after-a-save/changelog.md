# Changelog: the Settings dialog stayed open after a Save the daemon kept, where the close event of its last opening came late

Issue #672. On GitHub's hosted runner, the case of `apps/desktop/test/terminal-basics.test.ts` that saves the stages' models failed at its second Save. The daemon had written `stage-models.json`, yet the dialog stayed open with Save disabled and no refusal. The page delivers a dialog's `close` event at the next frame after the close. Where frames lag, the event of the first Save's close came after the dialog opened again and its Save sent its requests. The dialog's `close` listener then forgot those requests, so the daemon's answers to them closed nothing. The same defect stood in the "New work item" form until #328.

### Fixed

- **The Settings dialog closes at the daemon's answers to a Save, whenever the close event of its last opening arrives.** Its `close` listener returns where the dialog is open again, so a late event leaves the opening's requests, and the file a click asked to open, as they are.
- **The rename dialog of a pane's tab and the dialog that changes a pane's account do the same.** A late close event of the last opening no longer forgets the pane and the request of the next one, so a name or an account sent from it takes effect and the dialog closes at the daemon's answer.

### What stays as it is

- The dialog that asks before a close of panes: its `close` listener holds no state of an opening, and only gives the keyboard back to the pane in front.
- What each dialog sends, what the daemon answers and how a refusal is shown.
- This work item carries no version move, and `docs/` is the settle's.
