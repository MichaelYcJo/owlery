# Review round 33: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: a49458f11327086835677998c15b04c3025ecba4, fixes f283d8a92..a49458f11
```

The round reads what the crafter mended after the inspection was withheld at f283d8a92: one word of the path, the words on a ring, and how a ring is chosen. It opens no finding. Round 32 closed none, so there is no close to confirm.

## Findings

None.

## Confirmations

**Which ring is named.** Over 40,000 random states of two to seven work items, a half of them with several work items of one issue, `prerequisite-rings.ts#ringsOf` names the same work items as at f283d8a92. It names another ring for 1,862 of 28,813. Each ring it names is a true one: its first wait is the work item's own, and each later issue has a work item on a ring whose plan names the next. At f283d8a92 a ring went through other work in 1,554 places where the next issue waits for this one straight, and none does now.

What matched: the hold of a build. `prerequisite-hold.ts` did not change. Over 48,662 holds with the two ways of choosing a ring, the start, the commits, the issues that hold the build and the work items waited for are the same. The sentence names another ring in 53, and in one it names a ring where it named none: the longer ring had it ask GitHub of one issue more. The turns still settle within three rounds, and no sentence says that none can start of a work item the lists name on no ring, once the records are read.

**A ring told once stays told.** Where each issue has one work item, no start that made its lists before the branches were read, and no failed read, told a ring again, whichever of the plans were not read. Round 31's `must` does not come back.

What matched: the limit the crafter wrote down stands as a limit. It takes two open work items of one issue, each with a plan of its own, whose plans put them on different rings. It takes a start too at which git does not answer within the 500 ms a window's first lists wait. A running daemon with four such work items told nothing over two starts with that wait, and told one ring again at each of two starts with no wait. So a person who has such work items and a slow read meets it at each of those starts, and nobody else does. In the random states 69 of the 239 with work items of one issue on different rings told one again, each at every start, and never more than one at a start. f283d8a92 told one again in 87 of 236, and more than one at some starts.

The limit leaves out one state, rarer still: one work item of an issue on a ring, and another that waits for work on a ring and stands on none. It was one of 7,450 states. Where a later change touches the sentence, "did not all stand on one ring" says both, in `docs/architecture.md:738`, its Korean edition, the header of `daemon-rings.ts` and `gaps.md`.

**The words, read against what they say.** Each was held against 21,457 paths of random states, and read for the five kinds the prompt names.

- "which waits for this", with "through other work" on a ring of three issues or more: no path said it of a work item for which it is not so. The case with two work items of one issue holds it, and was red against the line of f283d8a92.
- "These work items wait for each other, and none starts while they do": true of every ring named. A work item the routing gives to the session, or that was archived, is on none. Where an issue was finished outside Owlery, it is true until the chain that waits for it asks GitHub, and then the wait ends, which the sentence allows and "none can start" did not.
- "This ends once the plan of one of them waits for none of the others": true in each of 36,341 changes of one plan where each issue has one work item, a work item on two rings among them. With several work items of one issue on three rings or more it failed in 284 of 17,489, where another work item of the same issue keeps the ring. The words it replaces failed on any work item that waited for two others on its ring.

What matched: a person who reads the words once learns what is held, by what, and what to change.

**What the inspection named.** (1) The path counts the issues of the ring. (2) Both editions say that a ring which gains or loses an issue is another, and that a further work item of an issue on it makes none, which a case holds. (3) The changelog no longer says that none is named where one can still start, and says what an issue finished outside Owlery does. (4) The headers of `daemon-rings.ts` and `prerequisite-rings.ts` say where the sentence and the lists differ.

What matched: each changed sentence of the changelog, `user-flow.md`, H8, `gaps.md` and both editions of `docs/architecture.md`, `docs/design.md` and `docs/product.md` against the code, and the two editions against each other. The statement that a chain's sentence says that none can start only where the lists hold the ring is still true.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case of the change. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named the four files round 31 judged, and this range changes none of them.

Cases that drive another program:
- `apps/desktop/test/daemon-rings.test.ts`, whose expected words alone changed, "are named on both, and told once": each read of the rings and of what was told stands on the daemon's read of git after the case's commit, shown reached by the `done` of the `readLists` in `listsRead`
- `apps/desktop/test/daemon-rings.test.ts` "are told once where both plans were committed while the daemon was closed": the commits stand on the daemon's end, shown reached by `await at.close()`; each read stands on the next daemon's read of git, shown reached by `ready` and then the `done` in `listsRead`
- `apps/desktop/test/daemon-rings.test.ts` "stay named, and are told no second time": the removal and the stand-in stand on the daemon's end, shown reached by `await at.close()`; each read stands on a read of git begun after the stand-in was set, shown reached by the `done` in `listsRead`
- none in `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/notices.test.ts`, `apps/desktop/test/path-live.test.ts`, `apps/desktop/test/prerequisite-rings.test.ts`: calls in the case's own process

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite of `apps/desktop`, which the phase hands over as `unverified` | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md:86` | the orchestrator, by the broad run |

## Probes

Each probe file stood in the round's clone, in `apps/desktop/test`, and ran by `node scripts/test-in-electron.mjs`, with the files of f283d8a92 beside the target's.

| Command | Result |
|---|---|
| `test_tmp_ring_words.test.ts` R1: both judgments over 40,000 random states, each edge of each ring held against the plans | the same work items named, 1,862 rings chosen otherwise, no false edge, no ring through others where the wait is straight |
| R2: the path's words over 30,000 states, and each ring once the plan of one member names none of the others | the words on "through" false in none; the ring stood all the same in none of 36,341 with one work item of each issue, and in 284 of 17,489 with several |
| R3: three starts that list before the branches are read, over 30,000 states, with all or some of the plans not read | told again in none with one work item of each issue; the figures with several stand above |
| `test_tmp_hold_compare.test.ts`, round 32's H1 and H2 over the two ways of choosing a ring | no difference in what starts and what holds; at most three rounds |
| `test_tmp_rings_daemon.test.ts` D4: plans #71 after #72, #71 after #73, #72 after #71 and #73, #73 after #72, over a running daemon | told nothing at two starts with the default wait, and "Sort again and 2 more" at each of two with `readyWaitMs: 0` |
| `agentic mutate src/daemon/prerequisite-rings.ts`: the preference for the issue itself taken out, and the order by issue taken out | both red in `prerequisite-rings.test.ts` |
| `agentic mutate src/shared/path-live.ts`: the line of f283d8a92 put back, and `through` as `false` | both red in `path-live.test.ts` |
