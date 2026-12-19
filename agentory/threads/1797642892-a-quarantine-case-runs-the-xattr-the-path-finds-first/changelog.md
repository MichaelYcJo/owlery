# Changelog: a quarantine case runs macOS's own xattr, whatever the PATH finds first

Issue #1566: the case of `apps/desktop/test/daemon-files-starts.test.ts` that reads the `com.apple.quarantine` attribute of a copied app folder started `xattr` by its bare name. On a Mac whose `PATH` finds the `xattr` program of Python's `xattr` package first, as a pyenv set-up does, that program refused the case's `-r` flag with exit 64, and the case failed whatever the change under test.

- **The case starts `/usr/bin/xattr`.** Its write, its read and its list of the copy's attributes name macOS's own tool by its path, so the case passes on such a Mac with no folder put first on the `PATH`, and passes as before where the `PATH` finds macOS's tool first.
- **The release moves to 0.11.0.** `apps/desktop/package.json` and the step of `.github/workflows/owlery-inspection.yml` that clones the check, which clones the tag `v0.11.0`, and the release branch where the tag does not stand yet.
