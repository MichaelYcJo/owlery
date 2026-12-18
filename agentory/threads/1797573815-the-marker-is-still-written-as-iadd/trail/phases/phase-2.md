# Phase 2: 1797573815-the-marker-is-still-written-as-iadd

## What this phase found

**The frame holds at HEAD.** Phase 1's handovers stand as `trail/phases/phase-1.md` states them: the written line is the AICD line, `FIRST_AICD_ROOT_VERSION` is `"0.10.2"`, and the dialog's sentence of H4 is the one phase 1 records. The plan holds no correction row. The search of G10 found the places the frame lists, and no further place that says Owlery writes the IADD line: it ran again at HEAD as `git grep -n -i -e 'IADD one' -e 'IADD line' -e 'writes the IADD' -e 'no writer of Owlery' -e 'MARKER there' -e "is no reader's list" -- . ':!agentory/threads'`, each line read. The lines it still prints describe a reader of the IADD line, a published release's row of `docs/roadmap.md`, or a case's title of #1448 and #1480, and each holds. The search is a sample of the places that state the fact, as G10 says.

**The places this phase wrote.** The eight operations of `frame/design.md` `## Rule changes`, each `from` found once in its file and replaced by its `to`: `docs/aicd.md` and `docs/aicd.ko.md`, and `docs/architecture.md` and `docs/architecture.ko.md` in three operations each. The sentence of the role bundle's core, `apps/desktop/role-bundle/skills/core/SKILL.md`, now ends "and Owlery writes the AICD one.", with its pin in `apps/desktop/test/role-bundle-texts.test.ts`. The comment of `pr-check/lib/optin.py` on its list of lines names the AICD line as the one the setup writes, and the comment of `AICD_MARKER` in `apps/desktop/test/pr-check-cases.ts` no longer says no writer writes it. The docstring of `apps/desktop/src/shared/protocol-repository.ts` was written in phase 1.

**Cases the frame did not name, changed because the work added a reader.** The case of S9 that reads `docs/aicd.md` in the tree stands in `apps/desktop/test/records-place-workflow-text.test.ts`, which already holds the file of this repository's own root. It reads `docs/aicd.md` and `docs/aicd.ko.md` through `ownFile`, which refuses a document `scripts/suite-reads.mjs` does not name, so that file names both editions with this test as their reader. The new reader added a document to the copy of the repository that `apps/desktop/test/repository-gate.test.ts` builds from the suite's read documents, so its line of the documents' leg counts 4 documents where it counted 3. No `left to the build` row was taken in this phase beyond the words of the sentences, which the documents' `to` text and the pins state.

**Seen red.** The cases that hold the sentences were seen red by `agentic mutate`, one call for each file. The documents, against the case of S9:

```
agentic mutate docs/aicd.md --replace "Owlery writes the AICD line, in the method's name" "Owlery writes the IADD line, in the method's name" --replace 'takes the IADD line alone, so a setup' 'takes the AICD line alone, so a setup' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts'" --timeout 300 --out <scratch>/mut-docs
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.0s)
```

The Korean edition, against the same case:

```
agentic mutate docs/aicd.ko.md --replace '이미 있는 루트는 고쳐 쓰지 않습니다' '이미 있는 루트도 고쳐 씁니다' --replace '0.10.2보다 앞선 Owlery 릴리스' '0.10.1보다 앞선 Owlery 릴리스' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts'" --timeout 300 --out <scratch>/mut-ko
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.9s)
```

The role bundle's sentence, against its pin:

```
agentic mutate apps/desktop/role-bundle/skills/core/SKILL.md --replace 'Owlery writes the AICD one.' 'Owlery writes the IADD one.' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts'" --timeout 300 --out <scratch>/mut-core3
red: the cases failed against the mutation (exit 1) (3.6s)
```

The seam this phase touches is the suite's list of reads, `scripts/suite-reads.mjs`. Without its two new entries the case of S9 fails at `ownFile`, which refuses the document (the first run of the case, before the entries stood). The count of `repository-gate.test.ts` was seen red the same way: the run over the listing's files failed 14 cases of that file with "4 documents" against the expected 3, before the count was changed.

**The runs of the *Verified by* cell, in `apps/desktop` unless named, taken after the commit `b0b164d4f`.** `node apps/desktop/scripts/tests-reading.mjs` over the paths changed since phase 1's record printed 566 files. Its 561 files outside the names of the built-app files ran as `xargs node scripts/test-in-electron.mjs < <scratch>/unit-files.txt`, which failed in `test/repository-gate.test.ts` alone, for the count above; that file then passed alone:

```
xargs node scripts/test-in-electron.mjs < <scratch>/unit-files.txt
 Test Files  1 failed | 551 passed | 9 skipped (561)
node scripts/test-in-electron.mjs test/repository-gate.test.ts
 Tests  23 passed (23)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  53 passed | 7 skipped (60)
```

`pnpm run typecheck` exited 0, and `node scripts/documents-check.mjs` from the top printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0, run before the document count changed in the gate's copy, which is that file's fixture and not the repository's. No `Fast checks` key stands in `agentory/config.json`, so no such run was made. No file of the layers `process` or `daemon` had a case added by this phase, so no slowed run is owed.
