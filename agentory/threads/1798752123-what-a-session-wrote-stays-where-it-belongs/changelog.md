# Changelog: a file an agent wrote no longer chooses which `git` or `gh` Owlery runs

Issue #2201, first part. Version managers such as asdf and mise let a file of a folder say which version of a program runs there. Agents write the files of a work item's worktree. So where such a tool picks your `git` or your `gh`, a file an agent wrote could choose the program Owlery runs there, outside the agent's sandbox and before any review read the file. Owlery now starts both from your own checkout.

## What is different

- **Owlery starts `git` and `gh` in your main checkout, and not in the work item's worktree.** `git` is told which worktree to work in, and does there what it did before. `gh` takes the repository from your checkout. A version you set in your home folder or in your checkout counts as before.
- **A folder of a worktree on your `PATH` is no longer searched for the programs Owlery starts there.** Owlery looks in the folder at the same place in your main checkout instead. This also holds for the `PATH` an agent's session gets.
- **The sizes in the archive dialog come from the system's `du`.** One that stands earlier on your `PATH` is not used.

## What to know

- If you pick a `git` or a `gh` for one branch, by a file of that branch, Owlery runs the one your main checkout picks. In your terminal nothing changes.
- If you made the repository with its git folder somewhere else (`git init --separate-git-dir`), Owlery finds your checkout by the folder you added to it. If that folder is gone, each step that needs `gh` for a worktree fails and says so.
- This part is about `git`, `gh` and `du`. Which `claude` an agent's session starts can still be chosen by a file of the worktree where a version manager picks it.
