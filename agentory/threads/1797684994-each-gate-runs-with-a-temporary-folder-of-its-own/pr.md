Closes #604. Each gate run now takes a temporary folder of its own: `/private/tmp/owlery-gate-` and six characters, whose `tmp` the run gets as its `TMPDIR` and whose `notes.md` it gets as `OWLERY_GATE_NOTES`. The run's maker removes the folder however the run ends. The daemon's chain and the pane's chain command both make it through one module, `gate-folder.ts`, and the second run a busy machine starts takes one too. Before, every gate run on the machine shared the session's temporary folder, so what one run left there met the next.

The run's `TMPDIR` is a real path of 35 bytes, so a socket under it stays inside the OS's length limit. The broad gate ran under such a folder and failed one case, `daemon-role-sessions.test.ts`, which assumed the temporary folder is reached through a link. The case now makes its own link, and passes under both kinds of folder.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
