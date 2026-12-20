# Review round 1: 1797778101-a-framer-is-handed-the-releases-order

```aicd
target: 6d28d1300 against origin/release/next
```

The round read `origin/release/next...6d28d1300`, the base at `c1e9fbace`. It read issue #1250 and its comment first, with `routing.md`, then the diff and the code it calls. It reached each answer of stage 1 before it opened the frame and the records. This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at the target.

## Findings

### 1. A release that took a standing milestone tells its framer that the person gave it no order, and never names the milestone whose description holds the person's order

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/release-opening.ts:172-176`, `apps/desktop/src/daemon/stages-before-build.ts:489`, `apps/desktop/src/daemon/stages-before-build.ts:498`
evidence: read `apps/desktop/src/daemon/release-opening.ts:172-182`, `apps/desktop/src/daemon/daemon-releases.ts:330-342`, `apps/desktop/src/renderer/index.html:1970-1973`, `apps/desktop/src/renderer/release-dialog.ts:197`, `docs/architecture.md:522`; executed `grep -n -i "milestone" apps/desktop/role-bundle/agents/framer.md apps/desktop/src/daemon/chain/prompts.ts` at the target, which printed nothing
```

Why it matters: the issue gives its reason as a milestone that "orders it after #919 in prose". That is a milestone's description, the place a person writes a release's order before any release is opened. `docs/architecture.md:522` says that an opening takes a standing milestone `release: <version>` and that the milestone "keeps its description". Only a milestone the daemon makes gets "the order the person gave". The code does the same. `apps/desktop/src/daemon/daemon-releases.ts:339-341` writes the taken milestone's own description back with the opening's paragraph added, and keeps the release's `order` field nowhere on GitHub. The dialog labels that field "The order, for the milestone's description" (`apps/desktop/src/renderer/index.html:1971`) and opens it empty (`apps/desktop/src/renderer/release-dialog.ts:197`). A person who opens a release over a milestone whose description already gives the tracks therefore has no reason to type the order again. The release then keeps `order: ""`.

For each work item of that release, `releaseOrderSays` takes the blank branch at `apps/desktop/src/daemon/release-opening.ts:174-175`. The framer reads "the person who opened the release gave it no order", and the order the person wrote stands in a description that nothing hands it. The search above shows that neither the framer's definition nor the frame stage's prompt names a milestone. So the framer judges its `build-after:` block without the dependency the issue was filed to bring to it. That is the case the issue opens with. `frame/plan.md` *Overlap with the release* says that #1672 will read a release "by its milestone and that branch", so after #1672 a taken milestone is likely the usual path, not an edge case.

The frame leaves this choice open. Scenario A4 decides what the paragraph says where `order` is blank, and no scenario, *Scope* item or row of *Alternatives considered* says what a release that took a standing milestone (`milestone.made === false`, `apps/desktop/src/shared/protocol-release.ts:43`) gives the framer. Neither #1677 nor #1238, the two items whose rows of *Overlap with the release* touch the order's text, covers it. #1677 writes the tracks the dialog proposes into the description. It hands no standing description to a framer. The reader that breaks on the build's choice is the framer session, and it acts on the sentence "gave it no order".

```text
The choice the frame leaves open: what the frame stage's prompt of a work item
gives the framer where the release took a milestone that stood
(`release.milestone.made === false`), whose description the opening kept and
where the person may have written the release's order before the release was
opened. The build took the release's `order` field alone, and for a blank field
it says that the person gave no order. Options the orchestrator or a framer can
weigh:
- the paragraph names the taken milestone, by its title and address, as a
  place the person may have written the order, and a blank `order` no longer
  reads as "gave it no order";
- the daemon reads the taken milestone's description at the frame stage
  through `gh` and quotes it beside the order, with what the prompt says where
  that read fails;
- the case goes to an issue of its own, or into #1672's frame, and the blank
  sentence says only that the dialog's order field was left empty.
Whichever is chosen, scenario A4's case in
`apps/desktop/test/release-opening.test.ts` and the paragraph's no-order
sentence change with it.
```

```aicd
verdict: fixed 0aa82a769
answer: Built the decision of the correction row of `frame/plan.md` *Judgments of the run* committed at `51c563132`, the finding's first option. `release-opening.ts#releaseOrderSays` now takes the release's `milestone`, and where the release took a milestone that stood (`milestone.made` false) it adds, after the quoted order or after the first sentence, one sentence naming the milestone by its title and address, saying it stood on GitHub before the release opened, that the opening kept its description as it stood so the person may have written an order of the release there, and that the prompt does not carry that description; with a blank order the first sentence says the person gave it no order in the dialog "Open a release". A milestone the daemon made, or none yet, reads as before. `stages-before-build.ts#frameStage` takes `milestone` in its release type and hands the release on whole, and the comments of `frameStage`, `daemon-chain-run.ts#runFrame` and `releaseOrderSays` say so. `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **A work item's build waits**, gains the sentence in both editions (the Korean one placed after the sentence on a work item of no release at `87dac182a`), and `changelog.md` says it. A gap the build filled: the correction row says the description is "for the framer to read with `gh`", and HEAD's `apps/desktop/role-bundle/agents/framer.md:164-166` says no command of a framer reaches a host but the loopback, "so `gh` and a fetch fail", as `docs/architecture.md:126` states of the sandbox; the paragraph therefore tells the framer that the prompt does not carry the description and asks no `gh` read of it, and the orchestrator reads this for a correction row, and the next round reads the sentence. Each path into and out of the paragraph, read from its code at HEAD, with the case that holds it: no milestone with an order, the A1 case; no milestone with a blank order, the A4 case; a made milestone with either, the case "names no milestone the daemon made ..."; a taken milestone with an order and with a blank order, the case "names a milestone the release took as it stood ..."; the wiring from the kept release through `frameStage`, the extended A7 case of `apps/desktop/test/daemon-releases.test.ts`. Shown red: `agentic red --from 51c563132` over the three source files ended "agentic red: red (exit 1 with the paths as 51c563132 holds them, exit 0 at HEAD 0aa82a769 ...)", the taken-milestone case and the A7 daemon case failing on their milestone lines. `agentic mutate` over `release-opening.ts` with six mutants (the `made` guard dropped, the dialog wording dropped, the sentence dropped from each branch, the address dropped, the title dropped): 6 red, 0 SURVIVED, the `made` guard's mutant failing the made-milestone case. A seam break at `stages-before-build.ts`, `releaseOrderSays({ ...release, milestone: null })`: red, the A7 daemon case failing. The finding's evidence search, `grep -n -i "milestone" apps/desktop/role-bundle/agents/framer.md apps/desktop/src/daemon/chain/prompts.ts`, run again at HEAD, prints no line: the milestone sentence stands in `release-opening.ts`, whose text `prompts.ts` places as the `release` paragraph, and `framer.md` stands, since its rule names the order by what the prompt carries and the framer reads the paragraph whole. `trail/phases/phase-1.md` line 12, "With no order, an empty text or white space alone: the first sentence says the person gave the release no order", was true of `4e6bcbe2a` and stays; at HEAD that holds for a release with no milestone or a made one, and a taken milestone's first sentence says no order was given in the dialog. Ran on the tree `0aa82a769` committed, before the commit: `node scripts/test-in-electron.mjs test/release-opening.test.ts test/daemon-releases.test.ts` in `apps/desktop`, 2 files and 33 cases passed, and `pnpm run typecheck`, exit 0; the same two files passed again at `0aa82a769` itself, in the HEAD run of `agentic red`; at `87dac182a`: `node scripts/documents-check.mjs`, exit 0. The files that read the changed paths are the broad run's, under the open first row of `gaps.md` *Not verified*.
location: `apps/desktop/test/release-opening.test.ts`, `apps/desktop/test/daemon-releases.test.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1797778101-a-framer-is-handed-the-releases-order/changelog.md`
```

## Confirmations

What matched: the change does what issue #1250 asks in its three *Done when* items, read at the target. The frame stage's prompt of a release's work item carries the release's `order` and its issues in their order. The release is the one `daemon-releases.ts#ReleasesSubject.releaseOf` finds for the work item's base branch (`apps/desktop/src/daemon/daemon-chain-run.ts:521`, `apps/desktop/src/daemon/stages-before-build.ts:498`). The framer's rule at `apps/desktop/role-bundle/agents/framer.md:290-296` names the order as one more source that is no prerequisite on its own. `apps/desktop/test/chain-prompts.test.ts` holds the paragraph and its absence. The issue's last line, GitHub's list of what blocks an issue, is cut by `frame/questions.md` Q1 at its default, and #1688 in `backlog: ideas` holds it. The round read #1688 with `gh issue view 1688`. Finding 1 is the part of the issue's stated reason that the change does not reach.

What matched: what worked before still works. `framePrompt` places the paragraph only where `release` is a text, so a work item of no release gets the prompt it got before, byte for byte (`apps/desktop/src/daemon/chain/prompts.ts:554`, the first assertions of the case at `apps/desktop/test/chain-prompts.test.ts:189-200`). The line of the version's move is unchanged. `frameStage` keeps its default `release = null`, and `daemon-chain-run.ts:521` is its one caller. `releases.ts#releaseOf` reads only entries whose `order` is a text (`apps/desktop/src/daemon/releases.ts:50`), so a stored release cannot reach `releaseOrderSays` without an order. All of this was read.

What matched: the tests protect the change, and two breaks of the seams the diff touches each failed a case. The round broke the wiring from `frameStage` into `releaseOrderSays` by handing on a release whose order it had emptied. The daemon case of `apps/desktop/test/daemon-releases.test.ts` failed on issue #7's prompt. The round also broke the call `releaseOrderSays` makes into the untouched `issue-record.ts#fenced` by putting a plain three-backtick fence in its place. The A5 case of `apps/desktop/test/release-opening.test.ts` failed. Both are rows of `## Probes`, and both sources were restored after each run.

The cases the diff adds were read against their groups. The case added to `apps/desktop/test/chain-prompts.test.ts` holds where the paragraph goes and its absence, which the version-move case beside it does not hold. The three cases added to `apps/desktop/test/release-opening.test.ts` each hold a fact of their own: A1 with A2, A4 and A5. The extended daemon case holds the wiring from the kept release. No case repeats another.

`node scripts/file-sizes-notice.mjs --grew origin/release/next`, run at the target, named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/next." `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run at the target, printed no line and exited 0.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole desktop suite, the repository-wide typecheck and the lint at the target. The crafter labels them for the broad run, and that label is honest. | `gaps.md` *Not verified*, the first row | the orchestrator, by its broad run `node scripts/gate.mjs` |
| *Done when* item 1 on the real path: a release opened on GitHub from the built app, and the prompt of one of its frame stages. | `gaps.md` *Not verified*, the second row; `frame/questions.md` Q2 | a person, the owner, in the run of #1239, as Q2's default gives it |

## Probes

| Command | Result |
|---|---|
| In the clone at `6d28d1300`, `apps/desktop/src/daemon/stages-before-build.ts:498` changed by the `Edit` tool from `releaseOrderSays(release)` to `releaseOrderSays({ ...release, order: "" })`, then `node scripts/test-in-electron.mjs test/daemon-releases.test.ts` in `apps/desktop` | 1 failed, 13 passed. The case "commits in each work item's routing the release's sentences ..." failed with "#7: expected 'The frame of the work item ...' to contain '\n\nThis work item is one of release ...'". The source was restored afterwards. |
| In the clone at `6d28d1300`, `apps/desktop/src/daemon/release-opening.ts:179` changed by the `Edit` tool from `fenced(release.order, "text").slice(0, -1)` to a plain three-backtick fence around `release.order`, then `node scripts/test-in-electron.mjs test/release-opening.test.ts` in `apps/desktop` | 1 failed, 16 passed. The A5 case "quotes an order that holds a fence, a heading and a list ..." failed. The source was restored afterwards, and `git status --porcelain` in the clone listed no tracked change. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at `<root>`, at the target | exit 0, and it named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at `<root>`, at the target | exit 0, and it printed no line |
| `grep -n -i "milestone" apps/desktop/role-bundle/agents/framer.md apps/desktop/src/daemon/chain/prompts.ts` at the target | no line. This is a probe of absence over the two texts the framer is handed, not a proof. |
