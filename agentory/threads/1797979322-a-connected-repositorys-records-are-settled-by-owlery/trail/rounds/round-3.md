# Review round 3: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

```aicd
target: bfaef017c, fixes 87779f434..bfaef017c
```

## Findings

### 1. A carry that waited behind one that opened the issue is not told of it where the checkout moved meanwhile, and its next press opens a second issue

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-carry.ts:129`, `apps/desktop/src/daemon/daemon-carry.ts:131`, `apps/desktop/test/daemon-carry.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` (*Probes*)
reopens: round-2#2
recurs: round-2#1
```

Why it matters: `frame/design.md` A9 has the second carry open no issue and be told what the first one was, where the first opened its issue and made no commit. `CarrySubject.carry` reads the checkout at line 129 and throws the sentence of the first carry at line 131, so a checkout that moved meanwhile is all the second window hears. A checkout that moves while the first `gh` runs is also a cause of the first commit's failure, so the two come together.

In the probe, a commit was made in the checkout while the first carry's `gh` ran. The first carry was answered with #12 opened and not written. The second was refused with "The checkout no longer stands at the commit this draft was read at. Open this again to read the decision again.", with no `mayStand` and no word of #12. The window did as told: the new draft was not blocked, and its press opened #13. The same happened where the first carry's `gh` gave no address.

The order of these two reads stood before the fixes, and round 2 did not see it. The mark of `66cfa183f` works wherever the sentence is thrown, so what is left is the place of the throw. The chain is `round-1#2`, `round-2#2` and this finding, so it holds three. It is a `should` as those were: it takes two windows, and the second issue goes where the person agreed to.

The fix moves the throw to the line after `const to = placeOf(message.to);`, before the environment is asked. Where the first carry committed, `own.refused` is null, and A5 refuses the second as before.

```ts
    // A carry that waited behind one that opened an issue, or may have, is told of that issue whatever the checkout and the repository read as.
    if (!("issue" in to) && own.refused !== null) throw own.refused;
```

With it, the file's 16 cases and these two passed. Without it, these two failed:

```ts
  it.each([
    ["was opened and not written", `${URL}\n`, /the first opened issue #12, .* Carry to #12\.$/u],
    ["may stand", "", /GitHub may hold the issue/u],
  ])("tells a carry that waited behind one whose issue %s of that issue, where the checkout moved meanwhile (A9)", async (_name, out, says) => {
    const { repo, gh, c, press, opened } = await kept();
    gh.answer("issue create", { out, wait: true });
    c.send(press(2));
    await until(() => (opened().length === 1 ? true : undefined), "the first press's gh to start");
    c.send(press(3));
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "other");
    gh.go("issue create");
    expect(await refused(c, 3)).toMatch(says);
    expect([marks(c, 3), opened().length]).toEqual([[true], 1]);
  });
```

```aicd
verdict: deferred #1859
answer: the third finding of its chain, and a should: the issue moves the read and takes the two cases of this record
```

### 2. No case holds that a carry to a given number goes through where it waited behind an opened, unwritten one

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-carry.ts:131`, `apps/desktop/test/daemon-carry.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-carry.ts` with the guard `!("issue" in to)` taken off that line and `test/daemon-carry.test.ts` as the tests (*Probes*)
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is `CarrySubject.carry`. The frame has the person carry to the number of an issue that stands (A4), and only a second opening refused (A9). `bb5142ea7` moved the refusal out of `open`, which a given number never reached, into `carry`, which it does, and put a guard there that no case holds. The code is right at the target. With the guard taken off, a window that sent the number itself would be refused and told to carry to it, and every case of the file still passed.

The chain is `round-1#1`, `round-2#1` and this finding, so it holds three. This case passed at the target and failed with the guard off:

```ts
  it("reads the issue whose number a carry gives, where it waited behind one whose issue was opened and not written (A4, A9)", async () => {
    const { repo, gh, c, press, opened } = await kept();
    standIn(join(repo, ".git/hooks/pre-commit"), "exit 1");
    gh.answer("issue create", { out: `${URL}\n`, wait: true });
    c.send(press(2));
    await until(() => (opened().length === 1 ? true : undefined), "the first press's gh to start");
    c.send(press(3, { to: { issue: 12 } }));
    gh.go("issue create");
    expect(await carried(c, 3)).toMatchObject({ issue: 12, title: "It exists" });
  });
```

```aicd
verdict: deferred #1859
answer: the third finding of its chain, and a should: the code is right, and the issue takes the case of this record
```

## Confirmations

```aicd
confirms: round-2#1
```

What holds: a press reads the repository `origin` names through the draft's own method, and refuses a new issue and a given number alike where it is another one, takes no issue or cannot be read. The order checkout, repository, checkout is better than the one round 2 proposed. The first read keeps A5's promise that a blocked checkout calls no `gh`. The last read stands directly before the `gh` that opens the issue, so the seconds `gh repo view` takes open no gap for the checkout. Taking off either read, the blocked refusal, or the comparison without regard to case each failed a case. What is left is a change of `origin` between the answer of `gh repo view` and the opening, which is the time of a few `git` reads.

```aicd
confirms: round-2#3
```

What holds: the environment and the close's signal of `gh repo view` are each held by a case, and each break of them failed. The draft and the press share the one method.

What matched: round 2's second finding is reopened by finding 1 for the order alone. Its mark holds: with `false` put back, the case of the four marks failed, and the window keeps a marked sentence at `apps/desktop/src/renderer/carry.ts#takeCarryRefusal`.

What matched: where `origin` changes after an issue was opened and not written, the dialog keeps that issue's number in its field, and the draft names the new repository. The press then reads that number in the new repository. The dialog shows the opened issue's address and the new repository's name before the press, so this is no finding. Read, not run.

What matched: the ten texts of *Rule changes* stand in the documents, in both editions, and A3, A7, H3, *Operational impact* and the new row of *Judgments of the run* agree with the code.

One subject: the four files `file-sizes-notice.mjs` names are those of round 2 with the same counts, and no fix of this range touched them. `case-candidates.mjs` prints the three lines of round 2 and none for the cases this range adds.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the target | `gaps.md` *Not verified* | the orchestrator, in the broad run |
| What the real `gh issue create --repo` prints, and that it opens the issue in that repository | `apps/desktop/src/daemon/issue-opening.ts` | the orchestrator, in the run on the real path; the round opened no issue |
| An `origin` on a host other than GitHub's own that `gh` is logged in to | `apps/desktop/src/renderer/view/carry.ts:72` | the orchestrator; the round had no such host |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts`: two carries of one decision, a commit made in the checkout while the first one's `gh issue create` runs, then a new draft and a press of the second window; once with an address from the first `gh` and once with none | both times the second carry was refused with the sentence of a moved checkout and no `mayStand`, the new draft was not blocked, and the press opened #13, the second call of `issue create` |
| `agentic mutate apps/desktop/src/daemon/daemon-carry.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-carry.test.ts --bail 1"`, with seven breaks of the press | red: the second read of the checkout off, the first one off, the blocked refusal off, the comparison by case, the mark `false`, the close's signal off; survived: the guard `!("issue" in to)` off |
| The same command with the case of finding 2 added, and the guard off, then `{}` for the environment of `goesTo` | the baseline passed, and both were red |
| `node scripts/test-in-electron.mjs test/daemon-carry.test.ts` with the two cases of finding 1, with and without its fix | 18 passed; 2 failed and 16 passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0 each, the lines under *Confirmations* |
