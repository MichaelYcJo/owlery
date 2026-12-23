# Review round 1: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

```aicd
target: 22fd7b08b against origin/release/next
```

## Findings

### 1. In a clone with an `upstream` remote, the carry can post the record to another repository without naming it, and the record then points to a different issue

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/carry.ts:70`, `apps/desktop/src/renderer/view/carry.ts:144`, `apps/desktop/src/daemon/issue-opening.ts:44`, `apps/desktop/src/daemon/daemon-carry.ts:114`, `apps/desktop/src/daemon/issues.ts:222`, `apps/desktop/src/daemon/decision-carry.ts:14`, `apps/desktop/src/shared/protocol-carry.ts`
evidence: executed `GH_PROMPT_DISABLED=1 gh issue view 1 --json number,url` in a scratch repository with the remotes `origin` and `upstream`; executed `node scripts/test-in-electron.mjs test/test_tmp_carry_elsewhere.test.ts` (*Probes*); executed `git grep -n -i "under your GitHub account\|under the person's GitHub account" -- docs apps agentory/threads/1797979322*`
```

Why it matters: an opened issue cannot be taken back, and here it can publish a person's private record in a project that is not theirs.

- **Which repository `gh` takes.** The daemon passes no `--repo`, so `gh` picks. With prompts off, as `github.ts#ghEnvironment` sets them, `gh` 2.92.0 read the issue from `upstream` and not from `origin`. A clone of a fork usually has both remotes. The run was `gh issue view`; that `gh issue create` picks the same way was not run, since it would open an issue.
- **The person is not told.** The dialog says "Owlery opens an issue under your GitHub account" and names no repository. The draft names none either. After the carry, `carriedSays` gives the number and the title without the address, though the answer holds the address.
- **The record then names a different issue.** The probe's stand-in `gh` answered with issue 12 of `upstream/project`, where `origin` is `person/project`. The daemon answered `unwritten: null` for a new issue and for a number the person gave, and wrote `state: carried #12` both times. Read in the person's own repository, `#12` is another issue or none. The next settle removes the directory all the same.

`frame/plan.md` *Alternatives considered* chose `#<number>` because "the record stands in the repository the issue is opened in". That does not hold here. `frame/design.md` A3 and H4 say "the repository `gh` resolves" and do not ask that the person be told which one it is.

The search printed the dialog's sentence, its case in `apps/desktop/test/view-carry.test.ts`, the row of the dialog in `docs/design.md` and `docs/design.ko.md`, the frame's A2 and *Rule changes*, and `changelog.md`. It is a search on words, so a statement in other words escapes it.

The names of the fix are not in the tree, and it changes H2, which says the draft calls no `gh`, so it is described:

```text
1. The daemon decides the repository once, at the draft, and the draft carries it as
   `<owner>/<name>`. It is either what `gh repo view --json nameWithOwner` answers in the
   main checkout, or the repository of the checkout's own remote. Where none can be read,
   the draft is blocked with the reason.
2. The dialog names it before the press: "Owlery opens an issue in <owner>/<name> under
   your GitHub account, ...".
3. `carryDecision` sends the repository back, and `gh issue create` and `gh issue view`
   both take it as `--repo`, so the press reaches the repository the person read.
4. The daemon compares the address `gh` gives with that repository. An existing issue whose
   address is elsewhere is refused before the write.
5. Where the repository is not the one the record stands in, either the carry is refused, or
   the state names it as `carried <owner>/<name>#<number>`, which the record's grammar reads.
6. The sentence after the carry names the issue's address.
Cases: two remotes, and an address of another repository for an opened and for a named issue.
The rule and the dialog's row in both editions, A2, A3, H2 to H4, the `chosen` row and
`changelog.md` state the same facts and change with it.
```

```aicd
verdict: fixed 702ffae5a
answer: The issue goes to the repository the remote `origin` names: `CarrySubject.draft` reads its address and whether its issues are on with `gh repo view`, the dialog names it before the press, `carryDecision` sends it back, and both calls of `gh` take it as `--repo`. An issue outside it is refused where the person named it and answered in `unwritten` where it was opened, compared without case. The list the frame's A14 gives blocks the draft. The branch of `whyNotOpened` for a repository with no remote is gone, since `--repo` needs none and the draft now says it. `docs/architecture.md`, `docs/design.md` and their Korean editions hold the changed rule. Its screenshots follow in `090e43ca6`.
```

### 2. The warning that GitHub may hold the issue is gone when the dialog opens again, and the next press opens a second issue

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/carry.ts:189`, `apps/desktop/src/renderer/carry.ts:139`, `apps/desktop/src/renderer/settle.ts:172`, `apps/desktop/src/daemon/daemon-carry.ts:97`, `apps/desktop/src/daemon/issue-opening.ts:69`, `apps/desktop/src/shared/protocol.ts:415`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_carry_dialog.test.ts` (*Probes*)
```

Why it matters: where `gh` ends without the issue's address, the answer tells the person to read the repository's issues before a second press (`frame/design.md` A6, A7). The window shows that sentence once and keeps it nowhere. An issue that was opened and not written is kept in `KeptCarry.opened`; an issue that may have been opened is not.

In the probe, the person closed the dialog while the carry waited, and the answer was lost. The dialog of the settle said that GitHub may hold the issue. The person pressed "Carry to an issue…" on the same row. The dialog of the carry opened with no warning and with "Open the issue and carry" enabled, and one press called `gh issue create` a second time. A close and a new opening of the dialog that showed the warning loses it the same way.

Not every refusal can be kept, because "The checkout no longer stands at the commit…" is no longer true once the dialog opens again. So the daemon has to say which refusal this is:

```text
1. `issue-opening.ts#whyNotOpened` marks the two ends whose sentence says that GitHub may
   hold the issue. The ends "did not start", "not logged in" and "no remote" carry no mark.
2. `daemon-carry.ts#carryDecision` sends the mark on the `error` message, as an optional
   field beside `unknown` (NAME NOT IN TREE: `mayStand?: true`). A carry refused because it
   waited behind such a one carries the mark too.
3. `carry.ts#takeCarryRefusal` takes the mark, and where it is set writes the sentence into
   `opened` of the decision's `KeptCarry`, also where the dialog is closed.
   `takeCarryDraft` already shows `opened` at the next opening.
4. The comments of `KeptCarry.opened` and of the `error` message, and H3, name the new use.
Case: in `carry-dialog.test.ts`, a `gh` that prints no address, a close, and the sentence
standing in `#carry-error` when the dialog opens again.
```

```aicd
verdict: fixed 38fc490a7
answer: The `error` of a carry carries `mayStand` where its sentence says that GitHub may hold the issue, a carry refused behind such a one included, and the window keeps that sentence for the decision, says it at each opening, also where the dialog was closed as it came, and lets it go once the decision is carried or the page loads anew.
```

### 3. Nothing says that a carry is under way, or that a close does not stop it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/carry.ts:116`, `apps/desktop/src/renderer/view/carry.ts:108`, `apps/desktop/src/renderer/view/settle.ts:51`, `docs/design.md:505`, `docs/design.ko.md:505`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_carry_dialog.test.ts` (*Probes*); read `apps/desktop/src/daemon/github.ts:68`, `apps/desktop/src/daemon/worktree-stands.ts`
```

Why it matters: this answers the question `frame/plan.md` *Judgments of the run* leaves to round 1. A person is left not knowing.

The probe read the dialog's text before the press and while `gh` was held. The one word that changed was "Cancel", which became "Close". The button still read "Open the issue and carry", now disabled, and the fields turned faint. That is also how a blocked draft's button looks. After a close, the dialog of the settle showed the same row with the same press as before the carry, and nothing about the one under way.

The wait can be long. The call of `gh` may take 60 seconds, and the carry first waits in the queue of the main checkout's changes, where a commit's hooks may run for up to 5 minutes. A person who closes the dialog to stop the opening has not stopped it, and no sentence tells them so.

The sentence belongs where the dialog keeps room for it, so that "Close" does not move under the pointer. The place above the foot, where a refusal stands, keeps that room, but its form is a refusal's. The words, with `waits` as a new member of `CarryWords` that the page draws in `--ink-muted`:

```ts
/** What the dialog says while the answer to a carry is awaited. */
export const WAITS_SAYS = "The carry is under way. Closing this does not stop it, and Owlery says here or in the dialog of the settle how it ended.";

// in `carryDialog`, beside `refusal` (NAME NOT IN TREE: `waits` of `CarryWords`, empty in `said`):
    waits: carrying ? WAITS_SAYS : "",
```

The row of the dialog in both editions of `docs/design.md`, and the frame's copy of it in *Rule changes*, state the sentence too, and `view-carry.test.ts` pins it.

```aicd
verdict: fixed 1c5e05af9
answer: While the answer is awaited the dialog reads "Owlery is carrying the decision. Closing this dialog does not stop it, and Owlery says here or in the settle's dialog how it ended.", in room it always keeps above its foot, so no button moves.
```

### 4. No case holds that `gh` runs with the environment of the person's login shell

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-wiring-work-items.ts:109`, `apps/desktop/src/daemon/daemon-carry.ts:112`, `apps/desktop/test/daemon-carry.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-wiring-work-items.ts` with the carry's `commandEnvironment` answering `{}` and `test/daemon-carry.test.ts` as the tests (*Probes*)
```

Why it matters: the carry acts "through the person's `gh`", under their account. With an empty environment handed to it, every case of `apps/desktop/test/daemon-carry.test.ts` still passed. A change that breaks this wiring would leave `gh` without the person's `HOME` and `PATH`, so it would find no login, and the suite would stay green. No break in the phase records covers this wiring.

This case passed at the target, and failed with the wiring broken as above. It stands before the case that opens "ends the gh under way where the daemon closes":

```ts
  it("runs gh with the environment of the person's login shell (A3)", async () => {
    const mine = `if [ "$OWLERY_CASE" = person ]; then echo ${URL}; else echo "another environment" >&2; exit 1; fi`;
    const { c, press } = await kept({ gh: ["/bin/sh", "-c", mine], gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", OWLERY_CASE: "person" } });
    c.send(press(2));
    expect(await carried(c, 2)).toMatchObject({ issue: 12, unwritten: null });
  });
```

```aicd
verdict: fixed e46dd258d
answer: A case of `daemon-carry.test.ts` holds that the carry's `gh` runs with the environment of the person's login shell, and fails where `daemon-wiring-work-items.ts` hands the carry another one.
```

## Confirmations

What matched: whether what worked before still works. The settle's plan gains one optional field and keeps its sentences (`apps/desktop/src/daemon/settle.ts:179`), and what the removal takes out is unchanged (`apps/desktop/src/daemon/settle-removal.ts#readRemoval`). Read, not run.

What matched: whether a path other than finding 1 removes a directory whose decision nobody carried. Read in `apps/desktop/src/daemon/decision-carry-checkout.ts` and `apps/desktop/src/daemon/daemon-carry.ts`: the state is written only after an address was printed or an open issue was read. The checkout is compared with the draft's commit before `gh` starts and again before the write. The state is read back from the new commit, and a failed commit puts the record back. A second press waits in the queue and meets the first one's commit or its refusal. A pull request's number and a closed issue are refused before the write.

What matched: whether a record's text can leave its fence. `issue-record.ts#fenced` opens each fence with one more backtick than the longest run in the text, the record's path stands in a fence, and the title's text stands in a code span. The body field holds the whole body that is sent, and the person can scroll it.

What matched: whether the sentence of a waiting release says what the settle then does. `apps/desktop/src/daemon/release-close.ts#closeSays` splits the directories as `settle-removal.ts#readRemoval` keeps them: one the reader cannot read and one that declares the release's branch are kept by both settles. A directory kept for an open row is not waited for at all, by `settle.ts#readSettledAt`. With the setting on, the sentence names neither the dialog nor the setting.

The directory that declares the release's own branch is named apart rightly, since "Settle the records…" on that branch keeps it by the same row. The words "level with the remote" stand: they are needed, since a checkout behind the remote settles an older tree, and they read plainly beside "push the commit it makes".

A press held over the answer to a carry, or over the settle's own commit, owes no case. A direct draw there replaces no element under the pointer: `showCarry` changes the texts of buttons that stay, and `takeSettled` draws the parts it already shows. The draw that does replace rows is the plan's, and `carry-dialog.test.ts` holds a press over that one.

One subject: `apps/desktop/src/daemon/github.ts` still holds the calls of `gh` for a pull request and the runner they share; the change adds only comment lines that name the new caller.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, and the change adds one dialog's markup and styles beside the other dialogs'.

One subject: `apps/desktop/src/renderer/renderer.ts` wires the window's modules to the daemon's messages, and the change adds the carry's entries to that wiring and no logic of the carry.

One subject: `apps/desktop/test/daemon-release-settle.test.ts` holds the daemon's settle of a release, and the two cases added are the close's sentence with that setting off and on.

The lines of `case-candidates.mjs`:

- `paired`, `apps/desktop/test/view-carry.test.ts:95` with cases of `navigation.test.ts` and `word-tries.test.ts`: the case stands. The bodies are alike only in shape, one call and one expected value, and it alone holds the sentence of a carry that was made.
- `unreached`, `GhCall` of `apps/desktop/test/github-stand-in.ts:31`: it stands. It is the type of the calls the stand-in answers, used by `answer` and `go` of that file, and the change adds two members that cases use.
- `unreached`, `VIEWS` of `apps/desktop/test/screenshots.ts:12`: it stands. It is the list of views the screenshot run draws, and the change adds `carry`, whose shots this work commits.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the target | `gaps.md` *Not verified* | the orchestrator, in the broad run |
| What the real `gh issue create` prints, which repository it picks where a clone has several remotes, and that GitHub holds an issue's title and body to 256 and 65,536 characters | `apps/desktop/src/daemon/issue-opening.ts` | the orchestrator, in the run on the real path; the round opened no issue |
| What `gh issue view` answers for the number of an issue that was moved to another repository. The daemon compares the number and not the address, so finding 1's fix would cover it | `apps/desktop/src/daemon/issues.ts:222` | the orchestrator, with the fix of finding 1 |
| The mutation runs the phase records claim, which the round read and did not run again | `trail/phases/` | the inspector, by sample |

## Probes

| Command | Result |
|---|---|
| `GH_PROMPT_DISABLED=1 gh issue view 1 --json number,url` in a scratch repository whose `origin` and `upstream` name two repositories on GitHub | exit 0, with an address in the `upstream` repository |
| `node scripts/test-in-electron.mjs test/test_tmp_carry_elsewhere.test.ts`: a daemon with a stand-in `gh` that answers `issue create` and `issue view` with issue 12 of `upstream/project`, in a repository whose `origin` is `person/project` | the draft names neither repository; both carries answered `unwritten: null` with the `upstream/project` address; the record holds `state: carried #12` for both decisions; neither call held `--repo` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_carry_dialog.test.ts`: the built app, with a stand-in `gh issue create` that waits and then exits with 1 and no address, and the dialog closed meanwhile and opened again | while it waited, the dialog's text differed from before the press only in "Close" for "Cancel"; the settle's dialog then said that GitHub may hold the issue; the dialog opened again held an empty `#carry-error` and an enabled "Open the issue and carry"; a press made the second call of `issue create` |
| `agentic mutate apps/desktop/src/daemon/daemon-wiring-work-items.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-carry.test.ts --bail 1"`, with the carry's `commandEnvironment` answering `{}` | no case failed: 8 passed |
| The same break with the case of finding 4 added, and `-t login` | the baseline passed, and the added case failed |
| `agentic mutate apps/desktop/src/daemon/daemon-carry.ts` with the same tests, and `readIssue` in place of `readOpenIssue` | a case of `test/daemon-carry.test.ts` failed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, the four files under *Confirmations* |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, the three lines under *Confirmations* |
