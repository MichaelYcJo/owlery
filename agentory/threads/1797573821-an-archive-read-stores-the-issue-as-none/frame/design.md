# Design: a read during an archive's folder removal stores a work item's issue as none (#1341)

## Grounding

The tree as read at `d0c815568`, the base of `release/v0.10.3`. No other item of the release had a branch on `origin` when this frame was drawn on 2026-12-18, except #1335's, which is carried built (executed: `git fetch --all --prune`, then `git branch -r`), so no sibling's frame was read, as `frame/plan.md` *Overlap with the release* states.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names what produces the symptom. It stands in the repository and is what the issue asks to change, so the frame changes it as the issue asks, and no row of `frame/questions.md` offers a narrowing. |
| `docs/architecture.md` *Overall layout* | A file under `apps/desktop/src` and `apps/desktop/test` passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G10). The work adds no subject: which read of a work item's record stands is the record's own judgment, the subject of `apps/desktop/src/daemon/daemon-record.ts` (*Scope* item 1). |
| `docs/architecture.md`, the paragraph that opens **A work item's build waits until the pull request of each work item its frame says it is built after has merged into its base** | It says the daemon looks each named issue up among the repository's work items by the issue their `issue.md` names, and rests with "no work item for" an issue it finds none for. The work changes no sentence of it: the fix keeps the issue the hold already reads (G1, G5). |
| `docs/architecture.md`, the paragraph that opens **An archive that removes a work item's folder keeps what no commit of the repository holds in the daemon's run folder** | It fixes the archive's order: the store first, the folder's removal after it. The work keeps that order (`frame/plan.md` *Alternatives considered*, the row that opens "Mark the work item archived before the folder is removed"). |
| `docs/testing.md` *The runs of a work item* | The phase runs the files `node apps/desktop/scripts/tests-reading.mjs` lists for its paths, the built-app files since it changes `apps/desktop/src/`, the typecheck, and each changed file of the layer `daemon` once slowed (`frame/plan.md` *Phases*). |

**G1. What produces the symptom: the archive marks a work item archived only after git removed its folder, and every read of a work item that is not archived reads its record from that folder** (read, and executed in G7). `apps/desktop/src/daemon/daemon-archive.ts` keeps the work in the store, then asks git to remove the folder (`git worktree remove --force`, through `apps/desktop/src/daemon/worktree-archive.ts` and `apps/desktop/src/daemon/worktree-loss.ts`), then writes the store's mark that the removal ended, and only then marks the work item archived. `apps/desktop/src/daemon/daemon-reads.ts` reads, every 3 s while a client is connected, the record of each work item whose archive mark is unset. `apps/desktop/src/daemon/daemon-record.ts` finds no directory of the work item's records in a folder git removed, and replaces what the daemon held of the record with an empty one: no decision, no question, no step and the issue as none. It also drops the first-read time of each block of that record from the store of the times, which it then writes to the run folder (`apps/desktop/src/daemon/record-times.ts`). No read follows the archive mark, so the archived work item keeps the empty record until the daemon ends. `apps/desktop/src/daemon/daemon-prerequisites.ts` takes a work item's issue from that record where neither the worktree nor the branch gives one, so the successor's hold rests with "Owlery holds no work item for #7". Both the archive and the reads are the daemon's own code, and the issue asks to change exactly this, so the frame changes it.

**G2. Every read of a work item's record goes through one read of the record subject** (executed: `grep -rn 'readRecord(' apps/desktop/src` at `d0c815568`). The callers are the interval read of `apps/desktop/src/daemon/daemon-reads.ts`; the end of a stage told on the turn socket in `apps/desktop/src/daemon/daemon-work-items.ts`; the reversals a fix pass takes in, in `apps/desktop/src/daemon/daemon-chain-run.ts`; a word written in `apps/desktop/src/daemon/daemon-word.ts`; the writes of a decision, a step and a withdrawal, and the start's read of archived work items, in `apps/desktop/src/daemon/daemon-record.ts` itself; a creation in `apps/desktop/src/daemon/daemon-creation.ts`; and the archive that keeps the folder and both restores in `apps/desktop/src/daemon/daemon-archive.ts`. Each of the first four can run for a work item whose archive mark is unset. So a judgment placed in that one read covers every caller, and the list of callers is whole by the command that printed it.

**G3. The window opens when git starts to remove the folder, and the archive already holds the work item's store from before that moment** (read). `apps/desktop/src/daemon/worktree-archive.ts` states of the keeping of the store that nothing of the worktree is changed, so the folder stands whole until git is asked to remove it. `apps/desktop/src/daemon/daemon-archive.ts` holds the store's manifest for the work item from the moment the store stands, before git is asked, and answers from it whether an archive removed the work item's folder. A removal git refuses with nothing removed takes the store away and leaves the work item unarchived. A removal that stopped part way marks the work item archived and keeps the store. A restore puts the folder back while the work item is still marked archived, and drops the store before it clears the mark and reads the record.

**G4. An archive that removes the folder can run while the work item's chain runs** (read). `apps/desktop/src/daemon/archive-delete.ts` takes an archive of a work item whose chain runs where the request says the person was told of it. The archive ends the work item's sessions before git is asked, and a line or a write of a stage that ended can still arrive while the folder is removed. So the readers of G2 other than the interval read can meet the window too.

**G5. The issue the record last read is the hold's last place to look, and the restart limit was accepted when it was added** (read: #1323's round 2, `agentory/threads/1797233188-the-daemon-starts-a-work-item-when-a-place-frees/trail/rounds/round-2.md`, at `30c08b5f5`, which `origin/main` holds). The fallback to the record last read was kept for a first work item archived with its folder removed and its branch deleted in the same daemon. The round's record says it lasts only until the daemon ends, since the daemon holds what it read of each record in memory and reads an archived work item's record at its start from a folder that no longer stands. This work keeps that limit (*Scope*, out item 1).

**G6. A delete and a repository's removal take the work item off the lists with its record** (read). `apps/desktop/src/daemon/daemon-work-items.ts` drops what was read of each record, and the times of its blocks, for every work item a delete or a removal takes out. An empty record a read stores while a delete removes the folder goes with the work item, so no later reader stands on it.

**G7. At the base, a read that runs while the removed folder is held open stores the issue as none, and the successor rests on "no work item"** (executed on 2026-12-18 in a clone of the worktree at `d0c815568`, under the framer's scratch directory: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_archive_window.test.ts -t PROBE` in `<clone>/apps/desktop`, exit 0). The probe copied `apps/desktop/test/daemon-prerequisites.test.ts` and added one case: the H1 and P4 case of that file, with a stand-in `git` first on the `PATH` that runs `git worktree remove` and then waits until the case releases it. It printed ``PROBE RESULT: issue before 7 | folder gone while held true | issue read null while held true after 1152 ms | issue after archive null | second: rested | The build waits for the work it is built after: Owlery holds no work item for #7 on `main`. | frame``. So the daemon calls git through the `PATH` its process holds, a hold placed after git's removal opens the window for as long as the case holds it, the interval read at its default of 3 s meets it, and the failure follows every time, with no fast interval.

**G8. A read of the record that keeps what it held while an archive removes the folder closes the window** (executed on 2026-12-18, the same probe in the same clone, with `apps/desktop/src/daemon/daemon-record.ts` changed to give back "no change" for a work item the daemon's set of archives under way holds, and `apps/desktop/src/daemon/daemon-wiring-word.ts` passing it that set; exit 0). It printed `PROBE RESULT: issue before 7 | folder gone while held true | issue read null while held undefined after 8019 ms | issue after archive 7 | second: running | The build of phase 1 is running. | frame,build`. The change of the probe is no part of the frame. It shows that the one read of G2 is the place where keeping the record closes the window.

**G9. The hold of a git call that the case files already have holds it before git runs** (read: `apps/desktop/test/chain-run.ts`, the stand-in that holds a git call until its release). It waits and then runs git, so the folder stands whole while it waits, and the window of G1 does not open. A case of this work holds git's removal after git has run, as the probe of G7 did.

**G10. The files the work grows, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `d0c815568`). The guide is 800 lines and the limit 1,000. `apps/desktop/src/daemon/daemon-record.ts` stands at 217, `apps/desktop/src/daemon/daemon-archive.ts` at 385, `apps/desktop/src/daemon/daemon-reads.ts` at 501, `apps/desktop/src/daemon/daemon-wiring-word.ts` at 74, `apps/desktop/test/daemon-prerequisites.test.ts` at 508 and `apps/desktop/test/chain-run.ts` at 605. The work adds a judgment and its cases, far under the room left.

**G11. The places that state the record last read hold as they stand** (executed: `git grep -n -i 'record last read\|record is the one last read\|last read named\|one last read' d0c815568 -- apps/desktop docs`). It printed the comment of `apps/desktop/src/daemon/daemon-archive.ts` that says a folder the archive removed holds no record so the archived work item's record is the one last read, the comment and the docstring of `apps/desktop/src/daemon/daemon-prerequisites.ts` that fall back to the record last read, and the title of the H1 and P4 case of `apps/desktop/test/daemon-prerequisites.test.ts`. Each states what the work makes true, and none changes.

**G12. The policy root has no index** (executed: `ls docs`). `docs/README.md` does not stand. The work changes no rule (`## Rule changes`).

## Scope

In:

1. **A read of a work item's record leaves what the daemon holds of it as it stood while an archive removes the work item's folder** (S1, S2, S5). The span opens once the archive's store stands, before git is asked to remove the folder (G3), and closes when the archive marks the work item archived, or ends without that mark because git removed nothing (S3). What is held is the whole record last read: the issue, the decisions, the questions, the steps, the unread lines, what the records say of the chain, and the first-read time of each block. The judgment stands in the one read every caller goes through (G2), in `apps/desktop/src/daemon/daemon-record.ts`, and every caller of G2 is covered by it with no change of its own. An archive that keeps the folder, a delete and a creation are untouched.
2. **A case of the layer `daemon` that holds the window open** (S1, S2). git's removal of the first work item's folder has run, and the archive has not marked the work item archived. The case does not release the hold before the daemon's interval read of the work items has run at least once inside it, shown by an act of that read the case observes and not by a wait of time alone. It asserts the issue the lists carry for the first work item while held and once archived, and that the second's build starts after the first's branch is deleted and its merge reaches `main`. It is shown red against `d0c815568` (G7).
3. **The span ends where the archive ends**: a case that holds S3, and one that holds S4, of the layer `daemon`.

Out:

1. **The record of an archived work item whose folder an archive removed, after the daemon starts again.** The daemon holds what it read of each record in memory and reads it again at its start from the folder (G5). #1323 accepted that limit, the issue names a read during the archive alone, and keeping the record across a start needs a stored copy of it, a change of the archive's store. It is drafted as a follow-up (*What the daemon could do beyond the issue*).
2. **A write into the record during the window**, such as a decision a stage writes while git removes the folder (G4). No read and no probe showed one, and the issue names the read. The write goes on as it stands, and the read after it keeps the record last read, as item 1 says.
3. **The order of the hold's places to look for an issue** in `apps/desktop/src/daemon/daemon-prerequisites.ts`. It already falls back to the record last read (G5), and keeping that record whole is what the issue asks.
4. **The case of the same file that passes on the record last read** stays as it is. It holds the fallback, and the case of item 2 holds the window.

No stored file and no message of the protocol changes its form, so a daemon or a window of an earlier build reads nothing new from this one.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A read while the folder is removed | Given a work item whose record names issue #7, and an archive of it that removes its folder, when a read of its record runs after git removed the folder and before the archive marks it archived, then the lists still carry issue #7 and every other part of the record last read for it, and after the archive the archived work item carries them too. | The case of *Scope* item 2, which holds the removal after git ran and reads the lists while held and after the archive. |
| S2. The work built after it starts | Given a second work item whose plan names #7 in its `build-after:` block, and the first archived as S1 says, its branch deleted and its pull request's merge on `main`, when the person starts the second's chain, then its build starts, and its chain says nothing of "Owlery holds no work item for #7". | The same case, which is the issue's failure held open; red at `d0c815568` (G7). |
| S3. An archive that removed nothing | Given an archive whose removal git refuses with nothing removed, when the next read of the work item's record runs, then it reads the record from the folder again, a block written into the record after the refusal among it. | A case of the layer `daemon` (*Scope* item 3). |
| S4. A restore | Given a work item an archive marked archived with its folder removed, when the person restores it, then the lists carry the record read from the restored folder. | A case of the layer `daemon` (*Scope* item 3). |
| S5. The times of the record's blocks | Given a work item whose record's blocks have first-read times in the run folder, when a read runs as S1 says, then the store of the times keeps each block's time. | The case of *Scope* item 2, or one beside it, that reads `record-times.json` of the run folder. |

## User flow

The work changes no flow a user follows. The archive, the restore and the hold of a build keep their steps, and the work removes a wrong rest of the hold that a person met at the end of the archive's flow.

## What the daemon could do beyond the issue

The daemon sees every work item's record, every archive and every hold of a build on the machine, so it can keep more of an archived work item than the record it read last in one life of the daemon.

- **Beyond the scope: keep the record of an archived work item whose folder an archive removed across a start of the daemon.** The archive's store could keep the issue, or the whole record, the daemon last read, and a start could read it from there, so a successor's hold finds the first work item's issue after a restart too (G5). It changes the store's manifest, which carries a version. Drafted as a follow-up.
- **Inside the scope, cheap, and not taken by this frame: read the record once at the archive, after the sessions ended and before the store is kept.** The archive that keeps the folder already reads the record as it stands at the archive. One that removes the folder keeps the record the last interval read gave, which can miss a block a stage wrote within the last 3 s. Taking it adds one read in `apps/desktop/src/daemon/daemon-archive.ts` before the span of *Scope* item 1 opens, and one case, to the same phase. The orchestrator takes it by a correction row, or leaves it as this frame does.

## Data & interfaces

The work has no handover: no format, field, grammar, default or interface that a later phase, another program or a person reads changes.

## Rule changes

- nothing
  why: The policy documents of `## Grounding` say what the hold looks up and in what order the archive keeps and removes, and no document states what the daemon holds of a record while an archive runs. The work fixes a read that broke the hold's rule, and states no new one.

## Removes

- nothing
  why: The work adds a judgment to the record's read and cases of the layer `daemon`, and takes no unit, file, case or rule out of the tree. The case of the same file that holds the fallback to the record last read stays (*Scope*, out item 4).

Framed 2026-12-18 by framer, before the build.
