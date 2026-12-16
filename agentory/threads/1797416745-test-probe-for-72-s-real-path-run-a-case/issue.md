# Issue #1365: test: probe for #72's real-path run, a case that fails only on GitHub's runner

```iadd
issue: 1365
url: https://github.com/MichaelYcJo/owlery/issues/1365
title: test: probe for #72's real-path run, a case that fails only on GitHub's runner
state: open
picked: 2026-12-16T10:25:45Z
```

## Body

MichaelYcJo, 2026-12-16T10:23:39Z

```markdown
A probe for #72's real-path run, not work to merge.

Add one case to `apps/desktop/test/` that passes on a machine and fails where the variable `GITHUB_ACTIONS` is set, so the broad gate passes locally and the check `check` fails on the pull request.

The run hands this issue to the daemon's chain, lets its pull request into `release/v0.9.0` fail `check`, hands the failed check back with one press, and reads the way back to a cleared inspection. The pull request is then closed without merging and its branch deleted, and this issue is closed by hand.
```

## Comments

Left out: 0 comments GitHub hides, and 0 comments past the 1048576 bytes Owlery reads of a record. The issue's page holds every comment: https://github.com/MichaelYcJo/owlery/issues/1365
