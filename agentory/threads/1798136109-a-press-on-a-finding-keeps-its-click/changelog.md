# Changelog: a press on a finding keeps its click

Issue #1971: a press on "Open file" beside a finding in the "Changes" tab could do nothing. The finding opens at once and reads its file and its fix from the daemon, and each answer drew the finding again. Where an answer came between the press of the mouse button and its release, the button was replaced under the pointer and the click was lost.

- **What arrives while you press in the "Changes" tab waits for your click.** "Open file", "Stage hunk", the line comments, "Commit" and every other control of the tab do what they say, whatever Owlery reads meanwhile. What arrived is drawn right after the click. While you drag the tab's scroll bar or a selection, the files you reach still show their lines at once.
- **An open menu of the tab stays open.** While you choose what the tab shows, an answer that arrives is drawn once the menu has closed.
- **Nothing new comes in front under a press.** A pane that starts, a new work item's view, the archive dialog and the "Records and check" dialog that follows a registration come in front after you let go of the button.
