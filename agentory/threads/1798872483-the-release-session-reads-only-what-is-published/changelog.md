# Changelog: the agent that judges a release reads one commit, and none of your other work in Owlery

Issue #2247. When you ask Owlery to propose a release, and when a release it closes takes its number, an agent reads your repository to decide. What it writes as its reason can reach GitHub, in a milestone or a pull request. It worked in a worktree of your repository, so git still gave it your stashes, your other branches and your whole history. It now works in a small repository of its own, and macOS keeps its commands out of every other folder you keep in Owlery.

## What is different

- **The agent's repository holds one commit, the one your checkout stands at, whether you pushed it or not.** Your stashes, your other branches, earlier commits, changes you have not committed and files git ignores are not in it. Nothing the agent does there reaches your own repository.
- **macOS refuses the agent's commands every file of your checkout, of every other repository you keep in Owlery, of each one's git folder and of every work item's worktree.** That holds also where such a repository is your home folder, as one of your settings is. Until now Owlery refused only a command that asked first, and Claude Code runs some commands without asking. An agent in a work item reads what it read before.
- **The agent's `git` is the one your checkout picks**, also where a version manager chooses it there, and it uses none of your own git settings.

## What to know

- The agent can no longer weigh what the commit does not say. It sees no history, so a rule such as "look at what the last release changed" has to work from the changes Owlery gives it and the files of the commit. A rule about your release numbers counts once you commit it.
- Each file is as the commit holds it. A file you keep in a store for large files is there as its pointer, and a file you commit encrypted stays encrypted. Keep what decides a release number in a plain file.
- What you do not keep in Owlery, such as a folder of your home beside your repositories, is refused only where a command asks first, as before, and your logins and `.env` files stay refused as they were. That also holds for a repository that one of yours borrows its objects from, by `git clone --shared`.
- A repository at the very top of the disk is refused its git folder alone, since macOS's own programs stand beside it.
- The folders are those Owlery keeps as the agent starts. One you add while it works is not refused by macOS until the next time.
- A script that stands in a repository you keep in Owlery does not start in a command of this agent, and other programs there may not be found. If that is your `git`, the next one on your `PATH` is used, or macOS's own. Owlery tells this agent to run no command, so a proposal should not change by it.
- While the agent works, its repository stands in Owlery's folder of worktrees, with a name that starts with `.owlery-judgment-`. `git worktree list` no longer shows it. In a large repository it takes some seconds and the disk space of one more checkout and that commit's files, and it goes when the agent is done. What is left where Owlery's background process is killed goes at the next start of Owlery. A second Owlery that you start beside the first leaves the folder alone.
- Where the repository cannot be made, as from a checkout with no commit or on a full disk, no agent starts. The dialog "Open a release" shows the reason, and a release that is closing keeps the number you planned, with the reason beside it.
