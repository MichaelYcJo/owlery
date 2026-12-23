# Changelog: a cleared inspection whose check failed says so on every surface

Issue #1542: where Owlery read a work item's inspection cleared and GitHub's check `inspection` failed at the same commit, only the work item's view said both. The line and its notification said that a check failed and not that Owlery reads the inspection cleared. The preview, the approval line, the inspection sheet and the summary said "Cleared", and "Merge" named the cleared head, each with no word of the check.

- **The line and the notification say both.** The line of such a work item says `Check failed: inspection, though Owlery reads it cleared` while it waits for you, unless something that comes before a failed check, such as an open question, gives the line its state. The notification of the failure says the same words, where Owlery already reads the inspection cleared at that commit when it tells you.
- **The inspection's place says both.** Its mark stays lit, and its words, in the preview, on a line, on the summary and at the head of the inspection sheet, add that the check failed on GitHub. The inspector's place of the approval line says "Check failed", unless an open question or a stage of the inspector holds that place, with the run's title under the places where Owlery holds one.
- **The summary counts the work item by its line.** A work item cleared since you last looked, whose check failed, counts as needing you where its line says so, not as cleared, and its sentence names the check.
- **"Merge" stays pressable, and says what you merge over.** The sentence above the button names the check, and the run's title where Owlery holds one. Where the rules of the base require the check, GitHub refuses the merge and the button shows its reason.

An app and a background process of different versions work together. Where the background process sends no reading of the check, the window says what it said before.
