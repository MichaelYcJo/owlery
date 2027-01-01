# Implementation Plan: a person's act holds while Owlery works

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The rename holds the order of the repository's changes, then the worktree's turn, and reads the work item again in it | A creation, a delete or a rename in the same repository waits with it, for minutes behind a signature | `chosen`: it changes what produces #2198 (`frame/grounding.md` F1, F2), in the order a chain's start takes (F9). What waits says so in its dialog |
| A delete, and an archive that removes the folder, take the turn once the sessions have ended | A delete waits for a commit whose signature hangs, up to the commit's own limit | `chosen`: a commit made after the last read of the loss goes with the branch today. The delete reads the loss again in the turn |
| One look asked before each write for a release: the repository is kept, no removal of it has begun, and what `lookOver` asks today | A write that began before the removal goes on | `chosen`: it changes what produces #2194 (F3, F4) and holds all the writes with one question |
| A removal is refused while a merge or a tag is under way, and carried out at any other moment | A person who presses in those seconds, or in a signature's minutes, has to press twice | `chosen`: neither act can be taken back, so the person reads that it happens before the repository goes. Ending the session or the call would not stop it |
| The removal's answer names each release it leaves | A repository with several open releases gives several sentences in the status line | `chosen`: nothing else in Owlery names those releases afterwards (F5) |
| The dialog says after one second that Owlery first ends other work, from the window's own clock | The words also stand where the act itself takes that second | `chosen`: the words are true of both, no message changes, and they hold with an earlier daemon. One second is a choice of the design and no measured number |
| The daemon commits the changed route when the pane's session asks for its next step | A session's stray process writes while the commit runs | `chosen`: it changes what produces #2200 (F7). The commit names `routing.md` alone and is taken back where that file changed, as today. An agent of the session, another session, a gate and unfinished records hold it still |
| Where the change cannot be committed, the command starts nothing and says what to do | The session ends its turn and the person has to speak to it again | `chosen`: going on would be #2200 again. The sentence names what holds the change, so the session can wait for it, and says that nothing recorded is lost |
| A session's stage that ended is recorded by its command at the head it finds, before `owed` is asked | The person took that stage out while it ran, and Owlery committed the change between two turns: the records owe another step, and the answer is refused | `chosen`: it stays as today. The answer's file is the session's, and H4 has the session record it first |
| `cleared` and `reviewed` print the destination, and the skill follows it | A bundle of an earlier build reads no destination | `chosen`: the command and the bundle ship in one app, and a key more breaks no reader |
| The daemon's stored route comes before the pane's variable | The daemon stores none, or does not answer | `chosen`: the variable then stands as today (F8) |
| The look before a pull request opens stands in the sending that the stage and the press share | Between the push and the opening the branch already stands on the remote | `chosen`: a branch on the remote can be removed, and a pull request calls reviewers and runs checks |
| The names of the units in the three new modules, and how the state under way is kept | A build picks a form that a later phase would write otherwise | `left to the build`: no other phase, program or person reads them; H1 to H5 state what crosses a phase |
| The full text of each sentence whose content S3, S11, S15 and H1 state | Two builds word one state differently | `left to the build`: a person reads the content stated there, and no program reads the text |
| How a press or a stage that the look of item 9 stops is told apart from a failure inside the sending | A stage that stops for a changed route is stored as failed | `left to the build`: S19 and S20 state what stands afterwards, and nothing else reads the form |
| When the command writes on its error output that it waits for the daemon's answer | A session reads a silent call | `left to the build`: the call's end and its printed answer are the same either way |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A repository the person removed gets no merge, no tag and no other write for its releases, and the removal says what it leaves. *Scope* items 1 to 3; H1; S1 to S6; the second row of `## Rule changes`, in both editions; R2, R3 | In `apps/desktop`: `pnpm run typecheck`, and `pnpm run test` for the files `node apps/desktop/scripts/tests-reading.mjs` prints for the change, with `test/daemon-release-close.test.ts`, `test/daemon-releases.test.ts`, `test/daemon-release-settle.test.ts`, `test/daemon-release-settle-judgment.test.ts` and `test/daemon-repositories.test.ts`. On the real path: in S1 to S6 a started daemon works on a repository with a remote of its own on the disk, and the case reads that remote's `main` and tags. GitHub's own merge is first met by the next release that Owlery closes; the reading that holds the rule before that is the case's log of the calls of `gh`, and the orchestrator reads that release | 4a4ea7d4b |
| 2 | H1 | A rename, a delete and an archive wait for what Owlery does in the worktree, and their dialogs say that they wait. *Scope* items 4 and 5; S7 to S11; the first and the sixth row of `## Rule changes`, in both editions; R1, R6 | The commands of phase 1, with `test/daemon-branch-rename.test.ts`, `test/daemon-work-items.test.ts`, `test/daemon-archive.test.ts` and `test/daemon-word.test.ts`. On the real path: a built-app case, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>`, holds a commit in a worktree with a `pre-commit` hook of a scratch repository, renames in the dialog, reads the words, lets the hook end and reads the index and the branch. The screenshot run, `pnpm run screenshots`, with a shot of the rename dialog while it waits | 84b988d71 |
| 3 | nothing | A session in a pane goes on at the route the person changed it to, or is told why it cannot. *Scope* items 6 to 8; H2 to H5; S12 to S18, S21, S22; the third and the fourth row of `## Rule changes`, in both editions; R4, R5 | The commands of phase 1, with `test/chain-command-stages.test.ts`, `test/chain-command-setup.test.ts`, `test/daemon-route-commit.test.ts`, `test/daemon-route-commit-panes.test.ts` and `test/role-bundle-texts.test.ts`, which reads the skill in the tree. On the real path, the orchestrator's, since it starts an agent: a pane of the app built from the tree, on a scratch repository with no remote, whose session runs a small work item's chain. The route is changed in the view to the inspection alone, ending at the branch, while the session builds. The run reads that the change is committed at the session's next `owed`, that no review is handed, and that no pull request is tried at `cleared`. Its bound is 30 minutes: 5 for the build and the start of the app, 5 for the small change, 15 for the gate and the inspection, 5 for the reads. Outside the repository it stands within the account's usage limit, the time a model takes for a turn, and the shell limit of F12 | |
| 4 | nothing | Owlery opens no pull request for a work item the person has just taken away or whose route they have just changed. *Scope* item 9; S19, S20; the fifth row of `## Rule changes`, in both editions; R7. Whether the stage takes the worktree's turn is open to this phase: in the two probes of `trail/rounds/round-6.md` a delete was done while the stage's push still ran, and where the push was held at the remote the branch of the deleted work item then stood there with no pull request | The commands of phase 1, with `test/chain-pull-request.test.ts` and `test/daemon-open-pull-request.test.ts`. On the real path: a started daemon with a remote on the disk, whose branches the case reads, and the log of the calls of `gh`. GitHub is met at the first pull request that the daemon opens in the next work item it runs, which the orchestrator reads | |

Three parts merge on their own, in any order: phase 1; phase 2, which takes phase 1's words in the removal's dialog only where that part has merged; and phases 3 and 4, which can also be cut in two.

## Overlap with the release

Read on 2026-12-31 from the worktrees beside this one, their branches against `origin/release/next`, and the state of each issue on GitHub. Nothing of release 0.24.0 merges before `v0.23.0` is tagged, and no release of that tag stood then.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #724 with #1005 and #1004 | `docs/architecture.md` and `docs/design.md`, both editions, other rows and rules; `apps/desktop/src/shared/protocol.ts`, other messages; `apps/desktop/src/renderer/renderer.ts`. It reads the route and the state of a release's close, and changes neither. Its frame calls both orders free | either | No rule and no line of the other changes what this work decides. A release whose repository is gone has no board to stand on |
| #2028 | `apps/desktop/src/daemon/chain-command-stages.ts`, whose `gate` phase 3 has ask first | #2028 | It is of release 0.23.0 and is built. Phase 3 adds one ask before the step is read |
| #2173 | `apps/desktop/src/renderer/removal.ts`, `docs/design.md` and `docs/architecture.md`, both editions. Its dialog says that Owlery waits, beside its button | #2173 | It is of release 0.23.0 and has passed its gate. Phase 2 then gives the four dialogs of S11 their words in that dialog's form |
| #2207 | `docs/architecture.md`, both editions, another rule | #2207 | It is of release 0.23.0, and no file of the code is shared |
| #2206 | `apps/desktop/test/daemon-word.test.ts` and `apps/desktop/test/chain-command-shared-commits.test.ts`, which phases 2 and 3 run | #2206 | It changes how cases wait, which the new cases then take |
| #2060 | `apps/desktop/test/held-dialogs.test.ts` and `apps/desktop/test/built-app.ts`, which a built-app case of phase 2 stands on | #2060 | It is of release 0.23.0 and changes how such a case reaches the window |

## Operational impact

- No setting, no dependency and no stored format changes. The turn socket gains a line and an answer gains a field; builds that do not match go on as before (S21).
- A session that read the skill before the update opens a pull request by the earlier row of `cleared` until it reads the skill again. The new keys of H3 break nothing it reads.
- A rename, a delete and an archive that removes the folder can now wait for minutes behind a commit that signs.
- The version move of the release is not carried here; the settle carries it.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-31 | In which parts does the work merge? Three pull requests, each on a branch cut from the base after the one before it merged: phase 1 (`#2194`), phase 2 (`#2198`), and phases 3 and 4 (`#2200`). None merges before `v0.23.0` is tagged | *Phases*; the framer's hand-back | `CLAUDE.md`, *A unit of work stays small enough to finish* |
| 2026-12-31 | What holds Q1 and Q2 until the owner answers? Their defaults: no tag is made after a removal, and a review that already runs in a pane ends by itself. The orchestrator names both to the owner in this day's report | `frame/questions.md` | the owner's words in `routing.md` *Why this way* |
| 2026-12-31 | What becomes of the four cases left out? Each is deferred with nothing owed: the base does the same in each, and none of them is what its issue asks to be held | *Cases left out* | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-31 | Which prefix the pull request's title takes: `fix:`. It holds phase 1: a repository the person removed gets no merge and no tag | `#2194` | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
| 2027-01-01 | Which prefix the title of phase 2's pull request takes: `fix:`. A rename, a delete or an archive no longer runs in the middle of a commit of Owlery's | `#2198` | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
