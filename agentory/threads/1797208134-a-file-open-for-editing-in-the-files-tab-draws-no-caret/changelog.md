# Changelog: a file open for editing draws its caret

Issue #1224. A file open for editing in the Files tab drew no caret, so a person typing in it could not see where the next character would land and clicked about to find their place.

- **A file open for editing draws a caret in the colour of its text**, which blinks as the system's caret does, in every theme. A drawing that takes no typing, the Changes tab's diff and a file held read-only, still draws none.
