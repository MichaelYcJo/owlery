# Review round 2: 1796339493-a-person-cannot-run-a-workflow-of-their-own

```iadd
target: 084abf4a, fixes db934e0e..084abf4a
```

This is a verifying round. It read the fix diff `db934e0e..084abf4a` in a clone of its own: `4d3219b4`, `6337d376`, `379f223e` and `084abf4a`. The range holds no merge of the base. The round also read `routing.md`, the frame, `gaps.md`, `changelog.md`, the three phase records and round 1 at the target.

The round carried these facts from round 1 and did not establish them again: the runs of the eight test files round 1 ran at `bad6558a`, and the phase records' runs on the real path. The round opened again each coordinate round 1's finding names: `apps/desktop/src/daemon/main.ts:101`, which gives the daemon one `rulesDir`, `<run folder>/roles`; `apps/desktop/src/daemon/chain-command-stages.ts:62-91`, where the chain command writes into a folder of the work item's own; and `apps/desktop/src/daemon/adapters/claude.ts:541-550`. Every verdict below is this round's own.

## Findings

None. The fix diff holds no defect this round found, and the one finding of round 1 is confirmed below.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: two launches of one role and stage under two workflows now write two rules files, so each session reads its own stage's documents (acceptance row 8, and rows 1 and 4 through the Claude adapter). The close claimed that `launchOf` names the file by `sessionRulesFileName(role, text)`. `apps/desktop/src/daemon/adapters/claude.ts:545-548` does that: it composes the text first, then names the file by the pair and the first sixteen hex digits of the text's SHA-256 (`apps/desktop/src/daemon/adapters/claude-roles.ts:64-66`), then writes it whole. Equal texts share one file. Different texts never do.

The round read the close's `answer:` as a claim, against each list `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* owes:

- The fix replaces how the file is named, so the round listed what the old name handled. The old name gave one file per pair, it was the name the chain command's pane rules use, and the cases read it by that name. The new name keeps one file per pair and text. The chain command keeps `rulesFileName` in its own folder per work item (`chain-command-stages.ts:88`), and its docstring now says so (`claude-roles.ts:52`). Each case that read the old name now reads the new one: `test/claude-role-launch.test.ts:128`, `:134`, `:150`, `:225`, `:256`, `:271` and `test/role-bundle-app.test.ts:168`.
- The class, listed by the writers and readers of a file under `rulesDir`. `git grep -n -E "rulesFileName|sessionRulesFileName|rulesDir|\"roles\"|roles/|-round\.md|append-system-prompt-file"` over `apps/desktop/src`, `apps/desktop/test`, `apps/desktop/scripts`, `scripts`, `docs` and `README.md` at the target found one writer, `claude.ts#launchOf`. No code reads a file of that folder by name. `test/claude-launch.test.ts:40` and `:64` pass `/run/roles/proofer-round.md` to `claudeArgs` as a value and name no file the adapter writes. `test/role-session.test.ts` names only the folder. This matches the close's account. The search is a sample by wording, and a statement of the name in other words would escape it.
- The defect is a race between two launches, so the round read whether the case opens the window. In the case at `test/claude-role-launch.test.ts:283-304`, each script CLI waits a second before it copies the file it was handed. Both launches start under one `Promise.all`, so the second write lands before either copy. The round removed the text from the name in its clone (`sessionRulesFileName(role, "")` at `claude.ts:547`) and ran the case. It failed at `test/claude-role-launch.test.ts:296`, the line that compares the two handed paths. With the clone restored, the case passed. The case therefore fails on the guard it names.
- Mutation survivors. The close says the one survivor, SHA-1 in place of SHA-256, is now held by the case that pins the digest of `a` (`test/claude-role-launch.test.ts:306-312`). The round read that case and found it pins `proofer-round-ca978112ca1bbdca.md`, which is the first sixteen hex digits of the SHA-256 of `a`. The round did not run the mutation again.
- The finding's block holds no `recurs:` line, so no list of paths into and out of the unit is owed.

Executed: the three unit files and the built-app file under `## Probes` passed at the target.

What matched: `docs/architecture.md:183` now ends by saying that the name holds the role, the stage and a digest of the file's text. The code does that, and the rule's `check:` line names `test/claude-role-launch.test.ts`, which holds it. Read.

What matched: the `## Not done` row the fix pass added to `gaps.md`. It says that nothing prunes `<run folder>/roles`, which now holds one file for each distinct text. That is true at the target: `launchOf` writes and nothing removes. The row states a decision with its grounds, as `## Not done` asks. Pruning is outside every promise of the frame, so it is a follow-up candidate and no finding. Read.

What matched: the records a later step acts on. The fix diff changes no line of `routing.md`, the frame or `changelog.md`. In `gaps.md` it replaces `nothing` under `## Not done` and leaves every row of `## Not verified` as it stood. No sentence of those records is false of the target. Read, by `git diff db934e0e..084abf4a`.

What matched: the new cases against their group. `test/claude-role-launch.test.ts` holds the adapter's launch cases. Before the fix, none of them launched two roles at once or named the file by its text. The two new cases each hold something the group did not hold. Read.

Two notes that are no finding. First, the fix pass edited `docs/architecture.md:183` in the policy root directly, where a work item whose subject is code states a changed rule under `frame/design.md` `## Rule changes` for the settle. Its twin `docs/architecture.ko.md:183` still ends at "데몬은 세션을 띄울 때마다 이 파일을 실행 폴더에 씁니다." The Korean sentence is still true and the documents check passes, since the paragraph is one line in both files, so no reader acts wrongly on it. The settle will not add the clause to the Korean twin unless someone writes it there. Second, the race case adds about a second to the run of `test/claude-role-launch.test.ts`, 1,122 ms in the round's run, well under the layer's budget of 60 s a file.

One subject: `apps/desktop/src/daemon/daemon.ts` stands at 848 lines past the guide of 800, as at round 1. The fix diff does not touch it, and its growth over the merge base is the one `workflowReader` it builds and hands to its parts, so it still holds one subject: the daemon's root and its wiring.

The round leaves nothing open. What comes due is the orchestrator's runs on the real path, then its broad run, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, `node scripts/gate.mjs`, over the work item's head. The suite stands `unverified` here: the round ran only the files named under `## Probes` | `gaps.md` *Not verified* | The orchestrator, after the last round, then the inspector's spawn |
| A work item run through the daemon's chain on a real `claude` login under a repository's workflow, with two work items under two workflows at once, each role session carrying its own stage's documents (`frame/questions.md` Q1) | `gaps.md` *Not verified* | The owner, on a build of this branch |
| `apps/desktop/test/role-session.test.ts`, `apps/desktop/test/pane-memory.test.ts` and `apps/desktop/test/pane-first-start.test.ts`, which start a real Claude Code session and skip without their variables | `gaps.md` *Not verified* | The owner, with Q1's run |
| The mutation run of the close, six mutants over `sessionRulesFileName` and two over `claude.ts`, which the round read and did not repeat beyond the one mutant under `## Probes` | `trail/rounds/round-1.md`, the close of finding 1 | The fix pass's own record; the inspector, where it weighs the close |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/claude-role-launch.test.ts test/claude-roles.test.ts test/claude-launch.test.ts` in apps/desktop of the round's clone at the target, through the session's runner of heavy commands | 3 files passed, 48 cases. The race case took 1,122 ms |
| The same launcher with `test/claude-role-launch.test.ts -t "two launches of one pair"`, with `claude.ts:547` changed in the clone to `sessionRulesFileName(role, "")`, then the file restored with `git checkout` | 1 case failed, 32 skipped. The failure was at `test/claude-role-launch.test.ts:296`, the two handed paths being equal |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-app.test.ts` in apps/desktop of the round's clone at the target, through the runner of heavy commands | 1 file passed, 5 cases, among them the built daemon's launch of a role with its rules file at `test/role-bundle-app.test.ts:168` |
| `git grep -n -E "rulesFileName\|sessionRulesFileName\|rulesDir\|\"roles\"\|roles/\|-round\.md\|append-system-prompt-file" -- apps/desktop/src apps/desktop/test apps/desktop/scripts scripts docs README.md apps/desktop/package.json` in the round's clone at the target | One writer of a file under `rulesDir`, `claude.ts#launchOf`, and no reader of such a file by name |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` at the target | `apps/desktop/src/daemon/daemon.ts: 848 lines, past the guide of 800, and 841 at the merge base with origin/release/v0.4.0.` |
