# Inspection: 1798035599-a-field-a-build-does-not-know-survives-a-write

Each run below was taken in a clone of its own at `6e7f6915a`. `<run>` stands for `node scripts/test-in-electron.mjs` in `apps/desktop`, and each break was restored after its run.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new cases of the two stores and the daemon fail against the code before the change, but the two of B11 | `trail/phases/phase-1.md` *What this phase found* | `<run> test/repositories-file.test.ts test/repositories.test.ts test/accounts.test.ts test/daemon-repositories.test.ts test/daemon-accounts.test.ts -t "know\|unknown fields"` with `repositories.ts` and `accounts.ts` as `5ef761397` holds them | holds: 21 cases failed and 2 passed; at HEAD the same files and `test/unknown-fields.test.ts` pass whole |
| The two cases of B11 fail against a store that takes a part of a file it could not read | the same section, the two blocks for B11 | the two breaks the record gives, each with the store's test files | holds: each case of B11 failed on its break |
| Each break of the module fails a case | the same section, the block of `unknown-fields.ts` | eight breaks of its seams, a name of `Object.prototype`, a list, a deeper value, a retired field, a value with no unknown field, the kept value, an entry, the fields beside the file's own, each with `<run> test/unknown-fields.test.ts` | holds: each failed a case |
| Each break of the seams of `repositories.ts` fails a case | the same section, the block of `repositories.ts` | each call that keeps an entry or a value taken out, the test of a chain's and of a setup's state taken out, `paneChain` and `reviewedAt` taken off the known fields, the write by a plain `JSON.stringify`, each with `<run> test/repositories-file.test.ts test/repositories.test.ts` | holds: each failed a case |
| Each break of the seams of `accounts.ts` fails a case | the same section, the block of `accounts.ts` | its three breaks, each with `<run> test/accounts.test.ts` | holds: each failed a case |
| The daemon changes no inner value in place | the same section, the freeze | the same deep freeze at each read of the work items, with `<run> test/chain-start.test.ts test/chain-gate.test.ts test/daemon-pull-request.test.ts test/daemon-archive.test.ts test/daemon-bring-up.test.ts test/repositories.test.ts`, a sample of the record's files; a search of `apps/desktop/src/daemon` for an assignment into such a value | holds: every case passed, and the search finds no such assignment outside the load |
| The type of the known fields asks for each field, the optional and the deeper ones among them | `apps/desktop/src/daemon/unknown-fields.ts`, the docstrings of `Known` and `Names` | the compiler alone on a probe file that leaves out an optional field, a field of a list's entry, a deeper one and a name | holds: each one left out is refused, and the whole list compiles |
| A field stands in an entry and at the top, one in a usage value goes in all four lists, a value that does not read under a known name goes, and stays only beside an unknown field in a value still held, and a cut chain's field goes | `docs/architecture.md` and `docs/architecture.ko.md`, the added rule; `changelog.md` | a probe on both files, with a rename of an account, and an archive and a restore of a work item | holds: the files read as the rule and the changelog say |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when*: a field the store does not know survives a read and a write of the file | `apps/desktop/src/daemon/repositories.ts#RepositoryStore`, its `keepUnknown` and `text`; the case of `apps/desktop/test/daemon-repositories.test.ts` for B1 and B8, which starts a daemon twice on the file | holds: a field beside the counts, in a repository, a group and a work item survives. One inside a value the daemon replaces whole survives while the daemon holds that value, and goes with it, which the rule and the changelog say |
| The loss is the store's copy of only the fields it knows | `apps/desktop/src/daemon/unknown-fields.ts`, laid over the text of each write | holds: the store's objects still hold only known fields, and the write puts the others back |
| The same loss in `accounts.json`, which the issue does not name | `apps/desktop/src/daemon/accounts.ts#AccountStore` | holds as an addition: it departs from no decision of the issue, and Q1 of `frame/questions.md` leaves its narrowing to a person |

## Notes

No note.

```aicd
target: 6e7f6915a against 5ef761397
Verdict: cleared
```
