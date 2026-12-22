# Inspection: 1797902741-a-verifying-round-resumes-its-roles-session

The mutation runs and the runs of the installed Claude Code ran in a clone at `8e6efd0c3`, which `e403d2048` follows with one row of `frame/plan.md` alone. `<run>` stands for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs <files> --bail=1'`, with the files the row names. `git status --porcelain` in the clone printed nothing after the runs.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The close of `round-2#1`: with no account handed to the check for a running process, the case that runs under two accounts fails on the added assertion | `trail/rounds/round-2.md`, the close of finding 1 | `agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --replace 'checkNoneRuns("resume", info.accountId ?? null,' 'checkNoneRuns("resume", null,' --tests "<run>"` on `test/chain-resume.test.ts`, once as HEAD holds the file and once as `07f989d98` held it | holds: HEAD's file fails on `expect(listed).toEqual([work])`, and the file before the fix passes under the same break, so the assertion is what holds it |
| The first judged clause of a small change, for `6741008e3`: a test holds the changed behaviour | `6741008e3` | the two runs of the row above | holds: the commit changes the test file alone, and the break is seen only with it |
| The second judged clause, for `6741008e3`: no format another program reads changes | `6741008e3` | `git show 6741008e3` | holds: one case's stand-in listing and one assertion |
| The close of `round-2#2`: the reading of the saving says one thing in both places | `trail/rounds/round-2.md`, the close of finding 2 | `git show 5656c4a2e`, read against `frame/design.md` *The reading that shows the saving* and `frame/plan.md` *Judgments of the run* | holds: the section now counts the reopened closes and says what a smaller share decides, as the judgment does |
| Each condition of the decision to resume has a case that fails without it | `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate apps/desktop/src/daemon/session-resume.ts` with eleven of the breaks it names, on `test/session-resume.test.ts` | holds: 11 red, 0 survived |
| A resumed start's usage is its own part | `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate apps/desktop/src/daemon/usage-sums.ts` with three of its breaks, on `test/session-resume.test.ts` | holds: 3 red, 0 survived |
| An entry's `kept` takes the largest context, the shorter lifetime and the time past the last call | `trail/phases/phase-1.md`, *Mutation claims* | `agentic mutate apps/desktop/src/daemon/stage-kept.ts` with three of its breaks, on `test/stage-kept.test.ts` | holds: 3 red, 0 survived |
| The ledger reads and refuses `kept` and `resumed` | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate apps/desktop/src/daemon/ledger.ts` with three of their breaks, on `test/ledger.test.ts` | holds: 3 red, 0 survived |
| The adapter starts on the conversation without a fork and takes away what it used before | `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate apps/desktop/src/daemon/adapters/claude.ts` with two of its breaks, on `test/claude-role-launch.test.ts` and `test/claude-role-decisions.test.ts` | holds: 2 red, 0 survived |
| A conversation written to after its entry ended is seen by its transcript's time | `frame/design.md` S16 | `agentic mutate apps/desktop/src/daemon/adapters/claude-conversations.ts --replace "at <= writtenBy" "true"`, on `test/claude-conversations.test.ts` | holds: red, on the case of S16 |
| The daemon asks whether somebody took the conversation up, leaves out a definition of the repository's own, and names the conversation in the entry | `trail/rounds/round-2.md`, *Probes*, and `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts` with four breaks: the margin infinite, the condition on the definition out, the call of `startAnewWhereTaken` out, `resumed` null; on `test/chain-resume.test.ts` | holds: 4 red, 0 survived, each on the case of its own scenario |
| The proofer's definition holds the rule a resumed round reads by | `trail/phases/phase-2.md`, *Mutation claims* | `agentic mutate apps/desktop/role-bundle/agents/proofer.md` with both of its breaks, on `test/role-bundle-review.test.ts` | holds: 2 red, 0 survived |
| The installed Claude Code goes on under round 1's session, and round 2's entry holds its own part | `trail/phases/phase-2.md`, *The run on the real path* | `pnpm run role:refusal:resume` in `apps/desktop`, on Claude Code 2.1.354 against the stand-in model | holds: exit 0. Round 2's entry names round 1's session in `session` and in `resumed`, and the CLI's last write stood 11 ms after the entry ended |
| A role session's entry holds `kept` on the installed Claude Code | `trail/phases/phase-1.md`, *The run on the real path* | `pnpm run role:refusal` in `apps/desktop` | holds: exit 0, with a context of 30,502 and `until` one hour past the last call |
| On a login, round 2 of a built app's chain went on from round 1's session at 0.23 US dollars beside 0.51 | `gaps.md` *Not verified*, the closed row on one chain of the built app | read the run's `ledger.jsonl` and `watch.txt` | holds for the ledger: one session in both entries, `resumed` naming it, 0.2278 and 0.5096 US dollars, and round 2 wrote 18,545 tokens to the cache where the context stood at 50,484. The run's worktree is gone, so what round 2's record says of its breaks and its probe was not read |
| Each `from` of the frame's rule changes left the documents, and each `to` stands in them | `frame/design.md` *Rule changes* | a count of each item's text in the base's and in HEAD's document | holds: each `from` stands once in the base, and each `to` once at HEAD and not in the base. The one `from` HEAD still prints is the end of its own `to`, in `docs/product.ko.md` |
| `daemon-pull-request.test.ts`, `release-dialog.test.ts` and `work-item-form.test.ts` failed in the gate's first run and passed in its second | `trail/gate.md` | read the three files against the diff, and ran `test/daemon-pull-request.test.ts` again | the diff changes none of the three and no path of the window or of the main process, and none of the three starts a chain's round. The daemon's file passed, 43 cases of 43 |

## The change against the issue

The issue's section *Merged in two pull requests* gives this pull request its first part, and each item is read against that part.

| Item of the issue | Read against | Result |
|---|---|---|
| A verifying round and an inspection run again after a `withheld` verdict resume the session of the same role, under a bound the frame sets and names the limits of | `apps/desktop/src/daemon/session-resume.ts#resumeOf`, `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.beginHeadless`; the bound and its limits in `frame/design.md` H4 and `frame/grounding.md` | holds for the round, which is this part. The inspection is the second pull request's, by the issue's own words, so the item is met only once both have merged |
| A finding round and a first inspection start fresh | `session-resume.ts#roundMayResume` gives nothing for round 1 and after a reframe; `runStage` is given no earlier stage for the inspection, nor for any other stage | holds: `chain-resume.test.ts` asserts that no session but a later round's names a conversation |
| The frame names the reading of the ledger that shows the resume saved what it costs | `frame/design.md` *The reading that shows the saving*, and the fields `kept` and `resumed` of `apps/desktop/src/shared/protocol-ledger.ts` | holds: the reading names the entries, the medians, the reopened closes, when it is taken and what each result decides |
| The first pull request: the ledger says how large a session's context came to stand, until when the provider keeps it and which rules it ran under, and a verifying round goes on from the session of the round before it | `stage-kept.ts`, `ledger.ts`, `claude-roles.ts#rulesDigest` and `session-resume.ts` | holds |
| Every inspection still starts a new session after the first pull request | `daemon-chain-run.ts`, the inspection's run, its docstring unchanged | holds |
| Each listed change of AgenticSeal is taken, filed or left with its grounds, and a release in `taken.json` moves only where every commit is weighed | `apps/desktop/role-bundle/agents/proofer.md`, `apps/desktop/role-bundle/skills/code-review/SKILL.md`, `frame/design.md` *Scope* | holds: the round's half of `edbd5818` is taken, the inspector's half is phase 3's, and no release moves |
| Whether a sentence the diff writes claims the second part | `changelog.md`, `docs/architecture.md`, `docs/product.md`, their Korean editions, the bundle's texts, and the docstrings the diff adds | none does: each names the verifying round alone, and `changelog.md` says that the inspection starts a new session as before |
| `changelog.md` against HEAD and the issue | the bound, the conditions, the fields and the documents it names; the four costs in `frame/grounding.md` | holds |

## Notes

No note.

```aicd
target: e403d204867132685f4c91055e527b456ffb23ae against 8c6a5f29d1a35e241d3490b2862bb527765cf405
confirms: round-2#1
confirms: round-2#2
Verdict: cleared
```
