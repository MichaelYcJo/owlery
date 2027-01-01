# Changelog: a chain reads each commit's records once

Part of #2073.

- **The stages of a chain begin sooner (#2073).** Before each stage, Owlery reads the work item's records again to see where the work stands. It asked git for the same file of the same commit several times on the way. It now keeps in memory what a commit holds of the records, up to 8 MB, and answers from there. A chain with a fix pass and a second review round started 322 git processes on a test repository where it started 477 before. The stages, their order and what they commit are as they were.
