# Implementation Plan: a role's words in a pull request's body close no issue and notify nobody (#2063)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Part each reference and mention with an empty `<span></span>` (H1) | A reading of code that is wrong leaves the mark visible in a code span. The text's source holds HTML a person did not write. | `chosen`: the characters a person reads stay the role's, GitHub's renderer links none of them (`frame/grounding.md` F6), and a wrong reading costs looks and never closes an issue. |
| Quiet every reference, with or without a closing word before it | A bare `#12` in the body can no longer be pressed. | `chosen`: *Done when* asks that a role's text closes nothing, and the forms GitHub reads as "before" go past its documents (F7). A reference alone also writes a link back into the issue it names. |
| Point an address that is a link's target to `redirect.github.com` | On another host than `github.com` that host does not exist. | `chosen` for `github.com`, since GitHub's documents name it for this and no such link closed an issue (F4, F7). On another host the number's first digit is percent-encoded, which GitHub's renderer reads as no reference. |
| Quiet at the composition in `github.ts`, part by part, and not on the whole body at the send | A part added later is forgotten. | `chosen`: the whole body holds Owlery's live words and the person's `Closes #12`, which a pass over the whole could not tell from a role's. S1's case reads each part from the composition, so a part that carries a role's text live fails it. |
| Keep one way for a name, a title or a path, the code span, and another for prose | Two ways stand side by side. | `chosen`: a name in a code span reads as a name, and prose in one does not read as written. Each text that is one line of a name keeps the code span it has. |
| Keep `release-number.ts` as it is, and quiet its paragraph where the body takes it | A second writer of the paragraph forgets it. | `chosen`: the window draws the same sentence, and would show the marks. |
| Quiet only what follows a closing word in a message and a title | A bare `#12` in a message still writes a link back. | `chosen`: `release-note.ts` reads the `(#<number>)` at a subject's end, and a commit notifies nobody by a mention (F4). |
| Read the message GitHub would write before a merge, and hand another only where it would close an issue | One more read before each merge by squash or merge commit. Where the read fails, no merge is made. | `chosen`: the repository's own setting and its co-author lines stay (F9). A failed read holds the merge as a failed read of the base does, since a merge cannot be taken back and an issue closed by it is found by nobody. |
| Name a commit that closes an issue in the body, and make no hold of it | The person does not read the line, and the issue closes at the merge. | `chosen`: nobody can change the commit's message, so a hold has no act that ends it. |
| Move the reader of closing words out of `release-close.ts` | #2017's module imports it from there. | `chosen`: which issues a text closes is a subject of its own, read by the close, by #2017 and by phase 3. |
| Read a quoted line `> Closes #12` as closing | The issue's comment asks for the opposite. | `chosen`: GitHub closes there (F7), and a release's body that leaves the issue out loses it. |
| Read a text for code with `apps/desktop/src/daemon/markdown-walk.ts`, or with a reader of the module's own | Its walk is not sure of a line, and the text is quieted there. | `left to the build`: a stretch counts as code only where no other reading is possible (H1) whichever reads it, so no reader breaks on either way. The walk itself is not changed, since the pull request check holds its twin. |
| The names under which `quiet-text.ts` gives what a reference and a closing word are | Phase 2 writes a second grammar beside the first. | `left to the build`: phase 2 stands on them, and reads them in `trail/phases/phase-1.md` under `## What this phase found`. |
| The place inside the reference where an address is parted besides the two H1 names | None: the rendering is the same. | `left to the build`: S1 and S2 hold on either way. |
| The words of the lines that name a closing commit, and of the sentences of S11 | A sentence says a merge failed where none was tried. | `left to the build`: no program reads them. S11 and S13 say what each has to state. |
| How many commits the body names, and how it cuts a long list | A branch of many such commits fills the body. | `left to the build`: the length limit of the body holds in each way, and a list that is cut says that it is, as the body's other lists do. |

## Phases

Each phase leaves a tree that can merge by itself. The rows stand in the order the phases are built, and phase 4 is built before phase 3. Phase 2 is the smallest part that serves another work item, #2017.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | What a role wrote, in the body of a work item's pull request and in the number's paragraph of a release's, reads as written and closes, refers to and notifies nothing. *Scope* items 1 to 3; H1; the first rule of `## Rule changes`, for the body; R3 but its two statements on the title. | In `apps/desktop`: `node scripts/test-in-electron.mjs` with `test/quiet-text.test.ts` and each file `node scripts/tests-reading.mjs` prints for the changed paths; `pnpm run typecheck`; at the root `node scripts/documents-check.mjs`. On the real path, by the crafter: records of invented text that hold the set in each part, the body the build composes of them, and GitHub's rendering of it (`gh api markdown`, mode `gfm`, context `octocat/Hello-World`), which writes nothing. The rendering holds no issue link and no mention from a role's text, and its visible text equals that of the same records before the quieting. Ten minutes at most; GitHub allows a signed-in account 5,000 calls an hour. | c708ff0cd |
| 2 | H1 | The issues a pull request closes are read as GitHub reads them, by a release's close and by the wait for an issue done elsewhere. *Scope* item 7; H3; the third rule; R1. | The same commands, with the reader's test file and `test/release-close.test.ts`. On the real path, by the crafter: for each form of S16 to S18, the rendering `gh api markdown` gives of the case's own text agrees with the reader on what stands as code or a comment. Then the reader reads the descriptions of this repository's merged pull requests (`gh pr list --state merged --json number,body,baseRefName,closingIssuesReferences`), and each difference from GitHub's own answer, for a pull request into the default branch, is named in the phase record with its cause. Ten minutes at most; the same limit of calls. | 13581b4c5 |
| 4 | H1, H3 | A commit whose own message closes an issue is named in the pull request before anyone merges, and the crafter is told to write no such message. The title Owlery opens a pull request with closes no issue. *Scope* items 4 and 6; H4; the first rule's words on the title; the commit's half of the second rule; the title's two statements of R3. | The same commands, with `test/closing-commits.test.ts`, `test/quiet-text.test.ts`, `test/pull-request.test.ts`, `test/pull-request-send-head.test.ts`, `test/chain-command-stages.test.ts`, `test/release-close.test.ts`, `test/role-bundle-texts.test.ts`, whose case reads the definition in the tree, and `test/role-bundle-opens.test.ts`. On the real path, by the crafter: in a scratch repository with a commit whose message holds the word `fixes` before #12, the chain command `body` writes a section that names it. What a crafter does under the definition is first applied by the next build a chain of Owlery runs after the merge, and the person who runs that chain reads it in the pull request, whose section names a commit that departs from it. Until then the case that reads the definition holds the rule. | 7cda74232 |
| 3 | H1, H3, H4, and #2016 once it is in the release branch | A merge Owlery makes closes no issue that the description does not close. *Scope* item 5; H2; the merge's half of the second rule; R2. | The same commands, with `test/merge-message.test.ts`, `test/merge-ask.test.ts` and `test/release-merge.test.ts`. On the real path, by the crafter: the read of the message, run on a merged pull request of this repository, gives the subject and the body of its merge commit. No merge on GitHub is made for it. The first merge a person hands to Owlery after the release applies the rest, and the person takes it; until then the case that reads the call the `gh` of the tests was given holds the rule. | |

## Overlap with the release

Read 2026-12-27: each branch named below against `release/next`, and the frames of items 1 to 17. Item 18's frame was not written yet.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2017 | `apps/desktop/src/daemon/github.ts`; its `apps/desktop/src/daemon/issue-done.ts` reads `closingIssues` from the file phase 2 moves it out of | #2017 | Its build is in review. Phase 2 then moves its import and its cases' reader with it. |
| #2015, second part | `apps/desktop/src/daemon/github.ts`, the grounds of the decisions of the body; the crafter's definition | #2015 | It decides which grounds the body holds, and phase 1 quiets what is left of them. |
| #2016 and #996 | `apps/desktop/src/daemon/release-merge.ts`, and the watch's part after the merge call | #2016 | It rewrites what follows a merge call; phase 3 adds a read before it and an argument to it. |
| #2044 and #2053 | `apps/desktop/src/daemon/release-number.ts`, which this work reads and does not change | either | The two modules share no unit (`frame/design.md` *Scope*). |
| #1744 and #2010 | `apps/desktop/src/daemon/daemon-release-close.ts` | #1744 | Its build stands; the lines differ. |
| #2064, #2074, #2097 | No branch stands yet. Each changes when Owlery offers or makes a merge | either | Phase 3 changes what the call carries and not when it is made. |

Each other item meets this work in `docs/architecture.md` and its Korean edition alone, in other rules, so either merges first.

## Operational impact

No migration, setting or dependency. Owlery makes one more read of GitHub before each merge by squash or by a merge commit. Where a GitHub server does not give the message it would write, Owlery makes no such merge there and says so, and the person merges on GitHub. A pull request opened by an earlier build keeps the parts of its body outside Owlery's sections as they stand.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | Q1 goes by its default, build as framed: the owner is named the question in the release's report, and nothing waits for it | the default cuts nothing of *Done when*, and what it rests on stands in one module | `frame/questions.md` Q1; the owner's word of 2026-12-27 in `routing.md` |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. They are lines of #2006 | none meets a condition of an issue | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-28 | Phase 4 is built before phase 3. It makes H4, on which phase 3 then stands, and takes the title from it | phase 3 changes the code around a merge call, which #2016 rewrites and has not merged; phase 4 and the title need none of the files #2016 changes there, so what is finished waits for nothing | this file, *Overlap with the release*; `CLAUDE.md` *Work items across sessions and machines*, on a unit of work that stays small enough to merge before what it stands on moves |
| 2026-12-28 | The work merges as two pull requests, cut before phase 3. The first holds phases 1, 2 and 4 and refers to `#2063`, and the second, phase 3, closes it | Phase 3 waits for what #2016 makes of the step after a merge call, and the three finished phases need not wait for it | `CLAUDE.md` *Work items across sessions and machines*, the bullet on a unit of work |
