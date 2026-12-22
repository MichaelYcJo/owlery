# Inspection: 1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back

Each break below was made alone in a depth-2 clone of the branch at the audited commit, in the inspector's scratch folder, and taken back after its run. `<t>` is `node scripts/test-in-electron.mjs`, run in the clone's `apps/desktop`. With no break, `chain-prompts`, `role-bundle-texts`, `records-place-config` and `gate-failure-pass` ended at exit 0 with 86 cases passed.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The line taken out of the block turns its cases red | `trail/phases/phase-1.md` *Claims* | `<t> test/chain-prompts.test.ts test/gate-failure-pass.test.ts` with `checks, ""` out of `heavyRunsLines` | holds: exit 1, 6 cases failed, the block of each of the four prompts among them |
| A changed text for no key turns a case red | `trail/phases/phase-1.md` *Claims* | the same files, with `"x" + ` before that text | holds: exit 1, 6 cases failed |
| A changed text for a value that does not read turns a case red | `trail/phases/phase-1.md` *Claims* | `<t> test/chain-prompts.test.ts` with that text changed | holds: exit 1, at `chain-prompts.test.ts:560` |
| The reader taking the other key turns a case red | `trail/phases/phase-1.md` *Claims* | `<t> test/records-place-config.test.ts` with `fastChecksOf` reading `TESTS_READING_KEY` | holds: exit 1, 2 cases failed |
| White space taken as a command line turns a case red | `trail/phases/phase-1.md` *Claims* | the same file, with the `trim` test out of `commandLineOf` | holds: exit 1, 2 cases failed |
| This repository's key taken out turns a case red | `trail/phases/phase-1.md` *Claims* | the same file, with the `Fast checks` line out of `agentory/config.json` | holds: exit 1, at `records-place-config.test.ts:125` |
| `heavyRunsOf` giving no command turns a case red | `trail/phases/phase-1.md` *Claims* | `<t> test/build-stages.test.ts` with `fast: null` | holds: exit 1, at `build-stages.test.ts:362` |
| Breaks of the rule's answers for another path and for a command that cannot run turn the bundle's case red | `trail/phases/phase-1.md` *Claims* | `<t> test/role-bundle-texts.test.ts`, one run for each break | holds: exit 1 in both, each on the broken sentence |
| Breaks of contract rule 2's clause, of the crafter's two clauses and of the fix pass's sentence turn the bundle's case red | `trail/phases/phase-1.md` *Claims* | the same file, one run for each of the four breaks | holds: exit 1 in each, on the broken file |
| The rule's sentence on the branch's own path was seen red against the skill before the fix | `trail/rounds/round-1.md` finding 1, its close | the same file, with `skills/verify/SKILL.md` as `93d310051` holds it | holds: exit 1, on the sentence "outside the work item's directory" |
| The prompt for line comments without the block turns its case red | `trail/rounds/round-1.md` finding 2, its close | `<t> test/chain-prompts.test.ts` with `...heavyRunsLines(given.runs),` out of `comments-prompt.ts` | holds: exit 1, at `chain-prompts.test.ts:401` |
| Real crafters ran the command, repaired their own path and handed back with exit 0 | `gaps.md` *Not verified*, first closed row | read of the first run's kept `sessions.json` and `log.txt`; the run was not taken again | holds: both prompts end with the command's line, `f187db7d` and `42cdb91b` each change `exports.txt`, and both answers name the command with exit 0 |
| Real crafters named a failure on the frame and left it | `gaps.md` *Not verified*, second closed row | read of the second run's kept `sessions.json` and `log.txt`; the run was not taken again | holds: `ab13bd70` and `6e0004b0` each change `exports.txt`, both answers name exit 1 and the line on `frame/design.md` as the framer's, and only the first commit, the frame's, touches that file |
| `node scripts/documents-check.mjs` exits 0 on the tree in under a second | `trail/phases/phase-1.md`, S7 | `/usr/bin/time -p node scripts/documents-check.mjs` | holds: exit 0, 0.11 s |
| The three sentences of `## Removes` stand nowhere as absolutes | `frame/design.md` *Removes* | `git grep -n -i -E 'repository-wide\|runs either\|nothing broad\|no agent runs\|full suite'` and `git grep -n -i -w -E 'lint\|linter\|whole suite'` outside `agentory/threads/`, a sample | holds: each of the three carries its exception, and no other sentence found states the absolute |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: `config.json` can name the checks, and a crafter of the chain runs them before each hand-back | `records-place.ts#fastChecksOf`, `build-stages.ts#heavyRunsOf`, `chain/prompts.ts#heavyRunsLines`; the bundle's `agents/crafter.md` steps 7 and 9, `skills/implement/fix-pass.md`, `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* | holds |
| *Done when* 2: the frame names the ledger's reading that shows the change acted | `frame/design.md` *The reading that shows the change acted*, and the same in `docs/architecture.md` | holds: the failed entries of the stage `gate` and the records under `trail/gate-failures/`, before and after the commit that names the key |
| The crafter runs it once, after its other runs, in a phase, a fix pass, a pass on line comments and a pass on a failed check; the block names the command, that none is named, or why the key did not read | the four callers of `heavyRunsLines` in `chain/prompts.ts`, `chain/comments-prompt.ts` and `gate-failure-stages.ts` | holds |
| A failure on the branch's path is repaired in the session, a failure on any other path is named and repaired nowhere; the hand-back names the run, and the suite stays `unverified` | `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* | holds: a record of the work item is told apart, since Owlery commits those and refuses a build's commit of one it does not write |
| Nothing gates on the run, and the key is read at the branch's head | `build-stages.ts#heavyRunsOf`, which reads the text at `standing.head`; no other code reads `fastChecksOf` | holds |
| A value names no heavy command and no suite, and changes no file | `docs/architecture.md` *Code runs the order, the orchestrator judges* | holds |
| The alternative, the daemon running the command, is weighed | `frame/design.md` *Scope*, which leaves it out and names where it was weighed | holds |
| This repository's command is timed before it is named | `agentory/config.json`; the row of S7 above | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-1.md` *What the run of S8 needs*, which says S8 is `unverified` and that no build has tried the changed fixture | `gaps.md` holds both runs of S8 as closed rows, taken after that record |

```aicd
target: 414489650da644c3310865dcf9fb1a158c10ad29 against 58655b2facbfb100306e40abaac6e8b103f3cdb4
Verdict: cleared
```
