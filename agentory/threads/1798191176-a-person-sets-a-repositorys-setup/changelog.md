# Changelog: you can set a repository's setup command and files to copy yourself

Issue #1094: a repository names the setup of a new worktree in two files, `.worktreesetup` and `.worktreeinclude`. Until now you could change that setup only by editing the files in the repository.

- **A repository's settings take a setup command of your own.** Write it in "Your setup command" and press "Save". It runs in each new worktree in place of the repository's command, and Owlery asks nothing about it. Empty the field and save to go back to the repository's command, under the approval you gave it, if you gave one.
- **They also take files to copy of your own.** "Your files to copy" holds patterns in the syntax of `.gitignore`, one a line. A new worktree gets the ignored files they match beside those the repository names, and a pattern that starts with `!` leaves a file out.
- **The settings show the repository's side as well**: its command, as before, and now the files it names to copy. While you have a command of your own, the box that approves the repository's command is clear and takes no press, and an approval you gave stays as it is.
- **Owlery keeps your setup on this Mac** and writes neither part into the repository.
- **The "New work item" form, the settings, the release dialog and the restore dialog say whose command it is**, yours or the repository's.
- **Characters you could not see are shown.** Where Owlery shows a setup's command, or the command of a gate in a work item's view, a character that a page draws as nothing, or that turns the order of the text, stands as its code, such as `⟨U+202E⟩`. So the command you approve is the one you read.
- **The box that approves a command says how long the command is**, as in "Run this repository's setup command, of 82 lines". A command can reach past what the window shows, so you know to scroll before you tick. The box counts the lines where there is more than one, blank ones too, and the characters where a line is longer than 100.
- **A worktree kept ready follows your setup.** When you save a change of it, Owlery makes the ready worktree again, and a repository that names no setup itself can keep one with yours.

Your setup starts empty, so each repository's setup runs as it did before you set one.
