# Changelog: the files changed inside a submodule are seen, and a work item that holds one can be deleted

Issues #2019 and #2066: Owlery said nothing of a file changed inside a git submodule. The Changes tab and the Files tab showed the submodule as if nothing had changed, and the delete dialog did not name the file. A work item whose worktree held a submodule that was made ready could not be deleted while nothing in it would be lost: git removes such a worktree only by force, and the window offered "Force delete" only where something would be lost.

- **You can delete a work item whose worktree holds a submodule.** The delete dialog names each submodule that goes with the folder. It also names what is in there: each changed, new or ignored file, and each commit that Owlery finds on no remote's branch, under no tag and not in what the work item started with. If the dialog names no commit, no changed file and no new one, "Delete" is enough. Otherwise it waits for "Force delete", as it does for the rest of the worktree.
- **The Changes tab shows the files changed inside a submodule.** With "Not staged" chosen, the submodule stands among the changed files, with a list of the files that changed inside it. Git stages only a submodule's commit, so there is no button to stage those files. You commit them inside the submodule.
- **The Files tab marks a submodule with M when a file inside it changed.** Before, it did so only when the submodule's commit had moved. A submodule that the branch itself added keeps its A. "Open file" on a submodule now says that it is a folder. It used to say that the file was gone.
- **Owlery's chain no longer passes over a file changed inside a submodule.** It stops at one as it does at any other file that is not committed, and names it. Commit the file inside the submodule and push that commit to the submodule's own remote, then commit the submodule in the worktree. Or undo the change. Owlery does not push a submodule's commit, and nobody else can check out your branch without it.
- **Owlery says when it could not look inside.** The delete dialog and the Changes tab give the reason, and the delete then waits for "Force delete". The Files tab marks the submodule with `?` where it knows of no change there. The chain does not stop for it.
- **An archive keeps a worktree's folder when it holds a folder that git cannot open and does not ignore.** Before, the archive removed the rest and left that folder on the disk, and the worktree could not be restored while it stood there. The archive dialog says which folder it is.

To say what changed inside a submodule, Owlery starts none of the programs that the submodule's own git settings name. The archive dialog alone still has git look inside, and git then starts them. A file that only such a program could compare is listed as one Owlery could not compare.

What to know:

- The chain also stops at a new file a build wrote into a submodule. The message gives a command that ends this, `git config submodule.<name>.ignore untracked`, which you run once in the repository. The chain then passes over every new file in that submodule without a word, in every work item of the repository, and a file you wrote yourself is among them. The tabs and the delete dialog still name these files. The same setting in `.gitmodules` is not enough, since a branch can write that file.
- A change inside a submodule does not make an open Changes tab or Files tab read again by itself. Press "Refresh".
- "Last turn" in the Changes tab does not show what changed inside a submodule, and says so.
- A commit of a submodule that only a tag holds is not named before a delete, even if you never pushed the tag.
- Owlery does not read a list of ignored files that only the submodule's own settings name (`core.excludesFile`). A file ignored there counts as new. The setting above has the chain pass over it.
- An archive still keeps the folder of a worktree whose submodule was made ready, or whose submodule's folder holds a file.
- Right after an update, the window and Owlery's background process can be of two versions for a while. An older window lists the submodule as "Modified" with nothing under it, and does not mark one that Owlery could not look inside. With an older background process, all of this reads as it did before the update, until that process restarts.
