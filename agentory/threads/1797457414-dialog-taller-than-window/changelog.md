# Changelog: a dialog taller than the window keeps its buttons in reach

Issue #1377: a dialog taller than the window cut its buttons off, so the Machine dialog's Save could not be pressed without scrolling the dialog first.

- **Every dialog keeps its buttons whole at the window's foot while the rest of it scrolls.** The foot of a dialog, its last row of buttons, sticks at the dialog's lower edge on the dialog's own ground, with room above the buttons, wherever the dialog is scrolled. This holds for the dialogs that had no such rule, the close-pane and discard-edit dialogs among them, and replaces the four rules that held it for the Settings, records, adoptions and release dialogs one by one.
- **The Machine dialog's Save is pressed with no scroll.** The dialog scrolls where its heavy commands and lists stand taller than the window, and Save and Cancel stay in sight.
- **A dialog that fits the window shows a little more room above its buttons than before.**
- **`docs/design.md` *Components and their states* states the foot's rule**, with its Korean edition.
