# Phase 1: 1797396192-daemon-root-wiring

## What this phase found

**The frame holds, as its correction row corrects it, and the build places no hold of #74.** At the phase's start `git fetch origin` ran, and `git log HEAD..origin/release/v0.9.0` printed nothing: the release branch stood at `3ed0c3483`, the branch's base. So the release branch held no merge of #74, and the phase merged nothing. *Scope* item 6 and the `usageHold` of H2 and H3 wait for the first merge of the release branch that holds #74, as the correction row of `frame/plan.md` *Judgments of the run* states.

**Row 10 of `frame/plan.md` *Alternatives considered*, taken: one object, and the uses written out.** Each builder takes one argument, `daemon-parts.ts#Wiring`. It holds the options, the record, the one reader of a work item's workflow, the shared state, and the root's own uses `isClosed`, `queueChange` and `commitBounds`. Each builder writes out the uses of each construction as the root wrote them at `3ed0c3483`. An arrow that reached `this.<name>` of a part now reaches `parts.<name>`, and one that reached the shared state reaches `root.<name>`. No shared object of uses is spread into a construction. Grounds: a round can then read each construction against the base line by line, and G4 says a subject reads only the members its interface names, so the spelling changes nothing it reads. Judged against `frame/design.md` *Scope* items 1 and 2, and G4. The one difference of spelling is that `isClosed`, `queueChange` and `commitBounds` are each one arrow the root builds once, handed to every construction, where the base wrote a new arrow at each construction. Each such arrow calls the same member of the root.

**Row 11, taken: the shared state stays in fields of the root, and the reader and the pane records stand where the base had them.** Each map, set and promise of the shared state stays a field of `Daemon` with its comment, and the root hands a reference to each in `Wiring`. So `headless`, `changing`, `branchReads` and `startRequest` stand on the instance as H1 asks, and `changing` stays the field `queueChange` writes. The root builds `workflowOf` once, before the first builder, and hands it in `Wiring`, so the five constructions that take it share one reader. The pane records are still built inside the resume's construction, in `daemon-wiring-sessions.ts`. Judged against `frame/design.md` H1 and G5.

**The line comments' `startChain` use reaches the chain's start through the record, and not through the root's public method.** At `3ed0c3483` the construction handed `(id, byPerson) => this.startChain(id, byPerson)`, and `Daemon.startChain` is one line, `return this.chainStart.startChain(workItemId, byPerson)`. The builder hands `(id, byPerson) => parts.chainStart.startChain(id, byPerson)`, which makes the same call without the root's one-line forward. Grounds: *Scope* item 1 names `isClosed`, `queueChange` and `commitBounds` as the root's uses a builder is handed, and no case replaces `startChain` on a daemon (`git grep -n "spyOn(daemon"` over `apps/desktop/test` printed nothing). Judged against `frame/design.md` *Scope* items 1 and 3, and H1. The round reads it.

**The record is made empty and typed as whole, as the root's fields were.** The root holds it as `{} as DaemonParts`, and the builders fill it in H3's order. The typecheck sees no read of a part before its builder has run, as it saw no read of a field before its assignment in the base's constructor. Row 1 of *Alternatives considered* names the same limit. Five parts had no comment on their field at `3ed0c3483` (`store`, `lastLook`, `stageModels`, `stageRanges`, `lineComments`), and they carry none in the record.

**The builders hold the base's constructions unchanged.** The bodies of the builders were made from lines 310 to 724 of `apps/desktop/src/daemon/daemon.ts` at `3ed0c3483` by one fixed substitution. The check reversed that substitution over the eight bodies in H3's order and compared the result with those lines, and `diff` printed nothing and exited 0, over 415 lines on each side. The record's 43 members and the builders' 43 assignments read in H2's order, and the 43 fields the root's diff removes are those 43 names. Each of the 38 descriptions in the record is the text of its field's comment at `3ed0c3483`, compared by `diff` with exit 0.

**The census of the old spelling.** The move renames each part's place from a field of the root to a member of the record. So the census is this command, and it printed nothing and exited 1:

```
git grep -nE "this\.(store|accounts|accountsSubject|ledger|outcomes|chainStart|lastLook|fetches|stageModels|stageRanges|comments|machine|ready|times|turns|panes|resume|conversations|roleSessions|record|route|word|workItems|archive|drafts|repositories|adoptions|sharedGitHub|creation|releases|reads|diffs|lineComments|handGit|pullRequest|mergePullRequest|openPullRequest|chainStage|gate|prerequisites|chainRun|handlers|clientsSubject)\b" -- apps/desktop/src/daemon/daemon.ts apps/desktop/src/daemon/daemon-wiring-*.ts
```

No test file changed. The cases that prove the move are the existing ones the listing names. `node apps/desktop/scripts/tests-reading.mjs` over the phase's twelve changed paths printed 171 test files, 54 of them of the layer `app`, which are every built-app file of `apps/desktop/test`.

**The suites, each run at `3ffa319e7`.** In `apps/desktop`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 117 listed files of the layers logic, process, daemon and pty>` ended with:

```
 Test Files  117 passed (117)
```

In `apps/desktop`, `OWLERY_BACKGROUND=1 pnpm run test:app` ended with the line below. The seven skipped files are those a variable of their own gates (`role-session`, `screenshots`, `pane-session`, `editor-typed`, `editor-measurement`, `launch` and `memory`), which this run does not set.

```
 Test Files  47 passed | 7 skipped (54)
```

`pnpm run typecheck` in `apps/desktop`, and `node scripts/documents-check.mjs` and `node apps/desktop/scripts/citations.mjs` from the repository's top, each exited 0. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `wc -l` counted `daemon.ts` at 510 lines, `daemon-parts.ts` at 186, `daemon-wiring-load.ts` at 62, `daemon-wiring-sessions.ts` at 105, `daemon-wiring-word.ts` at 74, `daemon-wiring-work-items.ts` at 146, `daemon-wiring-changes.ts` at 25, `daemon-wiring-pull-request.ts` at 34, `daemon-wiring-chain.ts` at 64 and `daemon-wiring-clients.ts` at 37. `agentory/config.json` declares no `Fast checks` key, so the phase ran none.

**The typecheck ran, by the repository's policy.** Contract rule 2 counts the typecheck in the broad gate, and `docs/testing.md` *The runs of a work item* has a phase run the project's typecheck once before it hands back, as this phase's *Verified by* cell names. The policy root outranks the plugin's general rule here (`skills/implement/SKILL.md` *1. Read the documents that outrank the code first*), so the phase ran it.

**Two seams the root hands through the builders, each seen red.** Each break ran with `agentic mutate`, which restored the file from its copy, and `git status --porcelain` printed nothing after it. The first takes out the root's call of the Changes tab's builder, `daemon.ts#Daemon`'s `wireChanges(wiring)`, under every case of `apps/desktop/test/daemon-diffs.test.ts`. Every case of that file failed: its answer never came, and the close failed on `Cannot read properties of undefined (reading 'close')`.

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace "    wireChanges(wiring);\n" "" --tests "node scripts/test-in-electron.mjs test/daemon-diffs.test.ts" --cwd <root>/apps/desktop --timeout 900 --out <scratch>/mutants-builder-call
red: the cases failed against the mutation (exit 1) (421.6s)
```

The second hands the builders a `commitBounds` with no limit in place of the root's own (`daemon.ts#Daemon.commitBounds`). It runs under the case of `apps/desktop/test/daemon-word.test.ts` that opens with "ends a commit whose `pre-commit` hook never ends at the daemon's limit". That case failed at its wait for the second try of the hook.

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace "commitBounds: () => this.commitBounds()," "commitBounds: () => ({ limitMs: undefined, ended: this.ending.signal })," --tests "node scripts/test-in-electron.mjs test/daemon-word.test.ts -t 'ends a commit whose'" --cwd <root>/apps/desktop --timeout 900 --out <scratch>/mutants-commit-bounds
red: the cases failed against the mutation (exit 1) (308.6s)
```

`<root>` is the repository's top, and `<scratch>` is the phase's scratch directory. The first command's replaced text ends with a newline, written here as `\n`.
