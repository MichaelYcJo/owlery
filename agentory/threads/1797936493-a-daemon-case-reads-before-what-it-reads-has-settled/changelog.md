# Changelog: a daemon case reads before what it reads has settled

Issues #1755, #1815, #1753 and #1812: on a loaded machine two parts of the desktop suite failed while the daemon was right. A third failed because the daemon ended a merge's turn too early, and cases of a fourth could pass where the daemon was wrong.

- **A merge Owlery makes for a release ends only once its own calls of `gh` have ended.** Such a merge reads four things from GitHub at once. Where the read of the repository's merge methods failed, the merge ended, and gave its turn to the next, while the other calls still ran. It now waits for them first, then fails with the same words as before (#1755).
- **The hook that builds a test file's world has the limit of a case, 60 s, in place of Vitest's 10 s.** A build slower than 10 s and within the 60 s no longer fails every case of its file. A file whose build needs longer names its own limit (#1815).
- **Four cases that hold that a release's settle begins no second settler's session count how often the daemon said it began one.** They counted the sessions that had already started alone, which a slow start could hide. The case of a second session beside one that works stays as it was, since its later count already holds the fact (#1753).
- **The case of a `readLists` that GitHub does not answer in time waits until its stand-in for `gh` has noted the call.** It counted the calls at the daemon's answer, before a slow stand-in had started (#1812).
