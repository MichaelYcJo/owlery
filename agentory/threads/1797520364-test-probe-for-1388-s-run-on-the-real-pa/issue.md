# Issue #1464: test: probe for #1388's run on the real path, the merge offer while the pull request stage stopped, closed unmerged

```iadd
issue: 1464
url: https://github.com/MichaelYcJo/owlery/issues/1464
title: test: probe for #1388's run on the real path, the merge offer while the pull request stage stopped, closed unmerged
state: open
picked: 2026-12-17T15:12:44Z
```

## Body

MichaelYcJo, 2026-12-17T15:12:12Z

```markdown
This issue exists only for the run on the real path of #1388 (the view offers "Merge" while the pull request stage stopped). The orchestrator hands it to Owlery's built app of #1388's branch, whose `gh` makes the pull request stage stop after its push reached GitHub, reads the view's merge button while the stage stands stopped, presses "Retry pull request" once, reads the view again, then closes the pull request unmerged, deletes its branch and closes this issue.

## What the work changes

Append this one sentence, on its own line, at the end of `docs/name.md`:

`This line is a probe for #1388 and is never merged.`

Nothing else changes: no code, no test, no other document.

## How to run it

Ask no question of a person: every choice takes its default. The work needs no frame beyond this description and no review round beyond what the route asks.

## Done when

- While the pull request stage stands stopped, the view's "Merge" stands disabled with the sentence of the stopped stage, and "Retry pull request" stands above it.
- After one press of "Retry pull request", the chain rests and the view offers "Merge" enabled. Nobody presses it.
- The orchestrator has closed the pull request unmerged, deleted its branch and closed this issue.
```

## Comments

Left out: 0 comments GitHub hides, and 0 comments past the 1048576 bytes Owlery reads of a record. The issue's page holds every comment: https://github.com/MichaelYcJo/owlery/issues/1464
