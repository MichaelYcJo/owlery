Closes #281. Where Owlery's background process could not read one of several of its files, it wrote over that file at the next change, and the window did not say so. A damaged file, or one that a later version wrote, could so lose the accounts, the budgets or the limits a person had set.

Owlery now renames such a file in its own folder and changes nothing in it. A file it cannot move stays as it is, and later changes to it are not kept once the background process stops. The status line says which file could not be read, where it is now and, where Owlery moved it, what Owlery started with. Of a file of settings, the values Owlery could read hold; of a list, such as the accounts, nothing is taken. To put a file back, a person renames it by hand while no background process runs.

A repository or a work item set to an account runs under System default until the person chooses another account, and the setting stays until then or until the accounts are back. While the list of repositories could not be read, an unsaved edit and a release attach to nothing made meanwhile. For that, the next ids of a repository, a work item and a request are drawn at random then, as an account's are beside accounts that could not be read, far above any id counted from 1.

One path to a wrong account is left: the accounts' file is gone with none kept aside, or an older copy of it stands in its place, while the list of repositories or the panes' records could not be read. An earlier version of the app can still write over a file it cannot read.

**Left for a person to decide:** whether the status line should also name the three notes Owlery makes for itself: when a person last looked, since when each decision has waited, and the memory its agents used. It names them now.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
