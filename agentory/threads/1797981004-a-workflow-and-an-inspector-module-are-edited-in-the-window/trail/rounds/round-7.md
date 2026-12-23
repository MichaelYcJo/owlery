# Review round 7: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

```aicd
target: 91b2133f6, fixes 00fc43398..91b2133f6
```

## Findings

## Confirmations

```aicd
confirms: round-6#1
```

What holds: the item of `docs/product.md:175` and its Korean twin carry the replacement whole, and so do their `to:` texts. The two languages say the same.

```aicd
confirms: round-6#2
```

What holds: `docs/product.md:177` and `docs/design.md:533`, their Korean twins, their `to:` texts and the comment in `apps/desktop/src/renderer/index.html` carry the replacements whole.

```aicd
confirms: round-6#3
```

What holds: `docs/product.md:179` and both changed sentences of `docs/design.md:534`, their Korean twins and their `to:` texts carry the replacements whole. The sentence on the module the work item is inspected under still follows in the row, and does not contradict the new ones.

```aicd
confirms: round-6#4
```

What holds: the four items of `changelog.md` and the node of `user-flow.md` are the replacements. The items beside them, on the low window and on an older background process, agree with them.

```aicd
confirms: round-6#5
```

What holds: H1, H3 and H4 of `frame/design.md` carry the replacements, and H2 and H5 agree with them.

```aicd
confirms: round-6#6
```

What holds: the six comments carry the replacements. The fix also names the module's own file in the head comment of `apps/desktop/src/daemon/workflow-draft.ts`, which is true of the code.

What matched: round 6's five nits stand corrected at each place they name, in both languages where a document is involved.

What matched: under `apps/desktop/src` the range changes comments alone. No sentence of the documents, the changelog, the user flow, the frame's design or the comments still makes a claim round 6 corrected. The window's sentence with "through its base" stays by the orchestrator's decision, and it is not false.

One subject: `apps/desktop/src/renderer/index.html` changes one comment in this range and holds markup and style with no logic.

The two lines of `case-candidates.mjs` that round 6 judged, `EditView` and `VIEWS`, still stand: the range changes no test file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | `gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| A script that looks for each fenced replacement of round 6, and each nit's, in the files it is for | Each stands whole in each of its places. |
| A script that looks for each `to:` and `from:` text of `## Rule changes` in its document | Every `to:` text stands, and the two removed texts are gone. |
| `git grep` for the wordings round 6 corrected, over `docs`, `apps/desktop/src` and the work item's directory | In the documents and the code, none. In the frame, one, which quotes what the issue asks. The rest stand in `routing.md`, the inspection and earlier records. |
