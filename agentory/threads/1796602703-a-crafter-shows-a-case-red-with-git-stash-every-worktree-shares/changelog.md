# Changelog: a run against older code writes nothing another worktree reads, and the crafter's red run no longer uses `git stash`

Issue #523. A crafter showed a case red against the code before its change with `git stash`. The stash list belongs to the repository, so a pop after a push that saved nothing took the entry another worktree had made, wrote that entry's files into the crafter's worktree and dropped the entry. No text of the role bundle named the way to older code or barred the stash. The bundle's contract now holds rule 22, which every role session reads at every stage.

- **Rule 22 of the contract names two ways to older code and bars the rest.** In the party's own worktree, after a commit, an `Edit` puts the changed lines back to their old text, the run follows, and an `Edit` undoes it, checked by `git -C <worktree> diff --quiet -- <file>`. In its scratch folder, a `git clone --no-local` of the worktree checked out at that commit, or `git show <commit>:<path>` written into a file. Every `git stash` command is barred, and so are a `git worktree add` and a branch or a tag made for the run, as members of what the rule bars.
- **Three texts that ask for older code send the reader to rule 22 and state none of its ways again.** Contract rule 15, `skills/verify/SKILL.md` *2. Able to fail* and `agents/crafter.md` *The broad gate is not yours, and its label is*.
- **The daemon's sandbox and permission rule stay as they stand.** A refusal on the stash's files does not keep another worktree's entry out, since the pop writes it into the worktree before it fails at the drop, and the rule reads no command's text.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-07 | `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`: rule 22. A run against code at another commit writes nothing another worktree reads, and no party runs `git stash`, `git worktree add` or makes a branch or a tag for it. Rule 15, `skills/verify/SKILL.md` and `agents/crafter.md` cite it | A crafter's red run with `git stash` took another worktree's entry into its own worktree | [issue #523](https://github.com/MichaelYcJo/owlery/issues/523) |
