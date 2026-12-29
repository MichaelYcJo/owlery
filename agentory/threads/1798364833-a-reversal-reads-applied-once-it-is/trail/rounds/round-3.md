# Review round 3: 1798364833-a-reversal-reads-applied-once-it-is

```aicd
target: 6c7f0dcfa8567f507e8d56974eeb9e6e2338fc67, fixes 03398a0cf2388dbb596d7af9d31d185e04792924..6c7f0dcfa8567f507e8d56974eeb9e6e2338fc67
```

The round answers the three findings of round 2 and reviews the fixes of `45f9c119b`, `99fff91fc`, `6ddb05d64` and `1f9a3fcfe`. The range ends in a merge of the base, whose resolution changed nothing by hand. What the base brought is no part of the review, and the round held the work against the merged tree.

## Findings

### 1. The orchestrator agent is told to hold to a reversal that was handed back, while every other role holds to the decision

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/role-bundle/agents/orchestrator.md:79`, `apps/desktop/test/role-bundle-texts.test.ts:437`
evidence: read `apps/desktop/role-bundle/agents/orchestrator.md:79`, `apps/desktop/role-bundle/agents/crafter.md:198`, `apps/desktop/role-bundle/agents/proofer.md:67`, `apps/desktop/role-bundle/agents/inspector.md:118` and `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md:16`
```

Why it matters: *Scope* item 6 of the design says that a reader holds the tree "to its `decided:` where it stands `returned`". The crafter's, the proofer's and the inspector's text say so. The new sentence says otherwise for the orchestrator: it holds to the `reversal:` of a `returned` decision until the person marked its step taken. For `reversed` and `applied` the sentence is right, and it closes the gap round 2 named.

A person comes to the harm so. A fix pass hands back "Sign them with my key.", since it holds no key, and leaves the step. A later round leaves a finding on the commits' signing, or a pass asks about it. The orchestrator settles or rules by the reversal, so a crafter is sent to do what the pass before it could not do. Its own text tells that crafter to hold to `decided:`. Where the crafter does carry it out, the decision still stands `returned`, since a pass gets a block only for a decision that stands `reversed`. The inspector then reads the tree by `decided:`, and a decision the tree does not do is a ground on which it withholds. The person loses passes and rounds to that, and their row still reads "Reversed, and not carried out" over a tree that holds what they asked for. The round read this and ran no agent.

What becomes of a returned reversal is the person's, by the step that waits for them. So the orchestrator needs no exception for a step marked taken either. The text below ran in the round's clone: the case that pins it passes, and with it the other cases of the file.

```markdown
apps/desktop/role-bundle/agents/orchestrator.md, in place of the sentence that opens "Where the person reversed a decision, you hold to its":
A decision that stands `reversed` or `applied` is one the
   person reversed, so you hold to its `reversal:` in place of its
   `decided:`. You hold to `decided:` where one stands `returned`: a fix
   pass handed that reversal back, and what becomes of it is the person's
   to say.
```

```ts
// apps/desktop/test/role-bundle-texts.test.ts, in place of line 437:
    expect(flat("agents/orchestrator.md")).toContain("A decision that stands `reversed` or `applied` is one the person reversed, so you hold to its `reversal:` in place of its `decided:`. You hold to `decided:` where one stands `returned`: a fix pass handed that reversal back, and what becomes of it is the person's to say.");
```

```aicd
verdict: fixed 62866b799
answer: The round's text and its pin stand as given. All four roles now hold to decided: where a decision stands returned, as frame/design.md Scope item 6 has it. Cases that drive another program: none in apps/desktop/test/role-bundle-texts.test.ts
location: `apps/desktop/role-bundle/agents/orchestrator.md:79`
```

### 2. The release note and the rule deny the view's carry where the merged commit holds the same words as not carried out

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/changelog.md:16`, `docs/architecture.md:499`, `docs/architecture.ko.md:499`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts` in `apps/desktop` with a probe added, as `## Probes` gives it, and `git grep -n "same words" 6c7f0dcfa -- docs apps/desktop/src agentory/threads/1798364833-a-reversal-reads-applied-once-it-is`
regression: round-2#1
```

Why it matters: both sentences came with the fix of round 2's finding 1, and the rule's is round 2's own text. They say that the view offers no carry where the merged commit holds a reversal of the decision in the same words. The code looks for one that stands `reversed` there. Where the pass's record merged too, the commit holds the same words as `returned`. The probe pressed "Reverse" with those same words, and the lists named the reversal late with a draft nothing blocks.

A person who got hold of a key says "Sign them with my key." again after the merge. The view offers the carry, which is right. The release note tells them that the settle offers it instead. The settle offers one only while the step in the merged record is left, so a person who follows the note after marking that step taken before the merge finds no row there. Nothing they said is lost, since the row in the view holds the press.

The search is a sample, since a statement in other words escapes it. It prints also the comments of `apps/desktop/src/daemon/late-reversals.ts` and `apps/desktop/src/daemon/carry-place.ts`, which name the state and hold.

```markdown
changelog.md, line 16, in place of what follows "reaches no fix pass.":
The row then offers "Carry to an issue…". Where the commit that merged holds that reversal in the same words with no fix pass's answer, "Settle the records…" offers it instead.

docs/architecture.md, line 499, in place of "A reversal the merged commit holds in the same words is the settle's":
A reversal the merged commit holds in the same words, on a decision that stands `reversed` there, is the settle's

docs/architecture.ko.md, line 499, in place of "머지된 커밋에 같은 말로 담긴 뒤집기는 settle의 몫이고":
머지된 커밋에 같은 말로 담겨 있고 거기서도 결정이 `reversed`인 뒤집기는 settle의 몫이고
```

```aicd
verdict: fixed c193bdd43
answer: The round's texts stand as given, read against late-reversals.ts in each state of the merged commit: reversed in the same words gives the settle; reversed in other words, applied, returned with its step left or taken, and no block give the view's carry. The evidence's listing still prints, of this fact, both corrected sentences, late-reversals.ts:4 and carry-place.ts:81, which say reversed or where it still stands, and round-2.md, a record of its round; its other lines tell of other facts.
location: `docs/architecture.md:499`, `docs/architecture.ko.md:499`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/changelog.md:16`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `apps/desktop/src/daemon/late-reversals.ts:60` and `apps/desktop/src/daemon/carry-place.ts:106` compare the person's words beside the number. The state of the finding now names the reversal late, drafts it with the new words and carries it. The case at `apps/desktop/test/daemon-late-reversals.test.ts:188` holds it, and the round ran the file whole at the target. The words of both sides come from one reader, so no difference of spacing parts them.

What holds beside it: the key of a carry in `apps/desktop/src/daemon/daemon-carry.ts:94` now names the place, as the window's own key does. Two carries of one place still tell each other of an issue that may stand. The narrowed sentence under the step is true in each state the round followed, a clone that lacks the merged commit among them.

```aicd
confirms: round-2#2
```
What holds: `## Removes` and *Operational impact* speak of this pull request and name #2171 for what the first one did, and `pr.md` closes the issue.

```aicd
confirms: round-2#3
```
What holds: the note says that the first pass of a round "asked a question".

What matched: whether what worked before still works. A merged commit that holds the decision as made or as `returned`, one the clone lacks and one with no record each read as before, and a carry of a decision the worktree holds as `returned` is refused as before.

What matched: the merged tree. What the base brought bounds a stop of the daemon, and no rule or unit of this work states another bound. A commit such a stop ends is the kept commit phase 2 reads.

What matched: the shots. The two of the merged work item show the narrowed sentence whole under the step, "Reverse" on the returned decision and the carry on the late one, in both appearances. The two of the settle were not touched by the fixes.

What matched: the limits. `gaps.md` is right that a merged record whose first reversal has no step beside it can only be carried at the settle, and each row and each draft gives its own words.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the one line round 2 judged, and both cases stand as it says. The command `node scripts/file-sizes-notice.mjs --grew origin/release/next` named the files round 2 named. The one the fixes grew, `apps/desktop/test/role-bundle-texts.test.ts`, gained one line on the role texts it holds.

Carried from round 2: that the frame, the phases and the orders of acts outside the fixes hold.

Cases that drive another program:

- `apps/desktop/test/daemon-late-reversals.test.ts` "is named late where the merged commit holds the decision's first reversal with no pass's word on it": the refusals at line 192 stand on the lists the client was sent, shown reached by `listed` in the start of `kept`; the drafts at line 200 stand on the reversal's commit and on the lists that name it late, shown reached by the waits at lines 195 and 196; the read of the lists at line 204 stands on the carry's commit read, shown reached by the answer at line 202 and the wait at line 203
- `apps/desktop/test/daemon-late-reversals.test.ts` "is carried from the worktree while the first words' carry": the carry sent at line 218 stands on the reversal's commit and the lists, shown reached by the waits at lines 211 and 212, and stays queued behind the turn held at line 217; the settle's carry at line 222 stands on that carry queued, shown reached by the draft's answer at line 219; the release at line 225 stands on the settle's carry ended, shown reached by its answer at line 223
- none in `apps/desktop/test/view-decisions.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`: values and texts

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | rows 1 to 4 of `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/gaps.md`, whose label `unverified` holds | the broad run |
| Whether a real session in a pane answers with the block and tells the person | row 5 of the same file, S12 and H4 | the orchestrator, by the run on the real path |
| The drawing `user-flow.md` shows phase 4 alone, and is drawn once no round follows | `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/user-flow.md` | the orchestrator, before the inspection |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts test/view-decisions.test.ts test/daemon-late-reversals.test.ts` in `apps/desktop` of the round's clone at the target, with finding 1's text and its pin, and with a probe in the last file: the merged commit holds decision 1 as `returned`, and "Reverse" says its very words again | 77 cases passed, those of round 2's finding 1 among them. The probe printed the reversal as late, with the merged commit known, and a draft that nothing blocks |
