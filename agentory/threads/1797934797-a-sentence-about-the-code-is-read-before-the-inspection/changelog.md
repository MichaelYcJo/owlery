# Changelog: a crafter reads what it wrote about the code before it hands back

Issue #1786: an inspector withholds its verdict where the code contradicts a sentence the change ships, in a document, a comment, a message or the changelog. The crafter that wrote such a sentence in a phase's build was told to leave the read of its changes to a review round, and no text asked the round to read each sentence a change adds to a document, a comment or a message against the code. Six of the seven withheld verdicts of release 0.16.0 stood on such a sentence.

- **A crafter's prompt names the read.** The prompt of a phase's build, of a fix pass, of a pass on a batch of line comments and of a pass on a failed check asks the crafter to read, before it hands back, each sentence about the code that its commits add or rewrite, and each one it writes in `changelog.md`, against that code, and to correct each one the code contradicts. A build's prompt covers the commits of the whole phase, those of an earlier stage of it among them, and a pass's prompt covers those of the whole pass, those of an earlier session of it among them. The prompt lists no sentence. The rule stands in the crafter's definition.
- **A withheld inspection in a pane says how far its repair goes.** Where the verdict is `withheld`, the chain command's `inspect` prints a new key `repair` beside the inspector's reason. It says that the repair changes what the reason names and nothing else, and adds no clause to a sentence it rewrites that the reason did not name. For any other verdict, `inspect` prints what it printed before. The daemon's own chain still stops for the person at a withheld verdict.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-22 | A crafter reads each sentence its commits add about the code against that code before it hands back, at a phase's build, a fix pass, a pass on line comments and a pass on a failed check, and a phase leaves the rest of its range to the round. | An inspector withholds on such a sentence, and its writer still holds the code when it hands back. | Issue #1786, commit 0ca02472f |
