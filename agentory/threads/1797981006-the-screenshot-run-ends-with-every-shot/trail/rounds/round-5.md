# Review round 5: 1797981006-the-screenshot-run-ends-with-every-shot

```aicd
target: 65cbbf0f6, fixes bf3d49e77..65cbbf0f6
```

## Findings

## Confirmations

```aicd
confirms: round-4#1
```
What holds: each of the six places says that the rule is of a view that changes git and waits for the change in the lists the daemon sends: `docs/design.md:696`, `docs/design.ko.md:696`, `frame/design.md` lines 19, 91 and 96, and `changelog.md:8`. Both `to:` texts of the frame are their documents' paragraphs byte for byte, and the Korean says what the English says. The exception stands after the rule in both documents, and the changelog still names `merge-lapsed` as the view it covers. The earlier wording stands in none of the six. The rule holds of the views as round 4 read them, and no file of the run changed since.

What matched: the fix changes these sentences and nothing else, so no code or case is touched.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over the merged tree | `gaps.md` *Not verified* | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/documents-check.mjs` | exit 0 |
