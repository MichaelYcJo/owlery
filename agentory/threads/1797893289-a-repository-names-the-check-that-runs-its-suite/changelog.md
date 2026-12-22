# Changelog: a repository names the CI check that runs its suite

Issue #1795, its first part: a repository whose CI runs its suite had no way to say so to Owlery. This part lets it name the check, and has each merge of a work item's pull request wait for it. The chain still runs the broad gate on the machine; the second part takes that run away where a check is named.

- **`agentory/config.json` takes `Test runner`.** Its value is the name of a check as GitHub lists it on a pull request. An absent key or `local` means what held before. Owlery reads the key at the base and never at the branch's own head, so a branch cannot name its own check.
- **A merge of a work item's pull request waits for the named check.** Owlery's own merge of one, and a person's press of "Merge", go through only where the check passed at the pull request's head. The view says which check it waits for and its state. A press on a hotfix branch without a cleared inspection reads no such check, and neither does Owlery's merge of a release's or a settle's pull request.
- **Both bases are read.** Where the pull request merges into another branch than the work item's stored base, the key is read at that branch too. Two bases that name different checks hold the merge, and so does a base git cannot read. Where the clone lacks the branch the pull request merges into, the sentence says to fetch it, and that hold stands for a repository that names no check too.
- **A later workflow run replaces an earlier one as a whole.** A job of an older run that passes late hides no failure of the newer run.
- **The pull request check asks for no gate record under a named check.** The body and the inspection sheet name the check beside what they say of the gate.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-22 | A repository can name the check that runs its suite in `Test runner` of `agentory/config.json`, and a merge of a work item's pull request, Owlery's or a person's, waits until that check passed at the pull request's head. | A repository whose CI runs the suite had no way to have a merge stand on that run. | Issue #1795, commits 36f37978e, db902761d and 33106e55b |
| 2026-12-22 | The pull request check asks for no record of the broad gate where the base names a check. | The named check's pass at the head stands in the record's place. | Issue #1795, commit c6d85953e |
