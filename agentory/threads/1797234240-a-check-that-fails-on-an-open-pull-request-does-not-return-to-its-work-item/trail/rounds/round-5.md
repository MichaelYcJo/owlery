# Review round 5: 1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item

```iadd
target: ac6a21dc6, fixes 927403aa6..ac6a21dc6
```

This is a verifying round. It read round 4's record first, then issue #70 with `gh issue view 70` and `routing.md`, after a fetch of `origin`. It reviewed the range `927403aa6..ac6a21dc6`. The range holds two code commits: `daf8a79f4` arranges the watch's next turn at each send of the lists (`daemon-clients.ts#ClientsSubject.broadcastInbox`), and `58cb9da37` narrows two assertions of `apps/desktop/test/work-item-form.test.ts`. The rest are records commits: `7be4f8cba`, `8e7d34fce`, `2c274ed30`, `74259922c`, `e28be12fe`, `fc6a91bc9`, `c014cb807` and `ac6a21dc6`. The range holds no merge of the base. The round reached its stage 1 answers before it opened the frame, the closing memo, the changelog, the phase records and the earlier rounds. It read those records at `ac6a21dc6` with `git show`. During the round the worktree gained `6c61178f8` and `5f882d41e`, two records commits after the target, and this round did not review them.

Carried from rounds 1 to 4 and not established again: where the subsystems live (the watch and its turns in `daemon-pull-request.ts`, the look in `pull-request-find.ts`, the lists' send in `daemon-clients.ts`), and the `check:` lines of the rules of `docs/architecture.md` the work touches. The probes ran in a clone of the branch at the target, made in the round's scratch directory with `git clone --no-local`, with the worktree's two `node_modules` folders copied in. The manifests did not change in the range, and the runner reaches vitest by its path in `node_modules` and through no file of `.bin`. Below, `<clone>` stands for that clone's path, and `<scratch>` for the round's scratch directory.

## Findings

## Confirmations

```iadd
confirms: round-4#1
```
What holds: each link of `gaps.md` *Not done* names a commit that holds its shot as the target holds it. Executed: `python3 -I <scratch>/test_tmp_shots.py <clone> <scratch>/body.md`, round 4's probe of row 5 written again. It runs `pr-check/lib/shots.py#count` over the text of `gaps.md` and over the body `agentic pr-body` composed at the target, and printed no refusal for either text (`## Probes`, row 4). Read: `git rev-parse <commit>:<path>` of the six shots at `c4882ab1f`, `7be4f8cba`, `fc6a91bc9` and `ac6a21dc6`. The four links at `7be4f8cba` and the Desk light link at `fc6a91bc9` name the objects the target holds, and the Register light link at `c4882ab1f` names `58e92eb857`, which is the object the target holds.

```iadd
confirms: round-4#2
```
What holds: the row on the reads of an output holds four cells at `frame/plan.md:86`. Executed: `agentic pr-body` at the target exited 0 and composed the body, folding `## Review rounds` for GitHub's limit (`## Probes`, row 3).

```iadd
confirms: round-4#3
```
What holds: the Register dark and Desk dark shots changed at `7be4f8cba` from the objects of `c4882ab1f`, and they draw #73's usage meter at the sidebar's foot. The Desk light shot was added at `fc6a91bc9` and draws the meter too. The round read the Register dark and Desk light shots. The Register light shot stands from `c4882ab1f`, and the row at `frame/plan.md:88` says why: the Register run ended at the 300 s bound before its light pass reached the view. That is the record the finding's fix offered in place of a second run.

What matched: whether the change does what the issue asks, executed. The issue's first *Done when* item has the daemon follow every open pull request tied to a work item, including one opened by hand. Before `daf8a79f4`, the watch's turn was arranged only at the daemon's listen, a hello, a `readLists`, the press that opens a pull request and a chain's end. So a work item created while the daemon followed and looked for nothing was not looked for until one of those acts. At the target, `broadcastInbox` calls `PullRequestSubject.scheduleWatch` (`apps/desktop/src/daemon/daemon-clients.ts:340`). The new case at `apps/desktop/test/daemon-pull-request.test.ts:217` holds that call. With the call taken out of `broadcastInbox` in the clone, the case failed on its wait for the pull request the look found (`## Probes`, row 2).

What matched: whether what worked before still works, executed and read. `scheduleWatch` arms its timer for the earliest of two kinds of due time: each followed pull request's time in `pullRequestDue`, and each repository's next look in `PullRequestFind.due` (`apps/desktop/src/daemon/daemon-pull-request.ts:337`, `apps/desktop/src/daemon/pull-request-find.ts:156`). A call clears the old timer and arms a new one for the same moment, so it moves no turn later and makes no wait shorter. Only a change in which work items are followed or looked for changes that moment, and such a change is what the fix is for. Each item of the question was read in turn:
- The 30 s wait after a stage or the press: the stage and the press set `pullRequestDue` in the same synchronous step that stores the pull request (`daemon-pull-request.ts:263-265`, `daemon-open-pull-request.ts:180-183`), so no send of the lists falls between the two.
- The 5-minute rest: each read sets its next due time (`daemon-pull-request.ts:417`), and each look sets its repository's time when the look starts (`pull-request-find.ts:171`).
- A turn under way: `scheduleWatch` returns at once while `this.turn` is set (`:330`). The turn's own send of the lists comes after `this.turn` is assigned, and the turn's `finally` arranges the next turn.
- The close: `Daemon.close` sets `closed` before it clears `watchTimer` (`apps/desktop/src/daemon/daemon.ts:814-818`), and `scheduleWatch` returns at once in a closed daemon.

A probe sent the lists twenty times after the reads of the start and the hello, and ten times during a read that took one second. Both times the daemon called `gh pr view` no more often than before the sends (`## Probes`, row 1).

So the daemon asks GitHub no more often than its stated interval (*Done when* item 5).

The archive's recovery sends the lists before `listen` only after it has written `archivedAt` and `ports` for each store it owns (`apps/desktop/src/daemon/daemon-archive.ts:181-185`), so the turn that send arranges reads the recovered store. A close before `listen` clears that timer. A failed `listen` ends the daemon's process (`apps/desktop/src/daemon/main.ts:129-132`). A turn may now start before `listen`, as one did before only after it. That does not depend on the archive: the first `ResumeSubject.readPlace` of each resumable pane always sends the lists (`apps/desktop/src/daemon/daemon-resume.ts:177`), after one call of git. Such a turn reads the store as loaded, which is what the turn at `listen` read. Before it calls `gh`, `readPullRequest` waits for the login shell's `PATH`. After `gh` answers, it stores nothing for a work item that left the watch meanwhile (`daemon-pull-request.ts:419-421`).

The two narrowed assertions of `work-item-form.test.ts` hide no call of the Issue field. Every call that field makes goes through `issues.ts#issue`, which runs `gh issue list` or `gh issue view` (`apps/desktop/src/daemon/issues.ts:152-157`). The first assertion still refuses each `issue` call before the field has the focus (`apps/desktop/test/work-item-form.test.ts:374`). The second lets through only the exact `gh pr list` of `LIST_ARGS` (`:634`), so a `pr view`, a `pr create` or any other call still fails it. The case's stand-in answers `pr list` with exit 97 (`:172`). So the look adopts nothing, and no `pr view` follows it in those cases.

The other test files that create a work item and read the calls of a stand-in for `gh` were listed with `grep -ln "createWorkItem\|work-item-create" | xargs grep -ln "calls()\|ghCalls"`. That listing is a sample. In `accounts-cases.ts`, `chain-handover.test.ts`, `creation-issues-cases.ts` and `daemon-creation-issues.test.ts`, the repository has no remote, so the look asks `gh` nothing. In `daemon-releases.test.ts`, the release's work items track their base, which `pushedAs` does not take as a push, and their chains run. In `shared-github-dialog.test.ts`, the registered checkout's branch has no upstream and no remote-tracking branch. The broad run answers the files that sample did not reach.

What matched: whether the tests protect the change, executed. The seam that the range touches is the call from the lists' send into the watch's schedule. That seam was broken in the clone, and the new case failed (`## Probes`, row 2). `58cb9da37` touches no seam.

One subject: `apps/desktop/src/daemon/github.ts` the range does not change it; round 4's line holds: it still holds the person's `gh` calls, the push and the process runner they share.

One subject: `apps/desktop/src/renderer/index.html` the range does not change it; round 4's line holds: it still holds the window's page and its styles.

One subject: `apps/desktop/src/renderer/renderer.ts` the range does not change it; round 4's line holds: it still holds the window's root and its table of the daemon's messages.

One subject: `apps/desktop/test/work-item-form.test.ts` it still holds the cases of the new work item form in the built app under one `describe`; `58cb9da37` grows it by three lines, an import and two comments of assertions it already held, from 803 lines at the merge base to 806.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` are the same five that round 4 judged, and the range changes none of the files they name. Each was judged again:

- `paired` `apps/desktop/test/check-output.test.ts:112`, with cases of `appearance.test.ts`, `view-stage.test.ts`, `view-summary.test.ts` and `view-tab-strip.test.ts`: the case stands. It is the case of `lastChars`, it shares only its shape with the others, and it alone holds the bound and the drop of a lone half of a character.
- `unreached` `apps/desktop/test/chain-run.ts:145` `GH_CALLS`: it stands. The export stood at the base, and the file's own `callKind` and stand-in read it.
- `unreached` `apps/desktop/test/screenshots-adoptions.ts:18` `AdoptionView`: it stands. The file's own `adoptionViews` types its `show` and `leave` by it, and only its `export` reaches nothing.
- `unreached` `apps/desktop/test/screenshots-check.ts:35` `CHECK_FAILED_TEXT`: it stands. The view's wait for the failure's text reads it in its own file, and only its `export` reaches nothing.
- `unreached` `apps/desktop/test/screenshots.ts:12` `VIEWS`: it stands. The export stood at the base, and the file's own list of shots reads it.

No chain of findings reaches its third finding. This round opens no finding, so it writes no `recurs:`, `regression:` or `reopens:` line, and it extends no chain. Round 4's findings 1 to 3 stood in records and shots, in no function or method, and each is confirmed above.

The suite stands `unverified` for this round, and the orchestrator answers it. `trail/gate.md` records a run at `74259922c`, which is before `daf8a79f4` and `58cb9da37`. The round ran its probes and its break, and no suite and no typecheck. This round leaves nothing open. What comes due is the orchestrator's run on the real path at the head, which the spawn prompt says is under way, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Nits

| What differs | Location |
|---|---|
| The new sentence of the changelog says that a work item created, restored or renamed, or one that takes up its branch, "is looked for from that moment, and not first at a window's next connection or the person's next refresh". The G2 correction row says the same, "looked for from that change". The look waits for its repository's next look, which comes at most once each 5 minutes (`pull-request-find.ts#PullRequestFind.next`). So the look is at once only where that repository was not looked in within the last 5 minutes. A rename of a work item already looked for always finds its repository's time set, so the fix changes nothing for it. The same bullet states the bound, so no reader is misled about the wait. A wording that fits: "is looked for at its repository's next look, within one 5-minute wait, and not first at …". | `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/changelog.md:6`, and `frame/plan.md:90` |
| At the target, the `Who must answer` cells of the rows of phases 1, 2 and 3 on the real path say that "no part of the run could reach GitHub". The G2 correction row at `frame/plan.md:90` records an orchestrator's run on the real path of the same day that reached the pull request of another repository. Each cell also runs its old sentence into the new one with no full stop ("states On 2026-12-15"). The closed Desk light row holds three cells in a table of two. `agentic pr-body` copies the row into the body, and GitHub drops the third cell there, which is the account of the run that took the shot. `6c61178f8` and `5f882d41e`, after the target, touch these rows, and this round did not review them. | `agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item/gaps.md:7`, `:9`, `:10`, `:11` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite and the typecheck pass with `daf8a79f4` and `58cb9da37`. The broad run of `trail/gate.md` ran at `74259922c`, before both. The built-app files whose cases may now meet the look's `gh pr list` are only sampled under `## Confirmations`. | `apps/desktop/src/daemon/daemon-clients.ts:340`, `apps/desktop/test/daemon-pull-request.test.ts:29-32`, `apps/desktop/test/work-item-form.test.ts` | the orchestrator, in its broad run |
| Whether a work item created against a pull request opened outside Owlery is found on the real path at the head within one 5-minute wait. The spawn prompt says that run is being taken again. | `gaps.md` *Not verified*, the rows of phases 1 and 3 | the orchestrator, in its run on the real path |
| The records commits `6c61178f8` and `5f882d41e`, which the worktree gained after the target during the round. | `frame/plan.md`, `gaps.md` | the inspector, which reads what follows the last round's target in the records alone |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts`, a probe file of two cases. Each case starts a daemon that follows one open pull request whose checks passed, with a 60 s rest wait, connects a client, and toggles the work item's pin by `setWorkItem`, each toggle sending the lists. PROBE-REST sends twenty toggles once the reads of the start and the hello have ended. PROBE-TURN sends ten while `gh pr view` takes one second to answer. | Exited 0, both cases passed. PROBE-REST printed `views before 2 after 2`, and PROBE-TURN printed `views settled 2 after 2`: the reads of the start and the hello, and no read more. |
| A break: `this.pullRequest.scheduleWatch();` taken out of `broadcastInbox` at `<clone>/apps/desktop/src/daemon/daemon-clients.ts:340` through the `Edit` tool; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t "created while the daemon runs and follows nothing"`; then the file restored with `git checkout --` in the clone | Exited 1. The case *looks at once for the pull request of a work item created while the daemon runs and follows nothing…* failed with "timed out after 30000 ms waiting for the pull request the look found for the work item created; the last value read was undefined". `git status --porcelain` in the clone then listed only the probe file. |
| In `<clone>` at the target, `agentic pr-body agentory/threads/1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item --body <scratch>/body.md --base 30c08b5f5` | Exited 0 and wrote the body, with `## Review rounds` folded for GitHub's limit of 65,536 characters. |
| `python3 -I <scratch>/test_tmp_shots.py <clone> <scratch>/body.md`, which loads `pr-check/lib/shots.py` from the clone and prints each refusal of `count` over the text of `gaps.md` and over the composed body, with the work item's directory judged | Printed `gaps refusals: 0` and `body refusals: 0`. |
| From the worktree's top, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` | Each exited 0. The first named `github.ts` (823 lines), `index.html` (1,857), `renderer.ts` (871) and `work-item-form.test.ts` (806). The second printed the five lines judged under `## Confirmations`. |
