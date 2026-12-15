# Review round 1: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

```iadd
target: 3e17970fa against origin/release/v0.8.0
```

This round read issue #919 through `gh issue view 919`, then the diff against the base and the code it calls. It reached its view of the code before it opened the frame and the phase records. No earlier round exists, so this round carries no fact from one. `<scratch>` below is this round's scratch directory, outside the repository.

## Findings

### 1. "Continue" hands the release's issues over with every setup failed, in a repository that has a setup command, Owlery's own among them

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/release-dialog.ts:83`, `apps/desktop/src/renderer/view/release.ts:57-81`
evidence: read `apps/desktop/src/renderer/release-dialog.ts:83`, `apps/desktop/src/daemon/daemon-panes.ts:45-47`, `apps/desktop/src/daemon/worktree-setup.ts:347`, `apps/desktop/src/daemon/worktree-setup.ts:374`, `apps/desktop/src/daemon/daemon-releases.ts:255`, `apps/desktop/src/daemon/daemon-releases.ts:325`, `apps/desktop/src/daemon/daemon-creation.ts:509`; executed `git grep -n -F "setupCommand: null" -- apps/desktop/src` and `git grep -n -F "sends no setup command" -- agentory apps`
```

Why it matters: "Continue" is the one way the window offers to finish an opening that stopped, and it does not give the result of A1. A9 of `frame/design.md` promises that a continued opening gives A1's result. A1's result is the hand-over of the picked issues as the form's hand-over makes it, with each setup run as shown.

The control sends `setupCommand: null` at `release-dialog.ts:83`. `daemon-releases.ts:255` carries that null to the hand-over at `:325`. There `beginSetup` compares it with the command `.worktreesetup` holds (`worktree-setup.ts:374`). In any repository with a setup command, every work item the continue hands over then ends its setup failed with `COMMAND_CHANGED` (`worktree-setup.ts:347`). That sentence says ".worktreesetup changed after the setup was shown". That is false: nothing changed, and the dialog showed no command at all.

Each chain still starts once the setup no longer runs (`daemon-chain-run.ts:165`). So the framer and the crafter work in a worktree that was never set up. In this repository that means no `node_modules`.

The case that should catch this cannot. `daemon-releases.test.ts`'s repository has no `.worktreesetup`, so the continue's null and the real command are both null there. `trail/phases/phase-4.md` and `gaps.md` *Not done* name this gap and leave it to a follow-up. A step a later party "may file" does not keep the promise A9 makes in this pull request.

The fix has the dialog show the setup a continue runs before the press, and send that command, as the form and the press that opens a release already do. One shape of it follows. The search `git grep -n -F "sends no setup command" -- agentory apps` also prints `gaps.md:15` and `trail/phases/phase-4.md:22`, and the fix pass owes the `gaps.md` row a close. The search is a sample of one wording.

```ts
// view/release.ts: a release row names its version, so a continue can ask its plan.
export interface ReleaseRow {
  id: number;
  version: string;
  says: string;
  continues: boolean;
}
// each `return { id: release.id, ... }` in releaseRows gains `version: release.version`.

// release-dialog.ts: "Continue" first asks the plan of the release's version, and the
// row then says what the continue runs, with a second control that sends the command it showed.
const continuePlans = new Map<number, number>(); // the plan's request id -> the release's id
let continueShown: { release: number; plan: ReleasePlan } | null = null; // NAME NOT IN TREE: import ReleasePlan from ../shared/protocol-release

// in the Continue button's click handler, in place of the ask of continueRelease:
const repo = folder();
if (repo === undefined) return;
const requestId = request();
continuePlans.set(requestId, row.id);
send({ type: "planRelease", requestId, repo, version: row.version });

// in takeRelease, before the dialog's own plan:
if (message.type === "releasePlan" && continuePlans.has(message.requestId)) {
  continueShown = { release: continuePlans.get(message.requestId) as number, plan: message };
  continuePlans.delete(message.requestId);
  showRelease(); // the row says planSays-like setup words for continueShown.plan, and offers "Continue with this setup"
  return true;
}

// the press of "Continue with this setup":
ask(RELEASE, (requestId) => (presses.add(requestId), { type: "continueRelease", requestId, release: continueShown.release, setupCommand: continueShown.plan.setupCommand }));
```

A daemon case that writes a `.worktreesetup` into the repository of `releasing()`, stops an opening, and continues it with the command shown should see each handed-over work item's setup run, and `COMMAND_CHANGED` on none.

```iadd
verdict: fixed a4a57d877
answer: "Continue" now asks the plan first. `view/release.ts#releaseRows` takes the dialog and gives each row its `version`, `planned` and `sends`. A stopped release whose version the dialog holds says `planSays` of that plan in its row, and sends only once the plan answered with no refusal; `planOf` is exported for the dialog. In `release-dialog.ts`, a press of "Continue" whose row does not send puts the release's version into the field, drops the plan held (922106099: a plan read before the press pushed the branch said "Cuts" and was offered at once) and asks the plan. The row then shows what the continue takes and the command each work item runs, and its control reads "Continue with this setup". That press sends `continueRelease` with `setupCommand` the plan showed. The fix went to the built-app case and the view's cases, which the finding's `location:` does not name, and to `gaps.md` and `changelog.md`. The built-app case now commits a `.worktreesetup` that notes each worktree whose setup runs, and stops the opening at the hand-over. It presses "Continue" once with no version typed and once with 0.9.0 typed and planned, and then presses "Continue with this setup". It sees each of the two work items' setup run (110a834c9, 486e50323). The case ran red against 486eeb1dc's dialog and view through `agentic red`. `agentic mutate` turned 7 of 7 mutants of the dialog red, the null `setupCommand` among them, after two survivors were closed by those two commits; and 7 of 7 of the view's rows, after ce8546655 closed one survivor (a version typed between spaces). The round's suggested daemon case was not added: the daemon's path of a `setupCommand` was there before, and the built-app case runs it with a real `.worktreesetup`. The `gaps.md` *Not done* bullet that named this gap now reads "Nothing.", and `changelog.md` says what the first press of Continue shows. `git grep -n -F "setupCommand: null" -- apps/desktop/src` at a8f1dfdb3 prints `view/restore.ts:39` alone, the restore's own plan, which this work does not touch. `git grep -n -F "sends no setup command" -- agentory apps` prints `trail/phases/phase-4.md:22` and `round-1.md`. That phase-4.md sentence, and the next lines through `:25`, state what phase 4 found at `33fce6c98` and stay as they read; HEAD sends the command the row showed.
location: `apps/desktop/test/release-dialog.test.ts`, `apps/desktop/test/view-release.test.ts`, `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/gaps.md`, `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/changelog.md`
```

### 2. A second press of "Open the release" for a version whose opening stopped drops the person's new picks and answers without a word

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-releases.ts:206-208`, `apps/desktop/test/daemon-releases.test.ts:278-279`
evidence: read `apps/desktop/src/daemon/daemon-releases.ts:206-208`, `apps/desktop/src/daemon/daemon-releases.ts:251-275`, `apps/desktop/test/daemon-releases.test.ts:278-279`, `apps/desktop/src/renderer/release-dialog.ts:200-203`
```

Why it matters: a person whose first opening stopped may open the dialog again and press "Open the release" for the same version with other issues, another issue for the version's move, another order or other answers. `openRelease` finds the held opening at `daemon-releases.ts:206` and continues it at `:208`. It does not compare the press with what the release holds, and it does not run `inputRefusal` on the new press. The steps then run on the stored picks, order and answers. The client gets `releaseOpened`, and the dialog closes as if the press had been taken (`release-dialog.ts:200-203`).

Nothing tells the person that the issues they picked are not the ones handed over. The route and the merge answer they chose are not the ones kept. The case at `daemon-releases.test.ts:278-279` presses `issues: [8], versionMove: 8` over a release that holds `[7, 8]`, and continues it. So the case pins the drop as the behaviour.

A10 of `frame/design.md` lets a second press continue or be refused. A refusal of a press whose input differs keeps A10 and says the truth.

```ts
// daemon-releases.ts, openRelease, in place of `if (held !== undefined) return this.run(socket, held.id, message);`
if (held !== undefined) {
  const route = message.route as { route?: unknown; destination?: unknown } | undefined;
  const asked = JSON.stringify([message.issues, message.versionMove, message.order, route?.route, route?.destination, message.releaseMerge]);
  const kept = JSON.stringify([held.issues, held.versionMove, held.order, held.answers.route.route, held.answers.route.destination, held.answers.releaseMerge.by]);
  if (asked !== kept) throw new Error(`Release ${version} of this repository stopped while it opened, with the issues ${held.issues.map((number) => `#${String(number)}`).join(", ")}: continue it from the list of releases, or type another version`);
  return this.run(socket, held.id, message);
}
```

The case at `daemon-releases.test.ts:278` then presses the release's own input, `press(repo, 2)`, to continue by a second press. A case that presses other issues for the held version should see this refusal, and no `issue edit` call for those issues.

```iadd
verdict: fixed 808b56928
answer: `openRelease` now compares a press for a version whose opening stopped with what the release holds: its issues in their order, the issue that moves the version, the order, the route, the destination and who merges the release. Where they differ it refuses with "Release <version> of this repository stopped while it opened, and it opens with the issues #7, #8 and the answers its first press gave: continue it from the list of releases, or type another version". The comment on `openRelease` says so. The A9 case presses the release's own input, `press(repo, 2)`, to continue by a second press. A new case presses each field changed once (issues alone, in another order, the version's issue, the order, the route, the destination, the release's merger) and sees the refusal for each. It sees no `issue` call and no second `-X POST`, and the lists still holding the one release stopped at the milestone with `[7, 8]`. The case ran red before the fix: the press continued the stored opening and its wait for `error` timed out. `agentic mutate` turned 8 of 8 mutants of the comparison red, after 486eeb1dc added the issues-only presses that closed one survivor.
```

### 3. The case of two presses from two clients holds only where the first client's press reaches the daemon first

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-releases.test.ts:302-305`
evidence: read `apps/desktop/test/daemon-releases.test.ts:298-308`, `apps/desktop/test/daemon-run.ts:109-136`, `apps/desktop/src/daemon/daemon-releases.ts:351-355`
```

Why it matters: the case sends `press(repo, 1)` on one socket and `press(repo, 2)` on another at once (`daemon-releases.test.ts:302-303`). It then waits for `releaseOpened` on the first and `error` on the second. Two sockets carry no order between them. Which press `inTurn` queues first (`daemon-releases.ts:351-355`) is the order in which the daemon's event loop reads the two connections. On a fast machine that is the order of the sends. Under the suite's load the second socket can be read first. Then the first client gets the `error`, and the case waits out its bound for a `releaseOpened` that never comes. This is the first form of `skills/code-review/when-a-case-acts.md`: an act sent before the state it assumes, here the first press taken, is reached.

```ts
c.send(press(repo, 1));
// The second press is sent once the daemon lists the first one's release, so the daemon has taken the first press before the second arrives.
await c.message("inbox", (m) => m.releases?.[0]?.version === "0.8.0");
other.send(press(repo, 2));
```

```iadd
verdict: fixed 808b56928
answer: The two-presses case now sends the second press after `other` receives the `inbox` that lists the first press's release, so the daemon has taken the first press before the second arrives. It waits on the second client's own messages, the socket that sends next. `agentic mutate` of the `open` refusal, `if (held?.state === "open") throw` to `if (false) throw`, ran red under this case alone.
```

### 4. The policy sentence the settle writes into `docs/architecture.md` lists the daemon's calls of `gh` as closed, and leaves out the read of each picked issue's milestone

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/frame/design.md:124`, `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/frame/design.md:129`
evidence: executed `git grep -n -F "Its other calls of" -- agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone` and `git grep -n -F "issueMilestone(" -- apps/desktop/src`; read `apps/desktop/src/daemon/milestones.ts:120-122`, `apps/desktop/src/daemon/draft-releases.ts:33`
```

Why it matters: the settle copies the `to:` of the `## Rule changes` operation at `frame/design.md:124` into `docs/architecture.md`. That makes it the policy a later reader checks the daemon's calls of `gh` against. The sentence ends the list: "Its other calls of `gh` are those of the dialog of a repository's shared workflows."

The code makes calls the list does not hold. The issues step reads each picked issue's milestone with `gh issue view <number> --json milestone` (`daemon-releases.ts:317`, `milestones.ts:120-122`). The inbox's draft releases call `gh api graphql` (`draft-releases.ts:33`), from the base. The Korean operation at `:129` says the same.

The first search printed `:124` alone, since the Korean sentence words it otherwise. The second printed the one call at `daemon-releases.ts:317`. Both searches are samples of one wording. The fix owes both operations.

```text
  to: The daemon calls `gh` to list, create, edit, read and merge a pull request, to read the repository's default branch and merge method, to list a repository's open issues and read one where a person picks a work item's issue, and, at a person's press that opens a release, to list the repository's milestones and a milestone's issues, to read the milestone each picked issue stands in, to make the release's milestone or add to its description, and to set that milestone on each picked issue. It writes no review, and it writes to an issue only its milestone, at that press.
```

The Korean `to:` at `:129` takes the same two changes. It gains the read of each picked issue's milestone, "고른 이슈마다 그 이슈가 든 마일스톤을 읽고", and loses the sentence that closes the list, "그 밖의 `gh` 호출은 저장소의 공유 워크플로 대화 상자의 것입니다."

```iadd
verdict: fixed 3cc87ab5a
answer: The `to` of both operations on `docs/architecture.md` and `docs/architecture.ko.md` now holds the round's text: the read of the milestone each picked issue stands in joins the list, and the sentence that closed the list on the shared workflows' dialog is gone. A correction row of `frame/plan.md` names the change. The change touches the work item's records alone.
```

### 5. The settle writes the list of places that grant a merge into both `docs/product.md` and `docs/iadd.md`, so the rule keeps two homes

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/frame/design.md:140-149`, `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/frame/design.md:154`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.8.0 --root <root> --worktree`, the plugin's script; read `docs/product.md:61`, `agentory/threads/1797232016-the-daemon-cannot-open-a-release-from-a-milestone/frame/design.md:140-164`
```

Why it matters: the chain check printed two notices at the frame's `## Rule changes`:

- at `frame/design.md:144`: "this `to` repeats a passage of `docs/iadd.md`: 8 of its runs of 15 words stand there, one of them "answer in owlery's window, in the form, in the dialog that opens a release or"";
- at `frame/design.md:154`: "this `to` repeats a passage of `docs/product.md`: 8 of its runs of 15 words stand there, one of them "answer in owlery's window, in the form, in the dialog that opens a release or"".

Where a merge is granted is a rule of `docs/iadd.md` *A work item's route*. After the settle, `docs/product.md` *Foundation* restates the same list of the window's places. The next place that grants a merge has to be added in both files, and this work already had to change both. That is the copy the settle is meant to remove, and the settle applies the operations as written. The repetition stood at the base, as "in the form or in the view". This work rewrites both sentences, so it is the change that can leave one home.

The fix rewrites the `to:` of `docs/product.md` and of `docs/product.ko.md` (`:141-149`) to link to the rule rather than list its places. The operations on `docs/iadd.md` (`:150-169`) stay as they are.

```text
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: only where the person's answer in Owlery's window, in the form or in the view, is "Merge into <base>"
  to: only where the person's own answer in Owlery's window grants the merge ([docs/iadd.md *A work item's route*](iadd.md#a-work-items-route))
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: Owlery 창에서, 양식에서든 작업 화면에서든, 사람의 답이 "Merge into <base>"인 작업의 것뿐입니다
  to: Owlery 창에서 사람이 직접 한 답이 머지를 맡긴 작업의 것뿐입니다([docs/iadd.ko.md *작업의 경로*](iadd.ko.md#작업의-경로))
```

```iadd
verdict: fixed 3cc87ab5a
answer: The `to` of the operations on `docs/product.md` and `docs/product.ko.md` now links to `docs/iadd.md` *A work item's route* and its Korean edition in place of listing the window's places, the round's text, so the list of places granting a merge keeps one home. The operations on `docs/iadd.md` stay. The change touches the work item's records alone.
```

## Confirmations

What matched: the change does what issue #919 asks, apart from finding 1. A repository's menu opens the dialog (`view/menus.ts`). The press cuts `release/v<version>` from the remote's default branch by a commit id and no force (`daemon-releases.ts:282-298`). It takes or makes `release: <version>` with the order and the opening's paragraph (`:299-312`), and moves each picked issue into it (`:313-320`). It hands the issues over as one request, so their framers' questions reach one batch (`:321-328`, `daemon-creation.ts:461-476`). The issue's second *Done when* item is met by the routing and the frame prompt that tell the version's work item to move the version (`release-opening.ts:149-162`, `stages-before-build.ts:364-365`). `frame/questions.md` Q3's default answers that item that way. This line rests on reading.

What matched: what worked before still works. The form's hand-over, whose tail moved into `handIssuesOver`, still answers `done` and starts each chain. A break of its start of the chains failed `chain-handover.test.ts` (see `## Probes`). The routing's sentence of the form still names the form: a break of it failed `chain-routing.test.ts`. The nine acts that `ChainRunUses` now takes as one `Pick` are bound at construction (`daemon-chain-run.ts:183-191`). `grep` found no file in `src` or `test` that assigns one of them later. All executed, apart from the `grep`, which was read.

What matched: no case reaches GitHub, and no case writes there. The daemon cases give the daemon `gh: gh.gh`, the stand-in of `test/release-gh.ts`, which exits 97 on any call it does not know (`daemon-releases.test.ts:65`). The built-app case gives the app the same stand-in (`release-dialog.test.ts:54`). The screenshot view uses `fixtures/sample-gh/gh`, which answers reads alone, and presses nothing that opens a release (`screenshots-release.ts`). `milestones.test.ts:70` builds its own stand-in CLI. Every remote a case pushes to is a bare repository under the case's folder. The one `ReleasesSubject` built with no uses (`daemon-releases.test.ts:112`) calls only `releaseOf`. Read.

What matched: the narrow test files of the change pass at the target. `releases`, `release-opening`, `milestones`, `view-release`, `daemon-releases`, `view-menus`, `chain-routing` and `chain-prompts` ran with `Tests 149 passed (149)`. Executed.

The push and its refusals were read for stage 1. A push the remote refuses, by permission or by a ruleset, stops the opening at `push` with git's sentence. The opening keeps no `cutFrom`, and a continue fetches and pushes again. A branch that appears on the remote between the read of `ls-remote` and the push, at a commit that is not an ancestor of the commit read, is refused as a non-fast-forward. At an ancestor, the push fast-forwards that branch to the default branch's commit. The window is the length of one fetch, and the result is still a release branch at the default branch's commit, so this round opens no finding on it.

The daemon's end in the middle of a step was read for stage 1 and is no finding. `stepping` writes the step under way as the release's stop before the step runs (`releases.ts:213-225`). The close ends each git and `gh` through the signal (`daemon-releases.ts:388-400`). A hand-over queued after the close starts nothing (`daemon.ts` `queueChange`) and ends in "the hand-over made no work item", which the closing branch at `daemon-releases.ts:266` passes on and does not store.

The limit `trail/phases/phase-2.md` names, that `cutFrom` stays null where the close ended the push after the remote took it, holds as stated. Its one effect is that the milestone's paragraph says the branch "already stood". The commit the push sent is lost with the ended process.

Mutant 13, the check before the next step once the close has fired (`daemon-releases.ts:259`), was judged. It guards nothing that `runProcess`'s refusal to start a command after `ended` fired, and `queueChange`'s refusal after the close, do not also refuse. A step with no external call, such as a fetch or a push passed over and a hand-over with nothing left, only sets fields that already hold. Without the check, the file names the next step as the stop. With the check, it names the step that had already held. A continue runs the same steps either way, so this is no finding.

One subject: `apps/desktop/src/daemon/github.ts` grew from 804 to 807 lines by three lines of its header comment and of `GitHubCli.ended`'s comment, which name the calls of `milestones.ts`. No logic moved in, and the file still holds the person's `gh` for pull requests and the runner its siblings share.

One subject: `apps/desktop/src/renderer/index.html` grew by the markup and the styles of the dialog "Open a release", one more dialog of the one page the window draws.

One subject: `apps/desktop/src/renderer/renderer.ts` grew by the dialog's import, its handlers, its redraw and its refusal, wiring of one more dialog into the window's message table.

One subject: `apps/desktop/src/renderer/shared.ts` grew by the two fields `held.releases` and `held.releasesNotice` of the state the window holds.

One subject: `apps/desktop/test/screenshots-views.ts` grew by the import and the spread of `screenshots-release.ts`, whose view stands in that file, and still holds the views of the screenshot run.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed were judged.

- The case stands: `paired view-menus.test.ts:218 / view-menus.test.ts:229`. Each case pins its own entry's label, place, action and description, "Shared workflows…" and "Open a release…". The shared condition of the records root holds two entries, so they are two facts.
- The export stands: `unreached export screenshots.ts:12 VIEWS`. `VIEWS` was exported at the base, and that file's own functions read it. The change added the member `release` to it and made no export.

The cases of the phases were written after the code. This round reads the mutation runs of `trail/phases/phase-1.md` to `phase-4.md` as the claim that each case can fail. It reran none of them.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target are `unverified`: this round ran eight test files and no broad gate. | the whole diff | the orchestrator, by its broad run |
| The screenshot run of the view `release`, and the shots the work item commits. | `apps/desktop/test/screenshots-release.ts`, `gaps.md` *Not verified* | the orchestrator |
| A1 and A5 on the real path: an opening on a repository on GitHub, and its version's work item's framer and crafter. | `frame/questions.md` Q4, `gaps.md` *Not verified* | the owner, after the merge by Q4's default |
| The built-app case `release-dialog.test.ts` was read, not run, in this round. | `apps/desktop/test/release-dialog.test.ts` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/releases.test.ts test/release-opening.test.ts test/milestones.test.ts test/view-release.test.ts test/daemon-releases.test.ts test/view-menus.test.ts test/chain-routing.test.ts test/chain-prompts.test.ts`, in `apps/desktop` at the target | `Test Files 8 passed (8)`, `Tests 149 passed (149)`, exit 0 |
| Break 1: the line `for (const held of stored) this.startHandedOver(held.item.id);` of the form's `handOver` (`daemon-creation.ts:449`) replaced by `void stored;` through the `Edit` tool, then `node scripts/test-in-electron.mjs test/chain-handover.test.ts test/daemon-creation-issues.test.ts`, then restored | `Test Files 2 failed (2)`, `Tests 20 failed \| 20 passed (40)`, among them "hands over one issue where the creation says so: … and starts the work item's chain at its frame". The seam is held |
| Break 2: `in ${form} of Owlery's window` of the routing's answered line (`chain/routing.ts:194`) replaced by `in the dialog "Open a release" of Owlery's window`, then `node scripts/test-in-electron.mjs test/chain-routing.test.ts`, then restored | `Tests 1 failed \| 25 passed (26)`: "writes the rows of the route and the destination the person chose … with the day of the answer and the window's words". The seam is held |
| `git status --porcelain`, in `<root>` after both restores | printed nothing |
