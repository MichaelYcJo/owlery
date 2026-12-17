# Changelog: a failed check's new event no longer shows what was read of an earlier event of the same check

Issue #1350: after a check failed, was refused its text, ran again and failed again at the same head, the new failure's row still showed the refusal of the earlier failure.

- **A failed check's row shows only what was read of its own failure.** The window held what it last read of a check's output by the work item, the check's name and the head, so a refusal or a text of an earlier failure stood under the row of a later failure of the same check at the same head. It now holds the failure's `since` too, which parts the two, and the later failure's row ends with "Show output" and holds no sentence and no text until the person presses it.
- **The daemon's answer to a press names the failure it answered.** `checkOutput` carries the `since` of the stored failure, so where the check failed again between a press and its answer, the text stands under the failure it is the text of. A window of an earlier build leaves the field unread, and a window of this build reads an answer from a daemon of an earlier build, which carries none, as the answer to the press it made.
- **`docs/design.md` and `docs/design.ko.md` state the rule** in the row of a failed check's output.
- **The screenshot run's view `pull-request-comments` waits for that state**, a row of the check `records` that offers "Show output" with no sentence under it, after the view `check-failed` left a refusal held; the view's shots stand in this work item's `screenshots/`.
