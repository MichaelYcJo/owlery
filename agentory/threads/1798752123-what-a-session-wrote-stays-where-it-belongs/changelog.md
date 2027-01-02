# Changelog: what a session wrote stays where it belongs

## A file an agent wrote no longer chooses the `git`, the `gh` or the `claude` that Owlery runs

Issue #2201. Version managers such as asdf and mise let a file of a folder say which version of a program runs there. Agents write the files of a work item's worktree. So where such a tool picks your `git`, your `gh` or your `claude`, a file an agent wrote could choose the program Owlery runs there, outside the agent's sandbox and before any review read the file. Owlery now takes each of them from your own checkout.

### What is different

- **Owlery starts `git` and `gh` in your main checkout, and not in the work item's worktree.** `git` is told which worktree to work in, and does there what it did before. `gh` takes the repository from your checkout. The version your checkout gives counts.
- **An agent's session runs the `claude` that your main checkout picks.** Where your `claude` is Claude Code's own program, nothing changes. Where it is anything else, such as a version manager's stand-in, Owlery first starts it once in your main checkout, sees which program it becomes, and runs that one in the worktree if macOS confirms that it is Claude Code. This asks no model anything and costs nothing.
- **The `git` that Claude Code starts inside an agent's session comes from your main checkout too**, both for itself and for the agent's commands.
- **Where your `PATH` names a folder inside a worktree, Owlery looks in the folder at the same place in that repository's main checkout instead**, whatever an agent moved or linked into the worktree. That holds for `git` and `gh`, for the programs they start by name, and for every program an agent's session finds by its `PATH`. If the main checkout holds no such folder or program, the next folder on your `PATH` counts. So if you keep tools of your own in a worktree, an agent gets your main checkout's copy of them, and a tool only the worktree holds is not found there.
- **Owlery asks your login shell, reads the version of `claude` and signs accounts in from your home folder.** The folder you started the app in no longer plays a part.
- **The sizes in the archive dialog come from the system's `du`.** One that stands earlier on your `PATH` is not used.

### What to know

- If you pick a `git`, a `gh` or a `claude` for one branch, by a file of that branch, Owlery runs the one your main checkout picks. In your terminal and in a Claude Code pane nothing changes, and an agent's commands still find the branch's pick of every other program, such as `node`, unless your `PATH` itself names a folder inside the worktree.
- If your `claude` is a version manager's stand-in, each session of an agent starts a little later, since Owlery looks first. It waits up to 30 seconds. If it finds no Claude Code there, the session does not start and says why. To skip the look, put Claude Code's own program, or a link to it, into a folder that your login shell's `PATH` names first. After a refusal the next session takes that one. Where Owlery had already found a working `claude`, it takes the new one once its background process has started again.
- If your `claude` is a script of your own that does more than start Claude Code, such as starting a local service or removing a file at its end, an agent's session gets none of that. Owlery runs only the program your script starts, with the arguments your script gave it and the variables it added. Where your script changes a variable Owlery sets itself, such as `USER` or `LANG`, Owlery's value counts, and a folder it adds to `PATH` is searched last. In a Claude Code pane your script runs as before.
- If what your `claude` starts in the end is not the program Anthropic signs, such as an old version that runs on Node, no session of an agent starts in a worktree, and Owlery says why. What Claude Code's installer puts down is signed, and so is the program in npm's package of version 2.1.329, the oldest one Owlery's sessions were checked on.
- If your `claude` stands in a worktree, or a link leads from it into one, Owlery starts the one at the same place in your main checkout. If there is none, as where you keep your settings in a repository without a main checkout, no session starts, and Owlery names the file and says why.
- If you made the repository with its git folder somewhere else (`git init --separate-git-dir`), Owlery finds your checkout by the folder you added to it. If that folder is gone, no `gh` starts for a worktree, and `claude` is looked at in your home folder.
- If a folder on your `PATH` holds a `git` or a `gh` that is a link into a worktree, Owlery leaves the whole folder out. A program beside it there is then not found, by `git` or in an agent's session. Where your only `gh` stands in such a folder, Owlery names it and says why it does not start it.

## A release is proposed where no ignored file of your repository stands

Issue #2107. When you ask Owlery to propose a release, and when a release it closes takes its number, an agent reads your repository to decide. It read it in your own checkout, where files that git ignores stand too, such as a `.env`. A command that Claude Code runs without asking could print such a file, and what the agent writes as its reason can reach GitHub, in a milestone or a pull request. The agent now works in a copy that holds none of those files.

### What is different

- **The agent works in a worktree of its own.** Owlery makes it from the commit your checkout stands at, in its folder of worktrees, and your checkout stays as it is. No file git ignores stands in it, and none you have not added to git.
- **The agent cannot read those files in your checkout either.** Claude Code asks before it reads a file outside the folder the agent works in, and Owlery refuses.
- **The worktree goes when the agent is done.** Owlery removes it once the agent ended, however it ended, and when Owlery's background process closes. Where that process is killed, the next start of Owlery removes what it left.

### What to know

- The agent reads your repository's `CLAUDE.md` and its documents as they were last committed. A rule about your release numbers that you changed and did not commit is not read, so commit it before you ask.
- The agent can still read what git keeps of your repository: its history, its other branches and your stashes. A file git ignores is in none of them unless you once committed it, or stashed it with the ignored files.
- If a git filter of yours fills a committed file from an ignored one, as some people do with a password, the agent's worktree holds the filled file, and the agent can read it.
- Where git cannot make the worktree, as in a repository with no commit or on a full disk, no agent starts. The dialog "Open a release" then shows the reason, and a release that is closing keeps the number you planned, with the reason beside it.
- While the agent works, your repository has one more worktree, which `git worktree list` shows. Its folder's name starts with `.owlery-judgment-`. In a large repository it takes the time and the disk space of one more checkout.
