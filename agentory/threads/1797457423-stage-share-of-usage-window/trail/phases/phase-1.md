# Phase 1: 1797457423-stage-share-of-usage-window

## What this phase found

**The frame holds as written.** I checked it against the tree before the build. G1, G5 and G8 of `frame/design.md` *Grounding* read true at `b365a6035`. A headless session's `limit` events reached the account store alone. The gate's, a pane's stage's and a cut stage's entries are written in `apps/desktop/src/daemon/daemon-gate.ts`, `apps/desktop/src/daemon/pane-stage-entries.ts` and `apps/desktop/src/daemon/chain-restart.ts`, with no session. `apps/desktop/src/daemon/ledger.ts` builds an entry from the protocol's fields alone. `apps/desktop/src/daemon/adapters/claude.ts` already reads the stream's reset time as seconds into milliseconds and refuses a used share outside 0 to 1, so a `limit` event's values are in H1's units. `frame/plan.md` *Judgments of the run* holds no correction row. H1 was built as stated. Judged against `frame/design.md` H1 and *Scope* items 1 to 3.

**`frame/plan.md` *Alternatives considered* row 9, taken: a session keeps every value it hands over.** `HeadlessSession.limits` in `apps/desktop/src/daemon/daemon-role-sessions.ts` keeps the window, the used share and the reset time of each `limit` event in the order the events arrived. `apps/desktop/src/daemon/stage-windows.ts#stageWindows` judges the windows from that list once, when the entry is written. The row names no reader beyond the entry, and nothing else reads the list. A session hands over one value each time its values move (G3), so the list stays short. Keeping every value also leaves the whole judgment in the one module that *Scope* item 2 names.

**What the ledger reads as H1's form.** H1 says that a line whose `windows` "is not null or a list in this form" is a line not read. `apps/desktop/src/daemon/ledger.ts#windowsOf` reads that form as follows:

- a list of at least one item;
- each item's `window` a name or null, and never an empty name, which the adapter never gives (`claude.ts` gives null in its place);
- `from` and `to` numbers from 0 to 1, with `to` not below `from`;
- `resetsAt` a finite number.

An absent field and null read as null, as for the fields `account` to `given`. The fields of an item that H1 does not name are dropped, as `given`'s are. Judged against H1 and G8.

**The writers of the gate's, a pane's stage's and a cut stage's entries are unchanged.** They name no `windows`, and the ledger reads their lines as null, which H1 states. The test files that read `apps/desktop/src/daemon/ledger.ts` are those the listing below names, and that list is how I found every reader of the field. Of their cases, the case of `apps/desktop/test/chain-gate.test.ts` that compares the gate's whole entry read back from the ledger failed at `8f8c9b4c6`, with the diff `+ "windows": null`. Commit `962dd08cb` gives its expectation `windows: null`, and its title now says the gate's entry holds "no windows". No other file of the listing failed.

**Next phase.** A ledger entry read through `readLedger` now always carries `windows`: null, or a list of `{ window, from, to, resetsAt }` with `from` and `to` as fractions of 1. Phase 2's sheet reads that field. A case that compares a whole entry read back from the ledger with `toEqual` names `windows: null`, as `apps/desktop/test/chain-gate.test.ts` now does.

**The documents' operations this phase writes.** They are the `change` operations of `frame/design.md` `## Rule changes` on `docs/architecture.md`: on *Reading usage limits* its table's cell and its sentence on what has not been read from a real run, on *State lives in three places* the sentence that lists what an entry holds, and on *Measure before building* the item "Usage limit values". The four matching operations on `docs/architecture.ko.md` are also written. Each `to` stands as the design gives it. The `add` operation on *Reading usage limits* is phase 2's.

**Each new case, shown red.** I ran the mutants of `apps/desktop/src/daemon/stage-windows.ts` against `test/stage-windows.test.ts` in four calls of `agentic mutate`. The first batch broke the null check on the share, the null check on the reset time, the update of a window's last value, the comparison of the reset times, the comparison of the shares, the null in place of an empty list, and `from` and `to` each made the other. Its mutant of the reset-time comparison survived. In the case of S4, the window that reset also fell, so the case did not tell the two guards apart. Commit `8f8c9b4c6` gives that window a last share above its first, and the mutant then turned it red:

```
agentic mutate src/daemon/stage-windows.ts --replace "first.resetsAt !== last.resetsAt || " "" --tests "<scratch>/run-tests.sh test/stage-windows.test.ts --bail=1" --out <scratch>/mutants-stage-windows-2
red: the cases failed against the mutation (exit 1) (1.9s)
```

`<scratch>` is this phase's scratch folder, and `<scratch>/run-tests.sh` runs `node scripts/test-in-electron.mjs` in `apps/desktop` with its arguments, with the session's variables unset. That first batch's other mutants were all red, and its first failing cases were S1's, S3's, S5's and S7's:

```
agentic mutate src/daemon/stage-windows.ts --replace "if (used === null || resetsAt === null) continue;" "if (used === null) continue;" --replace "if (used === null || resetsAt === null) continue;" "if (resetsAt === null) continue;" --replace "else held.last = value;" "else held.last = held.last;" --replace "first.resetsAt !== last.resetsAt || " "" --replace " || last.used < first.used" "" --replace "return windows.length > 0 ? windows : null;" "return windows;" --replace "from: first.used, to: last.used" "from: last.used, to: last.used" --replace "from: first.used, to: last.used" "from: first.used, to: first.used" --tests "<scratch>/run-tests.sh test/stage-windows.test.ts --bail=1" --out <scratch>/mutants-stage-windows
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (7.2s)
```

`--bail=1` stops at the first failing case. So the cases of S2 and S6 and the case that compares only the first and the last reset time were shown red by narrower calls. The case of S2 turned red against `last.used <= first.used`, and the case of S6 against `return windows;`. In this call the second mutant compared each value's reset time only with the one before it, and it survived. That was a defect of the mutant, not of the case: the window's last value again named the first reset time.

```
agentic mutate src/daemon/stage-windows.ts --replace "last.used < first.used" "last.used <= first.used" --replace "else held.last = value;" "else held.last = value.resetsAt === held.first.resetsAt ? value : { used: -1, resetsAt: -1 };" --replace "return windows.length > 0 ? windows : null;" "return windows;" --tests "sh -c '<scratch>/run-tests.sh test/stage-windows.test.ts --bail=1 -t \"S2|S6|compares\"'" --out <scratch>/mutants-stage-windows-4
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (278.3s)
```

A break that keeps a window out once any value has named another reset time turned that case red:

```
agentic mutate src/daemon/stage-windows.ts --replace "else held.last = value;" "else held.last = value.resetsAt === held.first.resetsAt && held.last.resetsAt === held.first.resetsAt ? value : { used: -1, resetsAt: -1 };" --tests "<scratch>/run-tests.sh test/stage-windows.test.ts --bail=1 -t compares" --out <scratch>/mutants-stage-windows-5
red: the cases failed against the mutation (exit 1) (15.4s)
```

I ran the mutants of `apps/desktop/src/daemon/ledger.ts#windowsOf` and its call in `entryOf` against `test/ledger.test.ts`. The new case "gives each entry how far each usage window of its account rose" is red against mutant 15, which reads a `windows` of null as a line not read. The case "reads as an entry only a line with every field in its type" is red against mutants 2, 4 to 8 and 10 to 14.

```
agentic mutate src/daemon/ledger.ts --replace "const windows = windowsOf(value.windows);" "const windows = windowsOf(undefined);" --replace "if (!Array.isArray(value) || value.length === 0) return undefined;" "if (!Array.isArray(value)) return undefined;" --replace "if (!Array.isArray(value) || value.length === 0) return undefined;" "if (value.length === 0) return undefined;" --replace " || to < from ||" " ||" --replace "!isShare(from) || !isShare(to) ||" "!isShare(from) ||" --replace "!isShare(from) || !isShare(to) ||" "!isShare(to) ||" --replace "(typeof item.window !== \"string\" || item.window === \"\")" "(typeof item.window !== \"string\")" --replace "(typeof item.window !== \"string\" || item.window === \"\")" "(item.window === \"\")" --replace "typeof resetsAt !== \"number\" || !Number.isFinite(resetsAt)" "!Number.isFinite(resetsAt)" --replace "typeof resetsAt !== \"number\" || !Number.isFinite(resetsAt)" "false" --replace "value >= 0 && value <= 1;" "value >= 0;" --replace "value >= 0 && value <= 1;" "value <= 1;" --replace " || windows === undefined) return undefined;" ") return undefined;" --replace "windows.push({ window: item.window, from, to, resetsAt });" "windows.push(item as never);" --replace "if (value === undefined || value === null) return null;<newline>  if (!Array.isArray(value) || value.length === 0)" "if (value === undefined) return null;<newline>  if (!Array.isArray(value) || value.length === 0)" --tests "<scratch>/run-tests.sh test/ledger.test.ts --bail=1" --out <scratch>/mutants-ledger
agentic mutate: 15 mutants, 13 red, 2 SURVIVED, 0 with no verdict (14.1s)
```

`<newline>` stands for the line break the command held inside its last pair. The two mutants that survived are equivalent at run time:

- Mutant 3 drops `!Array.isArray(value)`. An object then fails at the `for … of` that follows, and `Ledger#kept` catches the throw and counts the line as not read.
- Mutant 9 drops `typeof resetsAt !== "number"`. `Number.isFinite` already refuses a value that is not a number.

Both checks stay, for the narrowing TypeScript needs.

**Each seam the change touches, broken.** The seams are the call that keeps a session's value, `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.startHeadless`'s `session.limits.push`, and the call that writes the windows into the entry, `#RoleSessionsSubject.enter`'s `stageWindows(session.limits)`. Both broke under `test/daemon-role-sessions-ledger.test.ts`. The first failing case of each break was "enters in a session's entry how far each window of its account rose":

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace "session.limits.push({ window: event.window, used: event.used, resetsAt: event.resetsAt });" "" --replace "windows: stageWindows(session.limits) });" "windows: null });" --replace "      if (event.type === \"limit\") {<newline>        // The session keeps the value too" "      if (event.type === \"limit\" && info.state === \"never\") {<newline>        // The session keeps the value too" --timeout 580 --tests "<scratch>/run-tests.sh test/daemon-role-sessions-ledger.test.ts --bail=1" --out <scratch>/mutants-role-sessions
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (18.3s)
```

The case of S8 is shown red against the first break alone:

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace "session.limits.push({ window: event.window, used: event.used, resetsAt: event.resetsAt });" "" --timeout 580 --tests "<scratch>/run-tests.sh test/daemon-role-sessions-ledger.test.ts --bail=1 -t S8" --out <scratch>/mutants-role-sessions-s8
red: the cases failed against the mutation (exit 1) (439.9s)
```

**The runs of the phase's set.** The listing is `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths: the four source files, the three test files the phase first changed, `docs/architecture.md` and `docs/architecture.ko.md`. It printed 207 files: 16 `logic`, 29 `process`, 72 `daemon`, 33 `pty` and 57 `app`. `apps/desktop/test/chain-gate.test.ts`, which the phase changed later, is one of them, and so are the tree-wide files `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts`.

- The 150 files of the first four layers ran at `8f8c9b4c6` through the launcher, `node scripts/test-in-electron.mjs <files>` in `apps/desktop`. The run ended `Test Files  1 failed | 149 passed (150)`, the failure being the case of `chain-gate.test.ts` above.
- After `962dd08cb`, `node scripts/test-in-electron.mjs test/chain-gate.test.ts` ended `Test Files  1 passed (1)`.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-role-sessions-ledger.test.ts` ended `Tests  14 passed (14)`.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `962dd08cb`.
- The built-app files belong to the suite `test:app`, which the *Verified by* cell does not name. The phase changes code the built app bundles, so I ran them at `962dd08cb` as `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`. It exited 0 and ended `Test Files  50 passed | 7 skipped (57)`. The skipped files were `role-session.test.ts`, `screenshots.test.ts`, `pane-session.test.ts`, `editor-typed.test.ts`, `editor-measurement.test.ts`, `launch.test.ts` and `memory.test.ts`, all under `apps/desktop/test/`. Their cases are gated, and this run did not set what opens their gates.

**The `Fast checks` key.** `agentory/config.json` holds no `Fast checks` key, so no command ran over the tree for it.
