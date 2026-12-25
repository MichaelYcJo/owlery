# Changelog: a session's line names its stage and keeps the prompt behind a press

Issue #2004: at the foot of a work item's view, the line of each session of its chain was the whole prompt the session was given. A long prompt filled the list and pushed what you look for, which stage runs and how it stands, out of sight.

- **A session's line says which stage it is.** It reads, for example, "Proofer, round 1", in the words the Machine dialog uses. A session that was asked in a person's own words, and runs no stage, says those words on one line, cut where they do not fit.
- **The whole prompt is one press away.** "Show prompt" on the line shows it underneath, where you can read and select it, and "Hide prompt" takes it away. It stays open while the session's answer grows and when the session ends.
- **A press on a session's line is not lost.** Where a session's answer grew while you held the mouse button on "Stop", the press did nothing. The list now waits for the release before it draws the change, for "Stop" and "Show prompt" alike.
