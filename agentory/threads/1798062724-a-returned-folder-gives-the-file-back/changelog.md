# Changelog: a file you edit keeps the keyboard while its work item is held, and the file tree comes back with its folder

Issue #1910: you edit a file of a work item in the tab "Files", and the folder of its worktree (the work item's own checkout) goes away and comes back, as on a disk that is unmounted for a moment. The file then took typing again, but the keyboard had left it, so what you typed reached no file until you clicked into the text. The file tree could also go on saying that the folder is gone until you pressed "Refresh".

## What changes

- **The file keeps the keyboard while it is read-only.** Where the keyboard is in the text of a file you edit and something holds the work item, such as a session at work or a folder that is gone, the text turns read-only and keeps the keyboard and the cursor. Once the file takes typing again, the next letter lands at the cursor with no click. Where you moved the keyboard meanwhile, it stays where you moved it.
- **A Korean syllable you are composing is kept.** Where the text turns read-only in the middle of a syllable, the composition ends and the syllable stands in the text once, as before.
- **What could not be read is read again once the folder is back.** Where a folder of the tree, the open file or the check of a workflow file's text was refused because the worktree's folder was gone, Owlery reads it again once its lists say that the folder is back, and you press nothing. That holds too where the refusal reaches the window only after the folder is back. What was read stays as it is, so a file nobody changed keeps its place, its selection and its undo while its folder is away for a moment.
- **A file that could not be read gives the keyboard back too.** Where the read of a file with no unsaved text is refused, as where the branch got a new commit while the folder was gone, the tab says why in the file's place. If the keyboard was in the text, and you do not move it, the file has it again once it is drawn for editing, with the cursor at the start of the line it was on, or of the last line where the file is shorter now.

## What stays

- While the text is read-only, it takes no letter, no undo and no save, and an unsaved text stays unsaved in it.
- This work changes nothing in the Changes tab.

## What this does not cover

- Owlery looks for the folder about every 3 seconds. Where the folder goes and comes back between two looks, the window hears of neither, and a read that was refused in that time stays refused until "Refresh" or another change of the work item.
- Where the file is gone, binary or too large once it is read again, its text is no longer there and the keyboard leaves it.
- A read-only text of a file you could otherwise edit now takes the keyboard from a click and from Tab, which it did not before. It shows a ring while the keyboard is in it, but, where a click on it brought the keyboard, only from the next key on.
