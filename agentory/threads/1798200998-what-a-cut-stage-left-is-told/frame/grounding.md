# Grounding: what a cut stage left is told before the chain goes on and before a merge (#2031)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Agent adapters*, the rule that opens "A stage may edit a file that another program runs" | The daemon refuses no such file and tells each edit in a heavy decision that names no writer. This work keeps that promise over the daemon's end and changes the one sentence that gave the telling to a later stage. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "Under the routing answer `agentic`" | A delegated merge waits until the person read each heavy decision. So a decision that is written holds the merge by itself, and only the time before it is written needs *Scope* item 2. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A new subject stands in a module of its own, and no file under `apps/desktop/src` or `apps/desktop/test` passes 1,000 lines (F9). |
| `CLAUDE.md` *Framing and research* | What produces a symptom is changed, and the fix of the symptom alone is dropped (F1, `## Alternatives dropped`). |

## Facts

What produces the symptom, all of it in this repository:

- F1. `apps/desktop/src/daemon/daemon-chain-stage.ts`: only a stage whose grant writes reads the worktree against the kept read. So the telling depends on a stage that may never come. A round, a gate, an inspection, a pull request stage and a rest pass the kept read by.
- F2. `apps/desktop/src/daemon/chain/store.ts`: listing any stage takes the names off every stage before it, a stage that writes nothing among them. This is why the line goes silent.
- F3. `apps/desktop/src/daemon/pull-request-watch.ts`: what holds a delegated merge counts the decisions of the record alone, and nothing reads the kept read before a merge. The case of `apps/desktop/test/chain-run-files-live.test.ts` for a round and an inspection holds a chain at rest with the kept read never told.
- F4. `apps/desktop/src/daemon/daemon-chain-stage.ts`: the read of the `.env` files before a stage stands in memory alone, and its own comment says that a cut stage's edits of one stay unmarked. So the `.env` files have the gap in a wider form: nothing is told of them even where the cut stage runs again.

What the plan stands on:

- F5. `apps/desktop/src/daemon/daemon-chain-run.ts`: each turn of a chain's run waits for a git an earlier daemon left, finishes a stage's cut commit, and commits the person's change of the route and the branch's new name, all before it reads which step is owed. The holds on the usage limit, on the budget and on disk space are met after that, inside a step. So an act in that place runs in every run of the chain, whatever stops or rests it next.
- F6. `apps/desktop/src/daemon/daemon-chain-start.ts`: at the daemon's start each cut chain is started again once its process was ended. Where the start is refused, as over a change no commit holds after a cut frame, over an open question or over a worktree on another branch, no turn runs, and the chain stands stopped or parked until a later start.
- F7. `apps/desktop/src/daemon/cut-commit.ts`: where the commit of a finished stage was cut, that commit already holds the stage's decisions, and finishing it lets go of the kept read. So the act comes after it, or a file would be told twice. The case of #469 for a cut commit holds this.
- F8. `apps/desktop/src/daemon/merge-ask.ts`: both merges Owlery asks of GitHub for a work item, the watch's and the press's, go through one module, in the worktree's turn. A commit of the daemon's takes the same turn, so the telling comes before that module's act and not inside it.
- F9. `wc -l` (executed): `apps/desktop/src/daemon/daemon-pull-request.ts` 970, `apps/desktop/src/daemon/daemon-chain-run.ts` 943, `apps/desktop/test/chain-pull-request.test.ts` 993, `apps/desktop/test/chain-run-files-live.test.ts` 256. The limit is 1,000. The two sources take a call each and no judgment, and the cases of T7 to T9 stand in a file other than `apps/desktop/test/chain-pull-request.test.ts`.
- F10. `apps/desktop/test/chain-pull-request.test.ts`, the case of a mark whose commit also carries a heavy decision: a commit that adds a decision to the record after a cleared inspection has the chain run the inspection and the pull request stage again. So after T7 the person has the way on they have today for a lapsed inspection, "New inspection", and T7 needs no new control. Before a pull request is merged this costs one more inspection, and only for a work item with a cut stage that no run of the chain followed.
- F11. `apps/desktop/src/daemon/run-files-kept.ts`: a reader takes a kept file by its form number and by the fields it knows, and ignores a field more. So one optional field needs no new form number, and a kept read of the build of #469 stays readable. A new number would drop what a stage left that the update itself cut, since an update ends the daemon.
- F12. `apps/desktop/src/daemon/env-files.ts` and `apps/desktop/src/daemon/commit-reads.ts`: the `.env` read before a stage is the head and a SHA-256 of each file, and holds no value of one. The kept read already holds such hashes of `.claude/settings.json` and is written for the user alone, so `env` adds a hash and no secret.
- F13. `apps/desktop/src/daemon/stage-outcome.ts`: a failed stage's mark is committed alone under a subject that the reader of Owlery's own commits knows. A build checks the commits of its phase through that reader, so the act's commit bears the same subject (H2).
- F14. `agentory/config.json`, `Check inputs`: *Scope* item 4 changes paths of the `screenshots` entry, so the screenshot run is owed. The scene of `apps/desktop/test/screenshots-app.ts` holds a stage with `runFiles` and none with `runFilesChanged`, so no committed shot is expected to change.
- F15. #469's records, `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/` at the commit the design names: its frame lists the kept read of the `.env` files as a part beyond its issue, and its run on the real path passed in about 3 minutes, by its `gaps.md`.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Carry the names over each stage that writes nothing, and hold the merge while they stand, which fixes the symptom alone | A chain that rests at the end of its route after a round and an inspection has no stage left that writes. The merge is then held for good and nothing ever tells why the files matter | It leaves the producer, F1, as it is: the telling still waits for a stage that may not come. |
| Tell it at the next stage of any kind, inside the stage | A chain that rests on the usage limit, on a parked question or at the end of its route lists no stage, and a gate and a pull request stage are listed by other code | It needs a caller for each kind of stage, and it still misses the rests. |
| Tell it at the daemon's start alone, before the chain's start | The worktree can take no commit then, a git the last daemon left holds the index, or the stage's own cut commit holds the decision already (F7) | The chain's turn has all three behind it. It would be one more caller and not one in place of another. |
| Hold the merge and write no decision until the chain runs | A work item that rests at the end of its route offers no start of its chain, so a kept read that a build of #469 passed over (T14) would hold the merge with no way on | Telling it at the merge moves the head, and "New inspection" is then the way on (F10). |
| Keep `runFilesChanged` and its words beside the decision | Nothing would ever set the field, since every stage starts after the telling | A field nobody writes is a second statement of what the decision says. |
| Let a press of "Merge" go out, since it is the person's own merge | The person merges a branch whose file runs on every checkout, and the daemon knew and said nothing | The issue asks that no merge Owlery makes goes out. The press is refused once, with the reason, and never again for the same files. |
| A new form number for the kept read | The update that brings this build ends the daemon during a build, and the new build refuses the read the old one kept | F11. |
| Read the files again from the head and the branch's diff, with no kept read | A file git ignores, such as `.vscode/tasks.json` in many repositories, stands in no diff | The kept read is the only witness of what stood before the stage. |
