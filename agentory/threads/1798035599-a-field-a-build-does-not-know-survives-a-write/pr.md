Closes #283. A later version of Owlery can add a field to the list of repositories, such as a setting of a repository. An earlier version that read the list wrote it back at its next change without that field, so the setting was gone once the person updated again.

Owlery now writes a field it does not know back as it stood, in the list of repositories and in the list of accounts. Such a field of a repository, a group, a work item or an account stays while anything else there changes, and goes with what holds it. One inside a value that Owlery replaces whole, such as the state of a work item's chain, goes once another value takes its place, since it described the value that went.

This holds from this version on: an earlier one still drops what it does not know. A field inside a usage value of an account is not kept, and a new value under a name Owlery already knows can still be lost. The rule in the architecture document tells a later version where to put what it adds.

**Left for a person to decide:** whether the files of settings, such as the budgets, should keep such fields too. This work takes the two lists, which Owlery also writes with no act of the person and which hold what the person entered, and #1306 holds the others.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
