# Review round 2: 1797778102-merges-are-ordered-by-what-each-leaves-to-resolve

```aicd
target: 87bcc1a35, fixes e2991d300..87bcc1a35
```

This is a verifying round. It read the record of round 1 first, then issue #684 through `gh issue view 684` and `routing.md`, then the fix diff `e2991d300..87bcc1a35` with the code it calls, and `origin/release/next...87bcc1a35` as context, in the work item's worktree. `agentory/parity.json` is not declared, so no parity review applies. Carried from round 1, as coordinates only: the listing stands in `apps/desktop/src/daemon/merge-leaves.ts`, its subject in `apps/desktop/src/daemon/daemon-merge-leaves.ts`, and the subject is called from `daemon-bring-up.ts#BringUpSubject.onTip`. Every verdict below was reached again at `87bcc1a35`.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `merge-leaves.ts#listingOf` now tests each two candidates of `made`, a candidate git cannot merge the base's commit into among them (`merge-leaves.ts:111-119`). The first set is still chosen among `paired` alone (`merge-leaves.ts:124`). A candidate outside the first set is named with its paths in conflict with the base's commit, then those with each candidate before it in the order, each once (`merge-leaves.ts:126-130`). `madeOrderLeaves` reads the same `between`, so it now counts a later candidate that conflicts with such a candidate (`merge-leaves.ts:131`). This is H1 as the correction row at `frame/plan.md:79` rewrote it, word for word on the tests, the first set, the two counts and the paths. The round worked round 1's example through the code: `W` (id 1) in conflict with the base at `z` and with `C` (id 2) at `x` gives the order `C, W`, a count of 1, `W` at `z, x`, and `madeOrderLeaves` 2, so the sentence of `daemon-merge-leaves.ts:69` now says the order they were made in leaves 2. The close's list of what the replaced pair loop handled is whole: the tests of the pairs of `paired`, the end of the listing at a test with no answer, the base's paths of such a candidate, no paths for a member of the first set, and the union of the paths before a later candidate. Each kept item is held by a case it names (`merge-leaves.test.ts:72-76`, `:78-98`, `:135-163`, `:197-210`), and the one dropped item is the defect. The case at `merge-leaves.test.ts:165-195` holds the round's example and a candidate after `W` in the order that names its path with `W`. The `seen red` claim was read against the code at `527b0cf13`, which is `e2991d300`'s for `merge-leaves.ts`: there `between(W, C)` gives `[]`, so the first `expect` of that case gets `madeOrderLeaves` 1 and `W` at `z` alone, and fails at `merge-leaves.test.ts:174` as claimed. The asks of `d` in the A4 case on real git fail at `merge-leaves.test.ts:91` there, with two asks in place of five. The mutation claim was read as a claim: each of its 9 mutants changes a line the cases above pin. A mutation score licenses *tested*, never *safe*. Read.

What matched: the fix diff keeps what the round-1 record found to work. The subject's kept answers (`daemon-merge-leaves.ts:99`) keep every answer whose two commits are heads or the base's commit, so the new tests of a candidate git cannot merge the commit into are kept by A8's rule as any other pair. No case outside `merge-leaves.test.ts` expects a listing that holds such a candidate: the subject's cases on real git use a tip that merges into every branch (`daemon-merge-leaves.test.ts:97-111`), and the bring-up's case of A10 gives the subject a stand-in listing (`daemon-merge-leaves.test.ts:277-310`). The rise in the number of tests stands inside *Grounding* fact 8 of `frame/design.md`, which already reckoned every pair of ten candidates. Read.

What matched: the fix diff touches no seam between two modules. It changes the inside of `listingOf`, a unit the build's own mutation run covers, and the shape of `Listing` and of `ByHand` is unchanged, so the round ran no break. Read.

The two commands of this repository's `CLAUDE.md` *Review* named nothing at `87bcc1a35`. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

The new case was read against the other cases of `listingOf`. It holds what no other case of its group holds: the paths of a candidate git cannot merge the base's commit into, with a candidate before it in the order, and that candidate's weight in `madeOrderLeaves` and in the paths of a candidate after it. The A4 case on real git holds the asks and the base's paths, and the case "names each path once" holds the union of the paths among candidates into which git can merge the commit.

The close names three sentences of `trail/phases/phase-1.md` that the fix made untrue of HEAD: its paragraph on row 17 (`trail/phases/phase-1.md:18`), and the two lines of its decisions for phase 2 on the paths a candidate git cannot merge the commit into adds and on the count of the order they were made in (`trail/phases/phase-1.md:26-27`). They do not matter. A phase record's account of the build is no record a later step acts on (`agents/proofer.md` *A round reads the records a later step acts on*), and the reader those decisions were written for, phase 2, has finished. Each sentence states what phase 1 built at its commit `8c2caeda2`, which was true there. A reader of the present reads H1 and A4 of `frame/design.md` as rewritten, with the correction row of `frame/plan.md:79` and the close of round 1. So they give no finding and no nit.

The records a later step acts on were read whole at `87bcc1a35`, and none contradicts the target. `changelog.md` says Owlery asks whether "each two heads merge into each other" and that such a pull request stands among those left a merge by hand in every order. `docs/architecture.md:543` and the `to` of `frame/design.md:96` say the same. The fix made both true where round 1 found the code short of them. The rows of `gaps.md` `## Not verified` stand as before.

The suite stands labelled `unverified` with its answerer named. The first row of `gaps.md` `## Not verified` gives the whole suite to the orchestrator's broad run, and the close names the files that read `merge-leaves.ts` beside `merge-leaves.test.ts` as left to it. That label is honest. This round leaves nothing open. What comes due is the orchestrator's runs on the real path, then its broad run, in the order of the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, and the inspector's spawn after them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| #684's first *Done when* item on GitHub itself, with pull requests opened and cleared there | `agentory/threads/1797778102-merges-are-ordered-by-what-each-leaves-to-resolve/gaps.md` | a person, through Q2 of `frame/questions.md`, which stands at its default |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>` | Exit 0. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base with `origin/release/next`. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | Exit 0, with no line. |
| `grep -rn "leaves the fewest merges of the base by hand is" apps/desktop/test`, at `<root>` | Four lines, all in `apps/desktop/test/daemon-merge-leaves.test.ts`, none of whose worlds holds a candidate git cannot merge the base's commit into. |
