# Implementation Plan: a field a build does not know survives a write

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Two files, `repositories.json` and `accounts.json` | A later build's field in one of the files left out goes at the person's next change of that setting | chosen: the daemon writes these two with no act of the person and they hold what the person entered; *Out* of `frame/design.md` gives each other file its reason |
| An unknown field of an entry is kept whatever else of the entry changes | A later build puts a fact about the chain beside the chain, and reads it stale | chosen: the issue asks it, and the rule tells a later build to put such a fact inside the value |
| An unknown field of an inner value is kept while the store holds the value it read | A field goes with a pull request that GitHub answered again, though it held something a person gave | chosen: the two parts are of one state only while the value stands, and the rule puts what a person gave in the entry |
| A change the start makes to a chain or a setup that was running counts as a change | An unknown field of such a chain goes at each start that cut it | chosen: the start puts another state there |
| The unknown fields stand beside the store's objects, in a module both stores use | A store that forgets to lay them over at one of its writes, which B1 and B7 catch | chosen: no client and no comparison meets them |
| How the module holds a field and finds that a value still stands, and the names of its units | None: B1 to B13 hold what is seen | left to the build: no other person or program and no later phase stands on them |
| Whether an inner value with an unknown field is written with an earlier build's names for its known fields or with this build's, and with the ids of a pane and a session that the start cleared | None: each start reads both alike and clears those ids | left to the build: every build that reads either form today reads the other, so nobody breaks |
| The order of the keys in the file | None: each reader takes a key by its name | left to the build: no reader stands on the order |
| Each further comment that says a store leaves out what it does not know | A comment is left false | left to the build: the reader is the proofer, which reads the list in `trail/phases/phase-1.md` under `## What this phase found` |
| The test file each new case stands in | `repositories.test.ts` passes the guide of its lines | left to the build: the size check names it, and the `check:` line of the rule is written from the files the cases stand in |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A daemon that runs on a later build's list of repositories or accounts writes the fields it does not know back. *Scope* items 1 to 5, H1, both items of `## Rule changes` | In `apps/desktop`, `node scripts/test-in-electron.mjs <files>` on each file of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints from the repository's top; `node scripts/test-in-electron.mjs test/role-bundle-app.test.ts` for the layer `app`. Real path for the issue's *Done when*: a case that starts a `Daemon` on a `repositories.json` with unknown fields, pins the work item through a client's message, reads the file, and starts a second `Daemon` that does the same (B1, B8). The same for `accounts.json` with a rename (B7, B8). B2 to B6 and B9 to B13 in the stores' cases | a4e707d15 |

One spawn closes the phase: a new module, two stores that each read and write in one place, their cases and one rule in two documents. Where it grows past a spawn, the cut is `accounts.json` with B7, which leaves for a pull request of its own after this one. `repositories.json` with the module closes the issue's *Done when* alone, and the rule then names that file alone.

## Overlap with the release

Read on 2026-12-23. #281 stood in its fourth review round. #1842 and #1837 waited for their gate and inspection.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #281 | `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/src/daemon/accounts.ts`, their test files, and *State lives in three places* of both architecture documents | #281 | This frame is drawn on its stores. The build starts once #281 stands in the base as its squashed commit, taken by a merge of the base. That branch itself is never merged here |
| #1842 | both architecture documents, in other rules | #1842 | It is built, and shares no source file with this work |
| #1837 | both architecture documents, in other rules | #1837 | It is built, and shares no source file with this work |

Before the first edit the builder reads the merged stores against `## Facts` of `frame/grounding.md`, since #281 can still change them.

## Operational impact

- No migration, no new environment variable and no new dependency. An app of an earlier release reads the files as before, and still drops a field it does not know.
- The daemon holds in memory each unknown field it read, and an inner value that has one, until the entry or the value goes. A file with no unknown field costs nothing kept.
- A key that the build does not know, added by hand while the daemon does not run to a repository, a group, a work item, an account or the top of one of the two files, now stays there. Before, the next change removed it.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | Which prefix the pull request's title takes: `fix:`. | The issue reports a loss at a write, and the work stops it. No new act is offered to a person | #283, titled `fix:` |
