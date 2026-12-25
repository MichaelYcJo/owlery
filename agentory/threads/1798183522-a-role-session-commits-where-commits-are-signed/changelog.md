# Changelog: a role session commits where your git signs commits

Issue #2008: where your git settings sign every commit, a chain stopped at the first commit its agent made. Owlery keeps your signing key and its agent away from a role session, so git could sign nothing and made no commit.

- **A chain now builds in a repository that signs commits.** Git signs nothing a role session makes, neither a commit nor a tag, with an SSH key or with GPG, whether the setting is yours or the repository's. No role session gets your key. If you turned signing off in a repository for the chain, you can turn it on again.
- **You are told once for each work item.** The first time a stage leaves an unsigned commit in such a repository, Owlery adds one heavy decision to the work item. It says that the role's commits are not signed. A merge you gave Owlery waits until you have read it.
- **Owlery's own commits on the branch stay signed by your git**, as before. So a branch holds both kinds.

What this does not do: nobody signs the role's commits, and no later commit adds a signature to them. A rule on GitHub that requires signed commits still refuses them. A command that asks git for a signature itself, such as `git commit -S`, still fails where your key is out of reach. The part for GPG was tried with a stand-in for the signing program, not with `gpg` itself.

A work item that was under way before the update is told the same way, by the first stage after the update that leaves an unsigned commit.
