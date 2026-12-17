# Changelog: the inspection sheet stays within the window at its least width

Issue #1408: at the window's least width the inspection sheet scrolled sideways in every theme, so the cost and the limit used of a stage stood out of sight.

- **A stage's line on the inspection sheet holds six columns: stage, model, ended, time, cost and limit used.** The sheet no longer scrolls sideways at the window's least width or at its own size, in any theme or appearance, with a full model id, a limit used of two windows and counts in the millions.
- **What a stage's models used is a sentence of its second row.** "Tokens 12,300 in and 2,100 out, cache 48,000 read and 9,200 written." stands after the session's sentence, with "none" for a count no model reported, and no sentence for a stage that reported no usage. The token and cache columns left the line.
- **Where the sheet is narrow, the cells wrap.** A model wraps after a hyphen, a time between its hours and its minutes, and the words of a column, how a stage ended, the cost's word "converted", the limit used and the stage's name at their spaces. An amount is never broken.
- **The pull request body's table of stages keeps its eight columns.**
- **`docs/design.md` *Components and their states* states the stage line's six columns and how its cells wrap**, with its Korean edition.
