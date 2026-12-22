# Changelog: a daemon case reads before what it reads has settled

Issues #1755, #1815, #1753 and #1812: on a loaded machine three parts of the desktop suite failed while the daemon was right, and cases of a fourth could pass where it was wrong.

- **A merge Owlery makes for a release ends only once its own calls of `gh` have ended.** Such a merge reads four things from GitHub at once. Where the read of the repository's merge methods failed, the merge ended, and gave its turn to the next, while the other calls still ran. It now waits for them first, then fails with the same words as before (#1755).
- **The hook that builds a test file's world has the limit of a case, 60 s, in place of Vitest's 10 s.** A slow build no longer fails every case of its file. A file whose build needs longer names its own limit (#1815).
- **The cases that hold that a release's settle begins no second settler's session count how often the daemon said it began one.** They counted only the sessions that had already started, which a slow start could hide (#1753).
- **The case of a `readLists` that GitHub does not answer in time waits until its stand-in for `gh` has noted the call.** It counted the calls at the daemon's answer, before a slow stand-in had started (#1812).
