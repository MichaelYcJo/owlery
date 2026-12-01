# Review round 2: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

```iadd
target: 45b295c5, fixes 3e6fc27d..45b295c5
```

The round reviewed the fix range `3e6fc27d..45b295c5`, which holds `4bdabaef` (the fix of round 1's finding 1, in `apps/desktop/src/daemon/branch-since-base.ts`, `apps/desktop/test/branch-since-base.test.ts` and `apps/desktop/test/daemon-reads-build-commits.test.ts`) and `45b295c5` (the close block of `trail/rounds/round-1.md`). The range holds no merge of the base. It read every record of the work item at `45b295c5` to its end: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, the four phase records and `trail/rounds/round-1.md`. `Commit and pull request language` in `agentory/config.json` is English, so no `pr.<lang>.md` is owed.

Facts carried from round 1 and not re-established: the twelve other `git log` calls of the daemon that round 1's finding lists, which are issue #583's (`gh issue view 583` printed it open, titled "fix: the daemon parses git log's output with the person's own configuration, which log.showSignature breaks"); that `branch-since-base.ts#branchCommits` keeps working under the setting, since it cuts each entry at its first NUL; that the repository has no pull request template and no contribution guide; and that the test files declare no `TARGET`. Re-established: `git log --oneline 932b5e45..origin/release/v0.3.2` printed `5e71528b` and `91e2c352` alone, the two commits round 1 read, so the release branch has not moved since round 1 and no record's statement about it changed.

## Findings

This round opens no finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: claimed in the close, that `branch-since-base.ts#buildCommits` passes `--no-show-signature` after `-z`; `apps/desktop/src/daemon/branch-since-base.ts:217` does, and the comment at `:216` says why. The S8 case at `apps/desktop/test/daemon-reads-build-commits.test.ts:115` expects the new arguments word for word. The stand-in git of the second S10 case at `:137` refuses `"$1" = log` and `"$2" = -z`, and `-z` is still the log's second argument, so it still refuses this log alone. The new case at `apps/desktop/test/branch-since-base.test.ts:440-461` signs one commit of the records and one of code with an ssh key of its own, guards that the setting reached git by holding that git's own log prints `Good "git" signature`, and holds that `buildCommits` gives 1. Executed in the round's clone at `45b295c5`: `node scripts/test-in-electron.mjs test/branch-since-base.test.ts` in `apps/desktop` passed 23 cases. With `"--no-show-signature", ` removed from `:217` by an edit of the clone, the same command failed the new case alone, with "expected +0 to be 1"; the edit was then reverted. `node scripts/test-in-electron.mjs test/daemon-reads-build-commits.test.ts` passed 6 cases. Round 1's `evidence: executed` line was re-run as the probe of `## Probes`: under `-c log.showSignature=true`, the target's arguments give the count 1 and the arguments before the fix give 0. The fix adds an option and replaces no mechanism, the defect is no race, the one mutant was killed, and the finding's block holds no `recurs:` line, so the close owes none of the lists of `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate*. Executed.

What matched: the class of round 1's finding within this unit, the person's git settings that change what this one log prints. The probe ran the target's arguments under `color.ui=always`, `color.diff=always`, `log.decorate=full`, `diff.relative=true`, `core.quotePath=true`, `notes.displayRef=refs/notes/*` with a note on the head, and `log.showRoot=true`, and each gave the two commits with their paths and the count 1. The list is a sample of git's settings, chosen by what shapes a log's output; the daemon-wide class is issue #583's, as the close says. Executed.

What matched: the statements of the log's arguments, listed with `git grep -n -F -- '--no-renames --name-only' 45b295c5` and `git grep -n -F -e '"--no-renames", "--name-only"' 45b295c5`. The code and the S8 case carry the new option. `apps/desktop/measurements/daemon-git.md:99` names the arguments as the measurement of 2026-12-01 ran them, and `frame/design.md:25` names the frame's first reading, each a dated statement that stays. `trail/phases/phase-2.md:11` is the build's account, which no later step acts on. A statement of the arguments in other words escapes this search. Executed.

What matched: the new case, the one new unit of the fix diff, read against its group, the other cases of `branch-since-base.test.ts` *buildCommits*. None of them commits a signed commit or sets a log setting, so it covers a fact they do not. Its key, its allowed signers file and its settings stand in the case's temporary repository and folder, which `repository()` removes. It runs git with the person's global configuration, as every case of the suite does, so a person whose global git sets `gpg.ssh.program` would sign its commits through that program; this machine's global configuration sets no `gpg` key (`git config --global --get-regexp '^(gpg|commit\.gpgsign|log\.)'` printed nothing). Read and executed.

What matched: the records a later step acts on, at `45b295c5`. The fix range changes `trail/rounds/round-1.md` alone among them, by the close block. `changelog.md` states no git setting, and its sentence on the count, "A commit is the records' alone where it changes at least one path …", still holds of the code. `gaps.md` *Not verified* row 1 keeps the broad gate labelled as not run and names the orchestrator. Rows 2 and 3 name the orchestrator and issue #560, unchanged by the fix. The close's claim that the fix owes no screenshot run holds: the fix changes no path the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. It does change `apps/desktop/src/`, which the `test:app` entry selects, and the close says `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0; this round did not run it. `pr.md` and `routing.md` hold no statement the fix contradicts. Read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, run from the worktree's top, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So no file is weighed for its subjects, and no `One subject:` line is owed. Executed.

The comment at `branch-since-base.ts:216` says the option is git 2.10's, older than `--diff-merges`. The round did not open git's release notes for it. The sentence is a comment that only the next editor reads.

This round leaves nothing open. What comes due is the orchestrator's: the run on the real path that `gaps.md` *Not verified* row 2 names, then its broad run of `node scripts/gate.mjs`, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them. The suite stays `unverified` here.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The time of one read where the range after the base holds thousands of commits, carried from round 1 | `apps/desktop/src/daemon/branch-since-base.ts:217`, `apps/desktop/measurements/daemon-git.md` | the orchestrator, beside `gaps.md` *Not verified* row 2 |
| Whether a signature's check breaks each of the daemon's other `git log` calls, carried from round 1 | `apps/desktop/src/daemon/commit-reads.ts` and the other calls round 1's finding lists | issue #583 |
| The broad gate over the work item's tree, the whole suite and the typecheck | `node scripts/gate.mjs` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_signature_parse.mjs <scratch>`: a scratch repository with two ssh-signed commits after its base, one of `agentory/threads/1-item/routing.md` and one of `code.ts`, with the parse loop of `branch-since-base.ts#buildCommits` as it stands at `45b295c5` run over the log of the target's arguments and of the arguments before the fix, under no setting and under each setting the second confirmation names | with no setting, both argument lists gave the count 1. Under `log.showSignature=true`, the target's gave 1 and the arguments before the fix gave 0. Under every other setting, both gave 1 |
| `node scripts/test-in-electron.mjs test/branch-since-base.test.ts` in `apps/desktop` of the round's clone at `45b295c5` | exit 0, 23 cases passed |
| the same, with `"--no-show-signature", ` removed from `branch-since-base.ts:217` of the clone | exit 1: the signed-commit case failed alone, "expected +0 to be 1"; 22 passed. The clone's file was then restored |
| `node scripts/test-in-electron.mjs test/daemon-reads-build-commits.test.ts` in `apps/desktop` of the clone | exit 0, 6 cases passed |
