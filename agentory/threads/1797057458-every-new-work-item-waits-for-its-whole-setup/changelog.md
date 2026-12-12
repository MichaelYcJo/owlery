# Changelog: every new work item waits for its whole setup

Issue #135 asks the daemon to keep one worktree of a repository set up ahead of time, so a new work item takes it in place of waiting for its setup. Before any party builds that keeper, its saving was measured against a fresh creation, and it fell under the bar the work had set. No file under `apps/desktop/src` changed.

- **A new work item of this repository waited a median of 9.03 s for its worktree and setup**, measured on 2026-12-12 with pnpm's store already holding every package. Most of it is `pnpm install`'s `postinstall`, which rebuilds `node-pty`. With the install's folders copied in before the install, as a `.worktreeinclude` naming them would have the creation do, the wait is 3.86 s.
- **Taking a worktree set up ahead of time would take 28 ms**, git's unlock and move. That is 3.84 s shorter than the faster fresh creation, under the 5 s the work had set as its bar, so the daemon does not gain the keeper in this work.
- **The runs, the loads beside them and the checks stand in `apps/desktop/measurements/ready-worktree.md`.** Five runs of each kind, one install with an empty store, and, in each moved worktree and each worktree with a copied install, the project's typecheck and the launcher's check of the installed Electron, which all passed.
