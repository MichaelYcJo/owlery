# Changelog: a release is proposed where no ignored file of your repository stands

Issue #2107. When you ask Owlery to propose a release, and when a release it closes takes its number, an agent reads your repository to decide. It read it in your own checkout, where files that git ignores stand too, such as a `.env`. A command that Claude Code runs without asking could print such a file, and what the agent writes as its reason can reach GitHub, in a milestone, a pull request or a tag. The agent now works in a copy that holds none of those files.

## What is different

- **The agent works in a worktree of its own.** Owlery makes it from the commit your checkout stands at, in its folder of worktrees, and your checkout stays as it is. No file git ignores stands in it, and none you have not added to git.
- **The agent cannot read those files in your checkout either.** Claude Code asks before it reads a file outside the folder the agent works in, and Owlery refuses.
- **The worktree goes when the agent is done.** Owlery removes it once the agent ended, however it ended, and when Owlery's background process closes. Where that process is killed, the next start of Owlery removes what it left.

## What to know

- The agent reads your repository's `CLAUDE.md` and its documents as they were last committed. A rule about your release numbers that you changed and did not commit is not read, so commit it before you ask.
- The agent can still read what git keeps of your repository: its history, its other branches and your stashes. A file git ignores is in none of them unless you once committed it, or stashed it with the ignored files.
- Where git cannot make the worktree, as in a repository with no commit or on a full disk, no agent starts. The dialog "Open a release" then shows the reason, and a release that is closing keeps the number you planned, with the reason beside it.
- While the agent works, your repository has one more worktree, which `git worktree list` shows. Its folder's name starts with `.owlery-judgment-`. In a large repository it takes the time and the disk space of one more checkout.
