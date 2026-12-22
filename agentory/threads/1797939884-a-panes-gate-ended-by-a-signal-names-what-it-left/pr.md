Closes #1773. Closes #1774. When a person interrupted the gate in a pane, or closed the pane, Owlery ended the check's command and left whatever that command had started still running, without a word. It now ends those processes too, by the rule it already follows when a gate ends by itself, and names each one with what became of it. It ends only processes shown to come from that gate.

An interrupt can therefore take up to about four seconds longer. The first line says so at once, and another interrupt ends the gate immediately, leaving the rest for a later run. Closing the terminal cuts nothing: zsh, the usual shell of macOS, passes the close on twice, and the gate now finishes its cleaning up either way.

One earlier promise is reversed. Where the gate had begun to end processes that earlier runs left, an interrupt used to stop that halfway. It now goes on to its end, and may use `SIGKILL` for a process that ignores the first request.

The suite now sends real signals to the built chain command, where it drove a stand-in before (#1774). Whether a terminal passes its close on twice when an agent's session started the gate was not tried.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
