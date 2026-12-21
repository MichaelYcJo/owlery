# Review round 2: 1797779327-the-daemons-close-takes-the-number-at-the-cut

```aicd
target: 9e731cbc0, fixes b340fa418..9e731cbc0
```

This is the verifying round over the fix pass of round 1. Its range is `b340fa418..9e731cbc0`: the record of round 1 (`0ced27c39`), the fix (`41f288e70`) and the close of round 1's finding (`9e731cbc0`). The fix changes `apps/desktop/src/daemon/release-number.ts`, three cases of `apps/desktop/test/release-number.test.ts`, two expectations of `apps/desktop/test/daemon-release-number.test.ts`, the case of R1 in `apps/desktop/test/role-session-release-number.test.ts` and one bullet of `changelog.md`. The round read the record of round 1 first and the issue as `gh issue view 1673` printed it on 2026-12-21, with its section narrowed on that day. It carried from round 1 one fact without re-deriving it: `release-close.ts#closingIssues` and `#outsideCode` read GitHub's closing keywords outside code spans, a run of backticks closed by a run of the same length (`apps/desktop/src/daemon/release-close.ts:102-145`, read again for the span of two backticks this fix writes). The orchestrator committed `33340c6f5` on the branch while the round ran. It changes `gaps.md`, `frame/plan.md` and `frame/questions.md` alone, after the round's target, and the round read it as records only; its nit stands under `## Nits`.

One sentence of the fix bears on later work and is no finding here. `NUMBER_SAYS.unread` now keeps its reason as a Markdown code span whose fence can be two backticks or more (`apps/desktop/src/daemon/release-number.ts:140`). That sentence is the `says` of H1, which the framer of #1699 will show in the window. The window's `codeParts` pairs single backticks only (`apps/desktop/src/renderer/view/inspection.ts:149-162`). No view of this tree shows `numberTaken`, so nothing a person reads changes at the merge.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the grounds no longer reach GitHub as Markdown a keyword, a reference or a mention acts in. Both sentences of `numberParagraph` write `codeSpan(clause(taken.grounds))` (`apps/desktop/src/daemon/release-number.ts:214`, `:215`). The fix pass listed the class from what produces it, the agent's text that `numberTaken` carries to GitHub. The round derived the list again the same way. It followed `grounds` and `says` from where `daemon-release-number.ts:293` and `:301` keep them to every place that writes them to GitHub. The body of the release's pull request is composed only at `daemon-release-close.ts:322`. The milestone's description is changed only through `renamedDescription` at `daemon-release-number.ts:221`. The list has the three members the `answer:` names: the grounds in the body, the grounds in `renameLine` (`release-number.ts:189`), and the reason of `NUMBER_SAYS.unread`, which quotes the answer's lines and now stands as a code span (`:140`). The sentences left unwrapped hold no agent's line. `noChange` and `proposing` hold the planned number alone. `sessionEnded` holds the session's `error`, which `daemon-role-sessions.ts:500-501` takes from the adapter's result marked as an error, and not from the answer. `milestoneKept` holds the words of `gh` and reaches GitHub nowhere, since a rename is owed only where grounds stand and `numberParagraph` then gives the grounds' sentence. The new assertions read GitHub's grammar through `closingIssues`: the B1 case reads the composed body (`apps/desktop/test/release-number.test.ts:197-198`), the M2 case reads `renameLine` (`:182`), and the N7 case reads an answer whose `number:` line breaks a single-backtick span (`:121-122`). Each would find issue 1673 if its call of `codeSpan` were taken out, which is the break the `answer:` reports run with `agentic mutate`, read as a claim and matched against the three call sites. Read.

What matched: the fix does what round 1's finding asked and keeps what #1673 asks. The paragraph of the number still follows the body's first line and names the planned number, the number taken and the grounds (B1, B2). The milestone's line still names the day, the title it bore, the number and the grounds (M2). Read at `apps/desktop/src/daemon/release-number.ts:187-216`.

What matched: what worked before the fix still works. `renameLine` with null grounds and `numberParagraph` with null grounds give the same text as at `b340fa418`. The expectations those cases hold were not changed by the fix (`apps/desktop/test/release-number.test.ts:183`, `:203-204`). `clause` now also takes the full stops off the end of the reason of `unread`. At `b340fa418` the sentence added its own full stop after the reason unchanged. Read.

What matched: the tests protect the fix. The one seam the fix diff touches is the call from `release-number.ts` into `release-close.ts#codeSpan`, at three sites. The `answer:` of round 1's finding claims a break of each with `agentic mutate`, 3 red and 0 survived, and a fourth mutant of B2's sentence. The round read that claim against the assertions above, which fail on the break they name, so it ran no break again. Read.

What matched: the change to the case of R1 finds the repository the daemon keeps. `addRepository` keeps `repositoryOf(message.folder)` (`apps/desktop/src/daemon/daemon-repositories.ts:139`), the main checkout's folder for a folder in a linked worktree, as the docstring of `addRepository` in `apps/desktop/src/shared/protocol.ts:85` states. The case now compares the inbox's folders with `repositoryOf(top)`, the same function on the same folder (`apps/desktop/test/role-session-release-number.test.ts:96-97`). In the main checkout that function gives `top` itself, so the run from the main checkout reads as at `b340fa418`. The case was also read for when it acts, by `skills/code-review/when-a-case-acts.md`. It waits for `done` of its request and then for an inbox that lists the folder, through `until` with the suite's own bound (`apps/desktop/test/waits.ts:75-80`). The daemon sends that inbox after `done`, from a state the store set (`daemon-repositories.ts:146-147`). So the case reaches its next read on the state and not on the clock. Read.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` every case reads a shipped text of `apps/desktop/role-bundle` in the tree, and the other subjects of the bundle stand in `role-bundle.test.ts`, `role-bundle-frame.test.ts`, `role-bundle-review.test.ts` and `role-bundle-app.test.ts`, as its header names them (lines 1-11); the fix diff did not change the file.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged. The fix moved their lines and changed what they say nowhere:

- `gated` `apps/desktop/test/role-session-release-number.test.ts:61`: the case stands. It is the run on the real path of H5, which starts a real session on the person's login. `describe.skipIf(!NUMBER_RUN)` gates it to `pnpm run role:run:release-number`, as each other `role:run:` file is gated.
- `paired` bodies, `apps/desktop/test/release-number.test.ts:135` and `:141`: both stand. One pins `NUMBER_SAYS.proposing` and the other `NUMBER_SAYS.noChange`, two sentences a person reads at two different steps.
- `paired` bodies, `apps/desktop/test/release-number.test.ts:207` and `apps/desktop/test/view-unsaved-edits.test.ts:64`: both stand. They cover `numberParagraph` and a view's unsaved edits, which share only the shape of a null result.
- `paired` titles, `apps/desktop/test/release-number.test.ts:88` and `apps/desktop/test/release-proposal.test.ts:102`: both stand. They cover `numberPrompt` and `proposalPrompt`, which share the line of the tag through `lastTagShown` and differ in the line of other releases and in the ledger's line.
- `paired` titles, `apps/desktop/test/release-number.test.ts:72` and `apps/desktop/test/release-proposal.test.ts:82`: both stand, for the same two prompts. The close's prompt holds the planned number and no cost.
- `paired` titles, `apps/desktop/test/releases.test.ts:227` and `:291`: both stand. One reads the field `proposal` of an entry and the other the field `numberTaken`, each with its own form.

## Nits

| What differs | Location |
|---|---|
| The closed row of R1, written in `33340c6f5` after the round's target, quotes the command as it ran with the absolute path of the orchestrator's scratch directory, under the machine's temporary folder, twice. `agentic pr-body` refuses only the home directory and a worktree's path, so the path would reach the body of the pull request. Writing `<scratch>` for it, with a sentence of what it stands for, keeps the row's meaning. | `agentory/threads/1797779327-the-daemons-close-takes-the-number-at-the-cut/gaps.md:8` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The outcome of R1, the judgment on the real path, which the orchestrator ran again for the change to its case, and the answer to Q3 it gives; the round read the closed row only for the nit above | `gaps.md` `## Not verified`, row 2; `frame/questions.md` Q3 | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck at `9e731cbc0`, which this round ran none of (contract rule 2); the suite stands `unverified` | `gaps.md` `## Not verified`, row 1 | the orchestrator's broad run, `node scripts/gate.mjs` |
| What GitHub answers a rename to a title another milestone bears, and the paragraph of the number in the body on GitHub itself, now with its code span | `gaps.md` `## Not verified`, rows 3 and 4; `frame/questions.md` Q2 | a person, Q2 |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at the worktree's top | It named `apps/desktop/test/role-bundle-texts.test.ts`: 858 lines, past the guide of 800, and 834 at the merge base, as in round 1. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at the worktree's top | It printed one `gated` line and five `paired` lines, the lines of round 1 at moved line numbers, each judged under `## Confirmations`. |
