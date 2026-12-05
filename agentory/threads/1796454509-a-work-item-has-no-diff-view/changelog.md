# Changelog: a work item has no diff view

Issue #62. Before this change, a work item's view listed its commits and its changed files, and none of them opened. A person who wanted to read what an agent changed opened another tool, and no tool showed what one prompt of an agent changed.

- **A work item's view has a tab "Changes", after the inspection sheet's tab.** It shows one source at a time, chosen in its bar:
  - "Branch": the files the branch changed since the commit it last shares with its base branch, or since the commit it started from where no base branch is recorded;
  - "Staged" and "Not staged": the index against `HEAD`, and the worktree against the index with each untracked file as added;
  - "Last turn": what one agent's turn in a pane of the work item changed, committed or not, or the turn still running as the worktree stands now;
  - "Commit": a commit pressed in the view's commits, against its first parent, or against an empty tree where it has none.
- **The tab draws each file's diff as git's hunks**, with both sides' line numbers, a head for each hunk, and the file's text as written, Korean and a carriage return inside a line among it. A line after which the file has no newline says "No newline at end of file", so a change of that newline alone reads as one. It changes no file.
  - It asks the daemon for a file's lines only while the file is on screen or near it, and lets them go when the file scrolls away and when the tab leaves the front.
  - A binary file says so. A file whose diff is too large to draw says so with its counts, and offers "Open in editor".
  - "Refresh" reads the source again. The tab also reads it again when the branch's head moves and when a turn of the work item ends, and it keeps the place the person scrolled to.
- **A press opens the tab.** A row of the view's commits opens that commit. A row of its changed files opens the branch at that file. A finding's place on the inspection sheet opens the file as the finding's round read it, at its line, with the diff of the commit that fixed it under it.
- **The tab in front stays in sight in the pane bar.** Where a view's tabs are wider than the room the pane bar leaves them, as the Changes tab makes them at the window's own size, they scroll sideways with no scroll bar and every tab keeps the bar's height. The tab that comes in front, and the tab in front of a view entered, is scrolled into sight, and so is the tab in front when the bar narrows.
- **The daemon bounds each agent's turn in a pane with two snapshots of the worktree.** It writes them when the prompt's hook arrives and when the turn ends, and the prompt waits for the first, 2 seconds at most. The snapshots write no branch and change no file of the worktree. A snapshot whose git has not ended after 30 seconds is ended and fails, so a stuck git holds no archive, read or prompt longer than that. A turn is read from the agent's hooks, never from what the pane prints. A restart of the daemon forgets the last turn.
- **The view's changed files are now read since the commit the branch last shares with its base branch**, so a merge of the base no longer lists the base's own files as the work's.
- **The app adds CodeMirror 6's `@codemirror/view` and `@codemirror/state`, under MIT**, and the renderer's bundle grows by about 500 KB. `apps/desktop/measurements/diff-view.md` publishes what the tab costs in memory, in time to open a file and in the bundle.
