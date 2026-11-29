# Changelog: a line keeps the agent's words beside its marks

Issue #157. A line of the inbox that carried the count of its decisions and "Setup failed" left the agent's words a few letters, and with the badge of new commits as well it left none and pushed the inspection's place past the row's right edge.

- **The count of the decisions on a line reads as the window counts: "2 decided, 1 reversed".** To a pointer it says its whole words, "2 decisions without asking, 1 reversed", with "word not committed" after them where the commit of a word of the person's failed. The filter and a work item's view keep "Decided without asking".
- **The line's text keeps at least 96px of the second row, `--line-says-least`.** Past that floor only the count of the decisions gives way, cut from its end so its first number stays in view. "Setup failed", the badge and the inspection's place keep their width, and the line ends in the inspection's place in every theme.
- **The row "A line of the inbox" of `docs/design.md` says how the second row shares its width**, in both editions.
- **The screenshot run draws a work item whose line carries the count of its decisions, a failed setup and the badge**, and captures a new view, `setup-failed`, of that work item scrolled to its setup, with the path its copy could not copy and the error.
