# Inspection: 1798111416-the-local-check-is-the-one-the-pull-request-runs

`CLONE` below is a clone of the repository at the audited commit in the inspector's scratch directory, and `SUITE` is `pnpm --dir CLONE/apps/desktop exec node scripts/test-in-electron.mjs`. Each break was made in `CLONE` alone and restored after its run. The cases each break names passed there at the audited commit first or in the broad run, and `git status --porcelain` in `CLONE` printed nothing before the first run and after the last.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| At `f7d6de13b` of #1966, whose records the job refused, the command prints that `## Rule changes` does not parse, exits 1 and leaves nothing | `trail/phases/phase-1.md`, *What this phase found* | `node records-check.mjs origin/release/next` in a clone on the branch name of #1966, with `origin/release/next` set to that pull request's base | holds: that refusal and no other, exit 1, and `git status --short --ignored` listed only the installed dependencies |
| At `d3c17e231` of #1966 it exits 0 | `trail/phases/phase-1.md`, *What this phase found* | the same command at that commit | holds: "The check refuses nothing.", exit 0, nothing left |
| The case of S12 is red against `chain_check.py` as it stood before the change | `trail/phases/phase-1.md`, *What this phase found* | `SUITE test/pr-check-folder.test.ts`, with `chain_check.py` of the base, then of HEAD | holds: 1 failed at the empty list of bytecode, which held 12 files; 3 passed at HEAD |
| "stops with 1 where the check refuses" notices the comparison with a refusal, `--inspecting` and the exit code | `trail/phases/phase-2.md`, the first `agentic mutate` | `SUITE test/repository-gate.test.ts -t 'stops with 1 where'`, once with each of the three breaks | holds: that case failed in each run |
| "goes on to its course" notices a pass read as a refusal, and a check that could not run read as one | `trail/phases/phase-2.md`, the second `agentic mutate` | `SUITE test/repository-gate.test.ts -t 'goes on to its course'`, once with each break | holds: that case failed in each run |
| The joining of an error's lines, the call of the notice and the call of the check are each held | `trail/phases/phase-2.md`, the first `agentic mutate` | `SUITE test/repository-gate.test.ts` narrowed to the group each break concerns, once with each break | holds: 1, 2 and 1 cases failed, each at the line the break takes away |
| The new case holds that a release branch wins a tie | `trail/rounds/round-1.md`, finding 2, `answer:` | `SUITE test/repository-gate.test.ts -t 'as many commits'`, with `count < nearest.count` | holds: the case failed at the base the gate judged against |
| A case holds the bound of the question put to `origin` | `trail/rounds/round-2.md`, the close of finding 4 | `SUITE test/records-check.test.ts -t 'names the address that does not answer'`, with the bound taken out of that call | holds: the case failed, since the command outlasted its 60 s |
| A case holds that a quit ends the run's process and removes its folder | `trail/rounds/round-2.md`, *What matched* on `SIGQUIT` | `SUITE test/records-check.test.ts -t 'ends by the signal'`, with `SIGQUIT` taken out of the signals | holds: the case failed waiting for the check's process to end |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the check a session runs before it opens or updates a pull request is the one the `records` job runs, or says where it differs | `scripts/records-check.mjs`, `scripts/gate.mjs`, `CLAUDE.md` *Work items across sessions and machines*, `docs/testing.md` and `docs/testing.ko.md` *The runs of a work item*; the clone step of `.github/workflows/owlery-inspection.yml` | holds: the command reads the clone step from the merge GitHub reads it in, takes the copy at the ref that step gives, and says in a line where its run differs. The broad gate runs it with `--inspecting`, and the rule asks for the whole run before the opening and before the push whose checks the merge waits on. `node scripts/records-check.mjs origin/release/next --inspecting` at the audited commit took `release/next` and exited 0 |
| *Done when* 2: running the repository's copy leaves no `__pycache__` in the worktree | `pr-check/skills/code-review/scripts/chain_check.py`, the switch before its readers load; `apps/desktop/test/pr-check-folder.test.ts` | holds: a direct run writes no bytecode beside the scripts, and the command runs its copy outside the worktree |
| The comments on #1882 and #1966: the refusal of a `## Rule changes` table is named before the inspector starts | `scripts/gate.mjs`, which runs the check before its course; the first claim above | holds |
| The release note | `changelog.md` against `scripts/records-check.mjs`, `scripts/gate.mjs`, `scripts/gate-course.mjs`, `CLAUDE.md` | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-2.md`, *What this phase found*, its first paragraph: `nearestBase` gives `origin/main` at a tie, and the build keeps that | `scripts/gate-course.mjs#nearestBase` gives the release branch at a tie since 038fda504, as finding 2 of `trail/rounds/round-1.md` records |

```aicd
target: 5438869492074c22082f75cc60efe5d29c43a05c against 633a2eb4feb8a760a4c34e471f11bfc5068c12d5
Verdict: cleared
```
