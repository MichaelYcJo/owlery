# Changelog: the files changed inside a submodule are seen, and a work item that holds one can be deleted

Issues #2019 and #2066: Owlery said nothing of a file changed inside a git submodule. The Changes tab and the Files tab showed the submodule as if nothing had changed, and the delete dialog did not name the file. A work item whose worktree held a submodule could not be deleted from the window at all, since git refuses to remove such a worktree without force.

- **You can delete a work item whose worktree holds a submodule.** The delete dialog names each submodule that goes with the folder. It also names what you would lose there: each changed, new or ignored file, and each commit of the submodule that is on no remote's branch and under no tag. If nothing would be lost, "Delete" is enough. If something would, the dialog waits for "Force delete", as it does for the rest of the worktree.
- **The Changes tab shows the files changed inside a submodule.** With "Not staged" chosen, the submodule stands among the changed files, with a list of the files that changed inside it. Git stages only a submodule's commit, so there is no button to stage those files. You commit them inside the submodule.
- **The Files tab marks a submodule with M when a file inside it changed.** Before, it did so only when the submodule's commit had moved. "Open file" on a submodule now says that it is a folder. It used to say that the file was gone.
- **Owlery's chain no longer passes over a file changed inside a submodule.** A chain does not start, and no broad gate runs, while such a file is not committed. The message names the file. Commit it inside the submodule, then commit the submodule in the worktree, or undo the change.
- **Owlery says when it could not look inside.** The delete dialog and the Changes tab give the reason, and the Files tab marks the submodule with `?`. A delete then waits for "Force delete". The chain does not stop for it.
- **An archive keeps a worktree's folder when it holds a folder that git cannot open and does not ignore.** Before, the archive removed the rest and left that folder on the disk, and the worktree could not be restored while it stood there. The archive dialog says which folder it is.

To read a submodule, Owlery starts none of the programs that the submodule's own git settings name. So a file that only such a program could compare is listed as one Owlery could not compare.

What to know:

- A change inside a submodule does not make an open Changes tab or Files tab read again by itself. Press "Refresh".
- "Last turn" in the Changes tab does not show what changed inside a submodule, and says so.
- A commit of a submodule that only a tag holds is not named before a delete, even if you never pushed the tag.
- Owlery does not read a list of ignored files that only the submodule's own settings name (`core.excludesFile`). A file ignored there counts as new, so the chain stops at it. Put the pattern into the submodule's `.gitignore` or its `info/exclude`.
- An archive still keeps the folder of a worktree that holds a submodule.
- Right after an update, the window and Owlery's background process can be of two versions for a while. An older window lists the submodule as "Modified" with nothing under it, and does not mark one that Owlery could not look inside. With an older background process, all of this reads as it did before the update, until that process restarts.
