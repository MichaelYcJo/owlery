Closes #1542. Where Owlery reads a work item's inspection as cleared but GitHub's check `inspection` failed at the same commit, the work item's line, its notification, the preview, the approval line, the inspection sheet, the summary and the text above "Merge" now say both. The mark on a commit's row and the sentence of the chain still speak of the inspection alone. Until now only the foot of the work item's view did: the preview, the approval line, the inspection sheet and the summary said "Cleared", and "Merge" named the cleared commit with no word of the failed check.

The work item's line and its notification now say that the check failed although Owlery reads the inspection cleared. The preview, the approval line and the text above "Merge" also give the reason GitHub lists. The summary counts such a work item among those that need a person, and no longer among the cleared ones.

"Merge" stays pressable, and its text says what the press merges over. Where the base's rules require the check, GitHub refuses the merge and the window shows its reason.

One state is still told wrongly. Where 50 or more other checks failed, a run of `inspection` that waits for a rerun can be taken as failed.

**Left for a person to decide:** whether "Merge" should be disabled in this case. This change keeps it pressable, since the press is the person's own merge.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
