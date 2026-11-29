# Changelog: a crafter writes no git file

Issue #460.

### Fixed

- **A crafter's file tools write no part named `.git` or `.gitattributes` in the work item's worktree, whatever its case.** Git reads a `.git` file or folder as a repository's own, and that repository's config can run a command at every git run there. A `.gitattributes` chooses which driver of the person's git config runs on a file. The daemon's own git runs both outside the sandbox, before any review round reads the diff. The daemon now refuses such a write under the rule `outside-worktree`, and its sentence tells the crafter to name the step in its report. The test of a name drops Unicode's default-ignorable code points and folds case through upper case and then lower case, so a long s (U+017F) reads as `s`, as APFS reads it. The fold also reads a dotless i (U+0131) as `i`, which APFS keeps apart, so a name such as `.g` U+0131 `t` is refused too. It reads where a path really lands through links. `.gitignore`, `.gitmodules` and files under `.github/` stay writable. Where a work item's frame names a `.gitattributes` as the work, the orchestrator, a person or a pane writes that file in a commit of its own. The framer's rule inside `frame/` is unchanged. The crafter's commands stay bounded by the operating system's sandbox alone.
