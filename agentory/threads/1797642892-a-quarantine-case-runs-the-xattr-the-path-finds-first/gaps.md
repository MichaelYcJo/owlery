# Closing memo: 1797642892-a-quarantine-case-runs-the-xattr-the-path-finds-first

## Not verified

| Item | Who must answer |
|---|---|
| closed S2 of `frame/design.md` *User scenarios & acceptance* on GitHub's hosted macOS runner: the quarantine case passes there with `/usr/bin/xattr` (G11). The merge of the release's branch into `main` applies the change to that runner first, through the release's pull request into `main`; phase 1 ran the case on the owner's Mac alone. | A measurement no record asks for, closed by the settle of release 0.11.0. #1566's *Done when* asks the case to pass on a Mac whose `PATH` finds another `xattr` first, which phase 1 and every broad gate of release 0.11.0 ran with no folder put first on `PATH`, and no rule of the policy documents and no open issue rests on the hosted runner's `/usr/bin/xattr`. Its answer would decide whether the case passes on GitHub's macOS runner too, which the run of `check` on the release's pull request from `release/v0.11.0` into `main` reads: the orchestrator reads that run before it merges the release, as the owner delegated on 2026-12-19. |
| closed S3 on GitHub: the run of `.github/workflows/owlery-inspection.yml` on a pull request of the release clones the check from `release/v0.11.0` while no tag `v0.11.0` stands. The opening of this work item's pull request into the release branch applies the moved workflow first; phase 1 ran `records-place-workflow-text.test.ts`, which reads the workflow's text alone. | Answered, closed by the settle of release 0.11.0: the check `inspection` of #1591 at its head `5539450cc` passed at 01:44:31Z on 2026-12-19. Its run 50427138084 of `owlery-inspection.yml` ran `git clone --depth 1 --branch v0.11.0`, and on its failure `git clone --depth 1 --branch release/v0.11.0`, while no tag `v0.11.0` stood. |

## Not done

nothing
