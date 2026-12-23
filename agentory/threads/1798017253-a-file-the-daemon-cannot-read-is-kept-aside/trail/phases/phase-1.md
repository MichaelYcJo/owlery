# Phase 1: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

## What this phase found

### The units phase 2 calls

They stand in `apps/desktop/src/daemon/state-file.ts`.

- `Reading<T>` is a store's reading of the JSON, and answers `Taken<T>`, `{ taken: T | null, unread: boolean }`. A refused JSON is `{ taken: null, unread: true }`. A partial reading is `{ taken: <the part>, unread: true }`. The module itself finds a refused read and a text that is no JSON unread, and never calls the reading for them.
- `new StateFile(folder, name)` holds one file. `name` is the file's whole name, such as the store's exported constant, and `folder` may be undefined, for a store in memory alone.
- `start(reading, says, now)` reads, judges, moves and logs, and gives what was taken, or null where nothing was taken or no file stands. The store calls it once, before any write. `setAside()` tells the two nulls apart: it is null where no file stood.
- `renew(text, always?)` writes the new file at once where the file was unread and a part was taken, and throws nothing. The store calls it once it holds what it starts with. `RepositoryStore` alone passes `always`.
- `write(text)` writes the whole file and throws what refused it, or does nothing where `path` is undefined. `path` is undefined where no folder was given and where an unread file could not be moved.
- `setAside()` answers `SetAside`, `{ refused, keptAs, partly, says }`, or null.
- `asideSays({ what, did, lost }, refused)` composes the two texts of H2. `says` is a function of `Refused`, so a store adds a sentence after `asideSays`, as the text for `accounts.json` needs, and picks `did` by `refused.partly`, as a store judged by each value needs.
- `storeNoticeOf(asides)` joins the texts. `apps/desktop/src/daemon/daemon-wiring-clients.ts` calls it with the list in the order of the status line. A store of phase 2 adds its `setAside()` to that list, `accounts.json` second. The list is read when the clients are built, after every other builder of the daemon's parts.
- `readStateFile(path, reading)` answers the same `Taken<T>` and moves, writes and says nothing. It is the reading of a pane's chain command (A14).

### Departures and gaps

- **Gap: a folder `unsaved-edits/` the system refuses to list.** The frame speaks of files. The store logged this case before and told nobody else. It now answers a `SetAside` whose `refused` is the folder and whose `keptAs` is null, so the status line says that no unsaved edit is kept once the daemon stops. Grounds: the loss is the one H2 says of a file not moved. The round reads the result, in the last case of `apps/desktop/test/unsaved-edits.test.ts`.
- `apps/desktop/src/daemon/repositories.ts#setAsideNotice` and `apps/desktop/src/daemon/releases.ts#releasesSetAsideNotice` are gone, which *Removes* does not name. Each stated one text of H2 a second time, and `SetAside.says` holds it. The texts themselves are unchanged.
- `apps/desktop/src/daemon/repositories.ts#readJson` has no unit of its own name in the module: `readStateFile` holds its act, since a null no longer has to stand for an unread file.
- The log now says `repositories.json` and `releases.json` too, as H2 states. No log line said either before.

### Choices from the rows `left to the build`

- The words of the new texts: `its list of pending comments`, `its list of the panes whose conversations can be resumed`, and the unsaved edit of the work item by its title in quotation marks, since the window shows a work item's title and not its id. Where the daemon lists no such work item, the text gives the id. `UnsavedEditStore` takes the title through its third argument, `titleOf`.
- Comments that spoke of `storeNotice` as the repositories' alone, or of a store's own rename: `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/renderer/shared.ts`, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/renderer/sidebar.ts`, `apps/desktop/src/renderer/view/connection.ts`, and the docstrings of the five stores. In `docs/architecture.md` and its Korean edition the paragraph on `repositories.json` names the five stores' files, and phase 2 adds its files there.
- New cases stand in `apps/desktop/test/state-file.test.ts` for the module, in each store's own file for its texts, and in `apps/desktop/test/daemon-repositories.test.ts` for the joined text.

### Shown able to fail

`<root>` is the repository's top and `<scratch>` a folder outside it. The mutants ran in `apps/desktop`.

The changed cases of the five stores and of the daemon that the name filter takes, seen red against the code before the phase, 17 of them. The case of a folder `unsaved-edits/` the system does not list is not among them, and the second mutant of `apps/desktop/src/daemon/unsaved-edits.ts` below holds it. The three that passed are cases the phase left as they were, which the name filter also takes. The module's own file was not in the run, since it fails at its import there:

```
agentic red --from 0ec3d3d8d --timeout 1500 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/daemon-repositories.test.ts test/daemon-releases.test.ts test/daemon-unsaved-edits.test.ts test/line-comments.test.ts test/pane-records.test.ts test/unsaved-edits.test.ts test/releases.test.ts test/repositories-file.test.ts -t 'could not read at its start|cannot read|could not read cannot|cannot be moved|cannot move|keeps aside'" apps/desktop/src
agentic red: red (exit 1 with the paths as 0ec3d3d8d holds them, exit 0 at HEAD c25a5f047; 0 of 1 paths did not stand at 0ec3d3d8d, and 1 files of HEAD's were taken out; 15.6s): a file HEAD holds under the paths did not stand at 0ec3d3d8d, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The module's judgment, move, refusal of a write, first write, log and join, `apps/desktop/src/daemon/state-file.ts`:

```
agentic mutate src/daemon/state-file.ts --cwd <root>/apps/desktop --out <scratch>/mut-state \
 --replace '.code !== "ENOENT" }' '.code === "never" }' \
 --replace 'return { taken: null, unread: true };' 'return { taken: null, unread: false };' \
 --replace 'if (!unread) return taken;' 'if (!unread || taken !== null) return taken;' \
 --replace '      this.file = undefined;' '' \
 --replace 'renameSync(refused, path);' '' \
 --replace '!(always || this.aside.partly)' '!always' \
 --replace '|| !(always || this.aside.partly)' '' \
 --replace 'if (this.aside === null || ' 'if (' \
 --replace 'console.error(`${this.aside.says}${why}`);' 'console.error(this.aside.says);' \
 --replace '=== undefined) return path;' '!== null) return path;' \
 --replace '.join(" ")' '.join("")' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/state-file.test.ts test/repositories-file.test.ts"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (13.4s)
```

The calls that join each store's text, `apps/desktop/src/daemon/daemon-wiring-clients.ts#wireClients`:

```
agentic mutate src/daemon/daemon-wiring-clients.ts --cwd <root>/apps/desktop --out <scratch>/mut-wire \
 --replace 'parts.releases.releases.setAside(), ' '' \
 --replace 'parts.comments.setAside(), ' '' \
 --replace 'parts.resume.setAside(), ' '' \
 --replace ', ...parts.unsavedEdits.setAside()' '' \
 --replace 'parts.store.setAside(), parts.releases.releases.setAside()' 'parts.releases.releases.setAside(), parts.store.setAside()' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-repositories.test.ts"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (17.5s)
```

The first write of `repositories.json` and its counts, `apps/desktop/src/daemon/repositories.ts#RepositoryStore`:

```
agentic mutate src/daemon/repositories.ts --cwd <root>/apps/desktop --out <scratch>/mut-repo \
 --replace 'this.file.renew(() => this.text(), true);' 'this.file.renew(() => this.text());' \
 --replace 'if (read !== null && read.counts !== null) this.counts = read.counts;' '' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/repositories-file.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.6s)
```

The unsaved edits' unmoved file, unread folder and title, `apps/desktop/src/daemon/unsaved-edits.ts#UnsavedEditStore`:

```
agentic mutate src/daemon/unsaved-edits.ts --cwd <root>/apps/desktop --out <scratch>/mut-edits \
 --replace 'if (aside.keptAs === null) this.stuck.set(id, file);' '' \
 --replace 'this.asides.push({ refused: folder' 'void ({ refused: folder' \
 --replace 'title === undefined' 'title !== null' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/unsaved-edits.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.8s)
```

The call that hands the store a work item's title, `apps/desktop/src/daemon/daemon-wiring-changes.ts#wireChanges`, survived at first. The case of `apps/desktop/test/daemon-unsaved-edits.test.ts` that opens "lets go at its start the edit of a work item" was extended, and is red on the same break:

```
agentic mutate src/daemon/daemon-wiring-changes.ts --cwd <root>/apps/desktop --out <scratch>/mut-title \
 --replace ', (id) => parts.store.workItem(id)?.item.title' '' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-unsaved-edits.test.ts"
red: the cases failed against the mutation (exit 1) (10.8s)
```

The dialog's text, `apps/desktop/src/daemon/daemon-releases.ts#ReleasesSubject.notice`:

```
agentic mutate src/daemon/daemon-releases.ts --cwd <root>/apps/desktop --out <scratch>/mut-rel \
 --replace 'releasesNotice: aside.says' 'releasesNotice: aside.refused' \
 --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-releases.test.ts"
red: the cases failed against the mutation (exit 1) (40.6s)
```

The reading and the write of the two other stores, `apps/desktop/src/daemon/line-comments.ts` and `apps/desktop/src/daemon/pane-records.ts`:

```
agentic mutate src/daemon/line-comments.ts --cwd <root>/apps/desktop --out <scratch>/line-comments --replace 'unread: read === null' 'unread: false' --replace 'this.file.write(`$' 'void (`$' --tests "node scripts/test-in-electron.mjs --bail=1 test/line-comments.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.2s)
```

```
agentic mutate src/daemon/pane-records.ts --cwd <root>/apps/desktop --out <scratch>/pane-records --replace ': { taken: null, unread: true }' ': { taken: null, unread: false }' --replace 'this.file.write(`$' 'void (`$' --tests "node scripts/test-in-electron.mjs --bail=1 test/pane-records.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.8s)
```

### The runs at `c25a5f047`

- The files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths, in one run of `node scripts/test-in-electron.mjs <files>` in `apps/desktop`: exit 0, 178 files passed and 2 skipped, 2050 cases passed and 7 skipped.
- `node scripts/test-in-electron.mjs test/role-bundle-app.test.ts`, run three times. The case of the damaged `repositories.json`, the real path of "the person is told", passed in each. The first run ended at exit 1 on the case that opens "says in the status line that the CLI the daemon found is older": "the window never showed its own page", with the page still in the state "loading" as the case started the app. The next two runs passed whole. What held the page's load was not found.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-repositories.test.ts test/daemon-releases.test.ts test/daemon-unsaved-edits.test.ts test/repositories-file.test.ts`: exit 0, 79 cases passed.
- `pnpm run typecheck` and `node scripts/documents-check.mjs`: exit 0.
