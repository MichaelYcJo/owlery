# Implementation Plan: a held press is not lost

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Every answer waits by default at the window's one intake, and H2 names what does not | A kind that has to be at once and is not named waits for a release: a person sees it late, and nothing is lost | chosen: a forgotten entry costs a short delay, where today a forgotten hold costs the click. The five dialogs, the "Back" press and the next dialog have the same cause |
| The list and the intake stand in `apps/desktop/src/renderer/answers.ts`, and the hold in `apps/desktop/src/renderer/draws.ts` | none found | chosen: which messages wait is a subject of its own, which a `logic` case imports, and `draws.ts` already answers for the window's holds |
| The answers' hold ends at a drag in the Changes tab and waits for any open menu | An answer about another place is drawn while the button is still down in that drag. Such a press is on no control, so it has no click to lose | chosen: two holds, one for the tab and one for the rest, would let answers pass each other |
| What an answer puts in front goes through `frontDraws` inside the answer's handling | none found | chosen: it has to wait through a drag, which ends H1 |
| `started` and `workItemCreated` are taken in two parts | Kept whole, they put back a pane or a work item that a later `inbox` dropped. Taken whole at once, they close the form under the press | chosen |
| A press's ten seconds after a loss of the focus stay as they are | An answer can come that late where the release never arrives | chosen: the number is the lists' and #1816's, and an answer needs no other |
| An act during a press works on what the person saw, and the daemon refuses what no longer holds | A person who presses "Create" in the instant the plan arrives is told that it is awaited, and presses again | chosen: the act on a plan the person did not see is the worse one, as #1538 decided for the dialog "Open a release" |
| How the intake is given the handlers, and how a two-part kind is written | none | left to the build: no person, program or later work breaks on either way, since H1 and H2 state what a later work reads |
| How the sign-in pane's output stays behind its `started` | none | left to the build: S11 states the result, and no later work reads the way |
| Which test file each case stands in, and which cases that stand are widened in place of a new one | none | left to the build: no party breaks on either way |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | every answer of the daemon waits in one place for the end of a press, so the five dialogs and the tab "Back" keep their clicks; *Scope* 1 and 2; H1, H2; R1. S1 to S8, S10 to S16, S19 | In `apps/desktop`: `pnpm run typecheck`; `node scripts/test-in-electron.mjs --project logic <files>`; `node scripts/test-in-electron.mjs --project app <files>`, `test/held-answers.test.ts`, `test/dialog-headless-hold.test.ts`, `test/draft-releases-view.test.ts` and `test/keyboard-place.test.ts` among them. At the top: `node scripts/documents-check.mjs`. On the real path, for the issue's first item: the built-app cases of S1 to S4, which run the app, its daemon and a real press, with the daemon's own answer let through during it. For its second item: the case of S5 over the table the app runs | 19d3b44f2 |

The work was cut after this phase, as *Judgments of the run* states. #2116 holds what the other phases of the frame would have built.

## Overlap with the release

What the other items hold was read on 2026-12-27. The frames of #2097 with #2064, #2026 with #2074, #2059 with #2079, #2076 with #1843, #2048 and #2023 were being written then, so their rows stand on their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2023 | the settle's dialog in `apps/desktop/src/renderer/settle.ts`, and the handlers' table where it adds an act | #2072 | the act it adds then waits by default and needs no hold of its own. Where #2023 brings a hold of its own, #2116 takes it out with the others |
| #2097, #2064, #2074, #2048, #2059, #2079 | the handlers' table, only where one adds a kind of message | either | a new kind compiles into the table with a handler alone, and waits |
| #2076, #1843 | `apps/desktop/src/renderer/stage.ts`, where an ended pane is drawn | either | this work leaves the file as it is, and theirs change what an ended pane says |
| #2017, #1744, #2054, #2015, #2019, #2011 | `docs/architecture.md` and `docs/architecture.ko.md`, each in other paragraphs | either | none reads or changes the paragraph on a press |

## Operational impact

None. The daemon and the messages between it and the window stay as they are.

The work changes `apps/desktop/src/renderer/`, which `agentory/config.json` names under `screenshots`. It commits no shot, and what the window draws at rest is the same.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issue propose? Proposals 2, agree 2, agree with a change 0, reject 0: Space held on a control, and an open menu of a field while the lists arrive, both in phase 2 | both lose the person's act by the cause this work ends, and the framer finds that neither needs a phase of its own | `CLAUDE.md` *Framing and research*, the rule on what produces a symptom |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. They are lines of #2006 | none meets a condition of an issue | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-28 | Where does the work end? After phase 1. #2116 holds the other three phases of the frame, the two parts the first row took in among them | both *Done when* items of #2072 hold with phase 1, and what stands finished merges before what it stands on moves | `CLAUDE.md` *Work items across sessions and machines*, "A unit of work stays small enough to finish, check and merge before what it stands on moves" |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. A press on a button did nothing where an answer of the daemon's arrived under it, and now does what the button says. | the diff: `apps/desktop/src/renderer/`, its cases and the two editions of `docs/architecture.md` | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
