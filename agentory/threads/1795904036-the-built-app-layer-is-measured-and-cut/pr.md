Closes #376.

- "The cause per file is stated from a run." (issue #376 *Done when*). `apps/desktop/measurements/suite-times.md` holds each built-app file's cause: the app's start and build are about 8 s across the layer, and the time was each case's fixed waits and the files' running one at a time
- "The layer's time drops by what that cause allows, and the cases still check what they checked." (issue #376 *Done when*). `test:app` took 189 s and 186 s at `959c31ba`, and 56 s and 56 s at the head, every case passing
- "One whole verification is measured at 5 min or under, or the record says what keeps it above that." (issue #376 *Done when*). The broad gate's run on this pull request's head is the measurement

🤖 Generated with [Claude Code](https://claude.com/claude-code)
