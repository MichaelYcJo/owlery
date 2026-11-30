# Changelog: a stage on the approval line opens its record

Issue #425.

### Added

- **A place of the approval line opens its role's stages.** In a work item's view, each place that has started is a button. A press puts the inspection sheet in front, draws the place picked, marks each stage line of that role on the selected ground with its edge, and scrolls the sheet to the first of them, once. Where the proofer is picked, each round's title and findings are marked with its lines. The view's commits light the marks of the picked role's stages: "Round N" for the proofer, and "Gate passed", the verdict's word and "Lapsed it" for the inspector. Where the sheet holds no stage of the role, one sentence stands at its head, such as "The records at `3f2a9c1` hold no stage of the crafter's." A pane brought to the front, another view or another screen lets the picked role go. A place not started stays a mark, and so does every place of the inbox's preview.
- **Each stage line of the inspection sheet has a second row.** Under its columns it says, as sentences in the muted ink, the commit the stage read, "Session `<id>` under <account>, on `<model>`.", what the stage was given, its agent's definition first and then the documents its workflow gave it, and the record or records it left. A sentence is left out where its value is unknown, as for a stage that ran before this version.
- **"Show the record"** stands on a line that names a record. A press reads the record's text as the branch's head commit holds it and draws it under the row in the fixed-width face, whole, wrapped and selectable, with "Reading the record." until it arrives. The button then reads "Hide the record". A record longer than 262,144 characters is cut there, and the sheet says so under it. A path outside the work item's records, or one the head holds no file at, is refused with a sentence in the failed state's ink.
- **The sheet shows the stages that ran outside Owlery's daemon.** A stage the records name and no entry of the ledger names, such as a stage of a chain run in a pane, is a line of its own that says "Ran outside Owlery's daemon, which read no session and no cost of it." The pull request body's table and its sums keep the stages the ledger holds alone.

### Changed

- **The ledger names the commit a stage started on, its session and what it was given.** `ledger.jsonl` gains the keys `head`, `session` and `given` on each line a role session writes, and `head` on a broad gate's line. A line written by an earlier build reads with each of them null, and an earlier build reads a new line as before.
- **The protocol gains the client message `readRecordFile` and its answer `recordFile`.** A daemon of an earlier build answers it with an `error`, which the sheet draws where the record would stand.
- The screenshot run gains the view `picked`: the finished work item's view with its proofer's place pressed and round 1's record shown. The finished chain's entries in the run's ledger name each agent's session, its account, its model and what it was given, so the sheet's second rows show them.
