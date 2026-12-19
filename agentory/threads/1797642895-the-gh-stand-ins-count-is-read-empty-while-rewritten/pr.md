Closes #1574. The `gh` stand-in now publishes its count of calls by a rename, so a reader never meets the count while it is rewritten, and reads no empty count. Before, a case that read the count while a call wrote it read none, and failed under load.

The readers of a call's hold and wait take the call's number from the count alone. Round 1 found that they read the call's files before the count named the call, which the rename made likelier, and the fix pass closed it with two cases. Round 2 re-ran round 1's probe at the fix: 60 calls, none read ahead.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
