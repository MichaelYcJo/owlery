# Implementation Plan: cases that read before what they read has arrived

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Where the archive's case waits: before its first archive request, for a message of the daemon to a client that carries the printed line, in the form the other cases of its file take | A wait after the archive, or a wait on a file the process writes, would let the archive end the pane before the daemon holds the line | chosen: what the case promises is that the daemon keeps what it was given, so the case starts from the state in which the daemon has it. The daemon keeps a line before it sends it |
| What decides when the pane of *Scope* item 2 prints `second`: the case, once the first client's socket has closed. The process then says outside the terminal that it has printed, and the case reads that before the second client connects | Waiting on the terminal's output needs a client, and the case's fact is output printed while none is connected. A print on a timer of the process's own can come before the first client has left | chosen: it is the one order in which the line is printed with nobody connected and read once it has arrived, on a machine of any speed |
| A case of the terminal for output unread at the kill (*Scope* item 3), which holds the test's own thread until the process has printed | A later change of the kill, or a new release of node-pty, loses a pane's last output, and only a loaded gate shows it, as a failure that looks like #1155's | chosen: #1155 stayed open over two weeks because no case told a loss in the product from an early read. With this case the two are apart. The hold makes the order certain, so the case needs no load |
| #1479 is a work item of its own | The three cases of this work wait on the judgment of every fixed wait of the suite, and conflict with each work item that touches a test file meanwhile | chosen: `git grep` lists 270 such waits in 95 files at the commit read, against the 245 of the issue. Each is judged against what its case asserts after it, some in files that start the real `claude`. That is several phases, and nothing here stands on it. `CLAUDE.md` *Work items across sessions and machines* has such a unit cut where it stands |
| How the process of *Scope* item 2 is let go and says it has printed, and how the case of *Scope* item 3 holds its thread | None: each is inside one case | left to the build: no other person, program or phase reads how a case drives its own stand-in |
| Whether the wait of *Scope* item 1 is written in the case or shared with the file's other cases that wait the same way | None: the file's cases alone would call it | left to the build: the choice stays inside one test file |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The archive's case and the replay's case wait for the line their pane prints, and a new case holds that a pane's output nobody has read is kept when its process is killed. *Scope* items 1, 2 and 3 | The suite: `node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts test/daemon-panes-sessions.test.ts test/pty.test.ts`, run in `apps/desktop`. S1 and S2: each case is run with a delay of 1 s put before the print it waits for, where the case as it stood fails and the case as changed passes; the delay is not committed. S3: `agentic mutate` on `apps/desktop/src/daemon/pty.ts`, with the session's kill replaced by node-pty's `destroy`, turns the new case red. Every run is on a real pseudo-terminal and a real daemon, with no stand-in for either | f93465a84 |

## Overlap with the release

None of the open work items the spawn names meets this work, as read on 2026-12-23. #1773's branch changes the chain command's files and their tests, and none of the three files here. The frame of #581 with #561 changes the test launcher, the listing of the files that read a path, the broad gate and `docs/testing.md`. Of those, this work changes `docs/testing.md` and its Korean edition, in *Waits*, and the one of the two that merges later keeps what each adds. #139's branch held no frame and no change of code when it was read, and its issue names a repository's records. The case of #1757 stands in a file #1773 does not change, and this work does not change it either.

## Operational impact

None: the work changes test files and `docs/testing.md` with its Korean edition, and nothing of the app that ships.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | What did the reading of the frame against the issues propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, in the commit that holds this row. #1155's *Done when* items stand in *Facts* of `frame/grounding.md`, S1 and S3; those of #1277 and the first two of #1757 hold at the commit read; the third of #1757, its count of hosted jobs, stays on the issue. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-23 | Which prefix the pull request's title takes: `test:`. | The change touches test files, the rule of the testing document and the work item's records, and no file the app ships. | `docs/roadmap.md` *Releases and the tracker*; AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-23 | Which release does this work ship in? Release 0.18.0, in place of 0.19.0. | Its rounds ended on 2026-12-23 with nothing open, and it stands on no other work item. Waiting for the release after would merge the base into it again at each merge. | `CLAUDE.md` *Work items across sessions and machines*, the rule on a unit of work that stays small enough to merge before what it stands on moves |
