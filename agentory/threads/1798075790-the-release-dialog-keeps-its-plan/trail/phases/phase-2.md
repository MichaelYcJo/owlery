# Phase 2: 1798075790-the-release-dialog-keeps-its-plan

## What this phase found

**Choices taken from the `left to the build` rows.**

- The inset is a margin at the end of each row, and no padding. The rules of single lists in `apps/desktop/src/renderer/index.html` set the padding of their rows with an id, which outweighs a rule over every dialog's lists, and none sets a row's margin. A row's line and its ground under the pointer therefore end with the row, 16px before the list's edge, as the rule in `docs/design.md` words it, and end there only while the list scrolls. A row that has padding of its own, as in the list of the conversations, ends its words that much earlier.
- The list inside a release's row is a container too. It does not scroll itself, so its rows take no second margin, and its "Hand over" presses end where the row around them ends.
- The case of S7 to S9 over the page's lists stands in `apps/desktop/test/dialog-foot.test.ts`, whose app opens every dialog with no daemon data. The case of S7 on the release dialog opened from the repository's menu, with a release the daemon keeps and thirty issues of its milestone, stands in `apps/desktop/test/release-dialog.test.ts`.
- Further views of the screenshot run that hold a dialog's list that scrolls: `accounts-adding`, whose own comment says that its list scrolls. The list of releases stands in the views `release-proposal-asked`, `release-proposal` and `release-proposal-failed` too, which scroll the dialog to the picks, so it may be out of their shots. This was read from `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshots-release.ts` and not measured, `unverified`, the orchestrator's screenshot run answers it. Of the lists of the views `archive`, `records` and `check-move`, how many rows stand at the run was not read.

Mutation claim, over `apps/desktop/src/renderer/index.html`: the margin taken out, the container kept on the release dialog alone, and the margin given to each list whether it scrolls or not:

```
agentic mutate apps/desktop/src/renderer/index.html <three --replace pairs> --timeout 900 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts -t 1778 </dev/null'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (17.7s)
```

The case on the release dialog, seen red on the style sheet before the phase, where the presses end 0px before the edge:

```
agentic red --from 6969e4197~1 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts </dev/null'" apps/desktop/src/renderer/index.html
agentic red: red (exit 1 with the paths as 49f9b85b6 holds them, exit 0 at HEAD 6969e4197; 0 of 1 paths did not stand at 49f9b85b6, and 0 files of HEAD's were taken out; 26.4s)
```
