# Changelog: the line comments composer's case presses a line before the editor measures its controls

Issue #964. Before this change, the built-app case of the line comments composer over lines a commit changed since failed now and then, on a slow runner and under the suite's load: it pressed a line's control before the editor had measured the gutter and moved each control beside its line, so the press landed on another line's control or on the gutter beside a card.

- **The case waits for the view at the commit's head, and for every control of the file to stand beside its line, before each press of a line's control.** It waits on those conditions with the file's usual bound, and no longer on a count of frames. Nothing a person sees changes.
