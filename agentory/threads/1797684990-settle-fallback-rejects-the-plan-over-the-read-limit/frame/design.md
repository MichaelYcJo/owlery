# Design: the settle's per-object fallback rejects the whole plan where one record is over its read's output limit (#1605)

## Grounding

The tree as read at `8cf2f2bcc`, the merge of release 0.11.0 into `main`, which holds #139's reader (pull request #1610, merged 2026-12-19 into the release branch of 0.11.0, read by `gh pr view 1610`; `git merge-base --is-ancestor 997f35c97 8cf2f2bcc` exited 0, executed).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, the paragraph opening **A person settles a repository's records from the window** | A directory is kept "where either file is a link or cannot be read", and every other directory goes. A read that rejects the whole plan meets neither half of that rule. *Scope* item 1 makes the reader keep only the folder whose file cannot be read, so `## Rule changes` holds no operation. |
| `docs/architecture.md` *Memory design*, the paragraph opening **Owlery spends as little memory as it can** | The fallback reads one object at a time at the batch's own limit, so it holds no more of git's output at once than the batch already may. No new bound is set. |
| `docs/architecture.md` *Overall layout* and `scripts/file-sizes.mjs` | The work adds no subject, so no module. `apps/desktop/src/daemon/settle.ts` held 638 lines and `apps/desktop/test/settle-removal.test.ts` 576 at `8cf2f2bcc` (`wc -l`, executed), against the guide of 800 and the limit of 1000 lines of `scripts/file-sizes.mjs`. The round's ready fix adds a few lines to the first and its case some twenty to the second, so neither nears the guide. |

What produces the symptom, and the structural assumptions of the plan:

- **G1, what produces the rejection** (read, `apps/desktop/src/daemon/settle.ts` *readCommit* and `apps/desktop/src/daemon/records-place.ts` *git*). `readCommit` reads every record and closing memo by one `git cat-file --batch` at the limit `BRANCH_OUTPUT_BYTES` of `apps/desktop/src/daemon/worktree-git.ts`, 256 MiB. Where git ends that batch, it reads each object alone through `records-place.ts#git`, whose output limit is 16 MiB and which rejects wherever Node's error carries no numeric exit code. Nothing in the fallback catches that rejection, so it leaves `readCommit` and rejects `settle-removal.ts#planSettle` and `settle.ts#readSettledAt` whole. The producer stands in the repository, and it is what the issue asks to change, so the frame changes it as the issue asks.
- **G2, the symptom at the base** (executed). In a `git clone --no-local` of the branch at `8d889ac8a`, whose code is `8cf2f2bcc`'s, a probe case committed `1-b` with a decided record of more than 17 MiB, `1-r` with a decided record and `1-s` with an open question, then cut `1-r`'s loose object to half its bytes. Run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_1605_probe.test.ts` in the clone's `apps/desktop`, both `planSettle` and `readSettledAt` rejected with `RangeError [ERR_CHILD_PROCESS_STDIO_MAXBUFFER]: stdout maxBuffer length exceeded` (exit 1).
- **G3, the ready fix of #139's round 3 holds at the base** (executed). The same clone with the fallback's loop replaced by the round's ready fix, one `execFile` of `git -C <folder> cat-file blob <object>` with `encoding: "buffer"` and `maxBuffer: BRANCH_OUTPUT_BYTES` whose every error becomes that object's reason, ran the same case green (exit 0). The plan removed `1-b`, kept `1-r` with `agentory/threads/1-r/decisions.md cannot be read: git cannot read its object <object>: fatal: unable to stream <object> to stdout`, and kept `1-s` with its open row. `readSettledAt` named `1-b` unsettled with no reason and `1-r` with the same reason. The round's record is quoted whole in issue #1605's body; the record itself left the tree with the settle of release 0.11.0.
- **G4, how a read fails without an exit code** (executed, `node` v22.14.0, which is not the Node of the Electron build the daemon ships on). `execFile` of a process ended by a signal gives an error whose `code` is `null`, with the message `Command failed: <command>`. One whose program cannot start gives `code` `ENOENT` and `spawn <program> ENOENT`. Output past `maxBuffer` gives `ERR_CHILD_PROCESS_STDIO_MAXBUFFER` (G2). Each of the three makes `records-place.ts#git` reject (read), so each rejects the whole plan at the base; G2 ran the third.
- **G5, the round's ready fix departs from its own account in one case** (read). The round says the fix keeps an exit other than 0 with no words on stderr as a reason with no words. Its code gives `stderr.trim() || error.message` there, and Node's message for that case is `Command failed: git -C <folder> cat-file blob <object>`. *Alternatives considered* decides that case.
- **G6, what stands on the fallback's words** (executed, `git grep -n -i "read alone\|records-place.ts#git\|each object is then read\|git's words where git gave" -- apps docs scripts` at `8cf2f2bcc`). It printed, among lines about other subjects, the docstring of `settle.ts#readCommit`, which says an unread file names the object "with git's words where git gave them alone", the comment above the batch in the same function, and the comment of the case of `apps/desktop/test/settle-removal.test.ts` on a cut closing memo. The docstring is false after the change where git gave no words, and *Scope* item 2 amends it. The comment above the batch says each object is read alone and keeps its directory with git's words, which still holds. The test's comment still holds.
- **G7, the readers of `settle.ts`** (executed, `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/settle.ts` in the clone). It printed 197 test files, the built-app files among them, since the daemon imports the module. Those that read the settle by name are `settle-removal.test.ts`, `daemon-settle.test.ts`, `settle.test.ts`, `settle-dialog.test.ts` and `daemon-release-close.test.ts`.

## Scope

In:

1. `apps/desktop/src/daemon/settle.ts`, the fallback of `readCommit` that runs where git ends the batch: each object is read alone with git, at the batch's own limit `BRANCH_OUTPUT_BYTES`, still awaited one at a time, and every failure of that read, whatever it is, becomes that object's reason alone, so it decides only its own folder (*User scenarios & acceptance*, rows *Big record beside a cut object*, *A read with no exit code*, *A read git refuses*). The fallback no longer reads through `records-place.ts#git` (`## Removes`).
2. The docstring of `settle.ts#readCommit` says what an unread file's reason holds after item 1: git's words where git printed any, and otherwise the message of the read's error (G6).
3. Cases in the desktop suite for each row of *User scenarios & acceptance*, each seen red against the base as contract rule 15 states.

Out:

- The batch, the order of the reads and what a folder keeps for: they stand as #139 decided them, and `plan.md` *Alternatives considered* holds why the batch stays.
- `settle-removal.ts#declaredAt`, which refuses the whole plan where git cannot read a `routing.md`'s object. #139 decided that refusal, and its case stands in `settle-removal.test.ts`. A change of it is offered under *What the daemon could do beyond the issue*.
- The other reads of `settle.ts` through its synchronous `git`, which take Node's default output limit of 1 MiB. They are another producer with other inputs, and *What the daemon could do beyond the issue* names them for an issue of their own.
- `records-place.ts#git` and its other callers, which this work does not change.

## User scenarios & acceptance *(mandatory)*

The reason of an unread file keeps the form the base gives it: `<directory>/<file> cannot be read: git cannot read its object <object>`, then `: ` and the words below where there are any. The plan shows it on the folder's kept row, and `readSettledAt` gives it as the folder's `why`.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| Big record beside a cut object | Given a commit whose records hold one record past 16 MiB and within `BRANCH_OUTPUT_BYTES`, and one record whose loose object is cut so that git ends the batch, when the person asks the plan of the settle and when the close of a release reads the commit, then the cut object's folder is kept, and unsettled in the close's reading, with the reason above and git's words, and every other folder is read: the big record's folder goes, or is kept for its own rows, and the close names it unsettled with no reason. Neither reading rejects. (Done when 1) | A case of the desktop suite over a repository it commits with real git, through `planSettle` and `readSettledAt`; and a case that starts the daemon and asks its `planSettle`, the run on the real path |
| A read with no exit code | Given a commit where git ends the batch, when the fallback's read of one object ends with no exit code, as a git ended by a signal, a git that cannot start, or output past `BRANCH_OUTPUT_BYTES` does (G4), then only that object's folder is kept, with the reason above and the read's error message after it, and every other folder reads as it would. Neither reading rejects. (Done when 2) | A case of the desktop suite whose read of one object ends with no exit code, both readings |
| A read git refuses | Given a commit where git ends the batch, when git exits other than 0 on one object's read, then that object's folder alone is kept, with git's words on its error stream after the reason, or with the read's error message where git printed none. (Done when 2) | The case of `settle-removal.test.ts` that keeps a directory whose record git cannot read whole, which stands, and the case of the first row, for git's words; for an exit with no words, a case whose git exits other than 0 on that read and prints nothing |
| A batch that reads whole | Given a commit git reads in one batch, then the plan and the close read it as at the base, and no object is read alone. | The cases of `settle-removal.test.ts` and `daemon-settle.test.ts` that stand |
| Concurrent runs and interruption | A plan and a close may read one commit at once; each read writes nothing and keeps nothing, so neither waits for or changes the other, and a reading ended part-way leaves nothing to put back. | Read: the fallback's reads take no lock and write no file |

## User flow

The work changes no flow a user follows: the settle dialog shows a plan where it showed Node's sentence, and its steps stand as they are.

## Data & interfaces

The work adds no handover and changes none. `SettlePlan` and `SettledReading` keep their shapes, and the reason of an unread file keeps the form stated above *User scenarios & acceptance*.

## What the daemon could do beyond the issue

1. **Read every listing and file of the settle at the batch's limit** (a defect, for its own issue). `settle.ts`'s synchronous `git` passes no output limit, so Node's default of 1 MiB holds (G4's probe: a 2 MiB read through `execFileSync` threw `ENOBUFS`, a 1000 KiB read passed, executed). It reads the commit's whole list of files under `<root>/threads/` in `headOf`, the records root's `README.md`, and, in `readSettle`, a record `HEAD` holds that the working tree lacks. At `d97478e7e^`, 146 files under `agentory/threads/` listed in 21901 bytes (executed), about 150 bytes a file, so a repository that never settled past roughly 7000 files there could not be planned or closed at all. `records-place.ts#git`'s docstring also says it "rejects only where git could not be started", where it rejects on output past its limit too. The orchestrator files this as an issue, since its cases differ from this work's.
2. **Keep a folder whose `routing.md` git cannot read, in place of refusing the plan** (a proposal). `declaredAt` refuses the whole plan there, as #139 decided; keeping that folder with its reason would let the rest settle, as this work does for records. It reverses a decision of #139, so it is a proposal for `backlog: ideas` and not a part of this work.
3. **Name a damaged object store once, for the repository** (a proposal). The daemon reads every connected repository, and a cut loose object breaks more than the settle. Where a reading meets one, the daemon could show the repository's store as damaged with the object and git's words, once, in place of each reader naming it in its own words. A proposal for `backlog: ideas`.

## Rule changes

- nothing
  why: `docs/architecture.md` *Records are committed to the repository* already keeps a directory whose file cannot be read and lets every other directory go; the work makes the reader do that where git ends the batch.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The import of `records-place.ts#git` into `settle.ts` under the name `gitAt`, which only the fallback calls | `apps/desktop/src/daemon/settle.ts#gitAt` | The fallback reads each object with `execFile` at `BRANCH_OUTPUT_BYTES` (*Scope* item 1), so nothing else in the module calls it. |

Framed 2026-12-19 by framer, before the build.
