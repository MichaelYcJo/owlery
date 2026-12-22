# Inspection: 1797902740-a-crafter-opens-the-section-each-step-names

## Claims re-run

Each run below was taken in a shallow clone at the audited commit, in the inspector's scratch directory, with a copy of the worktree's installed dependencies. `<run>` stands for `node scripts/test-in-electron.mjs`, typed in `apps/desktop` of the clone. Every named case passed on the committed files first. Each break was undone before the next, and the clone's status listed nothing at the end.

| Claim | Source | Command | Result |
|---|---|---|---|
| Each of the five quotings of the wait's two commands is red broken on its own | `trail/rounds/round-1.md`, finding 1's close | One pair of quotes removed at a time in `apps/desktop/role-bundle/skills/verify/SKILL.md`, then `<run> test/role-bundle-wait.test.ts` | holds: five breaks, five red, under `/bin/sh` and `/bin/zsh` |
| The wait's commands are red where the exit code of `kill -0` is read, the PID check is gone, the bound is 600, or the exit-code file is not read | `trail/phases/phase-1.md`, the first mutation run | The four breaks, on the commands as HEAD quotes them, then `<run> test/role-bundle-wait.test.ts` | holds: four breaks, four red, each on the count of the wait's sleeps |
| The cases on contract rules 23 and 24 and on the poll are red under their breaks | `trail/phases/phase-1.md`, the second mutation run | Four of its five breaks of `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, then `<run> test/role-bundle-opens.test.ts` | holds: four red, each in the case that names the rule broken |
| The changed expectations are red against the verify skill and the contract of `94dcc75be` | `trail/phases/phase-1.md`, the two `agentic red` runs | Each file as `94dcc75be` holds it, then `<run> test/role-bundle-texts.test.ts` and `<run> test/role-bundle-shared-skills.test.ts`. The bound's sentence was also broken alone, since the first run now fails on a quoted command before it | holds: all red |
| The two stages' documents are held, and a cited heading that is renamed is noticed | `trail/phases/phase-2.md`, the last two mutation runs | The two breaks of `apps/desktop/role-bundle/workflows/owl-chain.json`, then `<run> test/workflow.test.ts`; the two of `apps/desktop/role-bundle/skills/implement/SKILL.md`, then `<run> test/role-bundle-opens.test.ts` | holds: four red |
| The bars on following the implement skill whole and on a claimed whole carry are red with the barred sentence put back | `trail/phases/phase-2.md`, the second block | The sentence put back in the crafter's definition and, apart, in the verify skill, then `<run>` on `test/role-bundle-opens.test.ts` and on `test/role-bundle-shared-skills.test.ts` | holds: both red |
| Phase 2's cases are red against the texts of `ae201d823` | `trail/phases/phase-2.md`, the first block | The three files as `ae201d823` holds them, then `<run>` on `workflow`, `role-bundle-shared-skills` and `role-bundle-opens` | holds: red, the case on the parts each step opens among them |
| Phase 3's cases are red against the texts of `e9a2a524c`, and under breaks of their own sentences | `trail/phases/phase-3.md`, both blocks | The four files as `e9a2a524c` holds them, then five of the breaks, with `<run>` on `role-bundle-opens` and `role-bundle-review` | holds: all red |
| The unquoted wait wrote no PID file and no exit-code file and ran to its bound where the path holds a space | `changelog.md`, the last row of *Process changes* | The two commands as `f39a07b1a` holds them, in a folder whose name holds a space, with a stand-in `sleep`, under `/bin/sh` and `/bin/zsh` | holds: neither file stood, and the wait took 108 sleeps of 5 seconds, which is its bound |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A crafter's definition names, at each step, the section of `skills/implement/SKILL.md` that step opens, and no step opens the file whole | `apps/desktop/role-bundle/agents/crafter.md` *Order of work*, steps 1, 2, 5, 6, 8 and 9; both stages of `apps/desktop/role-bundle/workflows/owl-chain.json` | holds: each part named stands in its file under the words the step gives, and neither stage's launch carries the file |
| Each role's definition has a search print its paths before its lines, and has a file opened at the section the step names | Contract rule 24, which every role's rules file carries | holds: the rule reaches each role through the contract and not through a line of each `agents/` file |
| A crafter waits on its own run with a bound inside the command, and no role's text asks for a poll | `apps/desktop/role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, which step 5 opens; a search of the bundle for `poll` and for words of a repeated check | holds: the one sentence that names a poll forbids it. No run shows the wait inside a role session of the daemon, which `frame/questions.md` Q2 says |
| The role bundle's agent contract keeps a role's shell reads inside its worktree, its clone and its scratch folder | Contract rule 23 | holds |
| For each of the five changes, the work takes it, files it, or leaves it with its grounds | `7682d8a7` in the crafter's steps, `8e22a6c6` in rule 24, `a0f29b16` in the seams and the wait, `a64479f1` in rule 23; `a77887e2` in `frame/design.md` *Scope* | holds: four are taken, and the fifth is left to #1182 with its grounds |
| A release in `taken.json` moves only where every listed commit is weighed | The diff, which does not touch `apps/desktop/role-bundle/taken.json` | holds: no release moves. What is left is for the comment on #1469 |
| The frame names the reading of the daemon's own records or ledger that shows the change acted | `frame/plan.md` *Phases*, phase 2, and `frame/questions.md` Q1 | holds: the kept ledger entries' `given.documents` and `usage.models`. The reading showed no saving, and `changelog.md` claims none |

Each row of `frame/design.md` `## Removes` was searched for by its words across the tree outside `agentory/threads/`, and nothing of a row stands. The search is a sample. The documents of `docs/architecture.md` and `docs/architecture.ko.md` *What each session loads*, and each sentence of `changelog.md`, were read against HEAD, and none is contradicted.

The fix of round 2's finding touched the records alone, and was read here. The row on the title's prefix in `frame/plan.md` holds the text the finding gave and names no poll. The cell of phase 1, the closed row of `gaps.md` and Q2 of `frame/questions.md` say one thing: the cases hold the commands, no run shows the wait in a role session, and the owner sees it after the release.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *User scenarios & acceptance*, S10, says that the case sees the wait still waiting after its first check and stops it by its PID | The case of `apps/desktop/test/role-bundle-wait.test.ts` lets the wait run to its bound and counts 108 sleeps, which `trail/phases/phase-1.md` records as a choice. It holds the same fact and the bound with it |

```aicd
target: f0b002a3b6ee391f67d77ef02c00a661e8a946aa against 86ad46a65ef1b6ccc62b6f38fee3ecc620a4da93
Verdict: cleared
```
