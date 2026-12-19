# Closing memo: 1797642892-a-quarantine-case-runs-the-xattr-the-path-finds-first

## Not verified

| Item | Who must answer |
|---|---|
| S2 of `frame/design.md` *User scenarios & acceptance* on GitHub's hosted macOS runner: the quarantine case passes there with `/usr/bin/xattr` (G11). The merge of the release's branch into `main` applies the change to that runner first, through the release's pull request into `main`; phase 1 ran the case on the owner's Mac alone. | the run of `check` on the release's pull request into `main`, which the orchestrator of the release reads, as G11 of `frame/design.md` names the act and its party |
| S3 on GitHub: the run of `.github/workflows/owlery-inspection.yml` on a pull request of the release clones the check from `release/v0.11.0` while no tag `v0.11.0` stands. The opening of this work item's pull request into the release branch applies the moved workflow first; phase 1 ran `records-place-workflow-text.test.ts`, which reads the workflow's text alone. | the run of `owlery-inspection.yml` on this work item's pull request into the release branch, which the orchestrator reads through `agentic pr-wait` once the pull request opens |

## Not done

nothing
