# Implementation Plan: probe for #1388's run on the real path

## Technical context

The tree as read at `3bed740131a11ee76d4b6d8831aaee3f07be6935`.

The work builds on `docs/name.md` alone. `frame/design.md` *Grounding* shows how that file ends and what reads it.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Append the line directly after the last line, with no blank line between | Markdown draws the sentence as part of the list's last step. | chosen: the issue asks for one sentence on its own line and for nothing else, and the line is never merged, so how it is drawn costs nobody anything. |
| Put a blank line before the sentence | The diff holds a second added line that the issue does not name. | rejected: it adds to the change the issue states exactly. |
| Add a Korean sentence to `docs/name.ko.md` as well | The diff changes a document the issue leaves out. | rejected: the issue says that no other document changes, and the check of the twins accepts the sentence in one edition. |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* item 1 of `frame/design.md`. Delivers H1. | The commands of S1, S2 and S3 of `frame/design.md`, run on the branch after the commit, which read the real file. No suite reads the file, and no new case is owed, because the line has no behaviour. The broad gate runs the documents' check. The issue's three *Done when* items are the orchestrator's run, which starts agents and needs the built app of #1388's branch. The crafter writes each as a row of `gaps.md` *Not verified* whose `Who must answer` cell names the orchestrator that runs the probe of #1388, and gives no `leaves:` block for them, because the issue already assigns the run to that orchestrator. | `3a378041` |

## Overlap with the release

The prompt names no other work item with this work item's base branch, so none meets this work. The app of #1388's branch runs this work item from outside, and this build reads nothing that #1388 adds.

```iadd
build-after: none
```

## Operational impact

None. The pull request is closed unmerged, so nothing of it reaches a release.
