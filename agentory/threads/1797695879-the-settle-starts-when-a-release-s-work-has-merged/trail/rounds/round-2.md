# Review round 2: 1797695879-the-settle-starts-when-a-release-s-work-has-merged

```aicd
target: c7729cec3, fixes feedac7f2..e90b0eec7
```

This is the verifying round after round 1's fix pass. The round read round 1's record first. Then it read issue #239 with its comments, `routing.md`, and the code of the fix diff `feedac7f2..e90b0eec7` (`827ac1fab`, `717c86946`, `e10d12e04`, `e90b0eec7`) with the code it calls. It opened the frame and the other records after that, at `c7729cec3`. It worked in a `git clone --no-local` of the branch at `c7729cec3` in its scratch directory, written `<clone>` below. The worktree's `node_modules` were copied into the clone; the runner reaches vitest by path and no file `.bin` holds.

Carried from round 1 as coordinates: where the close reads its directories (`settle.ts#readSettledAt`) and where the settle reads its removal (`settle-removal.ts#readRemoval`). Both were opened again at the target. The fix pass's `seen red` and mutation claims in round 1's close blocks were carried as claims and not run again. Those are the A7 case red against `feedac7f2`, the closing case red against `827ac1fab`, the 5 and 2 mutants of the first close, and the 3 survivors that `e10d12e04` turned red. The round's own run was the probe of finding 1, aimed at the seam where the two fixes meet.

## Findings

### 1. A closing release whose merge the person kept loses the sentence that its pull request waits for the person's merge, and tells the person the close waits for a directory, when the close does not

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-release-close.ts:285`, `apps/desktop/src/daemon/release-settle.ts:124`, `apps/desktop/src/daemon/release-settle.ts:111`, `apps/desktop/src/daemon/daemon-release-settle.ts:56`, `apps/desktop/src/daemon/daemon-release-close.ts:242`, `apps/desktop/test/daemon-release-settle.test.ts`, `apps/desktop/test/release-settle.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_closing_keeps.test.ts -t "PROBE closing keeps"` in `<clone>/apps/desktop` (see `## Probes`); executed `git grep -n -F "which the close of the release waits for" c7729cec3 -- apps docs agentory`; executed `grep -n "routing(BRANCH)\|state: \"closing\"" test/daemon-release-settle.test.ts test/daemon-release-close.test.ts` in `apps/desktop`; read `apps/desktop/src/daemon/daemon-release-close.ts:273-306`, `apps/desktop/src/daemon/settle.ts:403-407`, `apps/desktop/src/daemon/settle-removal.ts:155-166`
regression: round-1#2
recurs: round-1#1
```

Why it matters: the unit is `daemon-release-close.ts#ReleaseCloseSubject.followClose`, whose branch for an open release pull request under the person's merge now reads the settle at line 285. That read reaches `release-settle.ts#settleSays.keeps`. The frame, by its correction rows, reads the settle for a `closing` release while its pull request into the default branch waits (*Scope* item 3). It also gives the settle's own sentence where every directory the close waits for is one the removal keeps (A7). The fix of round-1#2 (`717c86946`) sent the closing read under the person's merge through `startSettle`. The sentence that read reaches was written by round-1#1's fix (`827ac1fab`) for the close's own read, where the close does wait. So the defect came from joining the two fixes: the sentence's clause "which the close of the release waits for" holds in `openClose`'s own read, and in `merge`'s read before Owlery's merge (`daemon-release-close.ts:329`), where `closeOwed` holds the merge. It does not hold under the person's merge. There `followClose` never reads whether the release is settled: the person merges the release's pull request, the remote's tag is read, and the release reads `closed` (`daemon-release-close.ts:288-306`).

The probe gave a `closing` release with #92 open into `main`, the person's merge, the setting on, and a tip whose one unsettled directory `1-a` declares the release's branch. Over three reads, the release's only sentence was "Owlery's settle keeps agentory/threads/1-a (its routing.md declares the branch release/v0.8.0, the release's branch, so it is that branch's own work), which the close of the release waits for, so it starts no settle: mend or remove it by hand.". The sentence "The release's pull request #92 waits for your merge into `main`, then for the tag `v0.8.0` on its merge commit." never came. Before `717c86946`, that release kept the second sentence. So the person now reads that the close waits for a directory, when nothing of the close waits for it. The row also no longer tells them that the release's pull request waits for their merge. A person who takes the sentence at its word leaves #92 alone until the directory is mended. A directory that declares the release's branch is kept as that branch's own work, so the person may have had no reason to mend it.

The class is each sentence `startSettle` can give in the place of the person's merge sentence (`release-settle.ts#settleSays`, listed from `settleStep` and `startSettle`). `waits`, `closed`, `other` and `failed` each say only what holds of the settle. Of them, only `keeps` states a wait of the close. No case reads a `closing` release whose tip holds a directory the removal keeps. The grep printed the A7 case's `routing(BRANCH)` at line 323 of the open release alone, and the closing releases at lines 340 and 363, neither of which keeps a directory. The grep is a probe of absence and no proof. The search on the clause printed `release-settle.ts:124`, and its pins at `daemon-release-settle.test.ts:328`, `release-settle.test.ts:80` and `release-settle.test.ts:88`. It also printed round 1's close block, a record no later step acts on. The search is a sample, since a statement in other words escapes it. The sentence of `docs/architecture.md` and its `.ko.md` edition names the condition and not the clause, and stays true under the fix below.

The fix runs through `daemon-release-settle.ts#startSettle` and `release-settle.ts#settleStep`, the units round-1#1 named, and through `followClose`, the unit round-1#2 named. It keeps the clause for the close's own read and gives the read under the person's merge a sentence that names the release's pull request. It changes no step the settle takes.

```ts
// apps/desktop/src/daemon/daemon-release-settle.ts, SettleFacts
  /** The release's pull request into the default branch that waits for the person's merge, where `followClose` reads the settle of a `closing` release whose merge the person kept (`openClose` with `reads` `settle`); null in the close's own read and in `merge`'s. */
  personMerges: { number: number; defaultBranch: string } | null; // NAME NOT IN TREE: SettleFacts.personMerges

// apps/desktop/src/daemon/daemon-release-settle.ts, startSettle
    const step = settleStep({ branch: release.branch, openPullRequests: facts.openPullRequests, found, removes: removal.removes, kept, personMerges: facts.personMerges });

// apps/desktop/src/daemon/daemon-release-close.ts, openClose
      const personMerges = reads === "settle" && release.close?.pullRequest ? { number: release.close.pullRequest.number, defaultBranch: release.defaultBranch } : null;
      const says = await startSettle(release, { folder, cli }, { workItems, openPullRequests: pulls.open, unsettled, tip, personMerges });

// apps/desktop/src/daemon/release-settle.ts, settleStep: the parameter `personMerges?: { number: number; defaultBranch: string } | null` beside `kept`, and
  if (removes.length === 0) return kept.length === 0 ? { does: "nothing" } : { does: "say", says: settleSays.keeps(kept, personMerges ?? null) };

// apps/desktop/src/daemon/release-settle.ts, settleSays
  /** Every directory the close waits for is one the removal keeps, so no settle starts: each is named with the reasons the removal keeps it (A7). Where the person keeps the merge of the release's pull request, which waits, the sentence names that pull request, since the close itself waits for nothing more. */
  keeps: (kept: readonly SettleKept[], personMerges: { number: number; defaultBranch: string } | null = null): string => {
    const named = joinedWithAnd(kept.map(({ directory, rows }) => `${directory} (${rows.map(({ why }) => why).join("; ")})`));
    const them = kept.length === 1 ? "it" : "them";
    return personMerges === null
      ? `Owlery's settle keeps ${named}, which the close of the release waits for, so it starts no settle: mend or remove ${them} by hand.`
      : `Owlery's settle keeps ${named}, so it starts no settle: mend or remove ${them} by hand before you merge the release's pull request #${String(personMerges.number)} into ${codeSpan(personMerges.defaultBranch)}, which would carry ${them} there.`;
  },
```

The cases the fix owes: in `daemon-release-settle.test.ts`, a `closing` release with #92 open, the person's merge, and `1-a` declaring the release's branch, as the probe above sets it, expecting the second sentence at every read and no settle's branch on the remote. In `release-settle.test.ts`, the second sentence of `settleSays.keeps` for one and for two directories. The pins at `daemon-release-settle.test.ts:328`, `release-settle.test.ts:80` and `release-settle.test.ts:88` stay as they are.

```aicd
verdict: fixed eebdc2dd4
answer: Took the fix's way in my own words, after reading it against A7 and the correction row of *Scope* item 3. `followClose` composes the person's merge sentence once (`closeSays.personMerges`) and hands it to `openClose`, whose parameter `personMerges: string | null` replaces `reads: "close" | "settle"`. The parameter keeps both kinds the old one decided: null is the close's own read and `merge`'s, and a sentence is the settle-alone read before the person's merge. The sentence reaches `settleStep` through the new field `SettleFacts.personMerges`, a field of a type the tree already holds, so no fold was owed. Where the removal removes nothing, `settleSays.keeps(kept, personMerges)` keeps the round-1 sentence with its clause where `personMerges` is null. Under the person's merge it gives "Owlery's settle keeps <directories with reasons>, so it starts no settle: mend or remove it by hand before you merge the release's pull request." followed by the person's merge sentence word for word, so the row names the kept directories and still says that #92 waits for the person's merge and the tag. I took the sentence itself and not number and branch, as the paste-ready fix had, because the person's merge sentence already has one home. New cases: the closing case of `daemon-release-settle.test.ts` (#92 open, person's merge, `1-a` declaring the release branch, three reads), and the `settleSays.keeps` case for one and two directories in `release-settle.test.ts`; both shown red with `agentic red --from d1185c648`, the received sentence being the one with "which the close of the release waits for". The `settleStep` case of `release-settle.test.ts` stays green against the old code, which ignores the argument, and was shown red by mutant 1 below. The same closing case also reads the release under Owlery's merge, where the close does wait, and pins the round-1 sentence there with no `pr merge`; that half was shown red by `agentic mutate` with `merge`'s read of `openClose` given a person's merge sentence (it timed out at line 367 waiting for that sentence). Mutation claim, `agentic mutate`: in `release-settle.ts` under `release-settle.test.ts`, `keeps(kept)` in place of `keeps(kept, personMerges)` in `settleStep`, the choice forced to the round-1 sentence, the choice forced to the new one, the new sentence without `personMerges`, and the pronoun fixed to "them", 5 of 5 red. In `daemon-release-settle.ts` under `daemon-release-settle.test.ts`, `personMerges: null` handed to `settleStep`, red. In `daemon-release-close.ts` under `daemon-release-settle.test.ts` and `daemon-release-close.test.ts`, `personMerges: null` handed to `startSettle`, the `if (personMerges !== null) return release` dropped, the empty sentence handed to `openClose`, and `says: null` kept in place of the person's merge sentence, 4 of 4 red. None survived. Paths into and out of `startSettle` and `settleStep`, the units round-1#1 named, each with its case at HEAD. Into `startSettle`: the open release's own read (the A4 case); the read before the person's merge (the A13 closing case and the new closing case); the read before Owlery's merge (the new case's second half). Out of `startSettle`: `settleRead` false gives null (the A5 case, #1001 open); the step's `nothing` gives null (the `(A2, A5)` closing case with #85 open, and the unit cases); `say` gives its sentence (below); a branch of another commit gives `other`, and an opened pull request gives `waits` (the A10/A11 case and the A4 case); a call that failed gives `failed` (the A10/A14/A16 case). Out of `settleStep`: another pull request open gives `nothing` (the unit case "does nothing while another pull request is open", the A5/A13 daemon case); the tip's settle open gives `waits` (unit "waits for the person's merge", the A4 and A13 daemon cases); nothing removed with `kept` and no `personMerges` gives the round-1 `keeps` (unit A7 case, the A7 daemon case, and the new case's Owlery half); nothing removed with `kept` and `personMerges` gives the new `keeps` (the new unit cases and the new closing daemon case); nothing removed and nothing kept gives `nothing` (the unit A7 cases, with and without `personMerges`); closed gives `closed` (the unit A11 case and the A10/A11 daemon case); merged gives `nothing` (the unit A7 case); otherwise `start` (the unit A4 and A7/A8 cases and the A4 daemon case). The finding's search `git grep -n -F "which the close of the release waits for" HEAD -- apps docs agentory` still prints `release-settle.ts:139`, the sentence's null branch, which stands for the close's own read and `merge`'s. It also prints the pins `daemon-release-settle.test.ts:244` (`KEEPS_OWN`, read by the A7 case and by the Owlery half of the new case), `release-settle.test.ts:86` and `:94`, and the round records `trail/rounds/round-1.md` and `round-2.md`, which no later step acts on. `docs/architecture.md` and its `.ko.md` edition name the condition and not the clause, and stand unchanged. The work item's `changelog.md` bullet "The release's row in "Open a release" says what the settle waits for" now ends with the sentence the row says under the person's merge (`a67e4ce71`), a path the finding's `location:` does not name. Runs at `88bfa8914`: `pnpm run typecheck` in `apps/desktop`, exit 0; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle.test.ts test/daemon-release-settle.test.ts test/daemon-release-close.test.ts`, 40 of 40 passed; the new daemon case run once with `OWLERY_TEST_SLOW=1`, passed. The suite, the repository-wide lint and the broad gate are unverified and the orchestrator's.
location: `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `release-settle.ts:111` gives `settleSays.keeps` where the removal removes nothing, and `daemon-release-settle.ts:55` hands it each directory of the removal's keeps that the close reads unsettled. The round read the class against the two readers. `settle.ts:403-407` counts a directory unsettled only where it holds no row and no reason of its memo. `settle-removal.ts:155-166` removes every directory it does not keep. So where the removal removes nothing, `kept` names every directory the close waits for. Each directory is named with its reasons: one that declares the release's branch, and one the reader cannot read. The same sentence follows a merged settle whose new tip holds only kept directories, since that read takes the same path. The A7 case at `daemon-release-settle.test.ts:319` pins the sentence at every read, and `release-settle.test.ts:61` and `:78` pin the step and the words. The `seen red` and mutation claims of the close block were read as claims. The close holds for the read it was written for. Finding 1 above is the clause that fails once round-1#2's fix reaches the same sentence.

```aicd
confirms: round-1#2
```
What holds: `daemon-release-close.ts:283-287` reads the settle of a `closing` release while its pull request into the default branch is open and the person kept its merge, where `Reach.settles` holds. It keeps the settle's sentence where one is given, and with `reads` `settle`, `openClose` stops at line 248 before `closeOwed`. Under Owlery's merge, `merge` still reads `openClose` with the close's own read (`daemon-release-close.ts:329`). The case at `daemon-release-settle.test.ts:338` starts the settle of the tip, keeps its sentence over two more reads, and returns to the person's merge sentence once #91 merged. The case at `:362` holds the person's merge sentence with #85 open into the branch and with the setting off. By reading, the three mutants the close names as survivors at `717c86946` now fail those assertions. The narrowing to an open pull request into the default branch is the frame's statement by the correction row of *Scope* item 3. The `regression:` line of finding 1 names this finding for the sentence the new read reaches.

What matched: the fix range does what the issue asks for its part. The settle the daemon starts now also starts for a release whose pull request into the default branch waits for the person's merge, after work made later for the release merged into its branch (`daemon-release-close.ts:283-287`, read; the case at `daemon-release-settle.test.ts:338`).

What matched: what worked before still works. With the setting off, `followClose` makes no new call: the guard `reach.settles` stands before the read at line 285, and the case at `daemon-release-settle.test.ts:362` reads no pull request into the branch there. The close's own read and `merge`'s read call `openClose` with `reads` at its default, so `closeOwed` runs there as before (`daemon-release-close.ts:201`, `:329`, read). A failure of the new read's fetch or list goes to `read`'s catch with the close's sentence of a failed read, as the correction row of A14 states (`daemon-release-close.ts:202-204`, read). This is one new failure path, and it is no regression, since that sentence is the close's for the same fetch in the open release's read.

What matched: the fix range's seams each carry a break claim of the fix pass. Those seams are the call at `daemon-release-close.ts:285`, its guard, the return at line 248, the sentence kept after it, and the hand-off of `kept` at `daemon-release-settle.ts:55-56`. The round broke none of them again. Its one run was the probe of finding 1, at the seam where the two fixes meet, which no claim held.

Case candidate `view-settings.test.ts:87`, paired by its body with four cases of other files: the fix range does not touch it, and it pins `SETTLES_SAYS`, a sentence a person reads, where each other case pins another constant through the shared shape `expect(<constant>).toBe("<text>")`, so it stands.

Case candidate `release-settle-github.test.ts:181`, paired by its title with `release-close-github.test.ts:138`: the fix range does not touch it, and each pins the call of its own finder, from the settle's branch into the release's branch and from the release's branch into the default branch, so it stands.

Case candidate `release-settle-github.test.ts:173`, paired by its title with `release-close-github.test.ts:123`: the fix range does not touch it, and `settlePullRequestOf` takes a pull request closed without a merge where `releasePullRequestOf` takes none, so it stands.

One subject: `apps/desktop/src/daemon/github.ts` the fix range does not change it, and it stays the reach of the pull request stage to the person's git and `gh`, with `pushCommit` split out of the push `pushBranch` made.

One subject: `apps/desktop/src/renderer/index.html` the fix range does not change it, and it stays the window's one page of markup, on the list of exceptions of `scripts/file-sizes.mjs`.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the fix range does not change it, and it stays the built-app cases of the dialogs the menus open.

## Nits

| What differs | Location |
|---|---|
| A16 says that with the setting turned off while a settle is open, the release's sentence names the settle's pull request among those open into the branch. Since the correction row of *Scope* item 3, a settle can also open from a `closing` release under the person's merge. There, turning the setting off leaves the person's merge sentence, which names no pull request into the branch; the case at `daemon-release-settle.test.ts:362` pins that sentence as A2's. | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/frame/design.md` *User scenarios & acceptance*, A16 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the owner takes a setting with no target branch for the issue's first *Done when* item, which names one | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/frame/questions.md` Q2 | a person |
| The settle's push and its `gh pr create` against GitHub, including a settle started while the release's pull request waits for the person's merge; every run reached a bare remote and a stand-in for `gh` | `agentory/threads/1797695879-the-settle-starts-when-a-release-s-work-has-merged/gaps.md` `## Not verified` | a person, by Q1 |
| The suite, the repository-wide lint and the typecheck at `c7729cec3`: unverified, since the broad gate is not a round's | the work item's branch | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` at `<root>` | named `apps/desktop/src/daemon/github.ts` (816), `apps/desktop/src/renderer/index.html` (2029) and `apps/desktop/test/menu-dialogs.test.ts` (832), none of which the fix range changes |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` at `<root>` | printed three `paired` lines: `view-settings.test.ts:87` by its body, `release-settle-github.test.ts:181` and `:173` by their titles |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_closing_keeps.test.ts -t "PROBE closing keeps"` in `<clone>/apps/desktop`. The file is a copy of `daemon-release-settle.test.ts` with one case: a `closing` release with #92 open into `main` under the person's merge, and `1-a` declaring `release/v0.8.0` on the remote's release branch, read three times | 1 failed: the release's only sentence was the settle's `keeps` sentence, "…, which the close of the release waits for, so it starts no settle: mend or remove it by hand.", with the release `closing`; the person's merge sentence the case expected never came |
