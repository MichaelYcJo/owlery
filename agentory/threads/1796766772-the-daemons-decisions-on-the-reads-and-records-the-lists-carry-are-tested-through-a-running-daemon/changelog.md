# Changelog: the daemon's decisions on the records it sends and the Changes tab's requests are functions a test calls without a daemon

Issue #1056, part of issue #1011. Several of the daemon's decisions sat inside the methods that read files and git, write the record and send messages. A test could reach them only by starting a daemon on a repository:
- whether a decision a stage hands it is kept, and what of it;
- what a client is sent of a work item's record and of its inspection sheet;
- which source and path a request of the Changes tab may name.

This work item splits those decisions out. It is one part of the cut #1044 made of #1011.

- **The decisions stand in three modules of their own.**
  - `apps/desktop/src/daemon/decision-handed.ts` decides whether a decision is kept and what is kept of it.
  - `apps/desktop/src/daemon/records-sent.ts` decides what a client is sent of a work item's record, as the lists carry it, and of its inspection sheet's records, each text cut at 2,000 characters.
  - `apps/desktop/src/daemon/diff-request.ts` decides which source and which path a request of the Changes tab may name, with the sentence each refusal sends.

  The daemon calls them where it decided before, and reads, writes and sends in the same order as before. A person sees the same lists, sheet, sentences and records.
- **Each module's test file calls it under the test layer `logic`:** `decision-handed.test.ts`, `records-sent.test.ts` and `diff-request.test.ts`. Each guard of the three modules was taken out once by mutation. Every such mutant failed a case, except four whose clause changes nothing on any value the daemon gives it:
  - three copies of a record's fields in `records-sent.ts` that the reader already gives alone. A value with one more field would tell each copy apart, and no case holds that;
  - the empty-path check in `diff-request.ts`, which the check of an empty part already refuses.
- **The daemon's cases keep what needs a running daemon.**
  - Two cases moved to calls, and six were cut to the part that needs the daemon.
  - Six cases stay as they were, each recorded with its grounds.
  - Each part that stays of a cut case still fails where the daemon hands a decision's value onward wrongly, as the mutants in the phase records show.
  - The phase records sort each case `frame/design.md` G5 names.
- **No time saving is claimed.** Each changed daemon test file was timed alone before and after the change. The machine's load rose between the runs, from 6.5 to 15.9 for phase 1, and from between 16 and 20 to between 42 and 48 for phase 2. `daemon-diffs.test.ts` took 2.5 s before and 7.6 s after, further apart than one run of one tree stands from another. The other two files moved by 0.3 s or less. With the load moving that far, no time shows what the change saved or cost (`trail/phases/phase-1.md` and `trail/phases/phase-2.md`, *H2*).
- **The policy documents change at the settle.** `frame/design.md` `## Rule changes` adds the three new test files to the `check:` lines that name the daemon's record, sheet and Changes tab test files.
- **Left to other issues:** the cut's other parts. Three places that no case notices stand on #1074, as at the base:
  - `SharedGitHubSubject.markable`'s reads of git's `HEAD` and of the checkout, which may move before the check that `origin` names a repository on GitHub;
  - the path's check in `DiffsSubject.fileWithSides`;
  - the source's check in `readDiffFile`.
