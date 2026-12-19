# Changelog: the settle's plan and the close of a release read every other record where git cannot read one

Issue #1605: where git could not read one record of a release whole, as for a loose object cut short, the settle read each record alone through a reader that held at most 16 MiB of git's output and rejected wherever git's read ended with no exit code. A record past 16 MiB beside such an object, or a read ended by a signal, then rejected the whole plan in the settle dialog, and the close of a release could not read whether the release was settled.

- **Only the folder whose record git cannot read is kept.** Each record is read alone at the limit the settle's one read of all records already takes, so a record past 16 MiB reads as it does when git's store is whole. Every failure of the read of one record, a read ended by a signal or one past that limit among them, keeps that record's folder alone, and every other folder is read: the plan removes or keeps it for its own rows, and the close of a release reads it as it would.
- **The kept folder says why.** Its reason names the record's object, with git's own words where git printed any, and otherwise with the failed command.
