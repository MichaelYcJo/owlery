# Changelog: the cases of a release's number at its close no longer race the daemon's session

Issue #1751: two cases of the number a release takes at its close ran out their waits on GitHub's hosted macOS runner, and held release 0.15.0's pull request. The daemon kept what the cases promise, and the cases raced the start of the fake session.

- **A case of a session's end makes that end before the session begins.** The daemon starts a role's adapter only after its own reads of git, which a slower machine stretches past a read of the release's close. N6 and N4 called the end before the fake session had reached its work, so the call ended nothing, and N6's release kept its planned number. Both cases now end the session whenever the call comes.
- **The case of a pull request opened during the judgment waits for a read that knows it.** N13 opened the pull request inside the session and let the session end at once, so a read that had listed the pull requests before the opening opened the settle without it. The session now ends only once a read of the close has listed the pull requests after the opening.
