# Review round 1: 1797756602-the-daemon-proposes-a-releases-number-and-order

```aicd
target: c96386442 against origin/release/next
```

The round read the range `origin/release/next...c96386442`, whose merge base is `5db719b3c`, against issue #1237 as its section *Cut on 2026-12-20* narrows it: *Done when* item 2 whole, and the daemon's half of items 1 and 4. This is the first round, so it carried no fact from an earlier round. Every verdict below was reached at the target. The probes ran in a clone of the branch at `c96386442`, made with `git clone --no-local` in the round's scratch directory, with the worktree's two dependency folders copied in.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line at the target. The case it names stands. `gated apps/desktop/test/role-session-proposal.test.ts:52 a release's proposal on the person's login describe.skipIf(!PROPOSAL_RUN)`: the case is the run on the real path of A15 that H5 names. It starts a real session of the orchestrator on the person's login and spends that login's usage, so the suite must not run it. `pnpm run role:run:proposal` sets the variable that runs it, and the row of `gaps.md` `## Not verified` gives that run to the orchestrator before the preflight.

## Findings

### 1. An older ask for a repository answers a newer ask as replaced, when the older ask's read of its repository ends last

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-release-proposal.ts:177-183`, `apps/desktop/test/daemon-release-proposal.test.ts:299-347`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_proposal_race.test.ts --reporter=default` in the clone's `apps/desktop` (the probe of `## Probes`); read `apps/desktop/src/daemon/daemon-release-proposal.ts:170-183`, `apps/desktop/src/daemon/worktree-repository.ts:67-82`
```

Why it matters: `docs/architecture.md` gains the rule that "A newer ask for the repository takes the place of the one that runs", and A12 of `frame/design.md` and the chosen row on a proposal kept nowhere in `frame/plan.md` say the same. The code decides which ask takes the place of which by the order in which the reads of git end, not by the order in which the asks arrived. `run` awaits `repositoryOf`, which starts one or two git processes (`apps/desktop/src/daemon/worktree-repository.ts:67-82`). Only after that await does an ask set its `repositoryId` and cut every other ask whose `repositoryId` matches (`apps/desktop/src/daemon/daemon-release-proposal.ts:177-183`). An older ask whose `repositoryId` is still null is not cut by a newer one. When the older ask's git ends last, the older ask cuts the newer one.

The probe ran two asks for one repository and let the newer ask's read of its repository end first. The daemon sent one message: an `error` to the newer ask, `requestId` 2, with the sentence "A newer ask for a proposal of this repository took this ask's place, so Owlery proposes nothing for it." The older ask then went on to its reads; the environment of git was asked for twice. So the window that asked last gets the sentence that a newer ask replaced it. The proposal that comes back is for the picks the person has already changed. Two git processes started a moment apart can end in either order, so the window this opens is narrow but real. A dialog that asks again as the picking changes, as #1677's frame may decide (`frame/questions.md` Q2), meets it most.

No case holds the order. The case of A12 (`apps/desktop/test/daemon-release-proposal.test.ts:234-250`) sends its second ask only once the first ask's session is working, so the first ask's `repositoryId` is already set. The build's break of the replacement (`trail/phases/phase-3.md`, the break `if (false) this.cut(`) removes the cut entirely and does not reach this order. The claim of the subject's docstring, "a newer ask for the same repository takes the place of the one that runs" (`apps/desktop/src/daemon/daemon-release-proposal.ts:15-16`), and the changelog's bullet that opens **One ask runs for a repository at a time.** state the rule the fix restores, so neither changes.

The fix keeps each kind of input the replaced lines handle: an ask whose `repositoryId` matches and that arrived earlier is cut with its sentence, an ask for another repository is left alone, and an ask cut while git named its repository returns before this point (line 178). It adds the one case the lines did not handle: an ask that arrived later already holds the repository, and then the ask that is running is the one replaced. It assumes no OS precondition.

```ts
// apps/desktop/src/daemon/daemon-release-proposal.ts
interface Ask {
  socket: WebSocket;
  requestId: number;
  /** The place of the ask in the order the asks arrived, which decides which of two asks for one repository takes the other's place. */
  arrived: number;
  repositoryId: number | null;
  session: HeadlessSession | null;
  cut: AbortController;
}

// in the class
  // The count of the asks that arrived, which numbers each ask's place.
  private arrivals = 0;

// in proposeRelease
    const ask: Ask = { socket, requestId, arrived: this.arrivals++, repositoryId: null, session: null, cut: new AbortController() };

// in run, in place of the loop at line 182
    // The ask that arrived last takes the place of every other ask for the repository, whichever read of git ended first.
    const others = [...this.asks].filter((other) => other !== ask && other.repositoryId === repository.id);
    if (others.some((other) => other.arrived > ask.arrived)) {
      this.cut(ask, PROPOSAL_SAYS.replaced, PROPOSAL_STOPS.replaced);
      return;
    }
    for (const other of others) this.cut(other, PROPOSAL_SAYS.replaced, PROPOSAL_STOPS.replaced);
```

The regression case belongs in `apps/desktop/test/daemon-release-proposal.test.ts`, under *the subject of a proposal, called on its own*. It needs the read of the repository to end in the order the case chooses. The probe did this with `vi.mock("../src/daemon/worktree-repository", ...)`, which hands back a promise the case resolves. Because that mock covers the whole file, the case may need a file of its own, or the subject may take `repositoryOf` among its `ReleaseProposalUses`. The case sends ask 1 and then ask 2 for one folder, ends ask 2's read first, then ask 1's. It holds that ask 1 alone is answered, with `PROPOSAL_SAYS.replaced`. Against the code at the target it fails as the probe failed.

```aicd
verdict: fixed 54446432e
answer: The finding holds, and the fix is written in the pass's own words: each ask takes its place in the order of arrival (`arrived`), the subject keeps for each repository the place of the newest ask that named it (`newest`), and an ask whose read of git ends after a newer ask named the repository cuts itself with `PROPOSAL_SAYS.replaced` and reads nothing more, though that newer ask has already ended; the paste-ready fix compared only the asks still under way, so the older ask went on wherever the newer one had ended before its read did, which the new case met on its first run of the fix in that form. The replaced loop handled four kinds of ask, each kept and each held by a case that passes before the change: an older ask under way for the repository is cut with its sentence (the A12 case that opens "stops the session of an ask that a newer ask"), an ask for another repository is left (the same case's ask for another repository), an ask whose read has not ended holds no repository and is left to decide for itself (the new case, where ask 2 leaves ask 1 while ask 1 reads), and an ask already cut is not answered again (the A13 case's count of each ask's answers); the one kind it dropped is the defect, a newer ask that already holds the repository, which the loop cut. The new case of `apps/desktop/test/daemon-release-proposal.test.ts` that opens "lets the ask that arrived last take the place of the other" holds the older ask inside the window by a mock of `repositoryOf` whose reads end in the order the case chooses: ask 2's read ends first, the case waits until ask 2 has asked for the environment, then ends ask 1's read; before the fix it failed at its line `expect(answered(1)).toMatchObject({ message: PROPOSAL_SAYS.replaced })`, receiving the sentence of the missing `gh`, since ask 1 went on. The mutation run over the fix, `agentic mutate src/daemon/daemon-release-proposal.ts` with five breaks (the self-cut's test made false, the record of the newest ask removed, every ask's place set to 0, the self-cut's sentence removed, and the cut of the older asks made false), printed `agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (100.1s)`; no mutant survived. The runs of the fix, from `apps/desktop`, each exited 0: `pnpm run typecheck`; `node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts`, 8 passed; `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts`, 8 passed. The run of A15 on the real path covers the changed path; its open row of `gaps.md` stands for it.
```

### 2. The architecture documents place the dialog's ask in issue #1237, which the cut moved to #1677

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:522`, `docs/architecture.ko.md:522`, `agentory/threads/1797756602-the-daemon-proposes-a-releases-number-and-order/frame/design.md:128`, `agentory/threads/1797756602-the-daemon-proposes-a-releases-number-and-order/frame/design.md:133`
evidence: executed `git grep -n -F 'remaining part of issue #1237' c96386442 -- .`, `git grep -n -F '#1677' c96386442 -- docs apps`, `gh issue view 1237`, `gh issue view 1677`; read `docs/architecture.ko.md:522`, `apps/desktop/src/renderer/renderer.ts:814`
```

Why it matters: the paragraph of `docs/architecture.md` that opens **A person's press opens a release from a milestone's issues** now ends its new sentence with "and the dialog that asks is the remaining part of issue #1237". The Korean edition says "대화상자가 묻게 하는 일은 이슈 #1237의 남은 부분입니다". Issue #1237's section *Cut on 2026-12-20* says the dialog's half of items 1 and 4, and item 3, "moved to" #1677, and that #1237 keeps the judgment and the daemon's answer, which this branch builds. Issue #1677, filed in release 0.15.0's milestone, holds the dialog's ask. The tree itself names #1677 for the same work, at `apps/desktop/src/renderer/renderer.ts:814` and in `changelog.md`. A policy document is what an agent framing the dialog, or a person looking for where it stands, reads first. Read as written, it sends them to an issue that holds none of that work.

The words come from the frame: the `to` of the third and fourth operations of `## Rule changes` (`frame/design.md:128` and `frame/design.md:133`). The frame was written before #1677 was filed (*Overlap with the release* says the second part was "not filed"). No correction row of `frame/plan.md` *Judgments of the run* corrects these `to` lines, so P1 still holds the documents to the old words. The search above found the English sentence at `docs/architecture.md:522` and `frame/design.md:128` alone. A search for "남은 부분" found the Korean one at `docs/architecture.ko.md:522` and `frame/design.md:133`. A search on these words is a sample: a sentence that places the dialog in #1237 in other words would escape it. The fix pass owes the two documents. The orchestrator owes a correction row for the two `to` lines, and a statement of the run in `routing.md` is not touched by this.

```text
docs/architecture.md:522, the sentence's last clause:
  from: and the dialog that asks is the remaining part of issue #1237.
  to:   and the dialog's ask is issue #1677, cut from #1237 on 2026-12-20.

docs/architecture.ko.md:522:
  from: 대화상자가 묻게 하는 일은 이슈 #1237의 남은 부분입니다.
  to:   대화상자가 묻게 하는 일은 2026-12-20에 #1237에서 잘라 낸 이슈 #1677입니다.

frame/plan.md *Judgments of the run*, a correction row the orchestrator writes:
  Which frame statement this corrects: `frame/design.md` *Rule changes*, the `to` of the operations on
  "The daemon proposes neither the number nor the order." and on its Korean edition. In their place:
  the same `to` with its last clause as above.
```

```aicd
verdict: fixed 7b9b6262a
answer: `docs/architecture.md:522` and `docs/architecture.ko.md:522` now read the two `to` lines of `frame/design.md` *Rule changes* as the correction row committed at `db056e885` gives them: the dialog that asks is issue #1677. The changelog's opening said the dialog gains the ask in #1237's second part, so it now names issue #1677, cut from #1237 on 2026-12-20, and opens with `Issue #1237:` in place of `Issue #1237, its first part:`; the location line names it, since the finding's `location:` does not. The evidence's searches, run again at the fix's commit: `git grep -n -F 'remaining part of issue #1237' HEAD -- .` printed nothing, and `git grep -n -F '남은 부분' HEAD -- .` printed nothing; `git grep -n -F '#1677' HEAD -- docs apps` printed `apps/desktop/src/renderer/renderer.ts:814` and the two lines 522. A search of `#1237` under `docs` and `apps` printed only the citations of the issue in the code's comments and the cases' names, none of which places the dialog in it; these searches are a sample of the words, and a sentence placing the dialog in #1237 in other words would escape them. `node scripts/documents-check.mjs` exited 0.
location: `agentory/threads/1797756602-the-daemon-proposes-a-releases-number-and-order/changelog.md:3`
```

## Confirmations

What matched: whether the change does what the issue asks, as the cut narrows it. *Done when* item 2: the judgment reads the picked issues (`apps/desktop/src/daemon/daemon-release-proposal.ts:192-199`), the last release's tag of the remote (`apps/desktop/src/daemon/daemon-release-proposal.ts:240-249`, `apps/desktop/src/daemon/release-proposal.ts:255-263`) and the ledger's costs of earlier work items (`apps/desktop/src/daemon/daemon-release-proposal.ts:206`), and runs in the main checkout with no work item and no worktree of its own (`apps/desktop/src/daemon/daemon-role-sessions.ts:306-312`). The daemon's half of item 1: the answer gives the number with its grounds, the tracks with each issue's grounds in one line, and the issue that moves the version (`apps/desktop/src/daemon/release-proposal.ts:324-333`). The daemon's half of item 4: each failure is one `error` sentence (`apps/desktop/src/daemon/release-proposal.ts:269-313`). Read, and executed through the cases of `apps/desktop/test/daemon-release-proposal.test.ts` in the break run of `## Probes`, whose six other cases passed.

What matched: whether what worked before still works. The changes to code that ran before are the widened `beginHeadless` and `holdOf` of `apps/desktop/src/daemon/daemon-role-sessions.ts`, the account's refusal sentence of `apps/desktop/src/daemon/account-requests.ts:40`, the ledger's export opening and count of `apps/desktop/src/daemon/ledger-export.ts`, and the export of `above` in `apps/desktop/src/daemon/release-latest.ts`. Each keeps a work item's path as it stood: `item` non-null takes the old branch in every changed line. The readers of a session's or an entry's `workItemId` that the round followed find no work item for 0, as a deleted work item's id finds none: `apps/desktop/src/renderer/view/machine.ts:85-91`, `apps/desktop/src/renderer/view/removal.ts:94-98`, `apps/desktop/src/daemon/expected-spend.ts:61-96`, `apps/desktop/src/daemon/stage-models.ts:185-212` and `apps/desktop/src/daemon/chain/judgments.ts:507-521`. Read.

What matched: whether the tests protect the change, its seams broken. The seams the diff touches are the daemon's close of the subject, the removal's call of `dropped`, the handlers of the two client messages and the wiring that gives the subject the releases, the ledger and the role sessions. The phase 3 record claims a break of each, red. The round broke the close again and it failed as claimed (`## Probes`). The others the round read as claims: each names the case of `apps/desktop/test/daemon-release-proposal.test.ts` that fails, and the replaced text is the seam. The order of two asks is what no case holds, which is finding 1.

One subject: `apps/desktop/src/renderer/renderer.ts` grew by the three lines of the window's handler of `releaseProposal` in the table of the daemon's messages, which is that file's own subject, the window's connection and the table that takes each message to its handler.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` grew by the case of A14, which reads the orchestrator's definition and the bundle's README in the tree beside the file's other cases of those two files, so it still holds one subject, the texts of the role bundle.

## Nits

| What differs | Location |
|---|---|
| *Operational impact* says the pull request reads `Part of #1237` and that "The issue stays open for its second part." The second part is #1677, as `changelog.md` and #1237's section *Cut on 2026-12-20* name it, and #1237 keeps only what this branch builds. Whether the pull request closes #1237 or reads `Part of #1237` is the orchestrator's judgment by `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **A pull request closes an issue only where it meets every item**, once the run of A15 has shown its items or not. The sentence's reason names the wrong issue either way. | `agentory/threads/1797756602-the-daemon-proposes-a-releases-number-and-order/frame/plan.md:86` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite past the files the round ran. The crafter labels it `unverified`, and the label is honest: `gaps.md` names the broad run for it. | `agentory/threads/1797756602-the-daemon-proposes-a-releases-number-and-order/gaps.md` | the orchestrator, by its broad run `node scripts/gate.mjs` |
| Whether a proposal on a real login answers within the plan's bound, what it costs, and whether its answer reads (A15, and `frame/questions.md` Q2). No round starts a real session. | `apps/desktop/test/role-session-proposal.test.ts:52` | the orchestrator, by its run on the real path of `frame/plan.md` *Phases*, phase 3 |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, in the worktree | Named `apps/desktop/src/renderer/renderer.ts`, 942 lines against 939 at the merge base, and `apps/desktop/test/role-bundle-texts.test.ts`, 823 against 792; exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, in the worktree | Printed the one `gated` line of `apps/desktop/test/role-session-proposal.test.ts:52`; exit 0. |
| `node scripts/test-in-electron.mjs test/test_tmp_proposal_race.test.ts --reporter=default`, in the clone's `apps/desktop`; the probe mocks `repositoryOf` so the case ends the reads in its chosen order, sends ask 1 then ask 2 for one folder, ends ask 2's read and then ask 1's | The case failed (exit 1). The subject sent one message, an `error` to `requestId` 2 with `PROPOSAL_SAYS.replaced`, and asked for the environment twice, so ask 1 went on. |
| `node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --reporter=default`, in the clone's `apps/desktop`, with `const proposing = this.parts.releaseProposal.close();` of `apps/desktop/src/daemon/daemon.ts:392` replaced by `Promise.resolve()` through the `Edit` tool and restored after | The case that opens "stops the session of an ask withdrawn" failed at its line 292, `expect(runs(reading as number)).toBe(false)`; the six other cases passed (exit 1). `git status --porcelain` of the clone after the restore listed the probe file alone. |
