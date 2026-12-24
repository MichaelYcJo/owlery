# Changelog: the local check is the one the pull request runs

Issue #1148: the check of a work item's records on its pull request in Owlery's own repository could refuse records that every check on this machine had passed. The check of the AgenticSeal plugin reads its own copy of the rules, and the pull request's check reads Owlery's. Each such refusal came after the inspection and cost a second one.

## What changes

- **A command runs the pull request's check on this machine.** At the top of Owlery's repository, `node scripts/records-check.mjs <base>` takes the copy of the check that the pull request would take, has it judge the commit checked out as a ready pull request into `<base>`, and prints each refusal. It exits 0 where the pull request's check would pass, 1 where it would refuse, and 2 where the check could not run. It says where its run differs from the pull request's, such as a base behind its remote or records that are not committed, and it leaves nothing in the worktree.
- **The broad gate stops at such a refusal.** `node scripts/gate.mjs` runs that check against the nearest of `origin/main` and the release branches, a release branch where the two are equally near, before the typecheck and the tests. A refusal ends the gate with 1. Where the check could not run, as with no network, the gate says so in one line and goes on.
- **A direct run of `chain_check.py` leaves no `__pycache__` folder beside it**, unless `PYTHONPYCACHEPREFIX` names a folder for Python's bytecode.

## What to know

- The Owlery app changes in nothing.
- The check needs `python3` 3.12 or newer and an answer from GitHub.
- The gate's run does not judge the gate record, the inspection or the pull request's body, which come after it. The command judges the first two when it runs without `--inspecting`, and the body when `--body <file>` names it.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-24 | Before the orchestrator opens a work item's pull request, and before the push after which it waits on the checks to merge it, it runs `node scripts/records-check.mjs` against the branch the work item merges into, with the pull request's body in `--body <file>`, and opens the pull request or waits on its checks at exit 0 alone. The push of a step that still owes a round or an inspection does not wait for it. | The plugin's preflight passed records that the pull request's check then refused. | Issue #1148, commit 17a6dd0b5 |
