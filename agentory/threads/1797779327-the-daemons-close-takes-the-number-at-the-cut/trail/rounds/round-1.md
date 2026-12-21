# Review round 1: 1797779327-the-daemons-close-takes-the-number-at-the-cut

```aicd
target: b340fa418 against origin/release/next
```

The round reviewed the branch against `origin/release/next`, whose tip `7566df49a` is the merge base, so `git diff origin/release/next b340fa418` is the work item's whole change. This is the first round of the work item, so it carried no verdict from an earlier round. It carried, as claims, the phase records' mutation runs on the units the diff adds (`trail/phases/phase-1.md` to `phase-3.md`, *Mutation claims*) and their breaks of the seams in `daemon-release-close.ts`, `daemon-wiring-pull-request.ts`, `daemon-repositories.ts`, `daemon-wiring-work-items.ts` and `daemon.ts`; it ran again the two breaks of the split in `release-proposal.ts`. In the commands below, `<clone>` is the round's own clone of the branch at `b340fa418`, made with `git clone --no-local` in the round's scratch directory, with the worktree's two dependency directories copied into it. The issue read is #1673 as `gh issue view 1673` printed it on 2026-12-21, with its section narrowed on that day.

## Findings

### 1. The orchestrator's grounds reach the body of the release's pull request as plain Markdown, so a grounds line that holds a closing keyword closes an issue when the release merges into the default branch

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-number.ts:211`, `apps/desktop/src/daemon/release-number.ts:212`, `apps/desktop/test/release-number.test.ts:189`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, which composed the body with `pullRequestBody` and `numberParagraph` for the grounds "The minor number moves, since #52 fixes #1673 and gives a person a capability" and a title "feat: it fixes #1700", and read the body with `release-close.ts#closingIssues`: it printed `[1673]`, and 1 of 1 cases passed; read `apps/desktop/src/daemon/release-close.ts:147-158`, `apps/desktop/src/daemon/release-close.ts:174-180`, `apps/desktop/src/daemon/daemon-release-close.ts:322`
```

Why it matters: the body of the release's pull request already guards against this. `release-close.ts#pullRequestBody` writes each merged pull request's title as a code span (`codeSpan`). Its docstring at `apps/desktop/src/daemon/release-close.ts:147-158` gives the reason: "GitHub reads no keyword and no reference inside it". The paragraph the change adds after the body's first line, `release-number.ts#numberParagraph` at lines 211 and 212, writes `clause(taken.grounds)` with no such guard. The grounds are one line an agent wrote. The prompt hands that agent each change as `#<number>` with the pull request's description, and in this repository a description names its issues (`Part of #1673`, `Closes #…`). So a grounds line such as "#52 fixes #1673" is a likely answer, not a crafted one. The release's pull request merges into the default branch (`daemon-release-close.ts:322`), where GitHub closes each issue a closing keyword in the body names. #1673 itself is the case: its narrowed section says it closes with #1698 and #1699, and a release whose grounds said "fixes #1673" would close it now. The same body also notifies each `@` login the grounds name. The probe shows the daemon's own reader of GitHub's keyword grammar finding issue 1673 in the composed body, while the title beside it, which holds "fixes #1700", gives none. The cases of B1 and B2 at `apps/desktop/test/release-number.test.ts:189-197` and the case at `apps/desktop/test/release-close.test.ts:144-150` give the paragraph grounds that hold no keyword, so none of them reads this.

The fix writes the grounds as a code span in both sentences, which `release-number.ts` can import, since it already imports `release-close.ts` (line 19). The statements of the paragraph's text, found with `git grep -n -F "on the orchestrator's grounds" -- apps docs` at `b340fa418`, are `apps/desktop/src/daemon/release-number.ts:211`, `:212`, `apps/desktop/test/release-number.test.ts:190`, `:194`, `apps/desktop/test/daemon-release-number.test.ts:346` and `apps/desktop/test/release-close.test.ts:145`. The last passes its own literal paragraph and stays as it stands. That search is a sample of the fact's spellings. `docs/architecture.md`, its Korean edition and `changelog.md` say the body names "the grounds", which still holds. The sentence `numberParagraph` gives where the grounds are null is `numberTaken.says`. Its quoted parts are already code spans, and the session's error words are the daemon's adapter's. The fix pass reads them by the same test and wraps the sentence where it finds agent text in it.

```ts
// apps/desktop/src/daemon/release-number.ts, line 19
import { type CloseFacts, type MergedPullRequest, closeOwed, codeSpan } from "./release-close";

// numberParagraph, lines 211 and 212: the grounds are an agent's line, so they stand as a code span, as the titles of the body do, and GitHub reads no keyword, reference or mention in them.
  if (taken.planned === release.version) return `The release keeps its planned number ${taken.planned} at its close, on the orchestrator's grounds: ${codeSpan(clause(taken.grounds))}.`;
  return `The release was planned as ${taken.planned} and takes ${release.version} at its close, on the orchestrator's grounds: ${codeSpan(clause(taken.grounds))}.`;
```

```ts
// apps/desktop/test/release-number.test.ts, in the case of B1: a new assertion, beside the two strings of lines 190 and 194 rewritten to the code span
import { closingIssues, pullRequestBody } from "../src/daemon/release-close";

const keyword = numberParagraph({ version: "0.9.0", numberTaken: { ...TAKEN, grounds: "#52 fixes #1673 for @someone" } });
expect(closingIssues(pullRequestBody({ version: "0.9.0", branch: "release/next", defaultBranch: "main" }, "owner/project", [], keyword), "owner/project")).toEqual([]);
```

The expectation of `apps/desktop/test/daemon-release-number.test.ts:346` takes the code span the same way: `` `on the orchestrator's grounds: \`${GROUNDS.replace(/\.$/u, "")}\`.` ``.

```aicd
verdict: fixed 41f288e70
answer: The paste-ready fix was read against B1, B2 and the inputs of `numberParagraph` and applied as written, so both sentences of the body now write the grounds as `codeSpan(clause(taken.grounds))`. The class was listed from what produces the defect, the agent's text that `numberTaken` carries to GitHub's Markdown, and the list has three members. The first is the grounds in the body. The second is the grounds in the line `renameLine` gives a renamed milestone's description, which now take the same code span. The third is the reason of `NUMBER_SAYS.unread` (N7), which the body gives where the grounds are null. That reason quotes the answer's own lines, through the reader's refusal that quotes a line whole and through `versionOfAnswer`'s quoted value, and a backtick in those lines breaks the single-backtick span, so the reason now stands as `codeSpan(clause(why))`. The pass wrote those two members in its own words beside the paste-ready fix. The other sentences the body can give stand unwrapped: `NUMBER_SAYS.noChange` holds no text from outside, and `NUMBER_SAYS.sessionEnded` holds the adapter's error words, which name no agent's line. The regression assertions read the body, the renamed line and the reason with `release-close.ts#closingIssues` for grounds "#52 fixes #1673 for @someone" and for an answer whose `number:` line breaks its span, and each reads no issue. `agentic red --from 0ced27c39` over `src/daemon/release-number.ts` printed `agentic red: red` with 4 cases failing at the code before the fix. Those failures are on the rewritten strings, so `agentic mutate` broke the code span for text holding `#` alone, at each of the three places, and each case failed at its `closingIssues` line, `test/release-number.test.ts:122`, `:182` and `:198`, each with `expected [ 1673 ] to deeply equal []`: `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.7s)`. A fourth mutant dropped the span of B2's sentence and failed at `:202`. No mutant survived. The search `git grep -n -F "on the orchestrator's grounds" -- apps docs` at `41f288e70` still prints `apps/desktop/src/daemon/release-number.ts:214` and `:215`, which carry the fix, `apps/desktop/test/release-number.test.ts:195` and `:202` and `apps/desktop/test/daemon-release-number.test.ts:346`, which now expect the code span, and `apps/desktop/test/release-close.test.ts:145`, which passes its own literal paragraph and stands. `changelog.md` now says the grounds and a reason that quotes the answer stand as code. `docs/architecture.md` and its Korean edition say the body names the grounds, which still holds.
location: `apps/desktop/src/daemon/release-number.ts:140`, `apps/desktop/src/daemon/release-number.ts:189`, `apps/desktop/src/daemon/release-number.ts:214`, `apps/desktop/src/daemon/release-number.ts:215`, `apps/desktop/test/release-number.test.ts:120`, `apps/desktop/test/release-number.test.ts:182`, `apps/desktop/test/release-number.test.ts:198`
```

## Confirmations

What matched: the change does what #1673 asks as its section of 2026-12-21 narrows it. At a release's close, the daemon has the orchestrator judge the number from the pull requests the release branch gained, with #1237's judgment (`daemon-release-number.ts#step`, `release-number.ts#numberPrompt`). The release's `version` becomes that number, which the settle's branch, the release's pull request's title and the tag read (`releases.ts#takeNumber`; `daemon-release-close.ts:294-322`). The milestone is renamed where the number differs (`daemon-release-number.ts#rename`). A judgment that gives no number keeps the planned one with a sentence (`release-number.ts#NUMBER_SAYS`). The version file and the person's change of the number are #1698's and #1699's by that section. Read.

What matched: what worked before still works. A daemon given no `releaseNumber` builds no subject (`daemon-wiring-pull-request.ts:53-56`), so the close's existing cases run as at the base. The opening's `numberOf` keeps its checks through `versionOfAnswer`, and `proposalPrompt` keeps its tag line through `lastTagShown`. `bodyGiven` and `pullRequestBody` keep their output under their defaults. An entry of `releases.json` with no `numberTaken` reads as null and is written back as it stood (`releases.ts#numberTakenOf`). Read, and executed for the two splits in `## Probes`.

What matched: the tests protect the change. The two seams the diff makes by splitting `release-proposal.ts`, the call of `versionOfAnswer` in `numberOf` and the call of `lastTagShown` in `proposalPrompt`, were each broken in `<clone>`, and `apps/desktop/test/release-proposal.test.ts` failed on each (`## Probes`). The seams of the close, the wiring, the removal and the daemon's close stand on the phase records' breaks, read as claims and matched against the code at `b340fa418`. Finding 1 is the gap the round found.

What matched: the cases of `apps/desktop/test/daemon-release-number.test.ts` that drive a daemon were read for when they act, by `skills/code-review/when-a-case-acts.md`. Each act and read waits on a state the daemon sets, through `run.release`, `run.c.until` or a stand-in's `held` file: the race of N6 at lines 91-110, the reads of N4 at lines 170-199, and the renames at lines 336-424. The one span, `pause(200 * 5)` at line 399, guards an absence of reads, which a slower machine makes easier to hold and not harder. Read.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` every case reads a shipped text of `apps/desktop/role-bundle` in the tree, the other subjects of the bundle already stand in `role-bundle-frame.test.ts`, `role-bundle-review.test.ts`, `role-bundle-app.test.ts` and `role-bundle.test.ts` by its header, and the case of D2 reads the orchestrator's definition beside the opening's case of the same definition.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged:

- `gated` `apps/desktop/test/role-session-release-number.test.ts:59`: the case stands. It is the run on the real path of H5, which starts a real session on the person's login, and `describe.skipIf(!NUMBER_RUN)` gates it to `pnpm run role:run:release-number`, as each other `role:run:` file is gated.
- `paired` bodies, `apps/desktop/test/release-number.test.ts:132` and `:138`: both stand. One pins `NUMBER_SAYS.proposing` and the other `NUMBER_SAYS.noChange`, two sentences a person reads at two different steps.
- `paired` bodies, `apps/desktop/test/release-number.test.ts:199` and `apps/desktop/test/view-unsaved-edits.test.ts:64`: both stand. They cover `numberParagraph` and a view's unsaved edits, which share only the shape of a null result.
- `paired` titles, `apps/desktop/test/release-number.test.ts:88` and `apps/desktop/test/release-proposal.test.ts:102`: both stand. They cover `numberPrompt` and `proposalPrompt`, which share the tag's line through `lastTagShown` and differ in the line of other releases and in the ledger's line.
- `paired` titles, `apps/desktop/test/release-number.test.ts:72` and `apps/desktop/test/release-proposal.test.ts:82`: both stand, for the same two prompts. The close's prompt holds the planned number and no cost.
- `paired` titles, `apps/desktop/test/releases.test.ts:227` and `:291`: both stand. One reads the field `proposal` of an entry and the other the field `numberTaken`, each with its own form.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The outcome of R1, the judgment on the real path, which the orchestrator runs now, and the measurement of Q3 it answers | `gaps.md` `## Not verified`, row 2; `frame/questions.md` Q3 | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck at `b340fa418`, which this round ran none of (contract rule 2); the suite stands `unverified` | `gaps.md` `## Not verified`, row 1 | the orchestrator's broad run, `node scripts/gate.mjs` |
| What GitHub answers a rename to a title another milestone bears, which `frame/plan.md` *Alternatives considered* answers with the try at each read (G7); this repository held the open milestones `release: 0.15.0` and `release: 0.16.0` on 2026-12-21, by `gh api 'repos/{owner}/{repo}/milestones?state=open'` | `gaps.md` `## Not verified`, row 4; `frame/questions.md` Q2 | a person, Q2 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, a probe that composed the body of the release's pull request with a grounds line holding "fixes #1673" and read it with `closingIssues` | It printed the body and `[1673]`; 1 of 1 cases passed. The probe file stays in the clone, under the round's scratch directory. |
| `node scripts/test-in-electron.mjs test/release-proposal.test.ts test/release-number.test.ts` in `<clone>/apps/desktop`, with `release-proposal.ts#numberOf`'s call of `versionOfAnswer` replaced by a failed read `{ why: "broken" }`, restored after the run | 4 of 17 cases of `release-proposal.test.ts` failed, among them "reads the number, its grounds, the tracks …" and "gives one sentence and no proposal for each answer that does not read" (A5); the 20 cases of `release-number.test.ts` passed. |
| `node scripts/test-in-electron.mjs test/release-proposal.test.ts` in `<clone>/apps/desktop`, with `proposalPrompt`'s call of `lastTagShown(given.lastTag)` replaced by `""`, restored after the run | 2 of 17 cases failed: "names the main checkout on its first line … the tag, the held releases, the costs …" and "says in place of each absent input that no release was tagged …". |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at the worktree's top | It named `apps/desktop/test/role-bundle-texts.test.ts`: 858 lines, past the guide of 800, and 834 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at the worktree's top | It printed one `gated` line and five `paired` lines, each judged under `## Confirmations`. |
