# Review round 1: 1796339493-a-person-cannot-run-a-workflow-of-their-own

```iadd
target: bad6558a against origin/release/v0.4.0
```

The round read the branch from `6cfd2936` to `bad6558a` in a clone of its own: the frame, `gaps.md`, `changelog.md`, the three phase records, and the code and tests the diff changes. It is the first round, so no fact is carried from an earlier one. Every verdict below is this round's own.

## Findings

### 1. Two role sessions of one pair under two workflows share one rules file, so a session can run with another workflow's documents

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/adapters/claude.ts:547`, `apps/desktop/src/daemon/adapters/claude-roles.ts:52-54`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in apps/desktop of the round's clone (the probe of `## Probes`); read `apps/desktop/src/daemon/adapters/claude.ts:539-550`, `apps/desktop/src/daemon/adapters/claude.ts:118`, `apps/desktop/src/daemon/adapters/claude-roles.ts:52-54`, `apps/desktop/src/daemon/main.ts:101`
```

Why it matters: acceptance row 8 promises that work items of one repository that name different workflows run at the same time, "each stage from its own". Acceptance rows 1 and 4 promise that a role session's launch carries the documents its workflow's stage names, and that the stage's ledger entry names them. Through the Claude adapter neither holds when two launches of one pair overlap.

The grounds:

- `apps/desktop/src/daemon/adapters/claude.ts:547` writes every launch's rules file to `join(rulesDir, rulesFileName(role))`. `apps/desktop/src/daemon/adapters/claude-roles.ts:52-54` names that file by the pair alone, as `<role>-<stage>.md`. `apps/desktop/src/daemon/main.ts:101` gives the adapter one `rulesDir` for the whole daemon, `<run folder>/roles`. So every proofer's round, in every work item and every repository, writes and reads one file.
- The session reads the file only when the CLI starts. `apps/desktop/src/daemon/adapters/claude.ts:118` hands the path as `--append-system-prompt-file`, and `start` awaits `located()` between `launchOf` and the spawn. A second launch of the same pair in that window, or before the first CLI has read its file, replaces the text.
- Before this work every launch wrote the same Owl Chain text, so the shared name was harmless. Under this work two stages of one pair can hold different documents, a repository's own text among them, so the last writer's text reaches both sessions. A repository's own document can then reach a session of another repository.
- The ledger entry still names what the session's own stage gave (`apps/desktop/src/daemon/daemon-role-sessions.ts`, `given`), so it names documents the session never received.
- The cases of row 8 in `apps/desktop/test/chain-workflow.test.ts` run through the fake adapter, which receives the stage and writes no rules file. They cannot fail on this.

The probe started two proofer launches at once on one adapter: one given the round stage of a repository's workflow `mine`, whose only document is `./guide.md`, and one given no stage, which reads the Owl Chain. Both CLIs were handed the same path, `run/roles/proofer-round.md`. The launch of `mine` read the Owl Chain's rules, with `skills/code-review/SKILL.md`, and not the guide.

The chain command is not affected: `apps/desktop/src/daemon/chain-command-stages.ts:88` writes the pane's rules file into a folder of the work item's own (`stageFolder`).

The fix names a role session's rules file by the text it holds as well as by the pair. Equal texts then share one file, which the whole-file write (`whole-file.ts#writeWholeFile`, a write to a partial file and a rename) keeps safe. Different texts never share a file. A second function keeps `rulesFileName` as it is for the chain command and for `test/claude-roles.test.ts:24`, which maps `ROLE_STAGES` through it and would pass the index as a second argument.

```ts
// apps/desktop/src/daemon/adapters/claude-roles.ts
import { createHash } from "node:crypto";

/**
 * The name of a role session's rules file in the daemon's folder of them:
 * the pair's name and a digest of the text the file holds. Two launches of
 * one pair whose stages differ, as two work items under two workflows start
 * them at once, write two files, so no session reads a text another launch
 * wrote. One text is one file.
 */
export function sessionRulesFileName(role: RoleStage, text: string): string {
  return `${role.role}-${role.stage}-${createHash("sha256").update(text).digest("hex").slice(0, 16)}.md`;
}

// apps/desktop/src/daemon/adapters/claude.ts, in launchOf
    const text = rulesText(bundleDir, stage);
    mkdirSync(rulesDir, { recursive: true, mode: 0o700 });
    const rulesFile = join(rulesDir, sessionRulesFileName(role, text));
    writeWholeFile(rulesFile, text);
```

The fix assumes no new precondition at the file system: the folder and the file keep the modes `0o700` and `0o600`, and the path stays inside `rulesDir`. The folder then holds one file per distinct text. Whether the daemon prunes old files, for example at its start, is the fix pass's choice.

`git grep -n -E "rulesFileName|roles/|-round\.md" bad6558a -- apps/desktop/src apps/desktop/test docs README.md` printed the statements the fix reaches. The fix pass owes each of them. The search is a sample by wording, under contract rules 12 and 19, and a statement of the file's name in other words escapes it.

- `apps/desktop/test/claude-role-launch.test.ts:122`, `:128`, `:219`, `:250` and `:265` read `rulesDir/proofer-round.md`, and `:128` expects the folder to hold that one name.
- `apps/desktop/test/role-bundle-app.test.ts:168` reads `<run folder>/roles/proofer-round.md`.
- `apps/desktop/test/claude-launch.test.ts:40` and `:64` pass `/run/roles/proofer-round.md` to `claudeArgs` as a value. They name no file the adapter writes and can stay.
- The docstring of `launchOf` at `apps/desktop/src/daemon/adapters/claude.ts:520-539` says the file is written whole "so a session that starts meanwhile never reads half of one", which stays true.

The regression test belongs in `apps/desktop/test/claude-role-launch.test.ts`: two launches of one pair at once under two stages, each CLI copying the file it was handed, and each copy holding its own stage's documents. The probe of `## Probes` is that case.

```iadd
verdict: fixed 6337d376
location: `apps/desktop/src/daemon/adapters/claude-roles.ts:52-66`, `apps/desktop/src/daemon/adapters/claude.ts:547`, `apps/desktop/test/claude-role-launch.test.ts:283-312`, `apps/desktop/test/role-bundle-app.test.ts:168`, `docs/architecture.md:183`
answer: The finding held and the paste-ready fix applied, with one change of its own words: the digest names the pair and the first sixteen hex digits of the text's SHA-256 (`claude-roles.ts#sessionRulesFileName`), `launchOf` writes the file under that name, and `rulesFileName` stays for the chain command's folder of the work item (`chain-command-stages.ts:88`) and `test/claude-roles.test.ts:24`, with its docstring now naming that folder. The regression case is `test/claude-role-launch.test.ts` "gives two launches of one pair at once, under two stages": two adapters on one `rulesDir`, one launch given a repository's stage whose one document is `./guide.md` and one given none, each CLI waiting a second after it starts so the other launch has written before this one copies the file it was handed. Before the fix it was red at 4d3219b4's parent (the tree of db934e0e plus the case) on `expect(handed(own.folder)).not.toBe(handed(bundled.folder))`, the line that both CLIs were handed one path, and green after. The class, listed by the writers of a file under `rulesDir`: `git grep -n -E "rulesFileName|rulesDir|roles/|-round\.md" -- apps/desktop/src apps/desktop/test docs` found one writer, `claude.ts#launchOf`, whose `rulesDir` `main.ts:101` sets to `<run folder>/roles`, and no other code writes or names a file of that folder; the chain command writes into `stageFolder` of the work item, not into `rulesDir`, so it stays. The cases that named the old file are updated: `test/claude-role-launch.test.ts` (five places, now by `sessionRulesFileName` or by the path the CLI was handed) and `test/role-bundle-app.test.ts:168`; `test/claude-launch.test.ts:40` and `:64` pass the path as a value to `claudeArgs` and stay. `docs/architecture.md:183` says the name holds the digest, which is a change a person who reads the folder sees, and the case pins the name's form to a known digest (`proofer-round-ca978112ca1bbdca.md` for the text `a`). The file's write is `writeWholeFile`, and the folder and file keep `0o700` and `0o600`, held by the same case. The window the case opens: the CLI of each launch holds its read for a second, so the second launch's write lands before the first read; it fails only on the shared name, since two texts in one file is what it compares. Two files of one text are one file, so launches of one workflow at once rewrite the same bytes into one file, which `writeWholeFile`'s rename keeps whole. Mutation: `agentic mutate` over `claude-roles.ts#sessionRulesFileName` with six mutants, the pair's role dropped, its stage dropped, the slice cut to 15 digits, the text left out of the digest, SHA-1 for SHA-256 and base64url for hex, left one survivor, SHA-1, which no case then pinned; the case now pins the digest of `a`, and the rerun of five mutants was red for each. Over `claude.ts` two mutants, the text left out of the name and a re-read of the bundle's stage for the file's text, were red. The narrow set is the 28 files `node apps/desktop/scripts/tests-reading.mjs` lists for the changed paths: 25 passed, 3 skipped (`pane-first-start`, `pane-memory`, `role-session`, which need a real `claude` login and are in `gaps.md` as the owner's), `pnpm run typecheck` exit 0. No phase record sentence is made false of HEAD: phase 2's record states the rules file under its old name as of its own commit. The read of the range: `agentic range agentory/threads/1796339493-a-person-cannot-run-a-workflow-of-their-own --from bad6558a --out <scratch>/range.md --fix-pass` at 6337d376 printed `range: bad6558ab9fb89f7588edd8d11abb52f47d6baad..6337d376e6e0117b824da4c8829d09cafa92e901`, `wrote: .../range.md, 749 lines`, `bound: 40 lines, printed hunks cut at it: 3`; I read every hunk of `claude-roles.ts`, `claude.ts`, `claude-role-launch.test.ts`, `role-bundle-app.test.ts` and `docs/architecture.md` and `gaps.md` and `changelog.md` whole, the lines 124 to 749, and not the lines 1 to 123, which are the round record's own hunk, and I did not open which three hunks the bound cut, so a line they left out is unread. `gaps.md` `## Not done` now holds one row: nothing prunes the folder, so it holds a file for each distinct text, which a prune unit the frame does not name would answer.
```

## Confirmations

What matched: the form of a repository's file (H1, H2, acceptance row 6). `apps/desktop/src/daemon/workflow-repository.ts:86-93` and `apps/desktop/src/daemon/workflow.ts:199-252` refuse each defect the row lists, naming the file by its path from the repository's top and the key. The file and each `./` document are held to a plain mode and to `REPOSITORY_FILE_BYTES` before their text is read (`apps/desktop/src/daemon/workflow-repository.ts:128-138`). A model is one of `MODEL_CHOICES`, never null. The two rules H2 adds for both sources, the `agent`'s `name:` line and no `..` part, stand once in `workflow.ts`, as the `chosen` row on keeping the Owl Chain's reading asks. Read, and `test/workflow-repository.test.ts` and `test/workflow.test.ts` passed (executed, `## Probes`).

What matched: the choice (H3, acceptance rows 3 and 5). `apps/desktop/src/daemon/workflow-choice.ts:52-70` takes the one row, then the key, then `owl-chain`, and refuses a row written twice, empty or outside `[a-z0-9]+(-[a-z0-9]+)*`, and a key that is no string, empty or outside the grammar. A `config.json` that holds no JSON object holds no key, through `records-place.ts#configFrom`. Read.

What matched: the read at one commit (H4, acceptance rows 4 and 9). `workItemWorkflow` reads the row, the key, `git ls-tree` and each blob at the head it is given, and a launch in the daemon reads them at the worktree's head in `daemon-chain-stage.ts#ChainStageSubject.launchReads`, once per launch. The session keeps the `Stage` it was given (`daemon-role-sessions.ts`, `HeadlessSession.stage`). Read.

What matched: the refusal's two ends (H5, acceptance rows 5 and 7). In the daemon a `WorkflowRefusal` or a `ModelsRowRefusal` becomes a `StageStopped` with its sentence before any session starts (`apps/desktop/src/daemon/daemon-chain-stage.ts:260-269`). In the chain command `workflowHere` turns a `WorkflowRefusal` into a `Refusal` and lets any other error through (`apps/desktop/src/daemon/chain-command-here.ts:194-202`). `stepHere` reads the workflow before it writes a prompt or a rules file. A committed `owl-chain.json` is refused before the name's own file is looked for (`apps/desktop/src/daemon/workflow-choice.ts:97-106`). Read.

What matched: the grant (acceptance row 13). The adapter takes `tools` from `toolsOf(role)` and the sandbox from `commands` whatever the stage holds (`apps/desktop/src/daemon/adapters/claude.ts:549`), and a stage's `agent` can only be the bundle's definition whose `name:` is the stage's role. Read.

What matched: the verdict (H6, acceptance row 11). `stage-records.ts#recordVerdict` reads the name with `workflowChoiceAt` at `step.commit` and writes it on the `workflow:` line, with `inspector: owl-chain` kept, and `inspectionText` reads both back. Read, and `test/inspection-records.test.ts` passed (executed).

What matched: the changed files in the prompts (H8, acceptance row 15). `workflowChanged` filters `pathsSinceFork(worktree, base.reads, head)`, a three-dot diff, to the workflow's file and folder, and gives null for the Owl Chain and for a choice that does not read. `build-stages.ts#roundStage` and `stage-records.ts#inspectionStage` pass it to both prompts, which serve the daemon and the chain command alike. Read, and `test/chain-prompts.test.ts` and `test/workflow-choice.test.ts` passed (executed).

What matched: the models' rung (acceptance row 12). `models`, `routeModelsHere`, `ChainRunSubject.runRoute` and `RouteSubject.modelsAnsweredOf` each take the work item's workflow, and only `stageModelsNow`, the Settings dialog, keeps the Owl Chain's, as *Scope* item 15 states. Read.

What matched: the row kept (acceptance row 10). `routing-declaration.ts#routeRows` reads the `Workflow` rows by label, and the rewrites touch no row they do not name. Read, and `test/routing-declaration.test.ts` passed (executed).

What matched: `## Removes`. The sentence of `workflow.ts`'s header on loading two files and the clause of `inspection-records.ts`'s header on "the one workflow it loads" are gone from the tree at the target. Read.

What matched: the handovers that later work items stand on. The build changes the meaning of none of H1 to H8, which #348, #349, #756, #768, #352 and #351 cite. The only extra rule the code adds to H2 is that `agent` is a file of `agents/`, which the definition whose `name:` is the role already meets. The fix of finding 1 changes no handover either. Read.

What matched: the phase records' claims of the runs. The new and changed test files of the work item passed at the target in the round's clone: `test/workflow-repository.test.ts`, `test/workflow-choice.test.ts`, `test/workflow.test.ts`, `test/chain-prompts.test.ts`, `test/inspection-records.test.ts`, `test/routing-declaration.test.ts`, `test/claude-role-launch.test.ts` and `test/chain-workflow.test.ts`, 275 cases. Executed. The records' `seen red` and mutation claims were read as claims, and not re-run.

What matched: the new tests against their groups. `test/workflow-choice.test.ts` and `test/workflow-repository.test.ts` cover the two new modules, which no earlier file covers, and the cases added to existing files each hold an acceptance row the file did not hold before. Read, by the names of the cases and the rows they cite.

One subject: `apps/desktop/src/daemon/daemon.ts` grew from 841 to 848 lines past the guide, and the seven lines are the one `workflowReader` it builds and hands to its parts with their docstrings, so the file still holds one subject, the daemon's root and its wiring.

## Not judged

| What | Location | Who answers |
|---|---|---|
| A work item run through the daemon's chain on a real `claude` login under a repository's workflow, with each role session carrying the stage's documents and model, and refused where the file is (`frame/questions.md` Q1) | `gaps.md` *Not verified* | The owner, on a build of this branch, after the fix of finding 1 |
| `apps/desktop/test/role-session.test.ts`, `apps/desktop/test/pane-memory.test.ts` and `apps/desktop/test/pane-first-start.test.ts`, which start a real Claude Code session and skip without their variables | `gaps.md` *Not verified* | The owner, with Q1's run |
| The broad gate, `node scripts/gate.mjs`, over the work item's head. The suite stands `unverified` here: the round ran only the files named under `## Probes` | `gaps.md` *Not verified* | The orchestrator, after the last round, then the inspector's spawn |
| The chain command's run on the real path of phases 1 and 3, which the phase records say the build took with the built chain command | `trail/phases/phase-1.md`, `trail/phases/phase-3.md` | The orchestrator's runs on the real path, which the round did not repeat |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in apps/desktop of the round's clone: two proofer launches at once on one Claude adapter with a script CLI, one given the round stage of a repository's workflow whose one document is `./guide.md`, one given no stage; each CLI waits a second and copies the file `--append-system-prompt-file` names | Both CLIs were handed `run/roles/proofer-round.md`. The copy of the launch under the repository's workflow held the Owl Chain's rules (`skills/code-review/SKILL.md`) and not the guide, and the case failed on that line |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/workflow-repository.test.ts test/workflow-choice.test.ts test/workflow.test.ts test/chain-prompts.test.ts test/inspection-records.test.ts test/routing-declaration.test.ts test/claude-role-launch.test.ts test/chain-workflow.test.ts` in apps/desktop of the round's clone, through the session's runner of heavy commands | 8 files passed, 275 cases |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` at the target | `apps/desktop/src/daemon/daemon.ts: 848 lines, past the guide of 800, and 841 at the merge base with origin/release/v0.4.0.` |
