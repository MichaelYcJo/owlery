# Review round 4: 1798580923-the-wait-on-checks-knows-every-check

```aicd
target: dc5acbc8a6b391c95f9139d764878b01c3c0b63e, fixes f03236a43d8bf9a0a91297b2a4686a8540764908..dc5acbc8a6b391c95f9139d764878b01c3c0b63e
```

A verifying round over one merge of the base, which brings #2183 (#1009). Round 3 left no finding to answer, and the branch's own other commits in the range are records. The round reviews the merge's resolution and holds this work's text against the merged tree. It leaves nothing open.

## Findings

None.

## Confirmations

What matched: each edition holds every sentence of both sides, and none twice (probe 1). Every sentence that this work or #2183 added or rewrote stands in the merged file once, in the order each side had it. No sentence that either side removed or rewrote came back, and the merged files hold no sentence that neither side had. `git show --remerge-diff` names `docs/testing.md` and `docs/testing.ko.md` alone. The clause changed on both sides stands with both changes: "gets no built-app file from the listing, and is among the paths the entry `test:app` of `Check inputs` selects" from this work, and "no import of the file reaches it" from #2183, in the sentence after it. `node scripts/documents-check.mjs` passes on the two editions.

What matched: "prints the test files that use it", for a helper that opens a view, still leads a crafter to the right files. For `apps/desktop/test/menus-app.ts` the listing names eight files (probe 2). Five are built-app files, and they are the five whose text imports the helper. The other three, `citations`, `file-sizes` and now `reader-rows`, read the folder as text. Their first line is `// layer: logic`, so the sentence just before, which says what a built-app file is, keeps them out of the run this rule is about, and the rule on the readers of a change owes them anyway.

What matched: "names every built-app file for a path of the app's code, and that makes none of them owed" holds for each path whose change can reach the built app. `src/renderer/view/line.ts`, `src/daemon/repositories.ts` and `src/shared/protocol.ts` each give all 100 test files of the layer. Since #2183 drops imports of types alone, a module that holds only types, such as `src/shared/protocol-diff.ts`, gives none. The paragraph after says so, by "the import graph of an entry" and "An import of types alone is not followed". No reader goes wrong by the shorter sentence: it is there to say that the listing owes no such run, and that is as true of a listing that names none.

What matched: `src/renderer/index.html`, `src/renderer/themes.css` and `assets/` get no built-app file from the listing. A file under `role-bundle/` does get some: `role-bundle/agents/orchestrator.md` gives seven, through the readers `scripts/suite-reads.mjs` names, `role-bundle-app.test.ts` among them. The base says the same of `role-bundle/` before this work and after #2183, and the row of that map is older than both, so neither the work nor the merge made it. It costs no run and hides none: who changes that folder reads the seven names in the listing, and the first broad gate runs every built-app file.

What matched: the comment of `apps/desktop/scripts/tests-reading.mjs` merged without a conflict and says what the document says.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Carried and not run again: the confirmations of rounds 2 and 3, since the merge changes neither `scripts/checks-wait.mjs` nor its tests.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the lint and the typecheck over the merged tree | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/trail/gate.md` | the orchestrator's broad gate at the target |

## Probes

| Command | Result |
|---|---|
| 1. A script that cuts `docs/testing.md` and `docs/testing.ko.md` into sentences at the merge base 2be3e5100, at c9172da08, at b6afd097b and at the target, and compares them as sets, by count and by order | nothing lost, nothing twice, nothing brought back, nothing of neither side, and each side's order kept, in both editions |
| 2. `node apps/desktop/scripts/tests-reading.mjs <path>`, one path a run, the files whose first line is `// layer: app` counted | exit 0 each, 11 to 19 s: `test/menus-app.ts` 8 files, 5 of the layer; `src/renderer/view/line.ts` 162 and 100; `src/daemon/repositories.ts` 354 and 100; `src/shared/protocol.ts` 352 and 100; `src/shared/protocol-diff.ts` 3 and 0; `src/renderer/index.html` 5 and 0; `src/renderer/themes.css` 5 and 0; `assets` 0 and 0; `role-bundle/agents/orchestrator.md` 111 and 7 |
| 3. The import graph of the entries of `apps/desktop/build.mjs`, read with the target's `bundleEntries` and `importClosure`, against `git ls-files apps/desktop/src` | 23 of 696 files in no entry's graph: the page, its themes, and modules such as `src/shared/protocol-diff.ts` |
