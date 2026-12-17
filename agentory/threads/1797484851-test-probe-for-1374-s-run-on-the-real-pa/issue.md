# Issue #1418: test: probe for #1374's run on the real path, a pull request opened after a refused create and closed unmerged

```iadd
issue: 1418
url: https://github.com/MichaelYcJo/owlery/issues/1418
title: test: probe for #1374's run on the real path, a pull request opened after a refused create and closed unmerged
state: open
picked: 2026-12-17T05:20:51Z
```

## Body

MichaelYcJo, 2026-12-17T05:20:17Z

```markdown
This issue exists only for the run on the real path of #1374 (a stopped pull request stage started again by "Retry pull request"). The orchestrator hands it to Owlery's built app of #1374's branch, whose `gh` refuses the first `gh pr create`, presses "Retry pull request", reads the pull request on GitHub, then closes the pull request unmerged, deletes its branch and closes this issue.

## What the work changes

Append this one sentence, on its own line, at the end of `docs/name.md`:

`This line is a probe for #1374 and is never merged.`

Nothing else changes: no code, no test, no other document.

## How to run it

Ask no question of a person: every choice takes its default. The work needs no frame beyond this description and no review round beyond what the route asks.

## Done when

- The pull request into `release/v0.10.1` opens with the inspection section in its body, and its check `inspection` concludes `SUCCESS` at the head.
- The orchestrator has closed the pull request unmerged and deleted its branch.
```

## Comments

Left out: 0 comments GitHub hides, and 0 comments past the 1048576 bytes Owlery reads of a record. The issue's page holds every comment: https://github.com/MichaelYcJo/owlery/issues/1418
