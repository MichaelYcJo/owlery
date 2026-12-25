# Changelog: the chain's agents commit where your git signs commits

Issue #2008: where your git settings sign every commit, a chain stopped at the first commit its agent made. Owlery keeps your signing key, and the program that holds it, away from the chain's agents, so git could sign nothing and made no commit.

- **A chain now builds in a repository that signs commits.** Git signs nothing an agent of the chain makes, neither a commit nor a tag, with an SSH key or with GPG, whether the setting is yours or the repository's. No agent of the chain gets your key. If you turned signing off in a repository for the chain, you can turn it on again.
- **You are told once for each work item.** The first time a stage leaves an unsigned commit in such a repository, Owlery adds one heavy decision to the work item. It says that the commits of the chain's agents are not signed, that Owlery's own are, and what is left to you where a rule asks for signatures. Once the decision stands on the work item, a merge you gave Owlery waits until you have read it. Where the chain stopped before Owlery could commit what the stage recorded, as over a repository the stage left in the worktree, the decision comes when you continue the chain. If you finish the work yourself without continuing it, the decision does not come, and no merge waits for it.
- **Owlery's own commits on the branch stay signed by your git**, as before. So a branch holds both kinds.

What this does not do: nobody signs the commits of the chain's agents, and no later commit adds a signature to them. A rule on GitHub that requires signed commits still refuses them. Reversing the decision does not change that, because no agent of the chain holds your key: signing the commits yourself, which gives each a new id, or changing the rule, is up to you. A command that asks git for a signature itself, such as `git commit -S`, still fails where your key is out of reach. The part for GPG was tried with a stand-in for the signing program, not with `gpg` itself.

A work item that was under way before the update is told the same way, by the first stage after the update that leaves an unsigned commit.
