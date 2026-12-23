Closes #1855. Closes #1538. Owlery's window redraws its lists, a work item's view and its dialogs whenever its background process reports a change. Each redraw replaced the line or button a person had moved to with the keyboard. The next Enter or F10 then did nothing, or in the inbox opened the selected line and not the one the person had chosen. In "Open a release" a click could be lost, too, where an answer redrew the dialog between the press and the release of the mouse button.

A redraw now gives the keyboard back to the same line or button, also where rows moved in between. This holds in the sidebar, the lists of work items, the summary, a work item's view and the rows of the dialogs. Where that button is gone, no other takes its place, so Enter never presses what the person did not choose. Where a line of a list is gone, the line selected in its place takes the keyboard, since Enter opens that one already.

A file open for editing keeps the cursor where a commit changes it and nothing in it is unsaved. An account name that is being typed is no longer set back.

In "Open a release" an answer that arrives while the mouse button is down is shown after the click.

The keyboard is still lost in the Changes tab (#962, #1301), and in the fields that answer a waiting work item's questions where those questions change. The second is on purpose: a key meant for the old question would answer the new one.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
