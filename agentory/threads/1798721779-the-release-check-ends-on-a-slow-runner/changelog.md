# Changelog: a chain reads each commit's records once, and chain test cases run shorter chains

Part of #2073.

- **The stages of a chain begin sooner (#2073).** Before each stage, Owlery reads the work item's records again to see where the work stands. It asked git for the same file of the same commit several times on the way. It now keeps in memory what a commit holds of the records, up to 8 MB, and answers from there. A chain with a fix pass and a second review round started 322 git processes on a test repository where it started 477 before. The stages, their order and what they commit are as they were.
- **Test cases of a chain run shorter chains (#2073).** This changes the tests and their rules in `docs/testing.md`, and nothing in the app. In seven test files, cases that read nothing of a chain's last stages no longer run them. The cases of five of those files took 578 s together where they had taken 757 s. Each file was read once, as it was and as it is now side by side, on one Mac. No saving is stated for the other two files, and what the change saves on GitHub's runners is not read yet.
