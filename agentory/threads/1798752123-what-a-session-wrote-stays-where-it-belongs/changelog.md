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

## Owlery pushes for a pull request from your main checkout

Issue #2086, first part. A repository can have git run a program at each push, its push hook. Owlery kept that hook when it pushed a work item's branch for a pull request, and git ran it in the work item's worktree. So the hook could run a file an agent had changed after the last review. Owlery now starts that push in your main checkout, where the hook of that checkout runs.

### What is different

- **When Owlery pushes a branch for a pull request, the push hook of your main checkout runs there, and not the worktree's.** It runs once, and still uploads what it uploads, such as large files. The files it finds are those of your main checkout and not the branch's. Before it pushes, Owlery asks the remote from your main checkout too. The same holds when Owlery pushes the steps and decisions you marked.
- **The work item says that the hook did not check its branch's files.** The view's pull request section says that the hook ran in your main checkout, or that none ran because your main checkout lacks the hook or a file that its command in git's configuration names. It says nothing where you have no push hook, and once you pushed that commit from the Changes tab.
- **If the hook refuses the push, Owlery says which folder it ran in and what it printed.** Push the branch yourself from the Changes tab, where the hook runs in the worktree, and then have Owlery go on. It sees that the branch is there, pushes nothing and runs no hook again. Where the push was of steps and decisions you marked, Owlery goes on by itself.

### What to know

- To have your push hook check a branch's files before the pull request opens, push from the Changes tab first. The hook then runs in the worktree, and Owlery sees that the branch is there and runs no hook again.
- Your push hook can refuse Owlery's push from the main checkout where it would pass in the worktree: because it needs something that only the worktree has, because it tests work of yours that stands unfinished in the main checkout, or because it reads which branch is checked out, as a hook does that lets nobody push from `main`. Owlery then opens no pull request until you push from the Changes tab.
- If git's configuration names a hook or a program by a path into a worktree of the repository, Owlery's push uses the main checkout's file at that place. If the configuration takes settings from a file of a worktree, Owlery opens no pull request there and names the file. Your own push does not change that. Owlery can go on once the configuration takes no settings from that file.
- If you have git check or push submodules at a push (`push.recurseSubmodules`), it does neither for a commit an agent made in a submodule of the worktree when Owlery pushes, and Owlery does not say so. The remote can then hold a branch whose submodule names a commit no remote has. At a push from the Changes tab git does as you set it, so push there before the pull request opens.
- If a worktree has git settings of its own, by `git config --worktree` or by an `includeIf` for its branch, Owlery's push for a pull request does not read them. It goes to the address your main checkout has for the remote, and not to one you set for the worktree alone. A push from the Changes tab reads them.

## An archive and a delete name a change in a file git passes over, and a restore names your hooks

Issue #2086, second part. When you archived a work item, git looked inside each submodule of its worktree, and could run a program that the submodule's settings name. An agent's command can leave such a submodule. And where git had been told to pass over a file, by `git update-index --assume-unchanged` or `--skip-worktree`, neither the archive nor the list of what a delete loses named a change in it. The change went with the folder. Both are closed now. A restore also tells you which of your git hooks it runs.

### What is different

- **An archive looks inside no submodule, so nothing a submodule's settings name runs.** It keeps the folder of a worktree with a submodule, as before.
- **The archive and the delete dialog name a changed file that git was told to pass over.** An archive keeps it as it keeps every other change, and a delete asks for "Force delete". That holds inside a submodule too.
- **The restore dialog names the hooks git runs.** Git runs up to three kinds of hook as it makes the folder: `post-checkout`, `post-index-change` and `reference-transaction`. A hook can run a file of the branch, which an agent may have written. So the dialog shows each hook before you press "Restore", by its file or by the setting that names its command. If a hook is added or removed, or a setting names another command, while the dialog is open, Owlery restores nothing and asks you to read again.
- **While git makes a worktree, it runs the hooks of your main checkout and no others.** That holds for a new work item and for a restore. `post-checkout` came from there before too. `post-index-change` and `reference-transaction` came from the branch where your settings name the hooks folder by a relative path (`core.hooksPath`), and no longer do. If an `includeIf` in your git settings names other hooks for a branch or for worktrees, those do not run while the worktree is made. Once it stands, your own commit and push in it use your settings as they are, as before.

### What to know

- After a restore git no longer passes over the file you had told it to, and shows its change. Tell git again if you want it hidden.
- A file you set `--skip-worktree` and then deleted is not named, since it looks like one a sparse checkout leaves out.
- If your repository names a hooks folder (`core.hooksPath`) and a filter, such as one for large files, itself runs `git` in another repository while the worktree is made, your main checkout's hooks can run there too, and that repository's own do not (#2297).
- The dialog names a hook and not what stands in it. If only the text of a hook file changes while the dialog is open, the restore goes on.
