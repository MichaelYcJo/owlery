# Changelog: Owlery reads the AICD spellings of its trailers and blocks beside the IADD ones

Issue #1426: Owlery's daemon and its pull request check read a record's trailers and blocks under the IADD spellings and the earlier ones alone, so a commit or a record written under the method's new name, AICD, would have read as missing. The writers stay as they are; they move in #1405.

- **The pull request check and the daemon read `AICD-Routing:` beside `IADD-Routing:` and `Seal-Routing:`.** The check judges the trailer as it judges the others, and the daemon names another work item's commit and tells a commit made in the chain by it as before. A commit carrying two of the keys is read for each value.
- **The daemon reads `AICD-Built-By:` beside `IADD-Built-By:` and `Seal-Built-By:`**, so the `built-by:` line of a verdict names a fix pass's session whichever key its commit carries.
- **A block opened by three backticks and `aicd` is read as one opened by `iadd`**, by the daemon, by the check and by the gate's reading of an earlier build's run. The notice of a fence like a block now names both openers. The move of a repository's records from the earlier form writes a fence opened by `aicd` as a fence of no info, so it still reads as no block there.
- **Each reader spells the keys and the openers it takes as its own list**, apart from the key and the opener Owlery writes, so a later change of what Owlery writes takes none from the readers. Owlery still writes `IADD-Routing:`, `IADD-Built-By:` and `iadd`.
- **A connected repository's check reads the AICD spellings once its workflow names a release of Owlery that carries this change.** No record and no commit is rewritten, and every earlier spelling stays read.
