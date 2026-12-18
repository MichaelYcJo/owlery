# Changelog: the gh stand-in lets its lock go when the close ends a call around it

Issue #1493: the suite's stand-in for `gh` took its lock before it armed the trap that lets the lock go, so a SIGTERM to a call's process group, as the daemon's close sends it, that landed after the `mkdir` made the lock left the lock standing, and every later call waited for it.

- **The stand-in lets its lock go where the close ends a call around its `mkdir`.** A call ended while it waits at the lock exits with 143 and leaves the lock of the call that holds it. A call ended after its `mkdir` made the lock lets the lock go, is counted by no one and exits with 143. Two cases of `apps/desktop/test/gh-stand-in.test.ts` hold both.
- **The release moves to 0.10.3.** `apps/desktop/package.json` and the step of `.github/workflows/owlery-inspection.yml` that clones the check, which clones the tag `v0.10.3` and the release branch where the tag does not stand yet.
