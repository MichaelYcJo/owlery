Closes #1815. Closes #1753. Closes #1812. Part of #1755, which stays open while its recurrences on GitHub's runner are counted.

A merge that Owlery makes for a release read four things from GitHub at once. Where one read failed, the merge ended and gave its turn to the next merge while its other calls still ran. It now waits for those calls to end first, and then fails with the same words as before.

The other three changes are in the tests:

- **A slow machine failed every case of a file at once.** The hook that builds a file's world now has 60 s in place of 10 s.
- **A case could pass although a second session had begun for the same release.** Four cases now count how often the daemon said it began one, which a slow start cannot hide.
- **A case counted a call to GitHub before its stand-in had started.** It now waits until the stand-in has noted the call.

The failure of #1755 was seen on GitHub's runner alone. The jobs that would show it run on a pull request into `main`, so the count starts with this release's own pull request.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
