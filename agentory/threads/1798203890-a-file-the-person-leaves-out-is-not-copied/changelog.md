# Changelog: a file you leave out of the copied files is not copied

Issue #2033: a new worktree gets a copy of the ignored files that the repository names in `.worktreeinclude` and that you name in "Your files to copy" in the repository's settings. Two things went wrong with what was copied.

- **A file you left out could be copied all the same.** A pattern of yours that starts with `!`, such as `!config/prod.env`, says that the file is not to be copied. Where the repository, or you, named the whole folder `config/`, the file came along with the folder, and nothing said so. Now a pattern with `!` keeps what it matches out of every new worktree, a folder with all it holds, whoever named it. A later pattern of yours takes a path in again. The rest of the folder is still copied, and the work item's setup lists the parts it copied.
- **A folder that git ignores only in part gave the wrong files.** Naming a folder such as `apps/`, where git ignores some files and not others, mostly copied nothing, with no word about it, and in one case copied a file that git does not ignore. Now such a folder gives the files and folders in it that git ignores, and no other.
- **If Owlery cannot tell what you left out, it copies nothing.** When git fails on any of the patterns, the setup fails and says why.
- **The settings say what `!` does**, under "Your files to copy".

**Some repositories get more files after this.** If `.worktreeinclude` or your patterns name a folder that git ignores only in part, each new worktree now gets the ignored files in it. That can be a `node_modules/` or a build's output, which takes time and disk space. Name the files themselves, or leave a folder out with `!`, to keep them out.

**A pattern with `!` that matches many files can make a new work item wait.** With a pattern such as `!*.map` or `!README.md` over a large `node_modules/`, the rest of the folder is copied part by part, and the work item can take a minute or more to appear. A pattern that names the one file by its path, such as `!config/prod.env`, or a whole folder avoids it.

A folder made in the new worktree for a copied file is now as private as the same folder in your main checkout.

A worktree that a work item already has keeps the files it has, also one you have since left out. A worktree kept ready that holds such a file is given to no work item, and is made again.
