# Phase 1: 1797850096-after-a-word-the-release-row-says-only-what-holds

## What this phase found

**No statement of the frame failed against HEAD, and the frame left no design choice open.** The code #1699 added, as `origin/release/next` holds it, read as the frame's *Grounding* read it on #1699's branch (G1 to G4 of `frame/design.md`, checked by reading `apps/desktop/src/daemon/releases.ts`, `apps/desktop/src/shared/protocol-release.ts` and `apps/desktop/src/daemon/release-number.ts`).

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- The name and form of H1's mark: an optional field `earlier?: true` of `TakenNumber` in `apps/desktop/src/shared/protocol-release.ts`, present on an entry that holds no key `word` and absent otherwise. Grounds: an optional field leaves every entry of this build read as it was, so the cases and the window's fixtures that hold a whole `TakenNumber` stay as they are, and a window of an earlier build reads past it (#1699's R5). Judged against `frame/design.md` H1 and H3.
- The text of A7's sentence, `WORD_REFUSED.earlier` in `apps/desktop/src/daemon/release-number.ts`: "The release <version> took its number under an earlier build of Owlery, whose close went on from the number to the settle, so the number is the one its settle carries and the release takes no word on it."
- Which reason the refusal gives where the release's merge is Owlery's and an entry is of release 0.15.0: the earlier-build sentence, which `wordRefusal` checks before the sentence of a close the person handed over, so it holds whoever merges.
- The sentences of A1 to A3 and the further places outside `docs/` are phase 2's.

**A constraint found only by trying.** `releases.ts#copyOf` reads a release again through `releaseOf`, and by then the entry's `numberTaken` holds the key `word`, so the mark was lost from every release the store handed out (two cases of the store failed on it). `copyOf` now carries `earlier` over. Phase 2 reads the mark through `waitsForWord` and `takesWord` only and needs no other part of this.

**The store's write of an entry of release 0.15.0.** The write of a rename's result writes `says` as read (null where the entry's sentence moved to `milestoneSays`) and `milestoneSays` as the rename gave it. The write of the word writes `proposed`, `says` and `milestoneSays` as read. The case of #1699's E1 in `apps/desktop/test/releases.test.ts` that gives the word on an entry of release 0.15.0 now expects `milestoneSays: null` among the keys the file holds after the word, and `earlier: true` on the entry before it (*Removes*, fourth row). The case that reads the fields of an entry that holds none expects `earlier: true` too.

**Where a case stands in for the frame's `daemon` case of A6.** The frame names a stand-in `gh` whose list of the pull requests into the release's branch holds the settle's pull request that release 0.15.0 opened. The case in `apps/desktop/test/daemon-release-number.test.ts` seeds the entry in release 0.15.0's form and lets this build's close open the settle's pull request under the entry's `version`, which is what release 0.15.0 did in the same read (G5). A second daemon on the same `releases.json` then reads the release again, opens no second settle, waits for no word and refuses the word. No case of this tree seeds a pull request that an earlier build opened, and none was added.

**Seen red and mutation claims.** Each break below is run with `agentic mutate` over the two `logic` files `test/releases.test.ts` and `test/release-number.test.ts`. The breaks of `apps/desktop/src/daemon/releases.ts`: the mark of an entry that holds no key `word`; the reading of the rename's sentence, broken as the `milestoneSays` key test and as the pair of text tests; the carrying of the mark in `copyOf`; the write of `says` in `keepMilestone`; the write of `says` and `milestoneSays` in `giveWord`.

```
agentic mutate apps/desktop/src/daemon/releases.ts --replace '...("word" in value ? {} : { earlier: true as const }),' '' --replace 'const renames = !("milestoneSays" in value) &&' 'const renames = false &&' --replace 'const renames = !("milestoneSays" in value) && typeof grounds === "string" && typeof says === "string";' 'const renames = typeof grounds === "string" && typeof says === "string";' --replace 'if (release.numberTaken?.earlier === true && copy.numberTaken !== null) copy.numberTaken.earlier = true;' '' --replace 'numberTaken: { ...taken, says: entry.release.numberTaken.says, milestoneSays: says } };' 'numberTaken: { ...taken, milestoneSays: says } };' --replace 'proposed: held.proposed, says: held.says, milestoneSays: held.milestoneSays }' 'proposed: held.proposed }' --tests "node scripts/test-in-electron.mjs test/releases.test.ts test/release-number.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (7.1s)
```

The break of the rule of the wait in `apps/desktop/src/shared/protocol-release.ts` removes `release.numberTaken.earlier !== true && ` from `waitsForWord`. The call's last line is the reporter's, so the verdict is the first line it printed.

```
agentic mutate apps/desktop/src/shared/protocol-release.ts --replace 'release.numberTaken.earlier !== true && ' '' --tests "node scripts/test-in-electron.mjs test/releases.test.ts test/release-number.test.ts --bail=1" --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (1.9s)
```

The breaks of `apps/desktop/src/daemon/release-number.ts`: the refusal's branch for an entry of release 0.15.0, and the sentence's own opening words.

```
agentic mutate apps/desktop/src/daemon/release-number.ts --replace 'if (release.numberTaken?.earlier === true) return WORD_REFUSED.earlier(release.version);' '' --replace 'The release ${version} took its number under an earlier build of Owlery,' 'The release ${version} took its number,' --tests "node scripts/test-in-electron.mjs test/releases.test.ts test/release-number.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.9s)
```

The case of `daemon` has no break of its own: the breaks above are read by the `logic` files, and the `daemon` case reads the same units through the close and the word, so a break of `waitsForWord` or `copyOf` also reaches it. That claim is read, and no run showed the `daemon` case red.

**Runs.** From `apps/desktop`:

```
pnpm run typecheck
tsc --noEmit
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-number.test.ts
Tests  27 passed (27)
```

```
node scripts/test-in-electron.mjs <the 266 files that node apps/desktop/scripts/tests-reading.mjs prints for the commit's changed paths>
Tests  2757 passed | 18 skipped (2775)
```

The 266 files cover every layer, the built-app files among them (`test:app`), and ran in one command: `Test Files  254 passed | 12 skipped (266)`. At the repository's top:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

**The place of what this phase changed.** The docstrings and comments of `releases.ts`, `protocol-release.ts`, `release-number.ts` and `daemon-release-number.ts` that state the wait, the word or the entry's reading state the new reading. `daemon-release-close.ts` was not changed: its comments cite `waitsForWord` and the rule they name still holds. The second pair of operations of `frame/design.md` *Rule changes* is in `docs/architecture.md` and `docs/architecture.ko.md`.
