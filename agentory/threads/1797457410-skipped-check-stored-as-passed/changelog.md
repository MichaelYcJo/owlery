# Changelog: a check GitHub skipped is no longer stored as passed

Issue #1375: the daemon stores a check run GitHub concluded `SKIPPED` as `passed`, so the view and the line say a job passed that ran nothing.

- **This work item carries the release's version move to 0.10.0**, in `apps/desktop/package.json` and in the three places of `.github/workflows/owlery-inspection.yml` that name it. The inspection workflow clones the tag `v0.10.0`, and the release branch `release/v0.10.0` until that tag exists.
