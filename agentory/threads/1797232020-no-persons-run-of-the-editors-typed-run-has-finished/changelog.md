# Changelog: a person's typed run into an editor keeps its record item by item

Issue #1230. The editors' typed run of 2026-12-14 lost its pane's process during the typing. It then failed after the last item and threw away every item the person had typed, since it wrote its record only once it had passed that check.

- **Both typed runs into an editor keep their record as they go.** `pnpm run editors:typed`, and the window editor's run of `pnpm run korean:typed`, print the record's path before the first item. They write the record again after each item and once more as the run ends, with how it ended: `"passed"`, or the message of the error. A run that fails, times out or is stopped with Ctrl-C keeps every item typed before it.
- **`editors:typed` says after which item its pane's process ended.** It reads the scene's pane after each item: its printers, the daemon and the pane's tab. It prints one line that names the first item after which the pane was gone, with those readings. An item typed a second time keeps the events of both typings, so a key that closed the pane stays in the record. The verdicts print for the items typed whatever ended the run.
