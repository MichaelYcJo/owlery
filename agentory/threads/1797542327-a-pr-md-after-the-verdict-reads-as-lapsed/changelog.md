# Changelog: a pr.md after the verdict no longer lapses the inspection

Issue #1189. A run under the AgenticSeal plugin commits the work item's `pr.md` after the cleared verdict, as the report of the result. Owlery's pull request check and its daemon read that commit as one outside the closing records, so the check `inspection` failed titled "Inspection lapsed" and the window marked the commit "Lapsed it", though the inspector had audited everything else on the branch. The closing records now hold `pr.md` and each `pr.<lang>.md` directly in the work item's directory, in the check and in the daemon alike.

- **The pull request check.** A commit after the cleared commit that changes only the closing records, `pr.md` and `pr.<lang>.md` among them, keeps the inspection cleared and owes no new run of the broad gate. A `pr.md` in a folder of the work item's directory, `PR.md`, `pr.md.txt` and another directory's `pr.md` still lapse it, and the refusal names the path.
- **The window and the order.** The daemon reads the same closing records, so the work item's inspection stays cleared after a `pr.md` committed with git, no commit of the report is marked "Lapsed it", and the order owes no new inspection for it. The walks that find the commit that lapsed an inspection, and the commit an inspection is owed on, now compare each path git prints with the list, so a path is left out by its own name alone. Where a person's git sets `log.showSignature`, those walks still name a signed commit by its hash, and the check of its signature no longer stands in the commit's place.
- **The Files tab.** The work item's `pr.md` and each `pr.<lang>.md` beside it are read-only, with the sentence every closing record gets, and a save of either is refused with nothing written. A `pr.md` outside the work item's directory saves as any file does.
- **The role texts and the documents.** The inspector's definition and the inspection's form name the new members, and `docs/aicd.md` *A work item's directory* states the list, which `docs/architecture.md` cites.
- **Older builds.** A pull request whose workflow fetches the check from a release without this change still lapses at a `pr.md` after the verdict, and so does an app built without it.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-18 | The inspector's definition and the inspection's form of the Owl Chain count the work item's `pr.md` and each `pr.<lang>.md` among the closing records, which owe no new run after the verdict. | A run under the AgenticSeal plugin writes `pr.md` after the cleared verdict, and each such commit lapsed the inspection on GitHub and in the window. | Issue #1189, commit d1de24eb7 |
