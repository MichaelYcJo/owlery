# Changelog: a zip that takes its own folder's permissions

Issue #1324: an update whose zip sets the mode of the folder it unpacks into put the name of one of its entries in the update dialog and left the unpacked folder behind in the temporary folder.

- **An update's failure no longer says words its zip or its feed chose.** The update dialog says the app's own sentence of what failed, with at most a code the system or the library set on the error, such as `EACCES` or `ERR_CHECKSUM_MISMATCH`. Before, it said the first line of the error's message, which could name an entry of the zip or a file whose name the release's `latest-mac.yml` chose. A failure the library throws with no code now says "The look failed", "The download failed" or "The install failed" alone.
- **The folder an update is unpacked into is removed whatever modes its zip set.** The removal gives the owner's rights back with `chmod -R` first, which follows no link the zip holds, so no folder outside it changes mode.
- **`docs/architecture.md` *Platforms and their order* states that a failure of an update says no text a release could choose**, with its Korean edition.
- **This work item carries the release's version move to 0.9.0**, in `apps/desktop/package.json` and in the three places of `.github/workflows/owlery-inspection.yml` that name it.
