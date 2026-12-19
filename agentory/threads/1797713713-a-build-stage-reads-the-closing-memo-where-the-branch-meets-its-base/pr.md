Closes #1638. A build stage of the daemon's chain now reads the work item's closing memo at the commit its branch last shared with the base, and at the head the stage started from, in place of the base's tip by its name. Before, where the base's tip held the work item's `gaps.md` by a commit the branch had not merged, the stage stopped on a memo the branch never held, and its sentence cut the base's name to seven characters as if it were a commit ("the branch held it at release"). The phase's start and the prompt's line "The phase starts after" now name that shared commit too.

Two cases of `build-stages.test.ts` and one of `chain-build.test.ts` fail at the base and pass here. A run of the daemon built from the branch, over a scratch repository whose base held the memo, gave a crafter prompt that named the branch's commit and the shared commit, and the stage did not stop.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
