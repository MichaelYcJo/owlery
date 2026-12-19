Closes #1605. Where git cannot read one record of a release whole, as for a loose object cut short, the settle's plan and the close of a release now read every other record, and keep only that one folder with what git or the failed read said. Before, the settle read each record alone through a reader that held at most 16 MiB of git's output and rejected wherever the read ended with no exit code, so a record past 16 MiB beside such an object, or a read ended by a signal, rejected the whole plan.

Each record is now read alone at the limit the settle's one read of all records already takes. Two process cases of `settle-removal.test.ts`, one with a record past 16 MiB beside a cut object and one with a read ended by a signal, fail at the base and pass here. Round 1 removed a daemon case that held the same fact as the first of them.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
