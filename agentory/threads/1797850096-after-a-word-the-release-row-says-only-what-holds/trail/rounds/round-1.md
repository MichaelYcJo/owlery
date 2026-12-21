# Review round 1: 1797850096-after-a-word-the-release-row-says-only-what-holds

```aicd
target: 1ea317212 against origin/release/next
```

This is the first round of this work item, so it carries no verdict from an earlier record. The diff read is `git diff origin/release/next 1ea317212`, after `git fetch origin`. The merge base is `697347a68`, the tip of `origin/release/next`. The facts of release 0.15.0's writes that #1699's `trail/rounds/round-1.md` findings 3 and 4 state were not carried: this round read them again with `git show v0.15.0:<path>`.

## Findings

### 1. With a daemon of release 0.15.0 still running, the row of a window of this build says "the number you gave; the orchestrator proposed undefined"

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/release.ts:161-180`, `apps/desktop/test/view-release.test.ts:313`
evidence: read `docs/architecture.md:88`, `apps/desktop/src/renderer/view/release.ts:161-180`, `apps/desktop/src/renderer/renderer.ts:328-332`, `apps/desktop/src/shared/protocol-release.ts:411-413`; executed `git show v0.15.0:apps/desktop/src/daemon/releases.ts` (its `numberTakenOf` returns `{ planned, grounds, says, at }`), `git show v0.15.0:apps/desktop/src/daemon/daemon-releases.ts` (its list spreads each release as the store reads it), `git grep -n numberTaken -- apps/desktop/src/renderer apps/desktop/src/main apps/desktop/src/shared` (no reader of the window's lists but `view/release.ts`) and `git show origin/release/next:apps/desktop/src/renderer/view/release.ts` (the same branch at the base)
```

Why it matters: the issue's subject is that the row says only what holds, and its item 3 is about the releases release 0.15.0 left open. After the update to the release that carries this work, the daemon of release 0.15.0 keeps running while any session runs. The window of the new build attaches to it (`docs/architecture.md:88`). That daemon lists `numberTaken` as its own store reads it, with the keys `planned`, `grounds`, `says` and `at` only. The window keeps the list as sent (`renderer.ts:332`), and `numberSays` reads the missing `word` and `proposed` as `undefined`. `undefined !== null` holds, so `release.ts:170` takes the branch of a word and `release.ts:171` writes `${taken.proposed}`. A release that release 0.15.0 numbered 0.9.0 from a planned 0.8.0 then reads "The release takes 0.9.0, planned as 0.8.0, the number you gave; the orchestrator proposed undefined on these grounds: `...`." No person gave a word, and no number "undefined" was proposed. Where that daemon kept a rename's failure in `says`, this diff's mark at `release.ts:179` adds "Before your word this held:" in front of it.

The branch at `release.ts:170-171` already stood at the base (#1780), so this is no regression of this branch. It stands in the function this diff changes, and the release this work's item 3 is about meets it on the upgrade path. `takesWord` and `waitsForWord` read the same list without harm, since `undefined === null` is false and no field is offered. No case gives `numberSays` a `numberTaken` in release 0.15.0's form. The fix reads the absent keys as the daemon's own store reads an entry of release 0.15.0 (`daemon/releases.ts#numberTakenOf`).

```ts
// apps/desktop/src/renderer/view/release.ts, at the opening of numberSays
export function numberSays(release: { version: string; numberTaken: ListedRelease["numberTaken"] }): string {
  const held = release.numberTaken;
  if (held === null) return "";
  // A daemon of release 0.15.0, which a window of this build attaches to until it is replaced, lists no `proposed`, `word` or `milestoneSays`; each reads as this build's store reads an entry of that build (`daemon/releases.ts#numberTakenOf`).
  const taken = { ...held, proposed: "proposed" in held ? held.proposed : typeof held.grounds === "string" ? release.version : null, word: "word" in held ? held.word : null, milestoneSays: "milestoneSays" in held ? held.milestoneSays : null };
  // ... the rest of the function as it stands, reading `taken`

// apps/desktop/test/view-release.test.ts, in the case of R1, after the assertion at line 313
      // A daemon of release 0.15.0 lists the number it took with no `proposed`, `word` or `milestoneSays`.
      const zero15 = { planned: "0.8.0", grounds: "It moves", says: null, at: 0 } as unknown as TakenNumber;
      expect(numberSays({ version: "0.9.0", numberTaken: zero15 })).toBe("The release takes 0.9.0, planned as 0.8.0, the number the orchestrator proposed on these grounds: `It moves`.");
```

```aicd
verdict: fixed d0c13128e
answer: `view/release.ts#numberSays` now reads a `numberTaken` as `daemon/releases.ts#numberTakenOf` reads an entry of release 0.15.0: a missing `proposed` is the release's version where `grounds` is a text and null otherwise, a missing `word` and a missing `milestoneSays` are null. The paste-ready text was applied with one change: `held` is typed as the four keys release 0.15.0 lists plus the rest optional, since `"proposed" in held` narrowed `held` to never under the declared type. Shown red with `agentic red --from d321787e1` over `apps/desktop/src/renderer/view/release.ts` against `test/view-release.test.ts`, whose case of R1 gained the record's assertion on an entry in release 0.15.0's form: `agentic red: red (exit 1 with the paths as d321787e1 holds them, exit 0 at HEAD d0c13128e ...)`. A rename's sentence in `says` beside grounds reads with no mark, since `word` reads null, and the row joins `says` and `milestoneSays` in one order, so the sentence stands as before. No other reader of the window's lists reads `numberTaken` (the finding's own `git grep`).
```

### 2. Comments still state that every release whose merge the person kept waits for the word, and that a rename's sentence of an earlier build reads as `says`

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-release-close.ts:18-20`, `apps/desktop/src/daemon/daemon-release-close.ts:308`, `apps/desktop/src/daemon/release-number.ts:163`, `apps/desktop/test/releases.test.ts:350`
evidence: executed `git grep -n -E "person kept the release's merge|whose merge the person kept (waits|the close)" -- apps/desktop/src apps/desktop/role-bundle` and `git grep -n "reads as it stands" -- apps/desktop/src apps/desktop/test/releases.test.ts`; read `apps/desktop/src/shared/protocol-release.ts:411-413`, `frame/design.md` *Scope* item 6, `trail/phases/phase-1.md` *The place of what this phase changed*
```

Why it matters: *Scope* item 6 promises that each docstring and comment of the files G7 lists, `daemon-release-close.ts` among them, that states a fact this work changes states the new one. The phase 1 record claims "`daemon-release-close.ts` was not changed: its comments cite `waitsForWord` and the rule they name still holds". The comment at `daemon-release-close.ts:308` states the rule in its own words: "A release whose merge the person kept waits after its number, whatever the step gave, for the person's word on it". Since `protocol-release.ts:413`, a release whose number release 0.15.0 took does not. The file's header at lines 18-20 and the docstring of `NUMBER_SAYS.waitsForWord` at `release-number.ts:163` state the same universal. An agent that edits the close reads these first. #1698's merge into this branch is the next such edit, since #1698 changes this file. The comment of the case at `releases.test.ts:350` says "`says` reads as it stands, a rename's sentence an earlier build wrote there among it". That is the old reading A4 replaced, and the new case at `releases.test.ts:370` pins the opposite. #1699's round-1#3 named this comment among what the fix owed. The first search printed the three places in `src`, and the second printed `releases.ts:91` (true) and the test comment. Both searches are a sample of the facts' spellings.

```text
apps/desktop/src/daemon/daemon-release-close.ts, lines 18-20 of the header:
// where the release waits for the person's word on the number
// (`protocol-release.ts#waitsForWord`, issue #1699's W1: one whose merge the
// person kept and whose number no daemon of release 0.15.0 took, issue
// #1777's H3), the close then waits for it, before the settle and the release's pull request;

apps/desktop/src/daemon/daemon-release-close.ts:308:
    // A release that waits for the person's word after its number (`protocol-release.ts#waitsForWord`: one whose merge the person kept and whose number no daemon of release 0.15.0 took) waits whatever the step gave, before the settle and its pull request, and its milestone is not renamed meanwhile (#1699's W1, #1777's H3).

apps/desktop/src/daemon/release-number.ts:163:
  /** The close of a release that waits for the person's word after its number (`protocol-release.ts#waitsForWord`, issue #1699's W1 and issue #1777's H3) waits for it, whatever the step gave. */

apps/desktop/test/releases.test.ts:350:
      // The proposal reads as the version where the grounds are a text, and as none otherwise; `says` beside null grounds reads as it stands, and a rename's sentence that release 0.15.0 wrote beside grounds reads as `milestoneSays` (issue #1777's A4).
```

```aicd
verdict: fixed 3ee4d5acf
location: `apps/desktop/src/daemon/daemon-release-number.ts:21-22`
answer: The four places the finding names state the rule as the record gives it: `daemon-release-close.ts` header and its comment before `waitsForWord`, `release-number.ts#NUMBER_SAYS.waitsForWord`'s docstring, and `releases.test.ts`'s comment, all in d0c13128e, with each edit kept to the lines the finding names in `daemon-release-close.ts`. The finding's own search, run again after the last fix commit, printed `daemon-release-number.ts:22` (the header of the word's subject, "where the person kept the release's merge"), which I corrected in 3ee4d5acf, `daemon-release-number.ts:33` (already states H3) and `releases.ts:91` (true: it is the entry-form rule). `git grep -n "reads as it stands"` prints `releases.ts:91` (true) and `releases.test.ts:350` (now states A4). The search is a sample of the facts' spellings. Phase 1's record sentence "`daemon-release-close.ts` was not changed" stays as it reads, true of its own commit, and HEAD now holds the comment edit.
```

## Confirmations

What matched: whether the change does what the issue asks, read item by item. Item 1 and its *Done when*: `release-number.ts#wordParagraph` and `view/release.ts#numberSays` mark the daemon's sentence as what held before a word of another number, and say of a word with no sentence that it came before the orchestrator answered. That holds of a word before the step (W4) and of one that stopped a judgment (W5), since `daemon-release-number.ts` writes both through `giveWord` with no proposal and no sentence. Item 2: `releases.ts#numberTakenOf` reads `says` beside grounds, in an entry with no key `milestoneSays`, as `milestoneSays`, and `keepMilestone` writes `says` as read. Release 0.15.0's `keepMilestone` is its one write of `says` beside grounds (`git show v0.15.0:apps/desktop/src/daemon/releases.ts`, `git show v0.15.0:apps/desktop/src/daemon/daemon-release-number.ts`). Item 3: an entry with no key `word` reads `earlier`, and `waitsForWord` and `takesWord` refuse it. Release 0.15.0 never writes `word`, and this build's `takeNumber` writes `word: null` (`releases.ts:303`). Item 4: `docs/architecture.md:561` and `docs/architecture.ko.md:561` cite the row of `docs/design.md` and list nothing of it.

What matched: whether what worked before still works. An entry this build writes holds the key `word` from its step on, so it reads, waits and takes the word as on the base (`releases.ts:303`, `releases.ts:331`). The store writes `releases.json` from each entry's raw fields (`releases.ts:412`), so `earlier` never reaches the file. `settleBranch` and the settle's code stand as release 0.15.0 left them (`git diff --stat v0.15.0 HEAD -- apps/desktop/src/daemon/release-settle.ts apps/desktop/src/daemon/daemon-release-settle.ts` printed nothing). So a settle's pull request that release 0.15.0 opened is found again under its branch's name. The daemon's list spreads each release (`daemon-releases.ts:150`), so the mark reaches the window.

What matched: whether the tests protect the change. Each scenario A1 to A7 and F1 has a case, read at the coordinates the diff adds. The diff splits no module and moves no call. The behaviours it narrows, the wait of an entry of release 0.15.0 and the reading of its `says`, held no case at the base, and each new reading has its case. So no seam's break is owed. The case of A6 in `daemon-release-number.test.ts` was not run red by the build. Reading settles that it can fail: its release is `RELEASE`, whose merge the person keeps (`daemon-release-number.test.ts:58` overrides it only for `OWLERY`). Without the mark the close would wait and owe no rename, and the case's first wait, for the rename's sentence, would never end.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file owes a line of one subject.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case owes a line.

What matched: the suite's label is honest. `gaps.md` *Not verified* names the orchestrator's broad run for the full suite and the lint after each phase, and no record of the build claims either as passed.

Each new test was read against its group. The case of A1 and A2 in `daemon-release-number.test.ts:506` is the first daemon case that reads the body after a word (`git grep -n "w.body(" -- apps/desktop/test/daemon-release-number.test.ts` prints it and the case of M1 alone), so it stands. Its second and third daemons run the path of the first with inputs whose sentences `release-number.test.ts:258-264` already holds. In F1's case, the assertion at `release-dialog-word.test.ts:179` that the third row does not say "The close waits for your word" pins nothing. Both releases the case adds have branches that stand nowhere on the remote, so their close reads end at the failed fetch before any wait (`release-dialog-word.test.ts:16-21`). The row's missing field, at `release-dialog-word.test.ts:177`, is what holds F1's part on release 0.15.0.

## Nits

| What differs | Location |
|---|---|
| The cell names a case of `daemon` whose stand-in list holds open the settle's pull request that release 0.15.0 opened. The case at `apps/desktop/test/daemon-release-number.test.ts:562` lets this build's close open that settle and has a second daemon find it again, as `trail/phases/phase-1.md` records. The promise holds, since the settle's branch is named as release 0.15.0 named it, so only the cell's wording differs. | `agentory/threads/1797850096-after-a-word-the-release-row-says-only-what-holds/frame/plan.md` *Phases*, row 1, *Verified by*; `agentory/threads/1797850096-after-a-word-the-release-row-says-only-what-holds/frame/design.md` *User scenarios & acceptance*, row A6, *Verifiable how* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The drawing `user-flow.md` that `frame/design.md` *User flow* owes, which the orchestrator writes after the rounds | `agentory/threads/1797850096-after-a-word-the-release-row-says-only-what-holds/frame/design.md` *User flow* | the orchestrator |
| The meeting of this branch's rule of the wait with #1698's read of the version files once no wait holds, which #1698's merge into this branch brings | `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/shared/protocol-release.ts:411-413` | the round that reads the merge of #1698 |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, from `<root>` | "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/next.", exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, from `<root>` | no line, exit 0 |
| `git show v0.15.0:apps/desktop/src/daemon/releases.ts`, `git show v0.15.0:apps/desktop/src/daemon/daemon-release-number.ts`, `git show v0.15.0:apps/desktop/src/daemon/daemon-release-close.ts` | release 0.15.0 writes `numberTaken` as `{ planned, grounds, says, at }`, writes `says` beside grounds only in `keepMilestone`, and goes on from the number to the settle in one read |
| `git diff --stat v0.15.0 HEAD -- apps/desktop/src/daemon/release-settle.ts apps/desktop/src/daemon/daemon-release-settle.ts` | no line |
| `git grep -n -E "person kept the release's merge\|whose merge the person kept (waits\|the close)" -- apps/desktop/src apps/desktop/role-bundle` | `daemon-release-close.ts:18`, `daemon-release-close.ts:308`, `daemon-release-number.ts:22`, `daemon-release-number.ts:33`, `release-number.ts:163` |
| `git grep -n -F "orchestrator for none" -- apps docs` | `docs/architecture.md:561` alone, in the sentence of a word before the step, which holds |
