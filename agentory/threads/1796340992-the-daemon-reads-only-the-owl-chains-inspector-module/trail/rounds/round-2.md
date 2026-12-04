# Review round 2: 1796340992-the-daemon-reads-only-the-owl-chains-inspector-module

```iadd
target: d980ad0b, fixes 4885b564..d980ad0b
```

This is a verifying round. It reads the diff of the last fixes, `git diff 4885b564 d980ad0b`: the orchestrator's fold `be0bc810` of `frame/design.md`, the fix pass `9e7cc7c0` of `apps/desktop/test/chain-command-stages.test.ts` and `apps/desktop/src/shared/protocol-ledger.ts`, and the closes `1d470da1` and `d980ad0b`, which also change `gaps.md` `## Not done`. The range holds no merge of the base (`git log --merges 4885b564..d980ad0b` printed none). It then reads the records a later step acts on at `d980ad0b`, each to its end: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md`.

Carried from round 1, and not re-established: its confirmations of H1 to H7, of *Scope* item 1's placement, of the merges `f9a1a480` and `4885b564` apart from finding 1, and of the phase 2 choices it read. Those units stand outside the fix diff, and no line of them changed. Its coordinates of `LedgerEntry.given` and of `HeadlessSession.given` were opened again at `d980ad0b`. Round 1's row of `## Not judged` on #347's `check:` lines is answered by the orchestrator in finding 2's close: those lines stand in #347's merged frame, and the settle reads them. This round does not raise it again.

## Findings

### 1. The rewritten comment of `LedgerEntry.given` leaves a document of a repository's own inspector module out of the kinds it names

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-ledger.ts:57`
evidence: executed `git diff 4885b564 d980ad0b -- apps/desktop/src/shared/protocol-ledger.ts`, `git grep -n -F "own workflow folder" -- apps docs` (one line, `apps/desktop/src/shared/protocol-ledger.ts:57`), `git grep -n -F "own workflow or inspector module" -- apps docs` (three lines: `apps/desktop/src/daemon/adapters/claude-roles.ts:9`, `apps/desktop/src/daemon/daemon-role-sessions.ts:140`, `apps/desktop/src/daemon/workflow.ts:76`), `grep -n "workflow folder" agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/frame/design.md` (no line); read `apps/desktop/src/daemon/daemon-role-sessions.ts:520`, `apps/desktop/src/daemon/workflow-repository.ts:40`, `apps/desktop/src/daemon/inspector-repository.ts:38`, `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/frame/design.md:126`
reopens: round-1#3
```

Why it matters: the close of round 1's finding 3 holds for the bundle's documents and for the template, and not for a module's documents. The fix pass claimed: "The round's paste-ready text also names 'inspector module' documents; the frame's name for that folder is the repository's own workflow folder, so the comment says that." The frame and the code both say otherwise. `frame/design.md:126` names the folder of a module's `./` documents "the module's own folder `agentory/inspectors/<name>/`", and no line of the frame says "workflow folder". The code keeps the two folders apart: `workflow-repository.ts:40#workflowFolderOf` gives `agentory/workflows/<name>`, and `inspector-repository.ts:38#inspectorFolderOf` gives `agentory/inspectors/<name>`.

`protocol-ledger.ts:57` now names three kinds of entry in `given.documents`: a document of the role bundle, a document of "a repository's own workflow folder", and the record template. Under a repository's module, `daemon-role-sessions.ts:520` writes the stage's documents, and a module's `./guide.md` stands there as `agentory/inspectors/m/guide.md`. That path is none of the three kinds. The defect is the same one round 1's finding 3 named: the comment is the field's contract, and an agent that writes the next reader of `given.documents` from it resolves an entry outside `agentory/workflows/` in the bundle and fails on each document of a module. The comment beside it, `daemon-role-sessions.ts:140#HeadlessSession.given`, already says "a document of the repository's own workflow or inspector module", as do `workflow.ts:76` and `claude-roles.ts:9`. The two comments of one field's value now disagree.

The search for the wording printed one place, the line below. It is a sample by wording under contract rules 12 and 19, so a statement of the same fact in other words could escape it. The three sibling comments it found already hold.

The line stands under `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` selects, so the fix owes a screenshot run again. Where the orchestrator weighs that cost above the fix's, the fix pass closes this finding `deferred` to an Owlery issue that names the line below.

```ts
  /** The agent's definition and the documents the stage's launch carried after the ones every role is given, as the workflow the daemon loaded gave the stage: a document of the role bundle by its path in the bundle, a document of a repository's own workflow or inspector module by its path from the repository's top, and, last, the record template where the stage carries one (`daemon/workflow.ts#Stage.template`). Null for a broad gate, for a session begun where no workflow was loaded, and in a line written before entries named it. */
  given?: { agent: string; documents: string[] } | null;
```

```iadd
verdict: fixed d2395d74
answer: Took the round's paste-ready text: the comment of `apps/desktop/src/shared/protocol-ledger.ts#LedgerEntry.given` now names "a document of a repository's own workflow or inspector module by its path from the repository's top", as `daemon-role-sessions.ts:140`, `workflow.ts:76` and `claude-roles.ts:9` say it. The round-1 close's claim that the frame calls that folder the workflow folder was wrong, as the finding says: `frame/design.md:126` calls it the module's own folder. `git grep -n -F "own workflow folder" -- apps` printed none after the edit (exit 1), so no other comment says it. The path is one the `screenshots` entry of `Check inputs` selects, so the screenshot run was taken once: `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots sh heavy.sh pnpm run screenshots` in `apps/desktop` exited 0 (1 file, `test/screenshots.test.ts`, passed). This work item commits no shot. `pnpm run typecheck` exited 0. The files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/shared/protocol-ledger.ts` names, `test/citations.test.ts` and `test/file-sizes.test.ts`, passed under `test-in-electron.mjs` (2 files, 24 cases); the script stands at `apps/desktop/scripts/tests-reading.mjs`, and `scripts/tests-reading.mjs` from the top does not exist. The change is a comment, so no case is written and none was seen red.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `9e7cc7c0` restores #699's case at `apps/desktop/test/chain-command-stages.test.ts:101`, after the case that ends at line 99 and before "names in a stage's prompt the worktree it is run in", where round 1 placed it. Its 13 lines match `git show e41fc2aa:apps/desktop/test/chain-command-stages.test.ts` line for line: a `diff` of the case's lines from both commits exited 0. Executed. `git grep -n "hands a stage on the nearest end" HEAD -- apps/desktop/test`, round 1's evidence, now prints the one line at `:101`. Executed. Every name the case uses is imported at the file's head (`STAGE_MODELS_FILE`, `STAGE_RANGES_FILE`, `proofs`, `givenRound`). Read. The file holds 705 lines, under the guide of 800. Executed with `wc -l`. The restored case passes at `d980ad0b` in the run under *Probes*. Executed. It is #699's case as cleared at `e41fc2aa`, so it owes no `seen red` of its own.

```iadd
confirms: round-1#2
```
What holds: `be0bc810` writes H8's *Handover* cell (`frame/design.md:99`) and the four `check:` lines (`:127`, `:132`, `:187`, `:192`) as round 1's paste-ready text gives them, each naming `apps/desktop/test/chain-command-workflows.test.ts` in place of `chain-command-stages.test.ts`. Read through `git diff 4885b564 d980ad0b`. `git grep -n "check:.*chain-command-stages" -- agentory/threads` no longer prints a line of this work item's frame. Executed. `grep -n "inspectors/\|TEMPLATE_SAYS\|#348\|inspector: m" apps/desktop/test/chain-command-stages.test.ts` prints no line, so the case `9e7cc7c0` restored brings no #348 case back into the file the lines left. Executed. The file the lines now name holds both of #348's chain command cases, the module's launch at `apps/desktop/test/chain-command-workflows.test.ts:106` and the stops of a changed module at `:134`. Read. `agentic rules --check` exited 0 and printed "all 306 check lines in 15 rule files hold". Executed.

What matched: the close `d980ad0b` replaces the prose of `gaps.md` `## Not done` with "Nothing.". That prose was the build's reason for leaving the comment of `LedgerEntry.given`, a decision and not a row of `## Not verified`, and the fix pass took the edit up, so no row of `## Not verified` left. The table of `## Not verified` is unchanged by the range. Read through `git diff 4885b564 d980ad0b`.

What matched: the records a later step acts on, read at `d980ad0b` to their end. `routing.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` `## Not verified` and `changelog.md` are as round 1 read them, and the range changes none of them but the frame lines above and `gaps.md` `## Not done`. Nothing in them is contradicted by the fix diff. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` grew by one line from the merge base, 861 to 862 lines, and the line is the wiring of `inspectorUnchanged` into the chain's run (`daemon.ts:569`). The file still builds each of the daemon's subjects and hands each the acts of the others, which is one subject. The fix range does not touch the file.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The screenshot run that round 1's close of finding 3 says `9e7cc7c0` owed and took: this round did not run it again, since the change is a comment and draws nothing | `agentory/threads/1796340992-the-daemon-reads-only-the-owl-chains-inspector-module/trail/rounds/round-1.md`, the close of finding 3 | The orchestrator |
| The run on the real path of the daemon's chain under a repository's module, on a real `claude` login | `frame/questions.md` Q1, `gaps.md` `## Not verified` | The owner |
| The whole suite, the repository-wide lint and the typecheck, at the head the inspection reads; this round ran two files only | `gaps.md` `## Not verified` | The orchestrator, at its broad run once the rounds settle |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0`, from the repository's top | exited 0 and named one file: `apps/desktop/src/daemon/daemon.ts`, 862 lines, past the guide of 800, and 861 at the merge base |
| `agentic rules --check` | exited 0: "all 306 check lines in 15 rule files hold" |
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/chain-command-stages.test.ts test/chain-command-workflows.test.ts`, in `apps/desktop` | exited 0 at `d980ad0b`: 2 files and 37 cases passed, in 25.5 s, the restored case "hands a stage on the nearest end of the person's range ..." among them |
