# Changelog: an answer that arrives while you hold a button down no longer takes your click

Issue #2072: five dialogs drew the daemon's answer the moment it came, also while you held the mouse's button down on one of their buttons. The button could move from under the pointer, so letting go did nothing: "Cancel" left the dialog open.

- **A press on a button now does what the button says, also where an answer of the daemon arrives before you let go.** The answer is drawn after your click. This holds in the dialogs that change a route, publish a draft release, manage shared workflows, rename a work item and create one, and for every other answer of the daemon in the window, its refusals among them.
- **A refusal in the status line waits for the end of a press too.** Before, it was said at once. Where you close one of these five dialogs while the daemon refuses the change you asked for in it, the refusal is said there.
- **An answer closes no menu of a field that you have open.** It is drawn once the menu closes. Before, only the menus of the Changes and Files tabs were kept so.
- **Your press acts on what you saw as you pressed.** Where you press "Create" to make a work item before the form has shown a plan for its folder, the form says that it waits for the plan and then shows it, and you press again.
- **The wait has an end.** It ends as you let go, or ten seconds after the window lost the focus. If neither reaches the window, it ends as the pointer next moves in the window with no button down.

**What can still take a click, or close a menu** (#2116):

- a pane that closed elsewhere leaving the view, with a dialog that asks about it
- the end of a sign-in, where the Accounts dialog shows it
- a step of an update's download, or an answer the app itself gives in the update's or the settings' dialog
- the end of the wait for the sidebar's refresh button, or for a fetch in the "New work item" form
- anything drawn while you hold the Space key down on a button, since only the mouse's button is waited for

A change of the lists also still closes an open menu that it draws anew. And where you hold a press or keep a menu open past the 15 seconds of a refresh, the window can say that the daemon did not answer although it did.
