# Review round 2: 1798075792-cases-read-before-what-they-read-has-arrived

```aicd
target: 2aba4761f, fixes 7453161e8..2aba4761f
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `docs/architecture.md:502` and `docs/architecture.ko.md:502` name the read at the end of a chain's run beside the bound it passes, with its two exceptions. `apps/desktop/src/daemon/daemon-pull-request.ts:535` leaves the due time where the chain runs, a stage of the run that sets a time stands, and `watched` leaves out a pull request that is no longer followed. Both editions say the same.

```aicd
confirms: round-1#2
```
What holds: `docs/design.md:478` and `docs/design.ko.md:478` name an archive under way among the states with a sentence and no "Resume", and say that it reads as archived, which `apps/desktop/src/daemon/conversation-start.ts:86` gives. Both editions say the same.

```aicd
confirms: round-1#3
```
What holds: `apps/desktop/test/daemon-resume.test.ts:478` reads the one message after the refusal. With the read of the pane's place held until the archive was over, the order that failed the case in round 1, it passed. With the lists after the refusal taken out of `daemon-archive.ts`, it failed on the offer it names. Its comment holds: `archiveWorkItem` sends the refusal and the lists with nothing awaited between them.

What matched: whether the fixes change what a person gets. Outside the records they touch one case and one paragraph or row of each of the four documents, and no source, so they touch no seam and owe no further break.

What matched: whether the sentences changed in the records hold. `pr.md`, `changelog.md` and `frame/plan.md` *Operational impact* now tie the further call of `gh` to the read a run's end makes, and `pr.md` counts the seven cases as five and two. Each `from` of `## Rule changes` stands once in its document at the base, and each document with its item applied is the document at the target.

One subject: `apps/desktop/test/chain-gate.test.ts` holds the broad gate of a work item's chain alone, as in round 1, and the fixes did not change it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is judged by it.

## Nits

| What differs | Location |
|---|---|
| The row names the comment in `apps/desktop/src/shared/` as what selects the screenshot run. `docs/design.md` stands under `screenshots` of `Check inputs` too, and commit `86dd11653` changed it after the run at `db8aa4242`. That commit changes one row's words and nothing the window draws, so no new run is owed. A sentence that holds, for the end of the row: "After that run `docs/design.md`, which the entry selects too, changed in the words of one row, and no path the app is built from changed." | `agentory/threads/1798075792-cases-read-before-what-they-read-has-arrived/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the lint and the typecheck over the change | `gaps.md` *Not verified* | the orchestrator, by the broad run |
| What the 202 views show, which this round did not open | `gaps.md` *Not verified*, the row on the screenshot run | the orchestrator, who took the run and read them |

## Probes

Each ran in a clone at the target, in `apps/desktop`, and the clone is deleted.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/keyboard-place.test.ts` with `OWLERY_BACKGROUND=1`, once, as the prompt asked for K4, whose drafts the cases before it write | 14 of 14 cases passed, K4 among them |
| `node scripts/test-in-electron.mjs test/daemon-resume.test.ts -t 1788`, with `daemon-resume.ts` `readPlace` held until the archive was no longer under way | passed |
| The same command, with the lists after a refused archive taken out of `daemon-archive.ts` and nothing held | failed with `expected [] to deeply equal [ { can: true, cut: true } ]` |
