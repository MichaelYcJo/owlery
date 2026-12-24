# Review round 2: 1798062722-checks-that-never-come-free-the-bases-turn

```aicd
target: 8430ccb6b, fixes 64349391f..8430ccb6b
```

The six closes hold. Four faults came in with the fixes, two of them from words round 1 proposed. One is a line the pull request's check refuses. One is a state in which the new sentence is shown and is false. Two are sentences.

## Findings

### 1. The pull request's check refuses the last line of the design

```aicd
severity: must
kind: acted-on record
location: `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md:106`
evidence: executed `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root>`
regression: round-1#6
```

Why it matters: the unit is the design's closing line. The frame's form ends it with the framer's mark, the fix of round 1's finding 6 added a second sentence to that line, and the defect came with that commit. The check answers that the file "does not end with `Framed <date> by <who>, before the build.`, with any `Reframed <date> by <who>, after round <N>.` lines under it". A ready pull request is refused on it. A `Reframed` line has to name the framer, who did not make this change, so the sentence goes and git holds the amendment. `<root>` in the command is the repository's path.

```text
Framed 2026-12-24 by framer, before the build.
```

```aicd
verdict: fixed ab226e1f1
answer: The orchestrator put the closing line back in its form in the commit that adds this record. This pass left the line as it stands.
```

### 2. A pull request says that its work item no longer holds the turn while that work item holds it and is brought up

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-bring-up.ts:259`, `apps/desktop/src/daemon/daemon-pull-request.ts:535`, `docs/architecture.md:592`, `docs/architecture.ko.md:592`, `apps/desktop/test/daemon-stage-turn.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_back.test.ts -t "probe tmp"`
regression: round-1#2
```

Why it matters: the unit is the sentence of `passedOverSays`. The frame's S10 had it say that the turn went on, which stays true of the past. The fix has it say what is so now, "this one no longer holds that turn", and that is false once the turn comes back.

The turn comes back at a read held on the base's tip. That read starts the chain and takes the turn, and it then stores nothing, since the watch leaves out a work item whose chain runs. The stored `held` keeps the sentence through the merge, the gate and the inspection, until the pull request stage stores the pull request again. A probe passed a work item over at the limit, then let its check pass. While its chain merged the base, its pull request still said that it no longer held the turn. A lone work item with a slow check reaches this by itself.

Both editions say that the sentence goes when the work item takes the turn again, and that a new daemon's first read takes it off. Neither holds at a read that starts the chain. The code below makes both true, so the documents stay as they are.

The probe with this code showed the hold alone while the chain ran. `daemon-stage-turn`, `base-turn-reads`, `base-bring-up`, `file-sizes` and `citations` passed with it. The case fails at the target and passes with the code. The two other places that build a `BringUpSubject`, `apps/desktop/test/daemon-bring-up.test.ts:121` and `apps/desktop/test/daemon-merge-leaves.test.ts:283`, need the new act too, and the typecheck of the app names those two and nothing else.

```ts
// daemon-bring-up.ts, BringUpUses, before `checksLimitMs`; the class keeps it as it keeps `listing`:
  /** Stores the pull request given as the work item's, and tells the window: the one the work item stores without the sentence that its base's turn passed it over, as the work item takes a turn. */
  storeHeld: (workItemId: number, pullRequest: PullRequest) => void;

// daemon-bring-up.ts, takes:
  /** Gives the work item the turn of `base`, with none of its earlier reads counted, and not passed over. The pull request it stores loses the sentence that said so here, since a read that starts the chain stores nothing and the watch reads none while the chain runs. */
  private takes(folder: string, base: string, workItemId: number): void {
    this.turns.take(folder, base, workItemId);
    this.reads.delete(workItemId);
    this.passed.delete(workItemId);
    const stored = this.workItem(workItemId)?.pullRequest ?? null;
    const said = stored === null ? null : this.heldAfter(workItemId, stored);
    if (said !== null && said !== stored) this.storeHeld(workItemId, said);
  }

// daemon-wiring-pull-request.ts, beside `checksLimitMs`:
    storeHeld: (workItemId, pullRequest) => {
      parts.store.setWorkItem(workItemId, { pullRequest });
      parts.clientsSubject.broadcastInbox();
    },

// base-turn-reads.test.ts, in the uses of `held`:
    storeHeld: (id, pullRequest) => void stored.set(id, { ...stored.get(id)!, pullRequest }),

// daemon-stage-turn.test.ts, a case:
  it("says no more that the holder was passed over once a read brings it up again, while its chain runs (#1903 S11)", async () => {
    const s = await started({ checksLimitMs: 1 });
    await staged(s);
    await s.readOnce();
    await s.readOnce();
    expect(holds(s)[0]?.endsWith(passedOverSays(BASE, "running"))).toBe(true);
    s.passes(s.a);
    s.gh.set(`none-${String(s.w.id)}`);
    s.readAll();
    const running = await s.c.until(() => (s.c.workItem(s.a.id)?.chain?.state === "running" && s.merged(s.a) !== undefined ? s.c.workItem(s.a.id) : undefined));
    expect(running?.pullRequest?.held?.includes("no longer holds that turn") ?? false).toBe(false);
    await s.c.chain(s.a.id, "rested");
  });
```

The opening of `daemon-bring-up.ts` says that the subject "writes nothing to the branch, the worktree or the store itself". That stays true, since the act is another subject's.

```aicd
verdict: fixed 7a62802ee
answer: The act `storeHeld` is in, and `takes` has the stored sentence taken off through it. `takes` calls `heldWith` and not the proposed `heldAfter`, since `heldAfter` also frees a turn the store shows freed, and `onStage` leaves that to the next read. The daemon's case opens "is said lost no more once a read gives it back". It holds the chain in its merge with a hook, and reads the lists through a client that asked for nothing. It is red with the act not called, with nothing stored, and with the lists not sent. The proposed case let that last break through. A case of `base-turn-reads.test.ts` shows one store as the turn is taken again. It shows none at three reads of the holder, and none as a holder without the sentence takes the turn. It is red with the comparison of the two holds taken out. *Scope* item 4 and S11 of `frame/design.md` name the act and the read, at the orchestrator's word. The documents stay as they are.
location: `apps/desktop/src/daemon/daemon-bring-up.ts`, `apps/desktop/src/daemon/daemon-wiring-pull-request.ts`, `apps/desktop/test/daemon-stage-turn.test.ts`, `apps/desktop/test/base-turn-reads.test.ts`, `apps/desktop/test/daemon-bring-up.test.ts`, `apps/desktop/test/daemon-merge-leaves.test.ts`, `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md`
```

### 3. The rule on the press says that the press does not read two fields that the sentence before says it reads

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:562`, `docs/architecture.ko.md:562`, `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md:72`, `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md:87`
evidence: executed `git grep -n -i -e 'press reads neither' -e '누름은 그것을 읽지 않고' -- docs agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame`; read `apps/desktop/src/shared/merge-offer.ts:114`
regression: round-1#1
```

Why it matters: the unit is the sentence the fix added to the rule. The frame asked for no such sentence, round 1 proposed the words, and the fix took them. The sentence before says that each read "the press stores also reads GitHub's `mergeable` and `mergeStateStatus`", and this one that "the press reads neither". The press does read them, and the offer it judges by carries what they say. What holds is that it decides nothing by them. The command printed the two editions and the two items of *Rule changes*, and it is a search on words.

```text
docs/architecture.md, in place of "The press reads neither, and the merge Owlery makes for a work item reads from them only whether":
The press decides nothing by them, and the merge Owlery makes for a work item takes from them only whether

docs/architecture.ko.md, in place of "누름은 그것을 읽지 않고, Owlery가 작업을 위해 하는 머지는 그 머지에 필요한 검사가 GitHub의 목록에 없을 때 PR이 base와 충돌하는지만 거기서 읽습니다.":
누름은 그것으로 아무것도 정하지 않고, Owlery가 작업을 위해 하는 머지는 그 머지에 필요한 검사가 GitHub의 목록에 없을 때 PR이 base와 충돌하는지만 거기서 가져옵니다.
```

```aicd
verdict: fixed dda88a3fc
answer: Both editions and the two items of *Rule changes* take the round's words. The evidence command prints nothing now. The comment on `MergeState` in `apps/desktop/src/shared/protocol-github.ts` speaks of the window and the delegated merge alone and says nothing of the press, and `pr.md` and `changelog.md` say nothing of the two fields.
```

### 4. The comment on a failed read lost that the hold can change there

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:482`, `apps/desktop/src/daemon/daemon-pull-request.ts:648`, `apps/desktop/src/daemon/daemon-pull-request.ts:133`
evidence: read `apps/desktop/src/daemon/daemon-pull-request.ts:479`, `apps/desktop/src/daemon/daemon-bring-up.ts:220`
regression: round-1#4
```

Why it matters: the unit is the comments the fix shortened to make room. The frame asks in *Scope* item 6 that they state the new fact, the build stated it, and the fix took part of it out.

- **`readPullRequest`.** The comment says that at a failed call the stored pull request "keeps what the last read gave". `heldAfter` can add the sentence to `held` there, or take it off, and the words that said so are gone. An agent that trusts the comment would drop the call for a failed read.
- **`mergeRead`.** "It could not judge the merge where" follows a sentence about the bring-up, so it does not say who could not judge.
- **`PullRequestUses.bringUp`.** The end of a stage "tells so" now follows the clause on the hold, and says that the stage tells of a turn no longer held.

The other cuts lost nothing: the comment on `found` repeated `TurnRead`, which its type names, and what `mergeRead` tells `onRead` stands in `TurnRead` and in `onRead`'s own comment, the read that a bring-up follows among it. Each wording below keeps the file under its limit.

```text
readPullRequest, in place of "The bring-up counts such a call too (`BringUpSubject.onUnanswered`).":
The bring-up counts such a call too (`BringUpSubject.onUnanswered`), and `held` then gains or loses its sentence on the base's turn (`heldAfter`).

mergeRead, in place of "It could not judge the merge where":
The read cannot judge the merge where

PullRequestUses.bringUp, in place of "and which the end of each pull request stage that ended well tells so, for the turn the work item takes there":
and which each pull request stage that ended well tells of its end, for the turn the work item takes there
```

```aicd
verdict: fixed dda88a3fc
answer: The three comments take the round's meaning. On `readPullRequest` the words are "may gain or lose", since most failed reads change nothing in `held`. The file stays at 989 lines.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: no text of `docs` or `apps/desktop/src` says any more that no merge reads the two fields. The wording that replaced it has finding 3's fault.

```aicd
confirms: round-1#2
```
What holds: a lone work item is told nothing of others that wait, and a case with one work item of the base pins the whole text. The two cases that look for the sentence's absence look for its new words. The state in which the new words are false is finding 2.

```aicd
confirms: round-1#3
```
What holds: both editions name each act that drops the sentence, read against `clears`, `heldAfter` and `takes`, and say that an unended run and an unread list count as a check that runs.

```aicd
confirms: round-1#4
```
What holds: each comment the finding named states the addition, and `TurnHolder.read` names each caller that passes null.

```aicd
confirms: round-1#5
```
What holds: the two edits are in, and both breaks were run again and fail.

```aicd
confirms: round-1#6
```
What holds: H1 and H2 say what the build and the rule text do. The closing line that came with them is finding 1.

What matched: the change still does what the issue asks. The fix range changes no behaviour but the words of one sentence.

What matched: each item of *Rule changes* quotes text that stands once in the base's document, and the items applied to the base's two editions give the two editions at the target.

The states in which the new sentence can be shown, read one by one:

- **No other work item waits, another holds the turn, or nobody does.** It is true.
- **Checks run late, or a new head is pushed while another holds the turn.** It is true, and the reason is told of the past.
- **The base changed on GitHub.** The read finds that the merge is no longer Owlery's into that base, so the sentence goes and names no wrong base.
- **A failed read, and the first read after a restart.** It stays in the first and goes in the second, except where that read starts the chain.
- **The work item takes the turn at its stage.** The stage stores the pull request without a hold first, so it is gone.
- **The work item takes the turn at a read.** It stays, which is finding 2.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file: `apps/desktop/src/daemon/daemon-pull-request.ts` stands at 989 lines, as at the merge base. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line. Neither leaves a line to judge.

`pr.md` and `changelog.md` were read whole at the target, and no sentence of theirs was found false.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the repository-wide lint and the typecheck | `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_back.test.ts -t "probe tmp"`, a daemon with a limit of 1 ms that passes a work item over, then lets its check pass | While the chain ran and the base was merged, `held` still ended with the sentence that the work item no longer holds the turn. With the code of finding 2, `held` was the hold alone |
| `node scripts/test-in-electron.mjs` on `daemon-stage-turn`, `base-turn-reads`, `base-bring-up`, `file-sizes` and `citations`, with the code of finding 2 | 72 cases passed |
| The case of finding 2, `node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts -t "says no more"` | Failed at the target on the sentence, passed with the code |
| `agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts` with the two breaks of round 1's finding 5, on the cases of S1 with H1 and of S5 | 2 mutants, 2 red |
| The items of *Rule changes* applied to the base's two editions | Six items, each `from` found once, and both results equal to the target's documents |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root>` | It refused the closing line of `frame/design.md`. The rest is this round, the gate record and the inspection still to come |
