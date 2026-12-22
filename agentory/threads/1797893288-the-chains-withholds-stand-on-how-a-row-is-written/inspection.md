# Inspection: 1797893288-the-chains-withholds-stand-on-how-a-row-is-written

The breaks and the runs at an earlier commit's code were made in a clone of the audited commit, from `apps/desktop`, at `0661a7ad0`. No later commit touches a path outside the work item's directory, so the run at `c5e5579b2` took none of them again. `<run>` stands for `node scripts/test-in-electron.mjs`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Phase 1's cases on the bundle's texts were red against the bundle before the phase | `trail/phases/phase-1.md`, the first command under **Claims.** | `<run> test/role-bundle-frame.test.ts test/role-bundle-texts.test.ts test/role-bundle-review.test.ts`, with `apps/desktop/role-bundle` as `c42507e9d` holds it | holds: 10 of the 79 cases failed, S11's among them, which read no list of openings in the old text; the three files passed at the audited commit |
| The cases of `memo-openings.test.ts` are red under breaks of the module | `trail/phases/phase-1.md`, the command with 11 mutants | two breaks, the end an `answerer:` opening asks for and the end a `closure:` opening asks for, each with `<run> test/memo-openings.test.ts` | holds: each break failed one case, on a longer word and on a second backtick |
| The cases of `memo-hold.test.ts` are red under breaks of the module | `trail/phases/phase-2.md` and `trail/phases/phase-3.md`, the commands on `memo-hold.ts` | six breaks, each with `<run> test/memo-hold.test.ts`: a branch spelt in a commit's digits taken as the commit, a closed row told by its id alone, the memo not told by its file, a phase that always resolves, a row due before the inspection not named, and the rows' order dropped | holds: each break failed at least one case, on the line of what it broke |
| The seams of the crafter stages are red under breaks | `trail/phases/phase-2.md`, the commands on `stage-commit.ts`, `chain-command-stages.ts`, `comment-stages.ts` and `gate-failure-stages.ts` | the hold's call dropped, with `<run> test/build-stages.test.ts`; the start of a pane's fix pass and of its comments pass, each with `<run> test/chain-command-memo.test.ts`; the start of the pass on a failed check, with `<run> test/gate-failure-stages.test.ts` | holds: each break failed the case that names the behaviour |
| Phase 3's cases of the daemon and of a pane were red against the code before the phase, and the third case of `chain-memo.test.ts` passed there | `trail/phases/phase-3.md`, **Claims.** | `<run> test/chain-memo.test.ts test/chain-command-memo.test.ts`, with `daemon-gate.ts`, `daemon-chain-run.ts` and `chain-command-stages.ts` as `7b2f51c66` holds them | holds: 3 failed and 2 passed, the third case among the two |
| The stops of phase 3 are red under breaks | `trail/phases/phase-3.md`, the commands on `daemon-gate.ts`, `daemon-chain-run.ts` and `chain-command-stages.ts` | the stop dropped in each of the first two, with `<run> test/chain-memo.test.ts`; `gate`'s refusal dropped, and `owed`'s stop before the inspection dropped, each with `<run> test/chain-command-memo.test.ts` | holds: each break failed the case that names the stop |
| Two of AgenticSeal's commits since 0.58.2 changed the memo's template, so `taken.json` moves it to 0.67.0 | `frame/grounding.md` *Facts*, **Which texts' release can move** | `gh api` over that repository's commits of `templates/records/sdd-gaps.md` at `v0.67.0`, and the date of `v0.58.2` | holds: `51f87be4` and `671b0812` are the ones after that release, and the issue weighs both |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: no text of the bundle has a party write a correction row | `git grep -n -i correction -- apps/desktop/role-bundle`, each line read | holds: no line has a party write such a row |
| *Done when* 2: each closed `gaps.md` row a role writes says in the opening of its `closure:` line the run or the record that closed it, and goes on with what that run or record showed | `apps/desktop/role-bundle/skills/implement/SKILL.md:501` to `:528`, `apps/desktop/role-bundle/templates/records/sdd-gaps.md`, `apps/desktop/src/daemon/memo-hold.ts#closedRowsHeld`, `apps/desktop/role-bundle/agents/settler.md:80` | holds at `c5e5579b2`: a crafter and a pane's session are given the two openings, and the code holds a row a crafter stage closed to them. The first run withheld over the settler, which `apps/desktop/role-bundle/skills/implement/SKILL.md:522` and `docs/aicd.md:133` with its Korean edition except. The issue's body now states that exception, and the three sentences say what it says |
| *Done when* 3: the `answerer:` of an open row opens with one of a fixed set, and the daemon names an open row in none before it starts the inspection | `apps/desktop/src/daemon/memo-openings.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runInspection`, `apps/desktop/src/daemon/daemon-gate.ts#GateSubject.runGate`, `apps/desktop/src/daemon/chain-command-stages.ts` | holds: the stop stands before the broad gate and before the inspection, in the daemon's chain and in a pane |
| Narrowed: a ruling's write into the frame is #1797's | the diff outside the work item's directory | holds: the diff builds none |
| Narrowed: the daemon closes no row from a run it ran | the diff of `apps/desktop/src/daemon` | holds: no code writes a `closure:` |
| Narrowed: the second item covers the rows a role of a work item's chain closes, and not those the settler closes at a release's settle | `apps/desktop/role-bundle/skills/implement/SKILL.md:522`, `apps/desktop/role-bundle/agents/settler.md` step 2, the first bullet of `changelog.md` | holds: the settler's grounds are a search of the tree, a record, or that nothing on record stands on the answer. The changelog gives the form of a row in general, as the chain's roles write it, and says nothing of the settler's closes |
| Each AgenticSeal change is taken, filed or left with its grounds, and a text's release moves only where each listed commit is weighed | `frame/grounding.md` *Facts*, `apps/desktop/role-bundle/taken.json` | holds: the four are weighed, and the template's release alone moves |
| The frame names the reading that shows the change acted | `frame/design.md` *The reading that shows the change acted* | holds |

## Notes

No note.

```aicd
target: 0661a7ad0a4ba5a7155c3e25a9761b592ad1e996 against 6ec1da435523dd9f91e9939e207f86231aad6bb4
Verdict: withheld reason: ground (a), the issue's second Done when item: it asks that each closed gaps.md row a role writes opens its closure: with the run or the record that closed it, and the diff exempts the settler, a role that closes rows, at apps/desktop/role-bundle/skills/implement/SKILL.md:522 and docs/aicd.md:133 with its Korean edition, an exception the issue body does not state; it clears where the owner's narrowing of that item stands in the issue body, or where the settler's closes take an opening too
```

```aicd
target: c5e5579b21fa7878d5cbd58dea0edfa7fd7f930c against 6ec1da435523dd9f91e9939e207f86231aad6bb4
Verdict: cleared
```
