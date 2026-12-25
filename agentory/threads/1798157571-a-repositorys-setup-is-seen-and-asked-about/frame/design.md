# Design: a repository's setup is seen and asked about (#1094)

The tree as read at `fefd26a74`.

## Scope

Three names are used below. The **repository's command** is the text `.worktreesetup` holds at the top of the main checkout. The **person's command** and the **person's patterns** are texts the person sets in the repository's settings, which the daemon keeps with the repository and writes nowhere in the person's repository. An **approval** is the whole text of a repository's command that the person said may run, kept the same way.

What of the issue still holds at the commit read: the tree already runs a repository's command only where the creating press carried the text a dialog drew (`frame/grounding.md` *Facts*, F1 to F3). It never asks: the text stands as a caption under a button pressed for something else, the press cannot be made without running the command, and nothing is remembered. The settings show the command only beside "Keep a worktree ready", edit nothing, and show no listed file. Both *Done when* items are therefore open, and both are in.

In:

1. The daemon runs a repository's command in a worktree only where its whole text is the text approved for that repository. It judges this at the beginning of each setup, from its store and the file as they stand then, on every path that begins a setup: a creation, each work item of a hand-over, each hand-over a release's opening or take-on makes, a restore, "Run setup again", and the keeper of a ready worktree. The judgment is a subject of its own and stands in `apps/desktop/src/daemon/setup-command.ts`. Rows S1 to S5, S7 and S8.
2. The approval is given by the person's choice in the "New work item" form, carried by the creating message (H4), and by the choice in the repository's settings, which also takes it back (H2). No commit, pull, checkout or edit of the main checkout gives one. Rows S2 and S6.
3. A setup whose repository's command had no approval runs its copies and no command. Where the person has approved no command of the repository, the setup is not failed. Where the command differs from the one approved, the setup is failed with the daemon's sentence (H5). Rows S1 and S3.
4. The window asks in the "New work item" form, with a choice that is off until the person turns it on, and in the repository's settings. Each other place that shows a setup's command, which is the release dialog, the restore dialog and the "Setup" section of a work item's view, says of an unapproved command that it does not run and that the repository's settings approve it. What the form and the settings say and send of the choice is a subject of its own and stands in `apps/desktop/src/renderer/view/setup-approval.ts`. Rows S1, S2, S5 and S6.
5. The keeper of a ready worktree keeps the command saved with its switch, as it does now, and keeps no ready worktree while that command is a repository's command with no approval. Row S7.
6. The person sets a command of their own in the repository's settings. It runs in a new worktree in place of the repository's, under no approval (H6). Row S9.
7. The person sets patterns of their own, in the syntax of `.gitignore`. A new worktree gets each path of the main checkout that git ignores and that a pattern of `.worktreeinclude` or of the person's matches (H6). Row S10.
8. The repository's settings show the repository's command and the patterns `.worktreeinclude` holds, and edit the person's command and patterns (H7). What that part of the settings says and sends is a subject of its own and stands in `apps/desktop/src/renderer/view/repository-setup.ts`. Row S11.
9. The keeper makes the ready worktree again where the person's command or patterns change, and keeps one for a repository whose setup is the person's alone. Row S12.

Out:

- **Owlery writing `.worktreesetup` or `.worktreeinclude`.** `docs/architecture.md` *State lives in three places* keeps both files the repository's and what a person sets the daemon's. Decision C5 of `frame/plan.md`.
- **What an approved command reads from the worktree.** An approval covers the command's text. A command such as `pnpm install` or `./scripts/setup.sh` runs scripts the worktree's commit holds, which anyone who can land a commit on that branch wrote. The work says so in `docs/architecture.md` and in the ask's sentence, and bounds nothing there. The first part of *What the daemon could do beyond the issue* is the bound.
- **An approval before the copy of the included paths.** The copy runs no code and moves files only from the person's main checkout into a worktree of the same repository, and the issue asks about the command.
- **Holding a chain's stage on a work item whose setup did not run.** A setup that did not run leaves the work item usable, as `docs/product.md` *Foundation* has a failed one, and issue #882 holds what a role session is told of it.
- **Running a setup that waited for an approval in each work item once the approval is given.** The view's "Run setup again" does it for one work item.

### What the daemon could do beyond the issue

- **Say what an approved command reaches, and ask again where that changed.** The daemon holds the base's commit of every worktree it makes, so it could show, beside the ask, the script a command names and whether it changed since the approval. It needs a reading of each package manager's scripts, which is a guess for any command it does not know.
- **Tell the person the moment a repository's command stops being the approved one.** The daemon reads the main checkout at each plan and at each refresh of a ready worktree, so it could mark the repository's row then, before a creation meets it. One more mark on a row, and one read the keeper already makes.
- **Run the setup, once approved, in every work item that waited for it.** The daemon knows each work item whose setup carries `unapproved` (H5). One press in the settings, and one setup pane for each work item, each taking its turn on the machine.
- **Show the paths the patterns match now, and their size.** The keeper already lists the included paths of a repository. A list in the settings would show what a new worktree costs in disk before it is made.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the first creation, choice left off | Given a repository whose main checkout holds a `.worktreesetup` and for which no approval is kept. When the person opens "New work item", the form shows the command whole with the choice off. When they press "Create", the work item is created, the included paths are copied, no command runs and no setup pane starts, the work item's line shows no word of the setup, and its view's "Setup" section names the command and says that it was not approved | a case of the layer `daemon` for the daemon's part, a case of the layer `logic` for what the form and the section say, and the built-app run of phase 2 |
| S2 the first creation, choice on | Given S1's repository. When the person turns the choice on and presses "Create", the daemon keeps the command's text as approved before the setup begins, and the command runs in a setup pane as it does at the commit read. The next form for the repository shows the command with no choice | a case of the layer `pty`, and the built-app run of phase 2 |
| S3 the command changed since the approval | Given a repository with an approval, whose `.worktreesetup` now holds another text, whoever wrote it: a pull, a checkout, an edit, an agent. When any path begins a setup, no command runs, the setup is failed, the line says "Setup failed", and the view's section shows the daemon's sentence that the command changed since it was approved. The form shows the choice again, off, with the new command | cases of the layers `process` and `daemon` |
| S4 nobody at the window | Given a hand-over of several issues, or a release's opening, whose dialog showed an approved command. When `.worktreesetup` changes before a later work item's setup begins, that work item and each after it gets S3's result, and each before it ran the approved command. A text a client sends decides nothing: the daemon reads the file and the approval at each setup | a case of the layer `daemon` over a hand-over of more than one issue |
| S5 the other places that show the command | Given a repository's command with no approval. The release dialog, the restore dialog and the view's "Setup" section each say that the command does not run and that the repository's settings approve it. A press there makes or restores the worktree with its copies and no command. "Run setup again" copies what is missing and runs no command | cases of the layer `logic` for the sentences, of the layer `daemon` for the restore and the run again |
| S6 the settings' choice | Given a repository's command. The settings show it whole with a box that is ticked while that text is the approved one. "Save" with the box ticked approves the text shown, and "Save" with it not ticked takes the approval back, after which S1 holds again. A "Save" that approves a text the file no longer holds is refused and sets nothing, and the dialog shows the command the file holds now, its box not ticked | cases of the layers `logic` and `daemon` |
| S7 the ready worktree | Given keeping on. While the command saved with the switch is a repository's command with no approval, the keeper keeps no ready worktree, its state is `held` with the daemon's sentence, and no creation takes one. Once the person approves the command, the keeper makes the ready worktree | a case of the layer `daemon` beside the keeper's own |
| S8 a store, a daemon or a window of an earlier build | A `repositories.json` an earlier build wrote reads as no approval for every repository, so each repository's command is asked about once, and a ready worktree an earlier build kept is held as in S7. A daemon of an earlier build sends no `setupCommandFrom`, and the window then shows no choice and sends what it sent before. A client that sends no approval, as a window of an earlier build, runs no repository's command that is not approved | cases of the layers `logic` and `daemon` |
| S9 the person's command | Given a person's command saved in the settings. A new worktree runs it in place of the repository's, the form shows it with no choice, and no file of the main checkout changes: `git status --porcelain` there prints what it printed before the Save. Cleared, the repository's command stands again, under its approval. A text of white space alone is none | cases of the layers `process` and `daemon`, and the built-app run of phase 4 |
| S10 the person's patterns | Given person's patterns saved in the settings. A new worktree gets each ignored path of the main checkout that a pattern of `.worktreeinclude` or of the person's matches, and no tracked path. With no `.worktreeinclude`, the person's patterns alone give the paths. Blank patterns are none | a case of the layer `process` |
| S11 the settings show and edit | The settings show the repository's command and the patterns `.worktreeinclude` holds, each as the main checkout holds it when the dialog opens, and hold a field for the person's command and one for the person's patterns. "Save" keeps both fields. Where the main checkout holds neither file, the fields stand alone | a case of the layer `logic`, and the built-app run of phase 4 |
| S12 the ready worktree and the person's setup | Given keeping on. A change of the person's command or patterns makes the ready worktree again. A repository whose main checkout holds neither file and whose person set a command or patterns can keep one | a case of the layer `daemon` beside the keeper's own |
| S13 two clients | An approval, a withdrawal and a Save of the person's setup reach every client with the daemon's lists. A form that was drawn before another client took the approval back sends its press, and the daemon gives S1's result | a case of the layer `daemon` with two clients |
| S14 the daemon stops | An approval is written to the store before its setup begins, so a daemon that stops during the setup starts again with the approval kept. The setup it cut reads as failed with the sentence of a stopped daemon, as at the commit read | a case of the layer `daemon` over a restart |
| S15 the repository is removed | A repository that is removed and added again holds no approval and no person's setup | a case of the layer `daemon` |

## User flow

The work changes two flows a person follows. A person who creates a work item in a repository whose command they have not approved now meets a choice in the "New work item" form, and creates the work item with or without the command. A person who opens a repository's settings now sees the repository's setup, approves or withdraws its command, and sets a command and patterns of their own. The work owes `user-flow.md`, which phase 2 draws for the first flow and phase 4 completes with the second.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | In `repositories.json`, a repository holds `setupApproved`: the whole text of the repository's command the person approved, a string, absent where there is none. No other form of an approval is stored | phases 2 to 4; a daemon of an earlier build, which writes the field back as it stood (`docs/architecture.md` *State lives in three places*); a later build |
| H2 | `Repository.setupApproved?: string \| null` in the daemon's lists: the approved text, or null where there is none. A daemon of an earlier build sends none. `setRepository.setupApproved?: string \| null`: a text approves that text whole, null takes the approval back, and absent leaves it. The daemon refuses a text `.worktreesetup` does not hold as it takes the message, and sets nothing of that message | phase 2's window; a client of an earlier build, which sends none |
| H3 | Each answer that carries a setup's command to a client, which is `workItemPlan`, the release's plan and the restore's plan, keeps `setupCommand` and gains `setupCommandFrom?: "approved" \| "unapproved" \| "person"`: `approved` and `unapproved` for a repository's command by whether its text is the approved one, `person` for the person's command. It is absent where `setupCommand` is null and from a daemon of an earlier build. A window that reads a command with no `setupCommandFrom` shows no choice and no sentence of this work. Phase 1 sends `approved` and `unapproved`, and phase 3 adds `person` | phase 2's window, phase 4's window |
| H4 | `createWorkItem.approvesSetup?: true`, sent with `setupCommand` holding the text the form showed. Where the repository's command is that text when the message is taken, the daemon keeps it as approved before any setup of the message begins, once for a hand-over of several issues, and also where the creation is what adds the repository. Where the file holds another text, the daemon refuses the message with an error and makes nothing, and the form shows the command the file holds now. Where the command is the person's, the daemon keeps nothing for it. No other message carries an approval | phase 2's form |
| H5 | `WorktreeSetup.unapproved?: true`: set where the setup ran no command because the repository's command had no approval and the person had approved none of the repository's. Such a setup's `state` is `succeeded` and its `failure` null, and its `command` names the command that did not run. A setup whose command differs from the approved one has `state: "failed"`, no `unapproved`, and the daemon's sentence in `failure`, which the window shows as it is | phase 2's window; a window of an earlier build, which reads no `unapproved` |
| H6 | In `repositories.json`, a repository holds `setupOwn: { command?: string, patterns?: string }`, each key absent where the person set none, and the field absent where neither is set. `Repository.setupOwn?: { command: string \| null; patterns: string \| null }` in the lists, absent from a daemon of an earlier build. `setRepository.setupOwn?: { command?: string \| null; patterns?: string \| null }`: a text sets it, null or a text of white space alone clears it, and an absent key leaves it. `patterns` is one text, a pattern a line | phase 4's window; a daemon of an earlier build, as in H1 |
| H7 | From phase 3, `setupCommand` of each answer of H3 is the command a new worktree would run: the person's where one is set, and the repository's otherwise. `includes` is true where `.worktreeinclude` stands or the person set patterns. `workItemPlan` gains `repositorySetup?: { command: string \| null; patterns: string \| null }`: the text `.worktreesetup` holds and the text `.worktreeinclude` holds, each null where the file holds none or does not stand. A daemon of an earlier build sends none, and the window then draws no part of scope item 8 | phase 4's window |

## Rule changes

- change
  file: docs/architecture.md
  section: State lives in three places
  from: `.worktreesetup` beside it holds a command, which runs once the worktree exists, only where the file still holds the command the person was shown, in the person's login shell as a terminal pane's process does, in a pane of the work item's view, or with no pane where the work item takes a worktree its repository kept ready.
  to: `.worktreesetup` beside it holds a command, which runs once the worktree exists, only where the person approved that command's whole text for the repository and the file still holds the command the person was shown, in the person's login shell as a terminal pane's process does, in a pane of the work item's view, or with no pane where the work item takes a worktree its repository kept ready. The approval is the daemon's state, kept with the repository, so no commit, pull or checkout gives it, and a command whose text is not the approved one runs in no worktree, whether or not a person is at the window. An approval covers the command's text and not what the command reads from the worktree, which is the repository's content at the commit the worktree checks out.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 이 명령은 worktree가 생긴 뒤, 파일이 사람이 본 명령 그대로일 때에만, 터미널 칸의 프로세스처럼 사람의 로그인 셸에서, 작업 화면의 칸 하나에서 돌고, 작업이 저장소가 준비해 둔 worktree를 가져간 경우에는 칸 없이 미리 돕니다.
  to: 이 명령은 worktree가 생긴 뒤, 사람이 그 저장소에 대해 명령의 글 전체를 승인했고 파일이 사람이 본 명령 그대로일 때에만, 터미널 칸의 프로세스처럼 사람의 로그인 셸에서, 작업 화면의 칸 하나에서 돌고, 작업이 저장소가 준비해 둔 worktree를 가져간 경우에는 칸 없이 미리 돕니다. 승인은 데몬의 상태로 저장소와 함께 두므로 커밋, pull, 체크아웃으로는 생기지 않고, 글이 승인한 것과 다른 명령은 창 앞에 사람이 있든 없든 어느 worktree에서도 돌지 않습니다. 승인은 명령의 글에 대한 것이고, 명령이 worktree에서 읽는 것, 곧 worktree가 체크아웃한 커밋의 저장소 내용에 대한 것이 아닙니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: The "New work item" form names the command before the person creates the work item, and the creation runs it only where `.worktreesetup` still holds it ([State lives in three places](architecture.md#state-lives-in-three-places)).
  to: The "New work item" form names the command before the person creates the work item, and the creation runs it only where `.worktreesetup` still holds it and, for a repository's command, the person approved it ([State lives in three places](architecture.md#state-lives-in-three-places)). Where the person has approved no command of the repository, the command the form showed does not run, the setup ends with its copies, and the line says nothing of it. Where the command changed since the person approved it, it does not run either, and the line says "Setup failed".
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: "New work item" 양식은 사람이 작업을 만들기 전에 그 명령을 보여 주고, 작업을 만들 때는 `.worktreesetup`이 여전히 그 명령일 때에만 돌립니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)).
  to: "New work item" 양식은 사람이 작업을 만들기 전에 그 명령을 보여 주고, 작업을 만들 때는 `.worktreesetup`이 여전히 그 명령이고, 저장소의 명령이면 사람이 승인했을 때에만 돌립니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)). 사람이 그 저장소의 명령을 하나도 승인하지 않았으면 양식이 보여 준 명령은 돌지 않고, 설정은 복사만으로 끝나며, 줄은 그것에 대해 아무 말도 하지 않습니다. 사람이 승인한 뒤에 명령이 바뀌었으면 그때도 돌지 않고, 줄에는 "Setup failed"가 뜹니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: The switch stands in the repository's settings, beside the command `.worktreesetup` holds, and runs only that command, at the machine's lowest priority, while nobody waits.
  to: The switch stands in the repository's settings, beside the command a new worktree runs, and runs only that command, and no command of the repository's that the person has not approved, at the machine's lowest priority, while nobody waits.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 스위치는 저장소 설정에서 `.worktreesetup`이 담은 명령 옆에 있고, 그 명령만을 아무도 기다리지 않는 동안 컴퓨터의 가장 낮은 우선순위로 돌립니다.
  to: 스위치는 저장소 설정에서 새 worktree가 돌릴 명령 옆에 있고, 그 명령만을, 사람이 승인하지 않은 저장소의 명령은 빼고, 아무도 기다리지 않는 동안 컴퓨터의 가장 낮은 우선순위로 돌립니다.
- add
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  to: **A repository's own setup command runs only after the person approved it, and the person is asked where they create a work item.** While the command `.worktreesetup` holds is not one the person approved for the repository, the "New work item" form shows it with a choice that is off until the person turns it on, and the repository's settings hold the same choice, where the person also takes an approval back. A creation with the choice on approves the command and runs it. With the choice off, the work item is created and no command runs. The release dialog and the restore dialog say before the press that such a command does not run, the work item's view says after it that the command did not run, and each says that the repository's settings approve it. A command that changes after its approval is asked about again. An approval of a command the file no longer holds is refused, and the form and the settings then show the command it holds now, if any.
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: **저장소의 설정 명령은 사람이 승인한 뒤에만 돌고, 사람은 작업을 만드는 자리에서 질문을 받습니다.** `.worktreesetup`이 담은 명령이 사람이 그 저장소에 승인한 것이 아닌 동안, "New work item" 양식은 그 명령을 사람이 켜기 전에는 꺼져 있는 선택지와 함께 보여 줍니다. 저장소 설정에도 같은 선택지가 있고, 사람은 거기서 승인을 거둘 수도 있습니다. 선택지를 켜고 만들면 명령을 승인하고 돌립니다. 꺼 둔 채 만들면 작업은 만들어지고 명령은 돌지 않습니다. 릴리스 대화 상자와 복원 대화 상자는 누르기 전에 그런 명령이 돌지 않는다고, 작업 화면은 그 뒤에 명령이 돌지 않았다고 말하며, 모두 저장소 설정에서 승인한다는 것을 알립니다. 승인한 뒤에 바뀐 명령은 다시 묻습니다. 파일이 더는 담고 있지 않은 명령의 승인은 거절되고, 파일이 지금 다른 명령을 담고 있으면 양식과 설정은 그 명령을 보여 줍니다.
- add
  file: docs/design.md
  section: Components and their states
  to: | The setup's choice of the "New work item" form | Where the repository's setup command is one the person has not approved, the form's setup, under the name, holds a box "Run this repository's setup command", in the form of a dialog's choice, not ticked when the form opens, with the command whole under it in the fixed-width face, as the form shows a setup's command. Under the command, in the place and the form of a field's hint, stands that the repository names the command, that with the box ticked it runs with the person's rights in each new worktree until its text changes, that the approval is of the command's text and not of what the command runs from the worktree, and what happens with the box not ticked: the work is made, the command does not run, and the person can approve it later in the repository's settings and press "Run setup again". Where the command changes while the form is open, the box is not ticked for the new one. The box is not drawn for a command the person approved, nor against a daemon of an earlier build. | — | — | — | The ring. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | "New work item" 양식의 설정 선택지 | 저장소의 설정 명령이 사람이 승인하지 않은 것이면, 이름 아래 양식의 설정 자리에 대화 상자의 선택지 형태를 따르는 박스 "Run this repository's setup command"가 섭니다. 양식이 열릴 때는 체크되어 있지 않습니다. 그 아래 명령 전체가, 양식이 설정 명령을 보이듯 고정폭 글꼴로 섭니다. 명령 아래, 입력 칸 힌트의 자리와 형태로, 저장소가 이 명령을 적었다는 것, 박스를 체크하면 명령의 글이 바뀔 때까지 새 worktree마다 사람의 권한으로 돈다는 것, 승인은 명령의 글에 대한 것이고 명령이 worktree에서 돌리는 것에 대한 것이 아니라는 것, 그리고 박스를 체크하지 않으면 어떻게 되는지를 말합니다. 작업은 만들어지고, 명령은 돌지 않으며, 사람은 나중에 저장소 설정에서 승인하고 "Run setup again"을 누를 수 있습니다. 양식이 열려 있는 동안 명령이 바뀌면 새 명령의 박스는 체크되어 있지 않습니다. 사람이 승인한 명령에는 박스를 그리지 않고, 이전 빌드의 데몬 앞에서도 그리지 않습니다. | — | — | — | 고리입니다. | — |
- add
  file: docs/design.md
  section: Components and their states
  to: | The repository's setup command of a repository's settings | After the sentence under "Settle a release once its work has merged", where the main checkout's `.worktreesetup` holds a command: the command whole, in the fixed-width face at `--size-caption` in `--ink-muted`, and under it a box "Run this command in new worktrees", in the form of a dialog's choice, ticked while that command is the one the person approved. Under the box, in the place and the form of a field's hint, one sentence says that the repository names the command and that it runs with the person's rights while the box is ticked, and, where the command is another than the one the person approved, that it changed. "Save" approves the command shown where the box is ticked, and takes the approval back where it is not. The part is not drawn where `.worktreesetup` holds no command, nor before the daemon answers the plan, nor against a daemon of an earlier build. | — | — | — | The ring. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 저장소 설정의 저장소 설정 명령 | 메인 체크아웃의 `.worktreesetup`이 명령을 담고 있으면, "Settle a release once its work has merged" 아래 문장 다음에 그 명령 전체가 고정폭 글꼴, `--size-caption`, `--ink-muted`로 서고, 그 아래 대화 상자의 선택지 형태를 따르는 박스 "Run this command in new worktrees"가 섭니다. 그 명령이 사람이 승인한 것인 동안 체크되어 있습니다. 박스 아래, 입력 칸 힌트의 자리와 형태로, 한 문장이 저장소가 이 명령을 적었다는 것과 박스가 체크되어 있는 동안 명령이 사람의 권한으로 돈다는 것을 말하고, 명령이 사람이 승인한 것과 다르면 바뀌었다는 것을 덧붙입니다. "Save"는 박스가 체크되어 있으면 보인 명령을 승인하고, 체크되어 있지 않으면 승인을 거둡니다. `.worktreesetup`이 명령을 담지 않으면 이 부분은 그려지지 않고, 데몬이 계획에 답하기 전에도, 이전 빌드의 데몬 앞에서도 그려지지 않습니다. | — | — | — | 고리입니다. | — |
- change
  file: docs/design.md
  section: Components and their states
  from: Where the main checkout holds a `.worktreeinclude`, a sentence says the setup copies the ignored files it names from the main checkout, and where a command stands, "Then runs:" follows it.
  to: Where the setup copies ignored files from the main checkout, a sentence says so, and where a command stands, "Then runs:" follows it, or, for a repository's command the person has not approved, a sentence that the command does not run and that the repository's settings approve it.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 메인 체크아웃에 `.worktreeinclude`가 있으면 한 문장이 셋업이 그 파일이 적은 무시된 파일을 메인 체크아웃에서 복사한다고 말하고, 명령이 있으면 그 뒤에 "Then runs:"가 따릅니다.
  to: 셋업이 무시된 파일을 메인 체크아웃에서 복사하면 한 문장이 그렇게 말하고, 명령이 있으면 그 뒤에 "Then runs:"가 따릅니다. 사람이 승인하지 않은 저장소의 명령이면 그 자리에, 명령이 돌지 않는다는 것과 저장소 설정에서 승인한다는 것을 말하는 문장이 섭니다.
- add
  file: docs/architecture.md
  section: State lives in three places
  to: **A person sets a setup of their own for a repository in its settings, and it is the daemon's state.** A command of the person's runs in a new worktree in place of the one `.worktreesetup` holds, and needs no approval, since only the person's Save sets it. Patterns of the person's, in the syntax of `.gitignore`, add their matches to the paths `.worktreeinclude` gives a new worktree. Neither is written in the person's repository.
- add
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  to: **사람은 저장소 설정에서 그 저장소에 쓸 자기 설정을 정하고, 그것은 데몬의 상태입니다.** 사람이 정한 명령은 새 worktree에서 `.worktreesetup`이 담은 명령 대신 돌고, 사람의 Save만이 그것을 정하므로 승인이 필요 없습니다. 사람이 정한 패턴은 `.gitignore` 문법으로 적고, 맞는 경로를 `.worktreeinclude`가 새 worktree에 주는 경로에 더합니다. 어느 것도 사람의 저장소에 쓰지 않습니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: A creation from the "New work item" form that names no branch takes it, moved to the folder the form showed, only where its base's commit, its shown command, both setup files and the included paths are still as the ready worktree was made from them, and makes its worktree as before otherwise.
  to: A creation from the "New work item" form that names no branch takes it, moved to the folder the form showed, only where its base's commit, its shown command, both setup files, the person's own setup and the included paths are still as the ready worktree was made from them, and makes its worktree as before otherwise.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 브랜치를 정하지 않은 "New work item" 양식의 생성은 기준의 커밋, 보여 준 명령, 두 설정 파일, 복사할 경로가 준비해 둔 worktree를 만들 때와 같을 때만 그것을 양식이 보여 준 폴더로 옮겨 가져가고, 그렇지 않으면 전처럼 worktree를 만듭니다.
  to: 브랜치를 정하지 않은 "New work item" 양식의 생성은 기준의 커밋, 보여 준 명령, 두 설정 파일, 사람이 정한 설정, 복사할 경로가 준비해 둔 worktree를 만들 때와 같을 때만 그것을 양식이 보여 준 폴더로 옮겨 가져가고, 그렇지 않으면 전처럼 worktree를 만듭니다.
- change
  file: docs/product.md
  section: File explorer and editor
  from: A new worktree gets the ignored files its repository names in `.worktreeinclude`, such as `.env`, copied from the main checkout. Where the repository names none, a new worktree has no `.env` of its own, which is often the first thing a person fills in ([State lives in three places](architecture.md#state-lives-in-three-places)).
  to: A new worktree gets the ignored files its repository names in `.worktreeinclude`, and those the person names in the repository's settings, such as `.env`, copied from the main checkout. Where neither names any, a new worktree has no `.env` of its own, which is often the first thing a person fills in ([State lives in three places](architecture.md#state-lives-in-three-places)).
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 새로 만든 worktree는 저장소가 `.worktreeinclude`에 적은, git이 무시하는 파일을 `.env`처럼 메인 체크아웃에서 복사해 받습니다. 저장소가 아무것도 적지 않았으면 새 worktree에는 `.env`가 따로 없어서, 사람이 맨 먼저 채우는 파일인 경우가 많습니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)).
  to: 새로 만든 worktree는 저장소가 `.worktreeinclude`에 적은 것과 사람이 저장소 설정에 적은 것 가운데 git이 무시하는 파일을 `.env`처럼 메인 체크아웃에서 복사해 받습니다. 어느 쪽에도 적은 것이 없으면 새 worktree에는 `.env`가 따로 없어서, 사람이 맨 먼저 채우는 파일인 경우가 많습니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)).
- change
  file: docs/design.md
  section: Components and their states
  from: Under it stands the command `.worktreesetup` holds, as the daemon's plan read it, in the fixed-width face at `--size-caption` in `--ink-muted`, as the "New work item" form shows a setup's command, and nothing where it holds none.
  to: Under it stands the command a new worktree runs, as the daemon's plan read it, in the fixed-width face at `--size-caption` in `--ink-muted`, as the "New work item" form shows a setup's command, and nothing where there is none.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그 아래 데몬의 계획이 읽은 `.worktreesetup`의 명령이, "New work item" 양식이 설정 명령을 보이듯 고정폭 글꼴, `--size-caption`, `--ink-muted`로 서고, 명령이 없으면 아무것도 서지 않습니다.
  to: 그 아래 데몬의 계획이 읽은, 새 worktree가 돌릴 명령이, "New work item" 양식이 설정 명령을 보이듯 고정폭 글꼴, `--size-caption`, `--ink-muted`로 서고, 명령이 없으면 아무것도 서지 않습니다.
- change
  file: docs/design.md
  section: Components and their states
  from: why the box takes no tick where the main checkout holds neither `.worktreeinclude` nor `.worktreesetup`,
  to: why the box takes no tick where a new worktree of the repository gets no setup, neither the repository's nor the person's,
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 메인 체크아웃이 `.worktreeinclude`도 `.worktreesetup`도 담지 않으면 박스를 체크할 수 없는 까닭을,
  to: 저장소의 새 worktree가 받을 설정이 저장소의 것도 사람의 것도 없으면 박스를 체크할 수 없는 까닭을,
- add
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  to: **A person sets a setup command and files to copy of their own in a repository's settings, beside the repository's.** The settings show the command `.worktreesetup` holds and the patterns `.worktreeinclude` holds, and two fields hold the person's own. The person's command runs in place of the repository's, with no question, and the person's patterns add to the repository's. Owlery keeps both on this Mac and writes neither into the repository.
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: **사람은 저장소 설정에서 저장소의 것 옆에 자기 설정 명령과 복사할 파일을 정합니다.** 설정은 `.worktreesetup`이 담은 명령과 `.worktreeinclude`가 담은 패턴을 보여 주고, 두 입력 칸이 사람의 것을 담습니다. 사람의 명령은 묻지 않고 저장소의 명령 대신 돌고, 사람의 패턴은 저장소의 패턴에 더해집니다. Owlery는 둘을 이 Mac에 두고 저장소에는 쓰지 않습니다.
- add
  file: docs/design.md
  section: Components and their states
  to: | The setup of your own of a repository's settings | After the repository's setup command, or in its place where none is drawn: the patterns `.worktreeinclude` holds, in the fixed-width face at `--size-caption` in `--ink-muted`, where it holds any; then a field "Your setup command", in the form of a field, holding the person's command, and a field "Your files to copy", in the form of a field of several lines, holding the person's patterns, one a line. Under each field, in `--ink-muted` at `--size-second`, one sentence says what it does: that the command runs in new worktrees in place of the repository's, and that the patterns, in the syntax of `.gitignore`, add to the repository's; the second also says that Owlery keeps both on this Mac and writes neither into the repository. While the person's command is set, the sentence under the repository's command says that the person's runs in its place. The part is not drawn against a daemon of an earlier build. | — | — | — | The ring. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 저장소 설정의 내 설정 | 저장소 설정 명령 다음에, 그것이 그려지지 않으면 그 자리에 섭니다. `.worktreeinclude`가 패턴을 담고 있으면 그 패턴이 고정폭 글꼴, `--size-caption`, `--ink-muted`로 서고, 이어서 입력 칸의 형태를 따르는 "Your setup command" 칸이 사람의 명령을, 여러 줄 입력 칸의 형태를 따르는 "Your files to copy" 칸이 사람의 패턴을 한 줄에 하나씩 담습니다. 각 칸 아래 `--ink-muted`, `--size-second`의 한 문장이 그 칸이 하는 일을 말합니다. 명령은 새 worktree에서 저장소의 명령 대신 돌고, 패턴은 `.gitignore` 문법으로 적어 저장소의 패턴에 더해집니다. 둘째 문장은 Owlery가 둘을 이 Mac에 두고 저장소에는 쓰지 않는다는 것도 말합니다. 사람의 명령이 정해져 있는 동안, 저장소 명령 아래의 문장은 사람의 명령이 대신 돈다고 말합니다. 이전 빌드의 데몬 앞에서는 이 부분이 그려지지 않습니다. | — | — | — | 고리입니다. | — |

## Statements of a rewritten fact

### R1 The condition a repository's command runs under

Scope items 1 to 3 add the approval to the condition, which at the commit read is that the file still holds the command the person was shown.

```
git grep -n -e 'person was shown' -e 'were shown' -e 'was shown, so' -e 'after it was shown' -e 'form showed it' -e 'still holds it' -e '사람이 본' -- docs README.md README.ko.md apps/desktop/src/daemon/worktree-setup.ts apps/desktop/src/daemon/daemon-creation.ts apps/desktop/src/daemon/ready-setup-run.ts apps/desktop/src/renderer/view apps/desktop/src/renderer/work-item-view.ts apps/desktop/src/shared
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *State lives in three places* "`.worktreesetup` beside it holds a command" | rewritten |
| `docs/architecture.ko.md` *상태는 세 곳에 둡니다* "이 명령은 worktree가 생긴 뒤" | rewritten |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* "The "New work item" form names the command" | rewritten |
| `docs/product.ko.md` *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널* ""New work item" 양식은 사람이 작업을 만들기 전에" | rewritten |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* "The line says "Setting up" while", and its Korean edition's "복사가 실패했거나" | stands: a file that changed after it was shown still gives "Setup failed" (decision C7 of `frame/plan.md`) |
| `README.md` *A work item's worktree: its setup and its ports* "It runs only the command you were shown" | rewritten |
| `apps/desktop/src/daemon/worktree-setup.ts` "Begins the setup of a worktree" and "The command runs with the person's rights" | rewritten |
| `apps/desktop/src/daemon/worktree-setup.ts` "The sentence of a setup whose `.worktreesetup` held another command" and the sentence it names | stands: the compare with the shown text is kept, with its sentence |
| `apps/desktop/src/daemon/daemon-creation.ts` "The included paths are copied before the work item is listed" and "The included paths are copied, and the command runs only as the form showed it" | rewritten |
| `apps/desktop/src/daemon/daemon-creation.ts` "What a hand-over is given" | stands: a hand-over still carries the shown text |
| `apps/desktop/src/daemon/ready-setup-run.ts` "The run of a ready worktree's setup" | stands: the keeper still runs the command saved with its switch (decision C8) |
| `docs/architecture.md` *State lives in three places* "The ready worktree stands detached" | stands, for the same reason |
| `apps/desktop/src/renderer/view/restore.ts` "What a restore the dialog holds sends" and `apps/desktop/src/renderer/work-item-view.ts` "Asks the daemon to run a work item's setup again" | rewritten |
| `apps/desktop/src/shared/protocol-work-item.ts` "Why the setup failed where the exit code does not say it" | rewritten |
| `apps/desktop/src/renderer/view/notifications.ts` "where the list still holds it" and `apps/desktop/src/renderer/work-item-view.ts` "where that still holds it" | stands: each states a list of the window, and no setup |
| `docs/architecture.md` *Records are committed to the repository* "A repository whose records stand in the earlier form", and `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가* "경로를 묻는 질문의 답이" and "수렴하지 않는 리뷰" | stands: each states another subject |

### R2 The command a plan, the settings and the keeper name is the one `.worktreesetup` holds

Scope item 6 and H7 make it the person's command where one is set.

```
git grep -n -e 'worktreesetup. holds' -e 'worktreesetup holds' -e 'worktreesetup.이 담은' -e 'worktreesetup.의 명령' -- docs README.md README.ko.md apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* "The switch stands in the repository's settings", and `docs/product.ko.md` "스위치는 저장소 설정에서" | rewritten |
| `docs/design.md` *Components and their states* "Under it stands the command `.worktreesetup` holds", and `docs/design.ko.md` "그 아래 데몬의 계획이 읽은" | rewritten |
| `README.md` *A work item's worktree: its setup and its ports* "`.worktreesetup` holds one command" and "Tick "Keep a worktree ready"", and `README.ko.md` *작업의 worktree: 설정과 포트* "설정은 `.worktreesetup`이 담은 명령을 보여 줍니다" | rewritten |
| `apps/desktop/src/shared/protocol-work-item.ts` "The command the main checkout's `.worktreesetup` holds now" and `apps/desktop/src/shared/protocol.ts` "Answers a `planWorkItem`" | rewritten |
| `apps/desktop/src/daemon/daemon.ts` "The command of a setup pane" | rewritten |
| `apps/desktop/src/daemon/ready-worktree.ts` "The sentence of a repository whose `.worktreesetup` holds another command", the sentence it names, and "none is kept where `.worktreesetup` holds another command" | rewritten |
| `apps/desktop/src/renderer/view/ready-worktree.ts` "The command a ready worktree runs" and "Where `.worktreesetup` holds another command" | rewritten |
| `apps/desktop/src/renderer/view/form.ts` "What the form shows under the name", `apps/desktop/src/renderer/view/restore.ts` "command `.worktreesetup` holds, as the "New work item" form says it" and `apps/desktop/src/renderer/view/facts.ts` "Copy what is missing from the main checkout" | rewritten |
| `apps/desktop/src/daemon/worktree-setup.ts` "What the repository's main checkout names" | stands: that read still gives what the two files hold |

### R3 The paths a new worktree gets are those `.worktreeinclude` names

Scope item 7 adds the paths the person's patterns match.

```
git grep -n -e 'worktreeinclude. names' -e 'worktreeinclude names' -e 'names in .\.worktreeinclude' -e 'pattern of its' -e 'worktreeinclude.가 가리키는' -e 'worktreeinclude.에 적은' -- docs README.md README.ko.md apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/product.md` *File explorer and editor* "A new worktree gets the ignored files its repository names", and `docs/product.ko.md` "새로 만든 worktree는 저장소가" | rewritten |
| `README.md` *A work item's worktree: its setup and its ports* "copies into it what `.worktreeinclude` names", and `README.ko.md` *작업의 worktree: 설정과 포트* "`.worktreeinclude`가 가리키는 것을" | rewritten |
| `apps/desktop/src/daemon/worktree-setup.ts` "The paths of the main checkout `repo`" and "Copies into `worktree` each path" | rewritten |
| `apps/desktop/src/renderer/view/form.ts` "Copies the ignored files .worktreeinclude names", `apps/desktop/src/renderer/view/release.ts` "copies the ignored files .worktreeinclude names" and "Each work item copies the ignored files", and `apps/desktop/src/renderer/view/restore.ts` "setup, which copies the ignored files" and "Copies the ignored files .worktreeinclude names" | rewritten |

## Removes

- nothing
  why: the work adds a condition and a second source beside what stands. The compare with the shown text, the keeper's saved command and each case that holds them stay (decisions C7 and C8 of `frame/plan.md`), and a case that expects a repository's command to run gains the approval in its world and asserts what it asserted.

Framed 2026-12-25 by framer, before the build.
