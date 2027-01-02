# Changelog: the agent that judges a release reads the commit and nothing else of yours

Issue #2247. When you ask Owlery to propose a release, and when a release it closes takes its number, an agent reads your repository to decide. What it writes as its reason can reach GitHub, in a milestone or a pull request. It worked in a worktree of your repository, so git still gave it your stashes, your other branches and your whole history. It now works in a small repository of its own, and macOS keeps its commands out of your other folders.

## What is different

- **The agent's repository holds one commit, the one your checkout stands at, whether you pushed it or not.** Your stashes, your other branches, earlier commits, changes you have not committed and files git ignores are not in it. Nothing the agent does there reaches your own repository.
- **macOS refuses the agent's commands every file of your checkout, of its git folder, of every other repository you keep in Owlery and of every work item's worktree.** Until now Owlery refused only a command that asked first, and Claude Code runs some commands without asking. An agent in a work item reads what it read before.
- **The agent's `git` is the one your checkout picks**, also where a version manager chooses it there, and it uses none of your own git settings.

## What to know

- The agent can no longer weigh what the commit does not say. It sees no history, so a rule such as "look at what the last release changed" has to work from the changes Owlery gives it and the files of the commit. A rule about your release numbers counts once you commit it.
- Each file is as the commit holds it. A file you keep in a store for large files is there as its pointer, and a file you commit encrypted stays encrypted. Keep what decides a release number in a plain file.
- If the checkout is your home folder, as with a repository of your settings, macOS does not refuse the whole folder, since no command runs without it. The git folder, your `.env` files and the usual places of your logins are still refused. For any other file there, Owlery refuses each command that asks first, as before.
- The folders are those Owlery keeps as the agent starts. One you add while it works is not refused by macOS until the next time.
- A program that stands in a repository you keep in Owlery is not found by a command of this agent. If that is your `git`, the next one on your `PATH` is used, or macOS's own. Owlery tells this agent to run no command, so a proposal should not change by it.
- While the agent works, its repository stands in Owlery's folder of worktrees, with a name that starts with `.owlery-judgment-`. `git worktree list` no longer shows it. In a large repository it takes some seconds and the disk space of one more checkout and that commit's files, and it goes when the agent is done.
- Where the repository cannot be made, as from a checkout with no commit or on a full disk, no agent starts. The dialog "Open a release" shows the reason, and a release that is closing keeps the number you planned, with the reason beside it.
