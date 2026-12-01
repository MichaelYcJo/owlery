# Review round 2: 1796100367-the-view-draws-every-screen-from-one-file

```iadd
target: 42232c93, fixes 4afbb5a7..8897eb9f
```

A verifying round. The fix diff `4afbb5a7..8897eb9f` is the commits `de56f55d` and `8897eb9f`. They change `trail/phases/phase-10.md` and `trail/phases/phase-13.md` and nothing else. `42232c93` adds the fix pass's close block to `trail/rounds/round-1.md` and changes nothing above it. The fix diff touches no code, so no suite run is owed, and the round ran none.

Facts this round carried from round 1 and did not establish again: the list of differing pairs in phase 13's run through the stand-in, which round 1 read from the comparison file that phase wrote, and the four pairs round 1 opened.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: round 1's finding 1 asked that every pair `cmp` reported be opened, or that the pairs left unopened be named in `gaps.md`. The fix pass took the first remedy. `trail/phases/phase-13.md` *Every pair `cmp` reported, opened* now names the three sets of pairs and the five kinds of difference found. The two paragraphs that stated the count-based test now say each pair was opened. `trail/phases/phase-10.md:57` cites that section. The round checked the close's claims against the files the fix pass wrote, as follows.

- **Every pair is covered** (executed). The fix pass's lists hold the pairs its sheets cover.
  - Phase 10: 19 pairs. These are the 20 differing pairs of phase 10's run less `took`, which the phase opened.
  - Phase 13's real run: 20 pairs. The list is the same as the pairs not marked `same-bytes` in the comparison file phase 13 wrote for that run (`diff` printed nothing).
  - Phase 13's stand-in run: 56 pairs. With the 14 pairs the build and round 1 opened, they make the 70 differing pairs that list holds (`diff` of the sorted lists printed nothing).
- **Every pair has its crops** (executed). The pair names on the three sheet manifests are the same as those three lists. One exception: light `issues-found`, which the manifest marks "TOO LARGE, not drawn" and which the close says was opened whole.
- **The crop count holds** (executed). The manifests hold 72, 64 and 132 drawn crops, 268 in all, as the close says.
- **The sampled sheets show no change of what is drawn** (read). The round opened three of the 15 sheets:
  - phase 10's `sheet-03`: dark `lapsed`, `menu`, `parked` and `picked`;
  - phase 13's real-run `sheet-02`: dark `inbox`, `inspection-only`, `judged-direct`, `lapsed` and `menu`;
  - the stand-in's `sheet-04`: dark `took` and `view`, and light `accounts`, `accounts-added`, `accounts-adding`, `app-settings`, `batch`, `build`, `check-move`, `delete` and `dialog`.

  In every crop of those sheets, the painted pixels fall on commit hashes, on the words a hash's width moves, on generated folder or worktree names and the lines their wrap moves, or on a terminal's glyphs. The terminal's glyphs differ only in phase 10's sheet, with the same characters in the same places. Each crop shows the same element, words and layout at base and head. This matches the close's five kinds.

What matched: the records a later step acts on. The fix changes none of `routing.md`, the frame, `gaps.md`, `changelog.md` or `pr.md`. A search of them for `opened`, `cmp`, `noise`, `1,225` and `pixel` finds only `frame/design.md:93`, `frame/plan.md:68` and `frame/questions.md:16`. Those lines state the test, and `trail/phases/phase-13.md` now shows that test held for every pair (read). `gaps.md` keeps its row for the views from `tabs` on, which the fix does not touch, and that row still holds, since the real press past `tabs` stays unrun.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The 12 sheets the round did not open | the fix pass's scratch folder, `sheets-10`, `sheets-13r` and `sheets-13s` | the orchestrator, who takes the fix pass's read of them as a claim |
| The broad gate; the suite stands `unverified` | the work item's tree at the head the inspection reads | the orchestrator, after the rounds settle |
| The merge of `origin/release/v0.3.1`, which moved past the merge base to `e52ecdad` (#567) during round 1 | the branch | the orchestrator, before the gate |

## Probes

| Command | Result |
|---|---|
| `diff` of the pair names in each sheet manifest against the fix pass's lists for phase 10, phase 13's real run and the stand-in's remaining pairs | the same names, but light `issues-found`, listed and marked "TOO LARGE, not drawn" in the manifest |
| `grep -c .` over the three manifests | 72, 64 and 133 lines; 132 drawn crops in the third |
| `diff` of the fix pass's phase-13 real-run list against the pairs the comparison file for that run marks as differing | no difference, 20 pairs |
| `diff` of the stand-in's 70 differing pairs against the 14 opened plus the 56 remaining | no difference |
| `git diff --stat 8897eb9f 42232c93` | `trail/rounds/round-1.md` alone, 5 lines added |
