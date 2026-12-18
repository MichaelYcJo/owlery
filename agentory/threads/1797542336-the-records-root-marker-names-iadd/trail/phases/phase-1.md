# Phase 1: 1797542336-the-records-root-marker-names-iadd

## What this phase found

The frame held as written; each coordinate of `frame/design.md` *Grounding* that the build opened stood at HEAD. Judged against `frame/design.md` and `frame/plan.md`.

**Departures from the frame.**

- S4's second sentence, that a `README.md` with the IADD line in the commit and the AICD line in the working tree is read as no difference, is not built as a case and is not how the plan reads such a file. A kept `README.md` is also compared by the hash of its text, as for any edit of a kept file, so a changed line differs by that comparison. What the change widens is the comparison of whether a `README.md` is a root's (`opensWithMarker`), which takes both lines in the commit, the working tree and the index. The case of `apps/desktop/test/records-place.test.ts` asserts the committed AICD root as kept. Read, no run: the hash comparison of `planRecords` for a kept file. Judged against `frame/design.md` S4 and `apps/desktop/src/daemon/records-place.ts`.
- The first commit of the phase added `pr-check/lib/__pycache__/optin.cpython-315.pyc` by mistake, from a `git add -A` over `pr-check`. The branch is never rewritten, so the second commit removes it. Judged against `skills/implement/SKILL.md` *A work item's branch is never rewritten, and a correction is a new commit*.

**Choices taken from `left to the build` rows.**

- Where the daemon's list stands: `ROOT_MARKERS` in `apps/desktop/src/shared/protocol-repository.ts`, beside `MARKER`, which stays the line the setup and the move write. Both comparisons go through `opensWithMarker` of `records-place.ts`, which `records-migration.ts` already imported from. The check's list is `MARKERS` of `pr-check/lib/optin.py`, and its bounded read takes the longest line in it. The old `MARKER` of `optin.py` is gone, since no other module read it.
- The words of the role bundle's sentence: "reads `# What IADD keeps in agentory/` or `# What AICD keeps in agentory/`, and Owlery writes the IADD one." `taken.json` does not move.
- The cases that tell the two lists apart: `apps/desktop/test/pr-check-folder.test.ts` and `apps/desktop/test/records-place-workflow-text.test.ts` each assert that `optin.py` holds `MARKERS = (...)` spelt from `ROOT_MARKERS`, and that `MARKER` is one of them (S8). `apps/desktop/test/pr-check-cases.ts` gained `AICD_MARKER` and a `marker` argument on its builds.

**Places that state which line tells a root, beyond G8's list.** Searched with `git grep -n -e 'keeps in agentory' --or -e 'opens with the marker' --or -e 'is the marker'` over `apps/desktop/src`, `pr-check` and `apps/desktop/role-bundle`, each line read: the comments of `records-place.ts` (the plan's description of a kept root) and `records-migration.ts` (`readmeMoved`) say "the marker" of the line written or of the root's `README.md` and stay true under two lines. A sample, as G8's searches are.

**Seen red and mutation claims.** Each break is one unit the change adds, run under the narrow cases of its file. `agentic mutate` ran in the working tree after the first commit.

The reader of the daemon, `opensWithMarker`, took the IADD line alone, and then the AICD line alone, in one call:

```
agentic mutate apps/desktop/src/daemon/records-place.ts --replace 'return first !== undefined && ROOT_MARKERS.includes(first);' 'return first !== undefined && first === MARKER;' --replace 'return first !== undefined && ROOT_MARKERS.includes(first);' 'return first !== undefined && first === ROOT_MARKERS[1];' --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/records-place.test.ts" --out <scratch>/m1
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (414.1s)
```

The move's comparison went back to the IADD line alone, with the case of S5 in `apps/desktop/test/records-migration.test.ts`:

```
agentic mutate apps/desktop/src/daemon/records-migration.ts --replace 'opensWithMarker(await textAt(`${ROOT}/README.md`))' '(await textAt(`${ROOT}/README.md`))?.split("\n", 1)[0] === MARKER' --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/records-migration.test.ts" --out <scratch>/m2
red: the cases failed against the mutation (exit 1) (197.4s)
```

The check's comparison took the IADD line alone, and its bounded read was cut to one character short of the IADD line, in one call, with the cases of S1 and S6 in `apps/desktop/test/pr-check-records.test.ts`:

```
agentic mutate pr-check/lib/optin.py --replace 'rstrip("\r") in MARKERS' 'rstrip("\r") == MARKERS[0]' --replace 'max(len(m) for m in MARKERS) + 2' 'len(MARKERS[0]) - 1' --timeout 1200 --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/pr-check-records.test.ts" --out <scratch>/m3
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (534.5s)
```

A third break of the bound, to `len(MARKERS[0]) + 2`, reads as before today, since the two lines are of one length (G3), so no case can tell it apart, and it was not run again. The seams of the change are the daemon's list read by the chain command and the plan of a setup (`opensWithMarker` through `rootOf`), the plan of the move, and the check's comparison; the three runs above break each of them, and the cases of the chain command and of the daemon's records place stand on the same reader as the first.

**The runs of the phase.** `pnpm run typecheck` in `apps/desktop`, exit 0. `node scripts/documents-check.mjs`: the documents' leg passed, 8 documents, each with its Korean twin. The files `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, 362 of them, run in one launcher call at commit `d47154aa4`: 1 file failed, `test/daemon-work-items-archive-panes.test.ts` of the layer `pty`, where a pane's output read back held only its exit line, and the file passed alone on a second run (8 tests), so the failure is of the run's load and no case of this change reads it. The files whose cases the phase adds or changes of the layers `process` and `daemon` (`records-place`, `records-migration`, `chain-command`, `daemon-repositories-records-place`, `pr-check-records`) also passed under `OWLERY_TEST_SLOW=1`. `OWLERY_BACKGROUND=1 pnpm run test:app`: 52 files passed, 7 skipped. `agentory/config.json` holds no `Fast checks` key, so that run does not exist here.

**The runs on the real path, one for each *Done when* item of the issue.** The first: S1 runs `chain_check.py` with `python3` on a temporary repository whose committed root opens with the AICD line (`pr-check-records.test.ts`), S2 starts the daemon and adds a repository whose root opens with the AICD line (`daemon-repositories-records-place.test.ts`), S3 runs the chain command's entry in a temporary repository whose root opens with the AICD line (`chain-command.test.ts`), each executed. The second is held by the plugin's release 0.63.0 outside this repository, which the framer's probe showed (G4). The third: the existing cases that assert the line each writer writes, `records-place.test.ts`, `chain-command.test.ts`, `records-migration.test.ts`, `records-dialog.test.ts` and `records-place-workflow-text.test.ts`, passed unchanged in the set above.
