# Phase 1: 1798035599-a-field-a-build-does-not-know-survives-a-write

## What this phase found

**The frame held.** Every fact of `frame/grounding.md` *Facts* on the two stores, on the readings they call and on the file's readers still holds on the merged tree of #281. So does H1.

**The assumption that no inner value changes in place was run, not only searched.** The module writes an inner value with an unknown field as the file held it, so a change in place would be lost. The break below froze every setup, chain, pull request, size, route, route change and block of ports the store holds, at each read of its work items. A survivor is the wanted result here: no case changed a frozen value. `<files>` is seventeen files of the chain, the gate, the pull request, the bring-up, the archive, the creation and the setup.

```
agentic mutate apps/desktop/src/daemon/repositories.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs <files>" --replace "<the return of workItems()>" "<a deep freeze of each inner value, then the return>"
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (231.3s)
```

**A retired field the frame does not name.** `reviewedAt` of a chain is one: an earlier build wrote it, and `apps/desktop/src/daemon/chain/store.ts` reads nothing from it. *Scope* item 4 names `paneChain` alone. A chain written back with an unknown field leaves `reviewedAt` out, since the rule in `docs/architecture.md` says that no field the build knows as no longer used is kept.

**Choices taken from the rows `left to the build`.**

- How a field is held: `apps/desktop/src/daemon/unknown-fields.ts#UnknownFields` holds it by the store's own object, and lays it over the text as the text is made. An entry the store removes and a value it replaces take their fields along with no call of the store. Each store names the fields it knows in a list whose type asks for every field of the store's interface, so a field added to an interface and not to its list fails the typecheck.
- An inner value with an unknown field is written as the file held it: with an earlier build's names, with the ids of a pane and a session, and with a value under a known key that this build reads as none, such as a reason to wait that a later build added. Each start clears those ids.
- The order of the keys: the known ones first, then the unknown.
- The comments that said a store leaves a field out: the one above the load in `apps/desktop/src/daemon/repositories.ts`, and the docstrings of `RepositoryStore` and `AccountStore`. The docstrings of `chainOf`, `setupOf` and `pullRequestOf` say that each copies named fields alone. That is still true, and they stay.
- The cases stand in the files the rule's `check:` line names.

**An unknown field is not an unread file.** The two cases that start a `Daemon` read no `storeNotice` in `ready` and no kept file. The cases of B11 hold that a file kept aside still is, with its unknown fields in it.

**The files `node apps/desktop/scripts/tests-reading.mjs` prints for the three source files are nearly the suite.** They are the broad run's. This phase ran the test files it changed or added, `repositories`, `chain-store`, `state-file`, `state-file-stores`, `citations`, `file-sizes` and `file-sizes-notice` of `apps/desktop/test`, and `role-bundle-app` for the layer `app`.

The cases of the stores and of the daemon were seen red against the code before the change. Each new case of the four files failed there but the two of B11, which assert an absence and follow below.

```
agentic red --from 1bb2a698c --timeout 900 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/repositories-file.test.ts test/accounts.test.ts test/daemon-repositories.test.ts test/daemon-accounts.test.ts -t \"know|unknown fields\"'" apps/desktop/src/daemon/unknown-fields.ts apps/desktop/src/daemon/repositories.ts apps/desktop/src/daemon/accounts.ts
agentic red: red (exit 1 with the paths as 1bb2a698c holds them, exit 0 at HEAD 40a829b29; 1 of 3 paths did not stand at 1bb2a698c, and 1 files of HEAD's were taken out; 5.0s): a file HEAD holds under the paths did not stand at 1bb2a698c, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The two cases of B11 were seen red against a store that takes a part of the file it could not read:

```
agentic mutate apps/desktop/src/daemon/repositories.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/repositories-file.test.ts -t B11" --replace 'return { taken: null, unread: true };' 'return { taken: { whole: value as WrittenCounts, repositories: [] }, unread: true };'
red: the cases failed against the mutation (exit 1) (2.0s)
```

```
agentic mutate apps/desktop/src/daemon/accounts.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/accounts.test.ts -t B11" --replace ': { taken: null, unread: true };' ': { taken: { ...(json as StoredFile), accounts: [] }, unread: true };'
red: the cases failed against the mutation (exit 1) (3.2s)
```

The mutation claims follow. `<breaks>` is the `--replace` pairs the sentence above the block names.

The module: a name of `Object.prototype`, a list, a deeper value, a retired field, a value with no unknown field, the kept value, an entry changed in place, and the fields beside the file's own.

```
agentic mutate apps/desktop/src/daemon/unknown-fields.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/unknown-fields.test.ts --bail 1" <breaks>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (7.1s)
```

The seams of `repositories.ts`: each call that keeps an entry or a value, the test of a chain and of a setup that the start cut, the two known fields a write leaves out, and the text of the write.

```
agentic mutate apps/desktop/src/daemon/repositories.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/repositories-file.test.ts test/repositories.test.ts --bail 1" <breaks>
agentic mutate: 18 mutants, 18 red, 0 SURVIVED, 0 with no verdict (24.7s)
```

The seams of `accounts.ts`: the two calls that keep, and the text of the write.

```
agentic mutate apps/desktop/src/daemon/accounts.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/accounts.test.ts --bail 1" <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.0s)
```
