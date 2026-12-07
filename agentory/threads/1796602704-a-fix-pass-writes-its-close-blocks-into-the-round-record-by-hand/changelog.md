# Changelog: a fix pass hands its close blocks back in its answer, and Owlery places them in the round record

Issue #869. Before this change, the crafter of a fix pass wrote its close blocks into the round record by hand, and Owlery committed the record only where it differed from the committed one by close blocks alone. A block a crafter misplaced, doubled or wrapped in other lines stopped the chain with a sentence the crafter never saw, and the same rule stood for the pass of a batch of the person's line comments.

- **A fix pass hands back one `closes:` block for each finding it answers, in its final message, and edits no line of the round record.** The block's first line is `closes: <n>`, the finding's number, and its other lines are those of the finding's close block: `verdict:`, then `answer:` and `location:` where the pass gives them.
- **Owlery places each block at the end of its finding's section of the record as it was committed before the pass**, in the order of the findings whatever order the answer gives them in, and commits the record once for the pass, as before. The orchestrator's settlement places its close blocks through the same code, and the record it commits is byte for byte what it was.
- **Owlery refuses the pass, and commits nothing of the record, where:**
  - the answer closes one finding twice;
  - the answer closes a finding the record already closes, or one the record does not hold;
  - the record in the worktree differs from the committed one, a close block written into it by hand among it. The sentence names the first line that differs.

  Each sentence names the finding or the line and ends with what the pass writes instead. The fix commits stay on the branch, and the checks that stood still hold: the head descends from the head before the pass, nothing outside the work item's directory is left uncommitted, and each `fixed <commit>` names a commit of the branch that the round's target does not hold.
- **The pass of a batch of line comments works the same way on the batch's record.** Owlery commits the record only once every comment holds a close block, as before.
- **In the daemon's chain, the next pass reads why the last one stopped.** Where the last fix pass of the round failed, the prompt of the pass that runs after the person starts the chain again names that pass's sentence.
- **In a pane, `fix-pass` and `comments` take the answer's file first**: `fix-pass <answer-file> --by <session> [--persons-word <round>]` and `comments <answer-file> --by <session>`, as `round` and `inspect` take theirs. A call with no file is refused with the usage. The pane's session writes the subagent's answer to the file unchanged.
- **The role bundle says so.** The fix pass's document, the round record's form, the inspection skill's loop and *The fix pass*, the crafter's and the proofer's definitions, the code review skill, the implement skill, the template of `gaps.md` and the bundle's README state that a pass hands its close blocks back in its answer and that Owlery places them.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-07 | `apps/desktop/role-bundle/skills/implement/fix-pass.md` *The close blocks, last*: a fix pass hands back one `closes:` block for each finding it answers in its final message, edits no line of the round record, and Owlery places the blocks and commits the record | A crafter that wrote its close blocks into the record by hand misplaced or doubled them, and the chain stopped with a sentence the crafter never read | [issue #869](https://github.com/MichaelYcJo/owlery/issues/869) |
| 2026-12-07 | `apps/desktop/role-bundle/docs/forms/the-round-record.md`: the paragraph on the fix pass's close block, now *The fix pass hands back one close block per finding it answers and edits no line of the record*, and *Each finding's close block has one writer* say where the block stands and what Owlery refuses | The form stated the rule the code no longer holds | [issue #869](https://github.com/MichaelYcJo/owlery/issues/869) |
| 2026-12-07 | `apps/desktop/role-bundle/skills/inspection/SKILL.md`: the rows `fix-pass` and `comments` of the loop, and *The fix pass*, have the pane's session write the answer to a file and run `fix-pass <file> --by <id>` and `comments <file> --by <id>` | The chain command reads the closes from the answer's file, so a pane's session hands it the file as it does for `round` | [issue #869](https://github.com/MichaelYcJo/owlery/issues/869) |
| 2026-12-07 | `apps/desktop/role-bundle/agents/crafter.md`, `agents/proofer.md`, `skills/code-review/SKILL.md`, `skills/implement/SKILL.md`, `templates/records/sdd-gaps.md` and `README.md`: each sentence that had the fix pass append its close blocks says it hands them back | One rule stated two ways tells a crafter or a reader the wrong one | [issue #869](https://github.com/MichaelYcJo/owlery/issues/869) |
