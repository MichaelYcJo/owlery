# Changelog: a base merge keeps the inspection

Issue #454.

### Changed

- **A merge of the base after the inspection keeps it where the head holds the base's own content.** The pull request check and Owlery's daemon read one rule. The inspection lapses at a path the pull request still changes, where the head's content moved since the inspected commit, or where the base's content moved since the inspected commit forked from it and the head does not hold that content. It also lapses at a path the base never moved, where the head took the pull request's change back. A merge that only brought the base's own change, such as one line of `CLAUDE.md`, keeps the inspection and owes the broad gate at the merge. Before, every merge of the base lapsed it and sent the work item back to the inspector. A merge commit whose own resolution changes a path of the work, or takes a change of the work back where the base never made one, a clean merge of a hunk of each side into one file, and a merge that drops the base's change of a file the work changed still lapse it.
- **The check's gate arm compares the tree of the newest gate run with the head's**, so an inspection kept across a merge stands on a tree the broad gate passed. Until the gate runs at the merge, the check fails at `trail/gate.md` under the title of a lapsed inspection. In CI the check reads the pull request's head merged into the base's tip, so a move of the base after the newest run owes a run of the gate on the merged tree.
- **The daemon's review rounds read the branch's own commits**, so the base's commits a merge brought owe no review round.
- **The repository's broad gate reads the change since the work item's newest run.** `node scripts/gate.mjs` takes the commit of the newest run in the `trail/gate.md` of the work item whose `routing.md` names the branch, where the head holds that commit. A merge of the base after the run that brought documents alone then runs the documents' leg alone, and one that brought code runs the suite.
- The check reaches this repository's pull requests with the release that moves the workflow's pin, and a connected repository's with the release that carries it.
