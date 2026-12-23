# Review round 2: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

```aicd
target: 87779f434, fixes 22fd7b08b..87779f434
```

## Findings

### 1. Where `origin` changes while the dialog is open, the record names an issue of the repository `origin` named before

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/daemon-carry.ts:144`, `apps/desktop/src/daemon/daemon-carry.ts:148`, `apps/desktop/test/daemon-carry.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` (*Probes*)
regression: round-1#1
recurs: round-1#1
```

Why it matters: `frame/design.md` H4 says the number is the issue's in the repository the remote `origin` names. `CarrySubject.carry`, which `702ffae5a` changed, takes the repository from the window's message and never reads `origin` again. The frame has the daemon read the checkout again at the press (A5), and the fix added the repository to what the draft fixes without adding it to that read. The unit is the one round 1's first finding names, `carry`.

In the probe, `origin` was set to another repository after the draft and before the press. The carry opened its issue in the repository of the draft, answered `unwritten: null`, and committed `state: carried #12`. In the repository `origin` then names, `#12` is another issue or none, and the next settle removes the directory.

It is a `should` and no `must`, because the issue does go to the repository the dialog named, so nothing is published where the person did not read it. It takes a change of the remote while the dialog stands open.

The fix reads the repository again at the press, before the checkout is read, so that nothing slow stands between that read and the opening. `goesTo` of `draftCarry` becomes a method of `CarrySubject`; it calls nothing else of `draftCarry`:

```ts
    // in `carry`, before `await checkCarry(folder, carry)`:
    // The remote can have changed since the draft, and the record names the issue by its number in the repository `origin` names.
    const now = await this.goesTo(folder);
    if (now.blocked !== null) throw new Error(now.blocked);
    if (now.repository?.toLowerCase() !== repository.toLowerCase()) throw new Error(`This checkout's remote \`origin\` names ${now.repository ?? "no repository"} now, and the draft named ${repository}. Open this again to read the repository again.`);
```

It adds one call of `gh repo view` to each press, so the cases that list the calls of `gh` change, and the comment above `const cli` in `carry` moves with it. The probe is the case to add. A3, A4, H3 and the rule that opens "A person carries a reversed decision", in both editions, list what a press refuses, and *Operational impact* of `frame/plan.md` lists the calls.

```aicd
verdict: fixed bb5142ea7
answer: At the press the daemon reads the checkout (A5, with no call of `gh`), then asks `gh repo view` again for the repository `origin` names, and refuses a new issue and a number given alike, with a sentence that names both repositories, where it is another one. The checkout is read once more after `gh` answered, so a checkout that moved meanwhile opens no issue. `CarrySubject.goesTo` is now the one read of a draft and of a press.
```

### 2. A window told that another carry opened the issue forgets it at the next opening, and its next press opens a second issue

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-carry.ts:152`, `apps/desktop/test/daemon-carry.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` (*Probes*); read `apps/desktop/src/renderer/carry.ts:189`
reopens: round-1#2
recurs: round-1#1
```

Why it matters: the close of round 1's second finding holds for an issue GitHub may hold. It does not hold for one GitHub certainly holds, told to a second window. A carry that waited behind one whose issue was opened and whose commit failed is refused with "the first opened issue #12 … Carry to #12." `carry` hands `refuseBehind` the mark `false` there, so the window keeps nothing. Closed and opened again, its dialog shows no sentence, an empty field for an issue that exists, and "Open the issue and carry" enabled.

The probe read no mark on that refusal, and the same window's next press opened a second issue. `protocol.ts` says `mayStand` is set where the carry "ended with GitHub holding its issue for all the daemon knows", which is the case here.

The mark is the whole fix, since the window already keeps a marked sentence:

```ts
      if (!("issue" in to)) this.refuseBehind(own, `the first opened issue #${String(number)}, ${url}, and its commit was not made. Carry to #${String(number)}.`, true);
```

The case that opens "opens no second issue for a carry that waited behind one" pins the marks as `[undefined, undefined, true, true]` and changes to four `true`. A7 and H3 of the frame, which speak of an issue GitHub may hold, name this one too.

```aicd
verdict: fixed 66cfa183f
answer: The refusal of a carry that waited behind one whose issue was opened and not written carries `mayStand`, so the window says it again at each opening, and the case that opens "opens no second issue for a carry that waited behind one" holds the four marks.
```

### 3. No case holds the environment or the end of the `gh` that reads the draft's repository

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-carry.ts:99`, `apps/desktop/test/daemon-carry.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-carry.ts` with two breaks of that line and `test/daemon-carry.test.ts` as the tests (*Probes*)
regression: round-1#1
```

Why it matters: the unit is `goesTo` in `draftCarry`, which `702ffae5a` added. The frame has the draft read the repository through the person's `gh` (H2), and the fix added that call without a case for how it runs. With an empty environment handed to it, every case passed. In use, `gh` would find no login, so every draft would be blocked. With the signal of the daemon's close taken off, every case passed too, and a `gh` that hangs would outlive the daemon's close for up to its limit of 60 seconds. The case added for round 1's fourth finding holds the environment of the press alone.

Both cases passed at the target, and each failed against its own break. They stand before the case that opens "ends the gh under way where the daemon closes":

```ts
  it("reads the repository of the draft with the environment of the person's login shell (A14)", async () => {
    const mine = `if [ "$OWLERY_CASE" = person ]; then echo '${JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: true })}'; else echo "another environment" >&2; exit 1; fi`;
    const { c } = await kept({ gh: ["/bin/sh", "-c", mine], gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", OWLERY_CASE: "person" } });
    expect(await drafted(c, 2)).toMatchObject({ repository: REPOSITORY, blocked: null });
  });

  it("ends the gh that reads the draft's repository where the daemon closes (A14)", async () => {
    const { gh, d, c } = await kept({ commitCloseWaitMs: 100 });
    gh.answer("repo view", { hold: true });
    c.send({ type: "draftCarry", requestId: 2, id: 1, directory: DIRECTORY, decision: 1 });
    const pid = await until(() => gh.held()[0], "the draft's gh to start");
    await d.close();
    await until(() => (runs(pid) ? undefined : true), "the draft's gh to end");
  });
```

```aicd
verdict: fixed 8308a7456
answer: Two cases of `daemon-carry.test.ts` hold the environment of the draft's `gh repo view` and its end at the daemon's close, and each break of the two is red. `bb5142ea7` has the press's read go through the same method and the second case hold the press's too.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the issue goes to the repository `origin` names and never to one `gh` picks. The dialog names it before the press (`apps/desktop/src/renderer/view/carry.ts:72`), and both calls take it as `--repo`. An issue at another address is refused, or answered as not written where it was opened. Finding 1 is what is left, where `origin` itself changes. The forms of an address were run against `gh` 2.92.0 (*Probes*): a trailing slash, `.git`, a port and an SSH address each gave the same repository, and a renamed one gave its new address. An SSH host alias, a user other than `git` before the host, a scheme in capitals, a file and another host each gave an error, which blocks the draft. A login in an `http` or `https` address is taken off before `gh` and the window see it.

```aicd
confirms: round-1#3
```
What holds: while the answer is awaited, the dialog says that the carry is under way and that a close does not stop it (`apps/desktop/src/renderer/view/carry.ts:109`). The place above the foot keeps the room, and `carry-dialog.test.ts` holds that the button does not move.

```aicd
confirms: round-1#4
```
What holds: the case that opens "runs gh with the environment of the person's login shell" stands in `apps/desktop/test/daemon-carry.test.ts`. Round 1 ran the same case against the break it names, where it failed.

What matched: whether a draft that waits on `gh` can be left and read. The draft is answered outside the queue of the main checkout's changes. Until it comes the dialog reads "Reading the record…", with "Cancel" on, holding the keyboard, and Escape closing it. The call ends at 60 seconds, and the draft is then blocked with that reason above the title and the body. An answer that comes after a close is let go by its request's number (`apps/desktop/src/renderer/carry.ts#takeCarryDraft`). Read, not run.

What matched: whether `mayStand` holds a person off a carry. It keeps a sentence and turns no button off, since `carryDialog` decides the button from the draft and the fields alone. The sentence stays after the person looked and found no issue, until the decision is carried or the page loads again. It is worded as what GitHub may hold, so it does not become false.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, and the fixes add the place of one sentence to the dialog of the carry.

One subject: `apps/desktop/src/renderer/renderer.ts` wires the window's modules to the daemon's messages, and the fixes hand one more field of the `error` message on.

The other two files `file-sizes-notice.mjs` names, `apps/desktop/src/daemon/github.ts` and `apps/desktop/test/daemon-release-settle.test.ts`, are unchanged since round 1. `case-candidates.mjs` prints the three lines of round 1. The one whose case the fixes changed is `paired`, `apps/desktop/test/view-carry.test.ts:98`, and it stands: it alone holds that the sentence of a carry that was made names the issue's repository.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the target | `gaps.md` *Not verified* | the orchestrator, in the broad run |
| What the real `gh issue create --repo` prints, and that it opens the issue in that repository | `apps/desktop/src/daemon/issue-opening.ts` | the orchestrator, in the run on the real path; the round opened no issue |
| An `origin` on a host other than GitHub's own that `gh` is logged in to. The dialog names the owner and the name and not the host | `apps/desktop/src/renderer/view/carry.ts:72` | the orchestrator; the round had no such host |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, first case: a daemon with a stand-in `gh`, a draft, then `git remote set-url origin` to another repository, then the press with the draft's commit and repository | `carried` with `unwritten: null` and an address in the draft's repository; the record holds `state: carried #12`; the press called no `repo view` |
| The same file, second case: a `pre-commit` hook that refuses, two carries of one decision, then a third press of it | the second is refused with "the first opened issue #12 … Carry to #12." and no `mayStand`; the third press made the second call of `issue create` |
| `gh repo view <address> --json url,hasIssuesEnabled` for 19 forms of a public repository's address | the same repository for a trailing slash, `.git`, `.git/`, a port, `http`, `www`, `ssh://`, the SSH host on port 443 and `git@host:path`; the new address for a renamed repository; an error for a host alias, a user other than `git` or none before the host, a scheme in capitals, `file://` and a host that is no GitHub |
| `agentic mutate apps/desktop/src/daemon/daemon-carry.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-carry.test.ts --bail 1"`, with the draft's `ended` taken off, and with `{}` for the draft's environment | 2 mutants, both survived |
| The same two breaks with the two cases of finding 3 added | the baseline passed, and both were red |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0 each, the lines under *Confirmations* |
