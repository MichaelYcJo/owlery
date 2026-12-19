# Changelog: the records dialog cuts a long path with an ellipsis

Issue #1601.

- **The dialog "Records and check" shows each path whole.** A file's path over its text no longer ends in an ellipsis where it is wider than the dialog. A path inside one of the dialog's sentences, as the move of records from the earlier form lists each file, no longer runs past the dialog's edge. Each such path wraps onto the lines it needs. A file's text still scrolls inside its own box.
- **The release moves to 0.12.0.** `apps/desktop/package.json` and the step of `.github/workflows/owlery-inspection.yml` that clones the check, which clones the tag `v0.12.0`, and the release branch where the tag does not stand yet.
