# Changelog: a crafter of the Owl Chain opens the part of a document its step names

Issue #1791: a crafter's launch carried the implement skill whole, and at a build the verify skill too, so its session paid for both on every turn while each step needed a part.

- **A crafter's launch carries neither document whole.** On the Owl Chain's own workflow, a build's rules file holds no document after the core and the agent contract, and a fix pass's holds the fix pass's method alone. Each step of the crafter's definition names the parts of the two skills it opens. A repository's own workflow file that names those documents goes on carrying them. The build of a small fixture cost the same with the documents carried and with the parts opened, in two runs each, so no saving is measured.
- **Every role is told how to search and read.** The agent contract keeps a shell command's reads inside the worktree, a clone and the scratch directory, has a search over more than one file print its paths first, and has a file opened at the part a step names.
- **A long run is waited on with a bound.** The verify skill states a command that starts such a run with its process id and exit code in files, and a wait that ends when the run ends, when the process is gone, or after 540 seconds.
- **A folder whose path holds a space no longer breaks a stated command.** The wait on a long run, the `git -C`, `sed` and `diff` commands the role bundle states and the file argument of a pane's chain subcommands now write a folder's or a file's path in double quotes. A role session's scratch folder stands under `Application Support`, whose path holds a space.
- **A builder breaks each seam its change touches.** A seam is a call that wires in a unit moved out of a module, or a behaviour a case held that the change removes, moves or narrows. Where no case fails on the break, the builder keeps the case or writes one, and records the claim. A review round checks that claim against the seams it lists from the diff, and breaks none itself.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-22 | Every role's agent contract says where a shell command reads and how a search and a file are read, and a party waits on a long run with a bound inside its command. | A read outside the session's folders can wait for a person's approval, a command's output is paid for on every later turn, and a wait with no bound can outlast the call that holds it. | Issue #1791, commit e617cac0f |
| 2026-12-22 | A crafter's launch carries neither the implement nor the verify skill, and each step of its definition opens the parts it needs. | A session pays on every turn for what its launch carries, and each step needs a part. | Issue #1791, commit 44ff309ea |
| 2026-12-22 | A builder breaks each seam its change touches and keeps a case that fails on the break, and a round reads that claim. | A case that holds only an extracted unit does not hold the call that wires it in. | Issue #1791, commit 6e74bcfb5 |
| 2026-12-22 | The role bundle's wait on a long run, its `git -C`, `sed` and `diff` commands and the file argument of a pane's chain subcommands write a folder's or a file's path in double quotes. | A role session's scratch folder stands under `Application Support`, where the unquoted wait wrote no PID file and no exit-code file and ran to its bound. | Issue #1791, commit 8b6554c35 |
