# Changelog: Owlery's own commits, merges and reads run none of a repository's hooks in a work item's worktree

Issue #314: an agent that Owlery runs for a stage writes in the work item's worktree, and its own commands run in a sandbox. Owlery's git does not. A hook of the repository is a program git starts by itself, for example at a commit. Where an agent had changed such a hook, or a script one runs, Owlery's next git in that worktree started it with your rights, before a review or you had read it.

- **Git that Owlery starts by itself in a work item's worktree runs no hook now, but for the push of a pull request's branch.** That covers the commits of its records, a merge of the base branch, and each read, which can run a hook too. It holds for the hooks folder and for a hook that git's configuration names, which git 2.54 and later run. The worktree a release's settle is made in is covered the same way.
- **What you do yourself in Owlery's window runs the hooks as before.** That is a commit, a save with its commit, and a push. Staging a file runs none, and deleting a work item runs none in its worktree. The push that opens or updates a pull request runs them too, because without them a repository that stores large files elsewhere would send a pull request whose files hold no content.
- **Git in the repository's main checkout runs the hooks as before**, also where Owlery makes a worktree there. A hook that runs then can be a file of the commit the worktree is made from, so a worktree made from a branch an agent committed to can run what the agent wrote. The removal of a worktree runs none.
- **A "Continue chain" that Owlery refuses no longer counts as your word on a repository an agent left.** Where an agent leaves a git repository inside the worktree that did not stand there before, or changes one, the chain stops and names it. Owlery's git that would enter it waits, because a repository's settings can name a program that git starts. Continuing the chain says that what stands there may stay. Before, Owlery took that word even where it then refused to start the chain, for example over a change nobody had committed, and its next git there could start the program. Now the stop and the wait stay until a "Continue chain" is taken. Where one is refused over an uncommitted change while the repository still stands there, a commit from Owlery's window waits too, and says how to go on. Read the stop first. Delete a repository that nobody should keep, and the commit in the window works again. To keep it, commit the change in a terminal and continue the chain.
- **A read of git that hangs in an archive now ends**, after ten minutes, or when Owlery's background process stops. Such a read is the one of a file you staged in the work item you archive. Before, it was left running.

**What changes for a repository that relies on its hooks**

- A hook that checks a commit's message, or refuses a commit, no longer stops a commit that Owlery makes in a worktree.
- A hook that adds a line to each message, such as a sign-off, no longer adds it to those commits. A base branch that requires that line on every commit refuses a pull request that holds them.
- A hook that formats files, or installs what a merge brought, no longer runs there. Run the command in a pane where the worktree needs it.
- Git makes a work item's branch inside its worktree at the first commit or at a rename. The hook that git runs after it moves to a branch, `post-checkout`, no longer runs at that moment.
- Where git cannot read the repository's configuration, Owlery starts no git in its worktrees, and shows git's words.

A hook that your own commit or push runs can still start a file that an agent wrote and nobody has read. A program that signs your commits, and one that your configuration names for merging, for changing files as git writes them, for watching which files changed or for reaching a remote, still run at Owlery's git as you set them. Where such a program is a file of the repository, or loads one, it runs as an agent left it, and can do so before a review or you have read it.

Owlery also still runs the checks before a pull request in the worktree with your rights, where they run on your machine. Each can run a file an agent wrote.

## The list of the test files that a change touches is made by the agent

Issue #314 again. Before an agent built a phase or made a fix, Owlery told it which test files read what had changed. To make that list, Owlery ran a command of the repository with your rights: the one `agentory/config.json` names under `Tests reading paths`. An agent that worked on the same branch before could have changed that command, and Owlery ran it before a review or you had read it.

- **Owlery no longer runs that command. It gives the agent the command, the files that changed and the line to run, and the agent runs it as it runs its other commands**: inside the sandbox where Owlery started the agent, and under the permissions of your own session where the stage runs in a terminal of yours. This holds for a build, a fix after a review, a fix of your comments on lines and a fix of a failed check.
- **The list now covers what the agent changed itself**, because it runs the command once its work is committed. Before, it was told to run the command a second time for its own files.
- **A command that needs the internet, or writes outside the worktree and the agent's own scratch folder, is refused in the sandbox.** The agent is then told to find the test files by a search, to run those, and to say so in the work item's closing memo. The full run of the tests before the pull request is not affected.

A repository that names no such command sees no change.
