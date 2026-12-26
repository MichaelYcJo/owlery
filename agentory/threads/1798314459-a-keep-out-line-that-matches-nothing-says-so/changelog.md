# Changelog: a line that is to keep a file out says when it keeps nothing out

Issue #2036: in a repository's settings, a line of "Your files to copy" that starts with `!`, such as `!config/prod.env`, keeps a file out of new worktrees. Mistyped as `!config/prdo.env`, it matched nothing, and the file was copied with no word about it.

- **The settings name a line that does nothing now.** When you save a change to these lines, the settings stay open and show each line that does nothing, as git reads it: a mistyped path, a space before the `!`, or a line without `!` that names no file git ignores. What you saved is kept. Correct the line and save again, or press "Save" or "Cancel" to leave it, as for a file that does not exist yet. If you close the settings before the answer, it appears in the status line.
- **The work item's view names a line with `!` that kept nothing out.** It stands under "Setup", above the copied files. So you also learn of a line you saved before this release, or whose file was renamed since. A file that was copied stays in that worktree, so correcting the line helps the next one.

Owlery knows what a line matches, not what you meant. A line that keeps out another file than the one you had in mind is not named.

A save that changes these lines now takes as long as Owlery needs to read the folders they name, as each new worktree already does.
