# Changelog: the rules of a release's run and of a name search stand where every session reads them

Issue #804. The rules a release's run and a brand name's search had been following stood in one session's notes and in the owner's research folder. They stand now in `docs/roadmap.md`, `docs/roadmap.ko.md`, `docs/name.md`, `docs/name.ko.md` and `CLAUDE.md`.

- **Who merges a release into `main` and tags it is asked in each release's opening batch**, and an earlier release's answer is no answer for the next. Where the owner delegates, the orchestrator runs the settle, merges and tags, and each work item's `routing.md` quotes the delegation. Where the owner does not, the owner does.
- **The orchestrator merges a release's pull request with `gh pr merge --merge`, after it has read every check of the head as passed in a call apart from the wait**, because `agentic pr-merge` refuses the default branch and a merge goes through a failed check where nothing protects the base.
- **A settle runs the `Broad gate` after the version moves**, and not before.
- **A release is a git tag and a draft GitHub Release, and the owner publishes the release the owner chooses.** No agent publishes one.
- **A work item's pull request never merges into `main`; only the release's pull request does.** Today it merges into the numbered release branch, and from #279 on into one integration branch behind a merge queue, with `main` taking one tagged merge commit for each release.
- **`docs/name.md` holds the criteria of a name search and the order of its steps**, with the owner's criteria of 2026-11-20 except the one on the name's first letter, which the owner removed. A GitHub organization is never deleted, since its name is then unusable for 90 days.
- **A pushed commit is never amended and its branch is never force-pushed.** A session outside a pane keeps the `Heavy commands` one at a time with a lock it holds around each command in its own scratch folder, and the lock reaches no other session.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-04 | `CLAUDE.md` *Work items across sessions and machines*, the bullet on pushing after every step: a pushed commit is never amended and its branch is never force-pushed, and a conflict with the base is met by merging the base | Another session takes a work item over from the step a push reached, and a rewritten commit leaves it holding one that no longer exists | [issue #804](https://github.com/MichaelYcJo/owlery/issues/804) |
| 2026-12-04 | `CLAUDE.md` *Work items across sessions and machines*, the bullet on starting work items: a session outside a pane keeps the `Heavy commands` one at a time with a lock held around each command in its own scratch folder, released when the command ends however it ended | A session with no runner has nothing else that orders its own agents' heavy commands, and the launcher's turn orders only the suite's `pty` and built-app files | [issue #804](https://github.com/MichaelYcJo/owlery/issues/804) |
