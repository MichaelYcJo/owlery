Closes #1687.

The pull request check and the daemon now read the `grew:`, `on-base:` and `on-base-by-hand:` lines the plugin's gate writes into a run block, so #1685, whose gate record holds an `on-base-by-hand:` line, can pass its `inspection` check. A run that holds `on-base:` or `on-base-by-hand:` is no pass for the daemon: its chain stops and names the run and the files.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
