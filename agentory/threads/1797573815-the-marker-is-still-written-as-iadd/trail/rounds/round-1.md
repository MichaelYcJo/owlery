# Review round 1: 1797573815-the-marker-is-still-written-as-iadd

```iadd
target: 40cd8fd66 against origin/release/v0.10.3
```

This round reviewed the branch against its merge base with the release branch, `d0c815568`. The release branch has since moved to `76940a4fa` (#1518, the version move of #1493). `git merge-tree --write-tree HEAD origin/release/v0.10.3` exits 0, so that merge has no conflict. The merge moves `apps/desktop/package.json` to 0.10.3. The committed shots of the view `check-move` name the version the app had at the merge base, 0.10.2, in their move sentence. No earlier round exists, so this round carried no fact from one.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` names no file: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed three `paired` lines, and each case stands:

- `apps/desktop/test/records-place-workflow-text.test.ts:102` and `apps/desktop/test/records-place-workflow.test.ts:132` hold different facts. The first calls `checkTakesRoot` alone. It pins `FIRST_AICD_ROOT_VERSION` to `"0.10.2"`, and it refuses a line that no reader takes (`# What AICD keeps in seal/`). A plan cannot reach that line, since a plan keeps only a root whose line is a marker. The second holds `readsRoot` as `planRecords` sets it from a committed root's first line.
- `apps/desktop/test/daemon-repositories-records-place.test.ts:262` and `:303` are earlier cases that this work changed only by adding `readsRoot: true` to the expected move. One names a work item whose records git could not read, and the other names one whose branch the daemon has not read yet. Each holds its own sentence.
- `apps/desktop/test/records-place-workflow.test.ts:88` and `:105` are earlier cases that this work changed only in the expected move. One holds the list of accepted inspectors, and the other holds the hotfix prefix.

One case parameter holds no fact the frame states. The case at `apps/desktop/test/view-records.test.ts:263` builds its plan from the file's fixture `PLAN` (`:10-14`), whose `README.md` opens with `# What IADD keeps in agentory/` (asserted at `:269`), beside a move whose `readsRoot` is false. A setup never writes that pairing. The case asserts nothing that depends on it.

## Findings

### 1. The built-app case of S3 asserts in the app layer what the logic and daemon cases already hold, and adds one more built-app run of the dialog to every whole run

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/records-dialog.test.ts:207`, `apps/desktop/test/records-dialog.test.ts:13`, `apps/desktop/test/records-dialog.test.ts:30`, `apps/desktop/test/records-dialog.test.ts:62`, `agentory/threads/1797573815-the-marker-is-still-written-as-iadd/gaps.md`
evidence: read `apps/desktop/test/records-dialog.test.ts:207-244`, `apps/desktop/test/view-records.test.ts:263-277`, `apps/desktop/test/view-records.test.ts:290-295`, `apps/desktop/test/daemon-repositories-records-place.test.ts:122-157`, `apps/desktop/test/records-place-workflow.test.ts:155-172`, `apps/desktop/src/renderer/records.ts:36-99`, `apps/desktop/src/renderer/dialog.ts:48-70`, `docs/testing.md:26`
```

Why it matters: `docs/testing.md` *The layers* states that "A behaviour is tested at the lightest layer that can show it, once, and a heavier layer keeps only what needs it", and that "review reads each new case for the layer its behaviour needs". The new case at `records-dialog.test.ts:207` registers a repository, waits for the plan of a setup that moves the workflow, reads the dialog's words, presses "Set up and commit" and reads the commit. Each of its facts is already held at a lighter layer, by this work's cases or by earlier ones:

- The words of a setup that also moves the workflow come from `recordsDialog`. These are the move's sentence with H4's sentence, the setup's subject, the three files with the workflow's over-written sentence, the field of the broad gate, the work items, and "Set up and commit". `view-records.test.ts:263-277` asserts every one of them, and `:255-261` asserts H4's sentence.
- That a repository with a workflow and no root opens the dialog at registration is `lacksRecords`, which `view-records.test.ts:290-295` holds. Registration opening the dialog is held by the built-app case at `records-dialog.test.ts:65`.
- The plan, the one commit of the three files under the setup's subject, and the workflow written for the app's version are held by `records-place-workflow.test.ts:155-172`. End to end through the daemon, `daemon-repositories-records-place.test.ts:122-157` holds them too.
- This work changed no line of the window's drawing code, `apps/desktop/src/renderer/records.ts`. That code draws `words.move`, the files with their `says`, the unread section and the field from the words alone, with no branch by the kind of plan (`records.ts:43-97`). The built-app case of the move (`records-dialog.test.ts:116`) already shows each part on screen, and so does the case of the setup (`:65`). The dialog closes on the daemon's `done` (`dialog.ts:57-70`), and both of those cases already hold that.

So the case reads nothing in the window that its file's other cases and the lighter files do not already hold. Every whole run and every `test:app` batch still pays for a registration, two plans and a commit in the built app. The build's account of this case, `agentic red` at `a0fd5a66f`, shows that the case can fail. It does not show that the case holds anything the lighter cases do not.

The fix removes the case and what stands only for it. `gaps.md` *Not done* cites this case as what reads the dialog in the built app, so the fix pass rewrites that sentence to name the lighter cases:

```text
apps/desktop/test/records-dialog.test.ts:
- remove the case at :207 ("opens the setup when a repository whose commit holds no place for records and Owlery's workflow pinned at 0.10.1 is registered ...");
- remove `let older` (:30) and `older?.remove();` (:62);
- in the file's head comment (:9-14), take back the sentence of the fourth repository, so it ends as before:
  "... and makes the move the dialog shows. Last it registers a third whose records stand in the earlier form, which the AgenticSeal plugin wrote, and makes the move of its records from the dialog its registration opens."
- keep `noRoot` (:41), which the move's case at :146 still uses.

agentory/threads/1797573815-the-marker-is-still-written-as-iadd/gaps.md, *Not done*, replace
  "and `apps/desktop/test/records-dialog.test.ts` reads that dialog in the built app."
with
  "and `apps/desktop/test/view-records.test.ts` holds its words, `apps/desktop/test/daemon-repositories-records-place.test.ts` its plan and commit through the daemon, and the built-app cases of the setup and of the move in `apps/desktop/test/records-dialog.test.ts` the drawing of each part."
```

```iadd
verdict: fixed bb28e8ca4
answer: Removed the built-app case of S3 from `apps/desktop/test/records-dialog.test.ts`, with `let older`, its `older?.remove();` and the head comment's sentence of the fourth repository, and kept `noRoot`, which the move's case still uses. `gaps.md` *Not done* now names `view-records.test.ts`, `daemon-repositories-records-place.test.ts` and the built-app cases of the setup and of the move as what hold the dialog. The file runs 3 cases green and `pnpm run typecheck` exits 0.
```

## Confirmations

What matched: the change does what the issue asks. Read: `MARKER` is the AICD line (`apps/desktop/src/shared/protocol-repository.ts:13`). The setup's `readmeText` writes it (`apps/desktop/src/daemon/records-place.ts:41-43`), and so does the move from the earlier form (`apps/desktop/src/daemon/records-migration.ts:278`). The readers' lists are unchanged and spelt apart from it (`protocol-repository.ts:15`, `pr-check/lib/optin.py:65`). A setup that creates the root moves a workflow pinned before `FIRST_AICD_ROOT_VERSION` in the same commit and under the setup's subject (`records-place.ts:608-611`, `:689`). Executed: `git tag --contains b21328f30` prints `v0.10.2` alone, and `git show v0.10.1:pr-check/lib/optin.py` holds the IADD line alone, so 0.10.2 is the issue's release. This repository's own `agentory/README.md` still opens with the IADD line, and the diff does not touch it. `docs/aicd.md:55`, `docs/aicd.ko.md:55` and `apps/desktop/role-bundle/skills/core/SKILL.md:23` say Owlery writes the AICD line. The issue asks the dialog to say that an older check "finds no root under the AICD line until the move". The dialog says that such a check does not take the line as a root's, and names what it then reads otherwise (`apps/desktop/src/renderer/view/records.ts:109`). Read: that sentence holds against `chain_check.py` at `v0.10.1`. `Policy root` (`:1718`) and `Small change` (`:1917`) go through `home_at`, which finds no root there. The declarations are read under `root_name`, which falls back to `agentory` (`:2620-2644`, used at `:3027`).

What matched: what worked before still works. Read: a plan that only moves the check still takes the move's branch of `recordsDialog` (`records.ts:208`), and that branch now calls `moveSays` and `unreadSays` in place of the inline text. The earlier cases of the move in `view-records.test.ts` are unchanged and still hold its sentences. The built-app case of the move changed only by H4's sentence (`records-dialog.test.ts:146`). A plan that keeps a root and writes its `config.json` still moves nothing (`records-place.ts:610`, `records-place-workflow.test.ts:207`). A setup that fails writes the moved workflow back (`records-place.ts:781`, held at `records-place-workflow.test.ts:188-205`).

What matched: the tests protect the change. Read: each seam the diff touches is held by a claim in `trail/phases/phase-1.md` or `trail/phases/phase-2.md`. These are the written line feeding both writers (`agentic mutate` of `MARKER` against `records-place`, `records-migration` and `chain-command`), the widened condition under which the pin is read, and the two helpers `moveSays` and `unreadSays`, which both branches of `recordsDialog` call. A third claim covers the two entries of `scripts/suite-reads.mjs`: `own-repository.ts:59-62` throws where a case reaches a path no entry names. Each mutation replaced the seam's own text and ran the cases of the modules on both sides of it, so the round ran no break of its own.

What matched: this work owes no screenshot view of the dialog of a setup that also moves the workflow, which `gaps.md` *Not done* leaves. `docs/design.md` *A pull request that changes the window carries its screenshots* owes a shot of each view the change changed, and it lists the views. The only listed dialogs of the records place are those of a repository that holds every part and of the move of the check. The dialog of a setup, of a repository lacking a part, is in no listed view, before this work or after it. This work changed `check-move`, and it commits that view's two shots. Adding a view of a setup is a change to that list, and neither the rule nor the issue asks it of this work.

What matched: nothing of the frame's script-read parts departs from the build (the brief's item 6). The eight `to` texts of `## Rule changes` stand in the four documents as written. The `why` of `## Removes` holds, since the case of this repository's root still reads the IADD line as its own literal (`records-place-workflow-text.test.ts:31`, `:120`). The *Phases* cells name the cases the build wrote. The plan holds no correction row.

The round considered and did not raise one more path that the frame rejects with grounds. Where a commit holds a whole root in the earlier form beside an `owlery-inspection.yml` pinned before 0.10.2, the move from the earlier form writes the AICD line and keeps that workflow (`records-migration.ts:486`). The frame's `rejected` row of *Alternatives considered* and *Grounding* G6 hold this: the issue's second *Done when* item names the setup's plan, and the move offers the check's move afterwards, with H4's sentence.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| A work item's branch that still holds a whole root in the earlier form, moved with the chain command's `migrate` by this build, now writes the AICD line into `agentory/README.md`. Its base may have been moved by an earlier build, which wrote the IADD line with the same rest of the file. A later merge of that base then likely meets a conflict on the file's first line, where both sides used to write the same text. The round reasoned this from `records-migration.ts:278` and did not probe it. Whether that rare path is worth an issue of its own is the orchestrator's call. | `apps/desktop/src/daemon/records-migration.ts:278` | the orchestrator |
| Whether the follow-ups that `frame/design.md` *Scope* (Out) and *What the daemon could do beyond the issue* name are filed. One is the later move of this repository's own `agentory/README.md`. The other is the offer to rewrite a root's first line. The party that `gaps.md` *Not verified* names for the issue's third *Done when* item is "the orchestrator of the work item filed from this frame's follow-ups", and the round found no such issue (`gh issue list --search "agentory/README.md AICD"` printed #1480 and #1448 alone). | `agentory/threads/1797573815-the-marker-is-still-written-as-iadd/gaps.md` | the orchestrator |
| The suite at the target. It is labelled `unverified` here, as the build left it. What comes due after the rounds is the orchestrator's merge of the base with its runs, which takes the shots of `check-move` again for the version 0.10.3. Then come the drawing `user-flow.md`, which `frame/design.md` *User flow* owes, the orchestrator's runs on the real path and its broad run, and the inspector's spawn. | `apps/desktop` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0; no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0; three `paired` lines, each judged above |
| `git merge-tree --write-tree HEAD origin/release/v0.10.3` | exit 0, no conflict with the release branch at `76940a4fa` |
| `git tag --contains b21328f30` | `v0.10.2` alone |
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.3 --root <root> --worktree`, where `<plugin>` is the AgenticSeal plugin's directory | exit 0, run before and after this record was written. Before, it named the missing round record, gate record and inspection. After, it names finding 1 as open, with no close block, and the missing gate record and inspection. Neither run printed a notice at `frame/design.md` or a line for `File length` |
