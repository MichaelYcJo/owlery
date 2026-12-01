# Changelog: cases that fail under load

Issues #441, #443, #444, #448 and #563. Each named a case of the desktop app's suite that failed under load or on the hosted runner and passed alone.

- **The case of two daemon starts waits for the second daemon's `listening on` line before it reads the log.** The daemon writes `daemon.json` before that line, so the case could read the log between the two writes. It now waits for the line of the second daemon's process id, at most 15 s, and fails naming the line it waited for. It then checks that the log's `listening on` lines name the two daemons it started (#441, #563).
- **A case holds that a daemon signalled as its `daemon.json` lands writes its stop line and exits 0.** A preload, `apps/desktop/test/fixtures/signal-at-discovery.cjs`, sends the built daemon SIGTERM as it renames `daemon.json` into place. The case fails where the daemon's handlers of SIGTERM and SIGINT are set after that write, the order #452 corrected (#441).
- **Spotlight's indexing of the folder the cases write in was measured, and lengthened none of #448's cases.** Each of `worktree-setup.test.ts`, `daemon-word-questions.test.ts` and `theme-controls.test.ts` ran three times with its temporary folder where Spotlight indexes and three times where it does not, near a load of 4, on 2026-12-02. No file was slower in every indexed run than in every other.
- **The `copyIncluded` case of 501 paths takes a bound set from what it waits for**: 75 ms for each of its 1,002 copies, 75,150 ms in all, where it had 30 s. The comment above it says where the figure comes from (#448).
- **#443 and #444 needed no change of code.** #452 made the change their first items ask, and 38 broad gates from 2026-11-29 to 2026-12-02 ran their cases with no failure reported.
- **#448's two other cases move to issues of their own**, #626 for the theme-controls case and #627 for the question case, since neither failure reached a bound its case held and no run has shown either cause yet.

Nothing a person sees in the app changes.
