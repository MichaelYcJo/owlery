# Changelog: a pass's record commit takes the screenshots it took again

Issue #1281: the round's fix pass, the pass on a failed check and the batch of a person's line comments are each handed the screenshot run, and a shot they took again stayed uncommitted, so the pull request body linked the shot from before the fix. Owlery now commits each such shot with the pass's record.

- **A shot a pass took again is committed with the pass's record.** With `gaps.md`, `changelog.md` and the files of `frame/`, Owlery now commits each file of the work item's `screenshots/` folder that no commit holds, in the fix pass of a round, in the pass on a failed check and in the pass on a batch of line comments. The build's record already committed every loose file of the directory. A file of a sibling folder, such as `screenshots-draft/`, and any other path of the directory stay uncommitted for the next crafter stage. Each of the three prompts says that Owlery commits the shots a pass took again.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-15 | `apps/desktop/role-bundle/agents/crafter.md` names in its *Job* the shot of each view the change touches, a first shot or one taken again, and no other view's, into the work item's `screenshots/` folder as the crafter's write, and says that Owlery commits the copy with the pass's record, and in step 9 and in the rule that opens "The broad gate is not yours, and its label is." that Owlery commits each shot of the work item's `screenshots/` folder a pass took again beside the records it corrected. | The prompts and the definition named only the records a pass corrected, which no longer matched what Owlery commits. | issue #1281 |
