# Implementation Plan: a chain asks where a person can answer (#1978, #1982)

## Alternatives considered

The facts cited as F<n> stand in `frame/grounding.md` *Facts*, and each alternative dropped in its *Alternatives dropped*.

| Approach | Failure scenario | Verdict |
|---|---|---|
| #1982: the stop says to commit the mended record where the text it read is the head's, and keeps its sentence where the text is the worktree's (M1, M2) | A person who mends and commits where the worktree's text was read makes a commit Owlery would have made. The chain then finds the record at the head and goes on. | chosen: each sentence names the act that ends its stop (F1, F2). |
| #1978: the daemon's chain writes a question of the batch only for a work item in a request, and otherwise goes on by the judgment (*Scope* item 2) | A person who picked a branch and wanted another route than the judged one is not asked. They change the route in the work item's view, which no open question then refuses. | chosen: what produces the symptom is the writers' reading of `issue.md` (F5), the policy keeps questions to a hand-over's batch, and #1959 holds one path to this already. |
| #1978: a work item in no request whose record holds an open question of the batch takes a request of its own (*Scope* item 3) | A picked branch that carries an old open question is listed on the question screen. The person answers it once, and the chain goes on. | chosen: it answers each record that holds the question already, the chain command's and an earlier build's among them (F5, F6), through the path a hand-over's answer takes (F8). The decision is a unit of `request-hold.ts`, whose subject it is. |
| #1978: one head for every request, "Asked" with the age of its last question (*Scope* item 4) | A person who handed several issues over an hour ago reads "Asked 12 min ago", the time the last of their frames asked, and no longer reads the word of their own act. | chosen: the time was the last question's before this work (F9), so the words now say what the number always was, and they are true of a request the daemon gave. The words stay in `view/questions.ts`, which words the head. |
| How the writers of *Scope* item 2 learn whether the work item stands in a request, a value handed in as #1959's writer takes it or another way | | left to the build: the result is N1 to N4 either way, and no other program calls these writers. |
| Which unit asks `request-hold.ts` at the read of the record, and when a work item whose folder a person removed takes its request | | left to the build: N5 states when the lists carry the request, and a word on a work item without a folder is refused until its worktree stands, so no answer waits on either way. |
| Each further statement of R1 to R3 outside the policy root that the searches of `frame/design.md` did not print, a statement broken across two lines among them | | left to the build: the proofer stands on which were rewritten, and reads them in the phase record of the phase that rewrites the fact, under `## What this phase found`. |

## Phases

Each phase runs, in `apps/desktop`, `pnpm run typecheck` and `node scripts/test-in-electron.mjs` with the files its cell names and each file `node scripts/tests-reading.mjs <the changed paths>` prints, a file of the layers `process`, `daemon`, `pty` or `app` whose case it adds or changes once more under `OWLERY_TEST_SLOW=1`, and from the repository's top `node scripts/documents-check.mjs`. The whole suite is the broad gate's.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The stop over a record that does not read tells the person to commit the mended record where the branch's last commit holds it. *Scope* item 1, M1 and M2, R1. | `test/cut-commit.test.ts`. #1982's two promises are M1 and M2. Their run on the real path is the case that finishes a kept commit against a repository git made, over a commit made as a person makes one. The stage's session before the stop is a stand-in, and the sentence does not depend on it. | d0734012d |
| 2 | nothing | A work item that no hand-over made is asked no question of the batch by the daemon's chain, and one whose record holds such a question can answer it on the question screen. *Scope* items 2 and 3, N1 to N7, H1, R2, and the `add` items of `## Rule changes`. | `test/chain-no-request.test.ts`, `test/request-hold.test.ts`, `test/stages-before-build.test.ts`, `test/chain-branch-name.test.ts`. #1978's first promise is N1 to N3 and N5, and its second is N7. The run on the real path is N5's case with the question carried by the branch: a daemon in its own process, a repository git made, and the request's answer sent as the window sends it. No agent takes part in it. | 935769fb6 |
| 3 | nothing | The question screen heads each request by when its last question was asked. *Scope* item 4, N8, R3, the `change` items of `## Rule changes`, `user-flow.md`, and the shot of the view `questions` in the folder `screenshots/` of the work item's directory. | `test/view-questions.test.ts`, `test/question-screen.test.ts`. The phase's builder then runs the screenshot run, `screenshots` of `Heavy commands` in `agentory/config.json`, as `docs/design.md` *A pull request that changes the window carries its screenshots* has it, opens the shots of the view `questions`, reads them against the row "The question screen", and commits them. The run builds the app and starts it once, and waits its turn on the machine where another heavy command runs. | 46fdbf1ca |

## Overlap with the release

Read on 2026-12-25 in the other items' worktrees.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1940, of the release before | `apps/desktop/src/daemon/cut-commit.ts` | #1940 | Phase 1 rewrites a sentence of a file that work adds, so the build starts once the base holds it. |
| #1969 | `apps/desktop/src/daemon/cut-commit.ts`, where this work rewrites two sentences and that work changes what the finishing of a kept commit writes, and `docs/architecture.md` *Code runs the order, the orchestrator judges* with its Korean edition, where each adds a rule of its own | this work | It is the smaller change and stands on nothing of #1969. #1969 takes it by merging the base. |
| #1981 | `apps/desktop/src/daemon/daemon-chain-start.ts`, where it changes a start's reads and this work may add the call that gives a request | #1981 | Neither waits for the other. This work is the larger change there, so it takes the base. |

#1977, #1824, #1971, #1204 with #783, and #705 meet no file and no rule of this work: their documents' changes stand in other sections, or in other sentences of `docs/architecture.md` *Code runs the order, the orchestrator judges*.

## Operational impact

No migration, no new setting and no new dependency. A work item can hold a request the daemon gave it (N5), and a build before this work reads the field as it reads any request. That build's window heads the request "Handed over".

This pull request carries no move of the version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | What the reading of the frame against the issues proposed: 1 proposal, 1 agreed, 0 rejected: the heading of the question screen says when it was asked, since the daemon gives requests nobody handed over. #1969 was cut into a work item of its own. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | A work item is parked on a question no screen shows, and a stop names an act that does not end it; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
