# Review round 2: 1796595082-the-roadmap-sorts-a-new-issue-into-milestones-the-triage-emptied

```iadd
target: a0b33b3d, fixes 1a6f1c09..a0b33b3d
```

This is the verifying round of round 1's fix pass. The range holds three commits and no merge of the base: `ded323cc`, the session's fold of finding 4 and of the plan's part of findings 1 and 2 into `frame/plan.md`; `fc9ade36`, the crafter's fix pass of findings 1 to 3 in both editions of `docs/roadmap.md` and in `changelog.md`; and `a0b33b3d`, which commits the close blocks. The work item has no `frame/design.md`, so the round holds the fix diff to the policy documents, to issue #922 and its *Done when*, and to `frame/plan.md`. The closes were judged against the plugin's `skills/implement/fix-pass.md`, not the role bundle's copy the fix pass read.

What this round carried from round 1, and did not establish again: the coordinates of its findings and the list of dated history lines in both editions (*Why this order* item 4 and the rows of 0.0.3, 0.1.0, 0.2.0 and 0.2.2). Every verdict below was reached at `a0b33b3d`. The milestones were read again with `gh api 'repos/MichaelYcJo/owlery/milestones?state=all&per_page=50'` on 2026-12-07, and the issues #73, #279, #280 and #922 with `gh issue view`. Each `git grep` named on a round 1 finding's `evidence:` line was run again at `a0b33b3d`. The changed paragraphs of both editions were rendered through GitHub's Markdown API.

## Findings

This round found no defect in the fix diff.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `docs/roadmap.md:89` and `docs/roadmap.ko.md:89` now say what the triage of 2026-12-05 moved, that no new issue goes to either old milestone, and that each is closed once no open issue stands in it. The sentence states a rule and predicts no milestone's state, and it no longer claims that every new issue lands in milestones 7 to 10. A blank line now stands at line 90 of each edition. Rendered through `gh api markdown`, lines 87 to 100 of each edition give the new sentence its own `<p>`, and the `owner runs` rule opens the next `<p>` with its bold lead (executed). `changelog.md:5` and the *Delivers* cell at `frame/plan.md:24` say the same. On GitHub, `hardening` (number 8) and `after launch` (number 10) are still open with no open issue. The plan's paragraph at `frame/plan.md:26` and `gaps.md` give their closing to the orchestrator after the merge, which the new sentence's rule allows.

The close's `answer:` claimed that the finding's `git grep`, run again after the fix, prints the history lines 41, 59, 62, 63 and 65 and line 89 of each edition, `frame/plan.md:40`, and `trail/phases/phase-1.md:5` and `:6`. Run at `a0b33b3d`, that command prints no line of either edition. It prints `frame/plan.md:40`, `trail/phases/phase-1.md:5` and lines of `round-1.md` itself. The lines the `answer:` lists for the editions are what the plan's title search (finding 4's command) prints. The fact the close stands on holds: no line of either edition or of `changelog.md` still states the old wording. The two lines the command prints outside the round record are the judgments row, which quotes what it folded, and the phase record. Both stand as `skills/implement/fix-pass.md` *The close blocks, last* has a phase record stand. The misreport is in the close's own sentence and locates no defect.

```iadd
confirms: round-1#2
```
What holds: test 4 at `docs/roadmap.md:98` and `docs/roadmap.ko.md:98` now names milestone 4 or milestone 5 alone, with no "still open" clause and no "today". It adds that the triage placed the blockers of the move of single work items in milestone 4, and those of the move of whole releases in milestone 5. That matches what the descriptions of milestones 26 to 29 say of milestones 4 and 5, read this round. Test 5, "It blocks neither", now refers to those two milestones. Together the two tests meet the issue's second *Done when* item: "place a new issue that blocks neither milestone 4 nor 5 in the themed milestone of its subject". `changelog.md:6`, the *Process changes* row at `changelog.md:13` and the *Delivers* cell at `frame/plan.md:24` say the same.

The close's `answer:` claimed the finding's `git grep` prints only `frame/plan.md:40` and the phase record outside `docs/` and `changelog.md`. Run at `a0b33b3d`, it prints lines of `round-1.md` alone, so none of the five places the finding named still holds the old wording. The claim is wrong about what the search printed and right about what matters.

```iadd
confirms: round-1#3
```
What holds: the bullet on the beta channel, at `docs/roadmap.md:112` and `docs/roadmap.ko.md:112`, now reads "issue #280 holds it" (`이슈 #280이 그 일을 담습니다`) and names no milestone. `changelog.md:7` names the three issues. The class was read by searching both editions for every sentence that refers to a milestone through an earlier clause (`same milestone`, `that milestone`, `그 마일스톤`, `같은 마일스톤`). The search printed tests 2 and 4 of the sorting list, which refer to the milestone of their own clause, the release paragraph at `docs/roadmap.ko.md:101`, and `docs/roadmap.md:23` and `:128`. None of them refers to the clause the build removed. That search is a sample on the words. The close's `answer:` puts the English line at `:111`. At `a0b33b3d` both editions hold the bullet at line 112, because the blank line of finding 1's fix moved each by one.

```iadd
confirms: round-1#4
```
What holds: round 1's finding 4 has no close block. `chain_check.py` refuses it at `round-1.md:147` as open. The session's fold at `ded323cc` applied both paste-ready texts. *Technical context* at `frame/plan.md:18` names the rows of 0.0.3, 0.1.0, 0.2.0 and 0.2.2. The *Delivers* cell at `frame/plan.md:24` names the sentences on #73, #279 and #280. At `a0b33b3d`, `git grep -n -e 'after launch: first findings' -e 'hardening: boundaries' -- docs/roadmap.md docs/roadmap.ko.md` prints lines 41, 59, 62, 63, 65 and 89 of each edition (executed). Those are the history lines *Technical context* names and the sentence that says what became of the two, so the *Verified by* cell holds. The sentences on #73 (`docs/roadmap.md:105`), #279 (`:108`, `:110`, `:111`) and #280 (`:112`) name no milestone in either edition. The finding's close block, `verdict: fixed ded323cc` with a `location:` line naming `frame/plan.md`, is still owed to the round 1 record. It is the fix pass's to append and the orchestrator's to commit. The form is the one `skills/code-review/orchestration.md` *A round's findings go where their `kind:` line sends them, before the fix pass* gives the close of a `frame gap` finding that a fold answered. This line names the finding so the record chain reads it once that block stands.

What matched: the judgments row at `frame/plan.md:40` says what the fold did, and each part of it holds at `a0b33b3d`. The section it cites, `skills/implement/orchestration.md` *A decision made after the frame is committed is folded*, stands in the plugin at line 109.

What matched: the Korean wording of every sentence the fix diff changed says what the English says, so the first row of `gaps.md` `## Not verified` holds for the fix diff. That covers the sentence at line 89, test 4 at line 98 and the bullet at line 112, read sentence by sentence. `node scripts/documents-check.mjs` exits 0 at `a0b33b3d`, so both editions hold as many lines opening with `#` or `|` (executed).

What matched: `node apps/desktop/scripts/tests-reading.mjs docs/roadmap.md docs/roadmap.ko.md` exits 0 and prints no test file at `a0b33b3d`, so the fix owes no run of the suite and no run through the launcher (executed).

What matched: the phase record's sentences that the fix made false of HEAD stay as they read. `trail/phases/phase-1.md:5` says the sentence after the table calls both milestones closed, and `:6` names two sentences where HEAD changed three. The close blocks of findings 1 and 3 name both sentences and what HEAD holds, as `skills/implement/fix-pass.md` *The close blocks, last* asks.

The *Process changes* row at `changelog.md:13` says "else to milestone 7, 8, 9 or 10 by its subject". It sums up tests 4 and 5 and leaves out tests 1 to 3. That is no finding: the row goes into the release note, and the party that sorts an issue reads the list in `docs/roadmap.md`, not the note.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base with `origin/release/v0.5.0`, so this round has no file whose subject to judge.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, `node scripts/gate.mjs`, at the head the inspection reads. No record of the range labels it, and this round reads it as `unverified` | the work item's head | the orchestrator |
| Carried from round 1: whether *Releases and the tracker* should state the order the descriptions of milestones 7 to 10 give them, "It comes after milestone 6 unless a release takes an issue on earlier". The issue does not ask for it | `docs/roadmap.md:73`, `docs/roadmap.ko.md:73` | the orchestrator |

Nothing else in this round is left open apart from the close block round 1's finding 4 still owes. That block is the fix pass's to append, and the orchestrator commits it. After it, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, come the orchestrator's runs on the real path and its broad run, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `gh api markdown -f mode=gfm -F text=@<lines 87-100 of docs/roadmap.md>` | four `<p>` elements and one `<ol>`: the new sentence and the `owner runs` rule each open a `<p>` of their own |
| `gh api markdown -f mode=gfm -F text=@<lines 87-100 of docs/roadmap.ko.md>` | the same shape as the English edition |
| `gh api markdown -f mode=gfm -F text=@<lines 110-113 of each edition>` | one `<ul>` of four `<li>`, each opening with its bold lead |
| `gh api 'repos/MichaelYcJo/owlery/milestones?state=all&per_page=50'` | numbers 8 and 10 open with 0 open issues; 4, 5, 22 and 14 open with open issues; 26 to 29 open |
| `gh issue view 73`, `279`, `280` with `--json milestone,state` | 73 open in milestone 5; 279 and 280 open in milestone 8 |
| `gh issue view 922 --json body,milestone` | in `release: 0.5.0`; four *Done when* items, the second and fourth quoted above |
| the `git grep` on each `evidence:` line of round 1's findings 1, 2 and 3, at `a0b33b3d` | finding 1's: `frame/plan.md:40`, `trail/phases/phase-1.md:5` and lines of `round-1.md`; finding 2's: lines of `round-1.md` alone; finding 3's: `trail/phases/phase-1.md:6` and lines of `round-1.md` |
| `git grep -n -e 'after launch: first findings' -e 'hardening: boundaries' a0b33b3d -- docs/roadmap.md docs/roadmap.ko.md` | lines 41, 59, 62, 63, 65 and 89 of each edition |
| `git grep -n -i -e 'same milestone' -e 'that milestone' -e '그 마일스톤' -e '같은 마일스톤' a0b33b3d -- docs/roadmap.md docs/roadmap.ko.md` | `docs/roadmap.md:23`, `:96`, `:98`, `:128`; `docs/roadmap.ko.md:96`, `:98`, `:101`; none refers to a removed clause |
| `node scripts/documents-check.mjs` | exit 0 |
| `node apps/desktop/scripts/tests-reading.mjs docs/roadmap.md docs/roadmap.ko.md` | exit 0; no test file printed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0; no file named |
