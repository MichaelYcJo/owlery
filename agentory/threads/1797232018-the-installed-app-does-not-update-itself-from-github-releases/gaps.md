# Closing memo: 1797232018-the-installed-app-does-not-update-itself-from-github-releases

## Not verified

| Item | Who must answer |
|---|---|
| The Developer ID half of S15 on the real path: a package signed with the Developer ID certificate and notarized holds `latest-mac.yml`, `Owlery-<version>-arm64-mac.zip` and its `.blockmap` beside `Owlery-arm64.dmg`, and its app holds `Contents/Resources/app-update.yml`, which `package:verify` checks. Phase 1 ran the ad hoc half and a probe of the Developer ID way's configuration signed ad hoc (`trail/phases/phase-1.md`). | the owner, by the run Q2 of `frame/questions.md` states |
| The upload step of `.github/workflows/package.yml` attaches each file `out/release-files.txt` lists to the release of its tag and names them in the run's summary: the `.dmg` alone for an app signed ad hoc, and the update's files beside it for an app signed with the Developer ID certificate. The step runs only at a release's tag, so the `package` workflow's run at the tag of the release that carries this work applies it first. | the `package` workflow's run at the tag of the release that carries this work, whose summary the session that tags that release reads |

## Not done

- Phase 1 does not remove from a release the update's files an earlier run attached. A tag that is built again ad hoc after a run signed with the Developer ID certificate keeps that run's `latest-mac.yml`, zip and `.blockmap` beside the new `.dmg`. Those files still name a signed and notarized zip, which an installed app can update from, and no rule of the frame asks for their removal, so the step attaches with `--clobber` and deletes nothing.
