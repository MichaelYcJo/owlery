# Design: a person sets a repository's setup (#1094)

The tree as read at `ad27e96e4`, with the first part of issue #1094 as its branch stood on 2026-12-25, its fix pass of round 1 among it. That part is the work item `1798157571-a-repositorys-setup-is-seen-and-asked-about`. This work builds on it once it has merged, and each unit, field and document this frame names is as that branch holds it.

## Scope

The words of this frame: the **repository's command** is the text `.worktreesetup` holds at the top of the main checkout, and the **repository's patterns** are the text `.worktreeinclude` holds there. The **person's command** and the **person's patterns** are the texts the person sets in the repository's settings, and the two are the **person's setup**. An **approval** is what the first part keeps: the whole text of a repository's command the person said may run.

This work takes the issue's first *Done when* item: the repository's settings show and edit its setup command and its listed files. The settings show both files as the main checkout holds them. What they edit is a setup of the person's own, which the daemon keeps and a new worktree gets (decision C1 of `frame/plan.md`).

In:

1. The person sets a command of their own. A new worktree runs it in place of the repository's, under no approval, on every path that begins a setup: a creation, each work item of a hand-over, a release's hand-overs, a restore, "Run setup again" and the keeper of a ready worktree. Rows S1, S5 and S7.
2. The person sets patterns of their own, in the syntax of `.gitignore`. Git reads them after the repository's, and a new worktree gets each path of the main checkout that git ignores and the two texts together match. Row S2.
3. What a new worktree's setup is, from the two files and the person's setup, is a subject of its own and stands in `apps/desktop/src/daemon/person-setup.ts`. Whether a command may run stays the subject of `apps/desktop/src/daemon/setup-command.ts`.
4. The keeper of a ready worktree follows the person's setup: a Save that changes it makes the ready worktree again, and a repository whose setup is the person's alone can keep one. Row S6.
5. The repository's settings show the repository's command and patterns and edit the person's. What that part says and sends is a subject of its own and stands in `apps/desktop/src/renderer/view/repository-setup.ts`. While the person's command stands, the box that approves the repository's command takes no press. Rows S3 and S4.
6. Wherever the window shows a setup's command, for an approval or as one that runs, and wherever it shows the patterns of a setup, each character that a person cannot see, or that turns the order of the text, stands as a visible sign of its code. A line break and a tab stay as they are, so a command of several lines reads as several. The places are the "New work item" form, a repository's settings, the release dialog, the restore dialog and a work item's "Setup" section, and the command of the gate's line in a work item's view is shown the same way. Where a box approves the repository's command, in the form and in the settings, its label says how many lines the command has where it has more than one, and how many characters where a line passes 100, since the end of such a command can stand past the window. What the window sends, and what an approval keeps, is still the text as the file or the person has it. The two fields that edit the person's setup hold their text as it stands, and the settings show the signs under them. How a setup's text is shown is a subject of its own and stands in `apps/desktop/src/renderer/view/shown-command.ts`. Row S11.

Out:

- **Owlery writing `.worktreesetup` or `.worktreeinclude`.** `docs/architecture.md` *State lives in three places* has Owlery write neither file and keeps what a person sets out of the repository. A person who wants to change the setup for a team edits the file outside the app. Decision C1.
- **A notice that the repository's command changed while the person's stands.** Nothing runs or fails for it, and the settings show the text as it is now (row S5). The second part of *What the daemon could do beyond the issue* is the notice.
- **A bound on what the person's command reads from the worktree.** It runs scripts of the commit the worktree checks out, as an approved command does. `docs/architecture.md` says so of the approved command.
- **A change of which program may act as a client.** Whoever names the daemon's token can set the person's command, as they can start a pane that runs any command (`frame/grounding.md` F6 and F7).

### What the daemon could do beyond the issue

- **Show the paths the two pattern texts match now, and their size, beside the fields.** The keeper already lists them. It costs one more field of the plan and a list in the settings, and a walk of the matched folders at each opening of the settings.
- **Say in the settings that the repository's command changed since the person set their own.** It costs one more text kept with the person's command and one sentence.
- **Run a changed setup in the work items that stand already.** It costs one press in the settings and one setup pane for each work item, each taking its turn on the machine.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the person's command | Given a person's command saved in the settings. Each path of *Scope* item 1 runs it, whole, in place of the repository's, whether or not an approval stands, and whatever `.worktreesetup` holds, or where it cannot be read. The form, the release dialog and the restore dialog show it before the press as a command that runs, with no choice and no word of an approval, and the view's "Setup" section names it after. `git status --porcelain` of the main checkout prints what it printed before the Save. Once cleared, the repository's command stands again under its approval. A text of white space alone is none | cases of the layers `process`, `daemon` and `logic`, and the built-app run of phase 2 |
| S2 the person's patterns | Given person's patterns saved in the settings. A new worktree gets each path git ignores that a pattern of either text matches, and no other path. A person's pattern that opens with `!` takes out a path the repository's text matched, as git reads one text after the other. With no `.worktreeinclude` the person's patterns alone give the paths. A text of white space alone is none. Each sentence of the window that says a setup copies ignored files is true whichever text names them | cases of the layers `process` and `logic`, and the built-app run of phase 2 |
| S3 the settings show and edit | The settings show the repository's command and patterns, whole, each where the file holds more than white space, and a field for the person's command and one for the person's patterns, which hold what is set as the dialog opens. "Save" sends each of the two fields the person changed since the dialog opened, and an emptied field clears what was set. A field the person left alone is not sent, so a Save undoes no change another window made meanwhile | a case of the layer `logic`, and the built-app run of phase 2 |
| S4 the approval's box beside the person's command | While the field of the person's command holds more than white space, saved or typed, the box "Run this command in new worktrees" is clear and takes no press, its sentence says that the person's command runs in place of this one, and "Save" sends nothing of the approval, so one that stands stays. Once the field is empty, the box is as the first part has it, and one Save can clear the person's command and approve the repository's | cases of the layer `logic` |
| S5 the repository's command changes while the person's stands | Given a person's command, and an approval or none. When `.worktreesetup` changes, whoever wrote it, the person's command still runs, no setup is failed or marked `unapproved` for the change, and the form asks nothing. The settings show the file's text as the plan read it. Once the person clears their command, the changed text is asked about or fails as the first part has it | cases of the layers `daemon` and `logic` |
| S6 the ready worktree | Given keeping on. A Save that sets, changes or clears the person's command has the keeper hold the command a new worktree runs as of that Save, with no second press of the switch, and the ready worktree is made again. A Save that changes the person's patterns makes it again too. No creation takes a ready worktree made before the Save. A repository that holds neither file and whose person set a command or patterns can keep one. Where the last of the setup is cleared, none is kept and the settings say why. A cleared command leaves the repository's under its approval, and the keeper keeps none while it has none | a case of the layer `daemon` beside the keeper's own |
| S7 a press drawn before the Save | Given a form, a release dialog, a restore dialog or a view that shows one command. When the person saves or clears their command in another window before the press, no command the press did not show runs. The setup is failed with a sentence of the daemon's that says the command changed and is true whichever source it came from, or the restore is refused as one whose plan moved | cases of the layer `daemon` |
| S8 earlier builds | A `repositories.json` an earlier build wrote reads as no person's setup. A daemon of an earlier build keeps the field and runs nothing of it, so the repository's command stands there under that build's own rule. Against a daemon that sends no `setupOwn`, the window draws no part of *Scope* item 5 and leaves the rest of the settings as it is. A window of an earlier build shows the person's command as one that runs and can create with it | cases of the layers `logic` and `daemon` |
| S9 two clients, and a daemon that stops | A Save of the person's setup reaches every client with the daemon's lists, and is written to the store before it is answered, so the next daemon runs it | a case of the layer `daemon` with two clients and a restart |
| S10 the repository is removed | A repository that is removed and added again holds no person's setup | a case of the layer `daemon` |
| S11 a character a person cannot see | Given a setup's command that holds a control character other than a line break or a tab, a mark that turns the text's order, a character of no width, a space other than the plain one, or another character a page draws as nothing. Each place of *Scope* item 6 shows the sign of its code in its place, at the ends of the text too, and shows every other character as it is, its line breaks and tabs among them. An approval, a creation and each other message carry the text itself. Under a field of the person's setup whose text holds such a character, the settings show that text with its signs. The label of a box that approves a command of 82 lines says ", of 82 lines", and one of a single short line adds nothing | cases of the layer `logic` |

## User flow

The work changes one flow a person follows. A person who opens a repository's settings reads the setup the repository names, sets a command and patterns of their own or clears them, and saves. The work items they create from then on get that setup. The work owes `user-flow.md` for it, which phase 2 draws.

## Data & interfaces

Each name below that this work does not add, such as `setupCommandFrom`, `setupApproved`, `keepReady` or `includes`, is the first part's or the tree's.

| # | Handover | Read by |
|---|---|---|
| H1 | In `repositories.json`, a repository holds `setupOwn: { command?: string, patterns?: string }`, each key absent where the person set none, and the field absent where neither is set. Any other form refuses the file as each other field of the store does. `Repository.setupOwn?: { command: string \| null; patterns: string \| null }` in the daemon's lists, absent from a daemon of an earlier build | phase 2's window; a daemon of an earlier build, which writes the field back as it stood (`docs/architecture.md` *State lives in three places*); a later build |
| H2 | `setRepository.setupOwn?: { command?: string \| null; patterns?: string \| null }`: a text sets the key, null or a text of white space alone clears it, and an absent key leaves it. `patterns` is one text, a pattern a line. Any other value is refused with a sentence, and nothing of the message is then set. In a message that also carries `keepReady`, the switch is judged against the setup the message leaves, and the keeper holds the command a new worktree runs once the message is kept | phase 2's window; a client of an earlier build, which sends none |
| H3 | In `workItemPlan`, the release's plan and the restore's plan, `setupCommand` is the command a new worktree would run: the person's where one is set, and the repository's otherwise. `setupCommandFrom` gains the value `"person"`, sent with the person's command. `includes` is true where `.worktreeinclude` stands or the person set patterns. The restore's stamp covers both, as it does before this work. `createWorkItem.approvesSetup` goes on approving the text `.worktreesetup` holds and no other, so no approval is kept of the person's command, and phase 2's form sends none with it | phase 2's window; a window of an earlier build, which shows a command with another value than `"unapproved"` as one that runs |
| H4 | `workItemPlan.repositorySetup?: { command: string \| null; patterns: string \| null }`: the text `.worktreesetup` holds and the text `.worktreeinclude` holds, whole, each null where the file holds none, does not stand or cannot be read. A daemon of an earlier build sends none, and the window then takes the repository's command from `setupCommand`, as the first part does | phase 2's window |

## Rule changes

- add
  file: docs/architecture.md
  section: State lives in three places
  to: **A person sets a setup of their own for a repository in its settings, and it is the daemon's state.** A command of the person's runs in a new worktree in place of the one `.worktreesetup` holds, and needs no approval, since the person wrote it. It reaches the daemon as every setting does, from a client that names the daemon's token, which a role session cannot read ([Agent adapters](#agent-adapters)). Patterns of the person's, in the syntax of `.gitignore`, are read after those of `.worktreeinclude`, so they add ignored paths to copy, and one that opens with `!` takes a path out. Neither is written in the person's repository.
- add
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  to: **사람은 저장소 설정에서 그 저장소에 쓸 자기 설정을 정하고, 그것은 데몬의 상태입니다.** 사람이 정한 명령은 새 worktree에서 `.worktreesetup`이 담은 명령 대신 돌고, 사람이 직접 적은 것이므로 승인이 필요 없습니다. 이 명령은 다른 설정과 마찬가지로 데몬의 토큰을 대는 클라이언트에서만 데몬에 이르고, 역할 세션은 그 토큰을 읽지 못합니다([에이전트 어댑터](#에이전트-어댑터)). 사람이 정한 패턴은 `.gitignore` 문법으로 적고 `.worktreeinclude`의 패턴 다음에 읽으므로, git이 무시하는 경로를 복사할 목록에 더하고, `!`로 시작하는 패턴은 경로를 목록에서 뺍니다. 어느 것도 사람의 저장소에 쓰지 않습니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: and a command whose text is not the approved one runs in no worktree, whether or not a person is at the window.
  to: and a command of that file whose text is not the approved one runs in no worktree, whether or not a person is at the window.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 글이 승인한 것과 다른 명령은 창 앞에 사람이 있든 없든 어느 worktree에서도 돌지 않습니다.
  to: 이 파일의 명령 가운데 글이 승인한 것과 다른 명령은 창 앞에 사람이 있든 없든 어느 worktree에서도 돌지 않습니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: A repository that holds neither gets its worktree as git checks it out.
  to: Where a repository holds neither and its person set no setup of their own, its worktree stands as git checks it out.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 둘 다 없는 저장소는 git이 체크아웃한 그대로의 worktree를 받습니다.
  to: 저장소에 둘 다 없고 사람이 정한 설정도 없으면, 새 worktree는 git이 체크아웃한 그대로입니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: holds the included paths, and has run the command the person was shown when they turned keeping on, with no pane.
  to: holds the included paths, and has run the command kept with the switch, with no pane. That is the command the person was shown when they turned keeping on, and once they save or clear a command of their own, the one a new worktree runs as of that Save.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 복사할 경로를 담고 있으며, 사람이 준비를 켤 때 보여 준 명령을 칸 없이 이미 돌렸습니다.
  to: 복사할 경로를 담고 있으며, 스위치와 함께 둔 명령을 칸 없이 이미 돌렸습니다. 그 명령은 사람이 준비를 켤 때 보여 준 것이고, 사람이 자기 명령을 저장하거나 지우면 그때 새 worktree가 돌릴 명령으로 바뀝니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: only where its base's commit, its shown command, both setup files and the included paths are still as the ready worktree was made from them, and makes its worktree as before otherwise.
  to: only where its base's commit, its shown command, both setup files, the person's own setup and the included paths are still as the ready worktree was made from them, and makes its worktree as before otherwise.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 기준의 커밋, 보여 준 명령, 두 설정 파일, 복사할 경로가 준비해 둔 worktree를 만들 때와 같을 때만
  to: 기준의 커밋, 보여 준 명령, 두 설정 파일, 사람이 정한 설정, 복사할 경로가 준비해 둔 worktree를 만들 때와 같을 때만
- add
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  to: **A person sets a setup command and files to copy of their own in a repository's settings, beside the repository's.** The settings show the command `.worktreesetup` holds and the patterns `.worktreeinclude` holds, and two fields hold the person's own. The person's command runs in place of the repository's, with no question, and the person's patterns add to the repository's. While the person's command is set, the repository's runs nowhere, a change of it asks nothing and fails no setup, and the settings show the command the repository names now. Owlery keeps both on this Mac and writes neither into the repository.
- add
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  to: **사람은 저장소 설정에서 저장소의 것 옆에 자기 설정 명령과 복사할 파일을 정합니다.** 설정은 `.worktreesetup`이 담은 명령과 `.worktreeinclude`가 담은 패턴을 보여 주고, 두 입력 칸이 사람의 것을 담습니다. 사람의 명령은 묻지 않고 저장소의 명령 대신 돌고, 사람의 패턴은 저장소의 패턴에 더해집니다. 사람의 명령이 정해져 있는 동안 저장소의 명령은 어디에서도 돌지 않고, 바뀌어도 묻지 않으며 설정이 실패하지 않습니다. 저장소가 지금 적은 명령은 저장소 설정이 보여 줍니다. Owlery는 둘을 이 Mac에 두고 저장소에는 쓰지 않습니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: The line says "Setting up" while the command a repository names runs, and
  to: The line says "Setting up" while the setup's command runs, and
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 저장소가 적은 명령이 도는 동안 줄에는 "Setting up"이 뜹니다.
  to: 설정의 명령이 도는 동안 줄에는 "Setting up"이 뜹니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: and where `.worktreesetup` changed after it was shown, so no command ran.
  to: and where the command to run changed after it was shown, so no command ran.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 사람이 본 뒤에 `.worktreesetup`이 바뀌어 명령이 돌지 않았으면
  to: 사람이 본 뒤에 돌릴 명령이 바뀌어 명령이 돌지 않았으면
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: and the creation runs it only where `.worktreesetup` still holds it and, for a repository's command, the person approved it ([State lives in three places](architecture.md#state-lives-in-three-places)). Where the person has approved no command of the repository, the command the form showed does not run, the setup ends with its copies, and the line says nothing of it. Where the command changed since the person approved it, it does not run either, and the line says "Setup failed".
  to: and the creation runs it only where it is still the command a new worktree runs and, for a repository's command, the person approved it ([State lives in three places](architecture.md#state-lives-in-three-places)). Where a new worktree would run the repository's command and the person has approved none of that repository, the command does not run, the setup ends with its copies, and the line says nothing of it. Where that command changed since the person approved it, it does not run either, and the line says "Setup failed".
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 작업을 만들 때는 `.worktreesetup`이 여전히 그 명령이고, 저장소의 명령이면 사람이 승인했을 때에만 돌립니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)). 사람이 그 저장소의 명령을 하나도 승인하지 않았으면 양식이 보여 준 명령은 돌지 않고, 설정은 복사만으로 끝나며, 줄은 그것에 대해 아무 말도 하지 않습니다. 사람이 승인한 뒤에 명령이 바뀌었으면 그때도 돌지 않고, 줄에는 "Setup failed"가 뜹니다.
  to: 작업을 만들 때는 새 worktree가 돌릴 명령이 여전히 그 명령이고, 저장소의 명령이면 사람이 승인했을 때에만 돌립니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)). 새 worktree가 저장소의 명령을 돌릴 차례인데 사람이 그 저장소의 명령을 하나도 승인하지 않았으면, 명령은 돌지 않고, 설정은 복사만으로 끝나며, 줄은 그것에 대해 아무 말도 하지 않습니다. 사람이 승인한 뒤에 그 명령이 바뀌었으면 그때도 돌지 않고, 줄에는 "Setup failed"가 뜹니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: While the command `.worktreesetup` holds is not one the person approved for the repository, the "New work item" form shows it
  to: While the command `.worktreesetup` holds is not one the person approved for the repository, and the person has set no command of their own there, the "New work item" form shows it
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: `.worktreesetup`이 담은 명령이 사람이 그 저장소에 승인한 것이 아닌 동안,
  to: `.worktreesetup`이 담은 명령이 사람이 그 저장소에 승인한 것이 아니고 사람이 거기에 자기 명령을 정하지도 않은 동안,
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: Where the base moved, a setup file or an included path changed, or
  to: Where the base moved, a setup file, the person's own setup or an included path changed, or
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 기준이 움직였거나, 설정 파일이나 복사할 경로가 바뀌었거나,
  to: 기준이 움직였거나, 설정 파일이나 사람이 정한 설정이나 복사할 경로가 바뀌었거나,
- change
  file: docs/product.md
  section: File explorer and editor
  from: A new worktree gets the ignored files its repository names in `.worktreeinclude`, such as `.env`, copied from the main checkout. Where the repository names none,
  to: A new worktree gets the ignored files its repository names in `.worktreeinclude`, and those the person names in the repository's settings, such as `.env`, copied from the main checkout. Where neither names any,
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 새로 만든 worktree는 저장소가 `.worktreeinclude`에 적은, git이 무시하는 파일을 `.env`처럼 메인 체크아웃에서 복사해 받습니다. 저장소가 아무것도 적지 않았으면
  to: 새로 만든 worktree는 저장소가 `.worktreeinclude`에 적은 것과 사람이 저장소 설정에 적은 것 가운데 git이 무시하는 파일을 `.env`처럼 메인 체크아웃에서 복사해 받습니다. 어느 쪽에도 적은 것이 없으면
- change
  file: docs/design.md
  section: Components and their states
  from: Under it stands the command `.worktreesetup` holds, as the daemon's plan read it, in the fixed-width face at `--size-caption` in `--ink-muted`, as the "New work item" form shows a setup's command, and nothing where it holds none.
  to: Under it stands the command a new worktree runs, as the daemon's plan read it, after whether it is the person's or the repository's, in the fixed-width face at `--size-caption` in `--ink-muted`, as the "New work item" form shows a setup's command, and nothing where there is none.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 그 아래 데몬의 계획이 읽은 `.worktreesetup`의 명령이, "New work item" 양식이
  to: 그 아래 데몬의 계획이 읽은, 새 worktree가 돌릴 명령이, 그것이 사람의 것인지 저장소의 것인지를 앞에 두고, "New work item" 양식이
- change
  file: docs/design.md
  section: Components and their states
  from: why the box takes no tick where the main checkout holds neither `.worktreeinclude` nor `.worktreesetup`,
  to: why the box takes no tick where a new worktree gets no setup, neither the repository's nor the person's,
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 메인 체크아웃이 `.worktreeinclude`도 `.worktreesetup`도 담지 않으면 박스를 체크할 수 없는 까닭을,
  to: 새 worktree가 받을 설정이 저장소의 것도 사람의 것도 없으면 박스를 체크할 수 없는 까닭을,
- change
  file: docs/design.md
  section: Components and their states
  from: each only where the plan names a setup file.
  to: each only where the plan names a setup.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 계획이 설정 파일을 가리킬 때에만,
  to: 계획이 설정을 가리킬 때에만,
- change
  file: docs/design.md
  section: Components and their states
  from: Until the daemon answers the plan, and where the main checkout names no setup, while keeping is off. |
  to: Until the daemon answers the plan, and where a new worktree gets no setup, while keeping is off. |
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 데몬이 계획에 답하기 전까지, 그리고 준비가 꺼져 있는 동안 메인 체크아웃이 설정을 담지 않을 때입니다. |
  to: 데몬이 계획에 답하기 전까지, 그리고 준비가 꺼져 있는 동안 새 worktree가 받을 설정이 없을 때입니다. |
- change
  file: docs/design.md
  section: Components and their states
  from: The part is not drawn where `.worktreesetup` holds no command, nor before the daemon answers the plan, nor against a daemon of an earlier build. | — | — | — | The ring. | — |
  to: While the field "Your setup command" under this part holds a command, the box is clear and takes no press, the sentence says in place of the one above that the person's command runs in place of this one, and "Save" leaves the approval as it stands. The part is not drawn where `.worktreesetup` holds no command, nor before the daemon answers the plan, nor against a daemon of an earlier build. | — | — | — | The ring. | While "Your setup command" holds a command. |
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: `.worktreesetup`이 명령을 담지 않으면 이 부분은 그려지지 않고, 데몬이 계획에 답하기 전에도, 이전 빌드의 데몬 앞에서도 그려지지 않습니다. | — | — | — | 고리입니다. | — |
  to: 이 부분 아래의 "Your setup command" 칸이 명령을 담고 있는 동안에는 박스가 비어 있고 눌리지 않으며, 위의 문장 대신 사람의 명령이 이 명령 대신 돈다는 문장이 서고, "Save"는 승인을 그대로 둡니다. `.worktreesetup`이 명령을 담지 않으면 이 부분은 그려지지 않고, 데몬이 계획에 답하기 전에도, 이전 빌드의 데몬 앞에서도 그려지지 않습니다. | — | — | — | 고리입니다. | "Your setup command"가 명령을 담고 있는 동안입니다. |
- change
  file: docs/design.md
  section: Components and their states
  from: Where the repository's setup command is one the person has not approved, the form's setup, under the name,
  to: Where the repository's setup command is one the person has not approved, and the person has set none of their own, the form's setup, under the name,
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 저장소의 설정 명령이 사람이 승인하지 않은 것이면, 이름 아래 양식의 설정 자리에
  to: 저장소의 설정 명령이 사람이 승인하지 않은 것이고 사람이 정한 명령도 없으면, 이름 아래 양식의 설정 자리에
- add
  file: docs/design.md
  section: Components and their states
  to: | The setup of your own of a repository's settings | After the repository's setup command, or in its place where none is drawn: the caption "Files the repository names to copy" over the patterns `.worktreeinclude` holds, in the fixed-width face at `--size-caption` in `--ink-muted`, where it holds any; then two fields of several lines in the form of a field, "Your setup command", holding the person's command, and "Your files to copy", holding the person's patterns, one a line. Under each, in the place and the form of a field's hint, one sentence says what it does: that the command runs in new worktrees in place of the repository's, and that the patterns, in the syntax of `.gitignore`, add to the repository's; the second also says that Owlery keeps both on this Mac and writes neither into the repository. Where a field holds a character that *A setup's text* below shows as a sign, the field's text stands again under its sentence, with the signs. The part is not drawn against a daemon of an earlier build. | — | — | — | The ring. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 저장소 설정의 내 설정 | 저장소 설정 명령 다음에, 그것이 그려지지 않으면 그 자리에 섭니다. `.worktreeinclude`가 패턴을 담고 있으면 "Files the repository names to copy"라는 글 아래 그 패턴이 고정폭 글꼴, `--size-caption`, `--ink-muted`로 서고, 이어서 입력 칸 형태의 여러 줄 입력 칸 둘이 섭니다. "Your setup command"는 사람의 명령을, "Your files to copy"는 사람의 패턴을 한 줄에 하나씩 담습니다. 각 칸 아래, 입력 칸 힌트의 자리와 형태로, 한 문장이 그 칸이 하는 일을 말합니다. 명령은 새 worktree에서 저장소의 명령 대신 돌고, 패턴은 `.gitignore` 문법으로 적어 저장소의 패턴에 더해집니다. 둘째 문장은 Owlery가 둘을 이 Mac에 두고 저장소에는 쓰지 않는다는 것도 말합니다. 칸이 아래의 "설정의 글"이 기호로 보여 주는 문자를 담고 있으면, 칸의 글이 기호와 함께 그 문장 아래에 다시 섭니다. 이전 빌드의 데몬 앞에서는 이 부분이 그려지지 않습니다. | — | — | — | 고리입니다. | — |
- change
  file: docs/design.md
  section: Components and their states
  from: and where a command stands, "Then runs:" follows it, or,
  to: and where a command stands, "Then runs your setup command:" or "Then runs the repository's setup command:" follows it, as the command is the person's or the repository's, or,
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 명령이 있으면 그 뒤에 "Then runs:"가 따릅니다.
  to: 명령이 있으면 그것이 사람의 것인지 저장소의 것인지에 따라 "Then runs your setup command:"나 "Then runs the repository's setup command:"가 그 뒤에 따릅니다.
- change
  file: docs/design.md
  section: Components and their states
  from: a box "Run this command in new worktrees", in the form of a dialog's choice, ticked while
  to: a box "Run this command in new worktrees", in the form of a dialog's choice, with the command's length after its words as *A setup's text* below has it, ticked while
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 박스 "Run this command in new worktrees"가 섭니다. 그 명령이
  to: 박스 "Run this command in new worktrees"가 섭니다. 박스의 말 뒤에는 아래의 "설정의 글"이 정한 대로 명령의 길이가 붙습니다. 그 명령이
- change
  file: docs/design.md
  section: Components and their states
  from: a box "Run this repository's setup command", in the form of a dialog's choice, not ticked
  to: a box "Run this repository's setup command", in the form of a dialog's choice, with the command's length after its words as *A setup's text* above has it, not ticked
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 박스 "Run this repository's setup command"가 섭니다. 양식이
  to: 박스 "Run this repository's setup command"가 섭니다. 박스의 말 뒤에는 위의 "설정의 글"이 정한 대로 명령의 길이가 붙습니다. 양식이
- change
  file: docs/design.md
  section: Components and their states
  from: with its command in the fixed-width face, or the stage's prompt
  to: with its command in the fixed-width face, its characters shown as *A setup's text* below has them, or the stage's prompt
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 고정폭 글꼴의 검사 명령, 또는 데몬이
  to: 고정폭 글꼴의 검사 명령(문자는 아래의 "설정의 글"이 정한 대로 보입니다), 또는 데몬이
- add
  file: docs/design.md
  section: Components and their states
  to: | A setup's text | A setup's command, and the patterns a repository names, wherever the window shows them: whole, without the spaces, tabs and line breaks at their ends, with their line breaks and tabs as they are. Each other character that a person cannot see, or that turns the order of the text, stands as its code between angle brackets, as `⟨U+202E⟩`. A box that approves a command says after its words how long the command is, since a part of it may stand outside the window while the box is in view: how many lines it has as the window shows it, the blank ones among them, where it has more than one, and how many characters where one of its lines holds more than 100, which the window wraps, as ", of 82 lines". What the window sends, and what an approval keeps, is the text itself. | — | — | — | — | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 설정의 글 | 창이 설정의 명령과 저장소가 적은 패턴을 보여 주는 모든 자리의 형태입니다. 글 전체가 양 끝의 빈칸과 탭과 줄바꿈 없이 서고, 글 안의 줄바꿈과 탭은 그대로 섭니다. 그 밖에 사람이 볼 수 없거나 글의 순서를 뒤집는 문자는 `⟨U+202E⟩`처럼 꺾쇠 안의 코드로 섭니다. 명령을 승인하는 박스는 말 뒤에 명령의 길이를 덧붙입니다. 박스가 보이는 동안에도 명령의 일부가 창 밖에 있을 수 있기 때문입니다. 창이 보여 주는 대로 센 줄이 둘 이상이면 빈 줄까지 센 줄 수를, 100자를 넘어 창이 접는 줄이 있으면 글자 수를 `, of 82 lines`처럼 말합니다. 창이 보내는 것과 승인이 담는 것은 글 그 자체입니다. | — | — | — | — | — |
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: which the run takes back as it leaves the view `machine`.
  to: which the run takes back as it leaves the view `machine`. After the view `settings`, the run takes the view `settings-setup`: the same settings scrolled to their end, with a command and a pattern of the person's own typed and not saved, the approval's box clear, and the code of the command's last character, which has no width, under the field.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 실행이 뷰 `machine`을 떠날 때 승인을 거둡니다.
  to: 실행이 뷰 `machine`을 떠날 때 승인을 거둡니다. 뷰 `settings` 다음에 실행은 뷰 `settings-setup`을 찍습니다. 같은 설정을 끝까지 내리고, 사람이 정하는 명령과 패턴을 저장하지 않고 친 모습입니다. 승인 박스는 비어 있고, 명령 끝에 있는 너비 없는 문자의 코드가 칸 아래에 섭니다.

## Statements of a rewritten fact

Each search below ran on the first part's branch at the date the head of this file gives.

### R1 The command a setup names is the one `.worktreesetup` holds

*Scope* item 1 and H3 make it the person's command where one is set.

```
git grep -n -E -e '(worktreesetup. holds|worktreesetup holds|worktreesetup.이 담은|worktreesetup.의 명령|worktreesetup. still holds|worktreesetup.이 여전히|worktreesetup. held|worktreesetup. changed|worktreesetup changed|worktreesetup.이 바뀌어)' -- docs README.md README.ko.md apps/desktop/src
```

| Statement | The build |
|---|---|
| `README.md` *A work item's worktree: its setup and its ports* "Tick "Keep a worktree ready"" and "Where `.worktreesetup` holds another command", and `README.ko.md` *작업의 worktree: 설정과 포트* "설정은 `.worktreesetup`이 담은 명령을" | rewritten |
| `README.md` *A work item's worktree: its setup and its ports* "`.worktreesetup` holds one command" | stands: it says what the file holds. The paragraph gains the person's setup beside it, as its Korean edition does |
| `docs/design.md` *Components and their states* "Under it stands the command `.worktreesetup` holds", and `docs/design.ko.md` *부분과 그 상태* "그 아래 데몬의 계획이 읽은" | rewritten |
| `docs/design.md` *Components and their states* "where the main checkout's `.worktreesetup` holds a command" and "The part is not drawn where `.worktreesetup` holds no command" | stands: the part shows the repository's command. The state of its box beside the person's command is added |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* "and where `.worktreesetup` changed after it was shown", "the creation runs it only where" and "While the command `.worktreesetup` holds is not one", and the same three of `docs/product.ko.md` | rewritten |
| `apps/desktop/src/daemon/daemon.ts` "The command of a setup pane" | rewritten |
| `apps/desktop/src/daemon/ready-worktree.ts` "The sentence of a repository whose `.worktreesetup` holds another command", the sentence it names, and "none is kept where `.worktreesetup` holds another command" | rewritten |
| `apps/desktop/src/daemon/ready-worktree.ts` "You have not approved the command .worktreesetup holds" | stands: the sentence is said of the repository's command alone |
| `apps/desktop/src/daemon/setup-command.ts` "text `.worktreesetup` holds at the top" | rewritten: the module says that the person's command needs no approval |
| `apps/desktop/src/daemon/setup-command.ts` "The sentence of a setup whose `.worktreesetup` held another command than the one the person approved" and the sentence it names | stands: it is said of the repository's command alone |
| `apps/desktop/src/daemon/worktree-setup.ts` "What the repository's main checkout names" | stands: that read gives what the two files hold |
| `apps/desktop/src/daemon/worktree-setup.ts` "The sentence of a setup whose `.worktreesetup` held another command than the one shown" and the sentence it names | rewritten: row S7 has the sentence true of either source |
| `apps/desktop/src/daemon/worktree-setup.ts` "Refuses the approval of" | stands: an approval is of the file's text |
| `apps/desktop/src/renderer/index.html` "Shown where the main checkout's .worktreesetup holds a command" | stands |
| `apps/desktop/src/renderer/view/facts.ts` "Copy what is missing from the main checkout", `apps/desktop/src/renderer/view/form.ts` "What the form shows under the name", `apps/desktop/src/renderer/view/ready-worktree.ts` "The command a ready worktree runs" and "Where `.worktreesetup` holds another command", `apps/desktop/src/renderer/view/restore.ts` "command `.worktreesetup` holds" and "only where the person approved it", and `apps/desktop/src/renderer/work-item-view.ts` "only where the person approved it" | rewritten |
| `apps/desktop/src/shared/protocol-work-item.ts` "The command the main checkout's `.worktreesetup` holds now", "The command `.worktreesetup` held", "`running` from the pane's start" and "Why the setup failed where the exit code does not say it", and `apps/desktop/src/shared/protocol.ts` "Answers a `planWorkItem`" | rewritten |

### R2 The paths a new worktree gets are those `.worktreeinclude` names

*Scope* item 2 adds the person's patterns.

```
git grep -n -E -e '(worktreeinclude. names|worktreeinclude names|names in .\.worktreeinclude|pattern of its|include file names|worktreeinclude. matches|worktreeinclude. stands|worktreeinclude.가 가리키는|worktreeinclude.에 적은)' -- docs README.md README.ko.md apps/desktop/src
```

| Statement | The build |
|---|---|
| `README.md` *A work item's worktree: its setup and its ports* "copies into it what `.worktreeinclude` names", and `README.ko.md` *작업의 worktree: 설정과 포트* "`.worktreeinclude`가 가리키는 것을" | rewritten |
| `docs/product.md` *File explorer and editor* "A new worktree gets the ignored files its repository names", and `docs/product.ko.md` *파일 탐색기와 편집기* "새로 만든 worktree는 저장소가" | rewritten |
| `apps/desktop/src/daemon/ready-made-from.ts` "path the include file names" and "digest of each path the include file names" | rewritten |
| `apps/desktop/src/daemon/worktree-setup.ts` "The paths of the main checkout `repo`", "Copies into `worktree` each path" and "Begins the setup of a worktree" | rewritten |
| `apps/desktop/src/renderer/view/form.ts` "`.worktreeinclude` stands" and "Copies the ignored files .worktreeinclude names", `apps/desktop/src/renderer/view/release.ts` "copies the ignored files .worktreeinclude names" and "Each work item copies the ignored files", and `apps/desktop/src/renderer/view/restore.ts` "setup, which copies the ignored files" and "Copies the ignored files .worktreeinclude names" | rewritten |
| `apps/desktop/src/shared/protocol.ts` "Answers a `planWorkItem`" | rewritten |

### R3 A repository whose main checkout holds neither file has no setup

*Scope* items 1, 2 and 4 give it one where the person set one.

```
git grep -n -E -e '(worktreeinclude. nor|worktreeinclude nor|worktreeinclude.도|INCLUDE_FILE. nor|holds neither gets|둘 다 없는 저장소|names no setup|neither setup file|repository names neither)' -- docs README.md README.ko.md apps/desktop/src
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *State lives in three places* "A repository that holds neither gets its worktree", and `docs/architecture.ko.md` *상태는 세 곳에 둡니다* "둘 다 없는 저장소는" | rewritten |
| `docs/design.md` *Components and their states* "why the box takes no tick" and "Until the daemon answers the plan", and the same two of `docs/design.ko.md` | rewritten |
| `apps/desktop/src/daemon/ready-worktree.ts` "The sentence of a repository whose main checkout holds neither setup file", "The main checkout holds neither", "A repository that holds neither setup file" and "main checkout holds neither setup file" | rewritten |
| `apps/desktop/src/daemon/setup-again.ts` "where the repository names no setup", "The refusal of a run again" and the sentence it names | rewritten |
| `apps/desktop/src/daemon/worktree-setup.ts` "Null where the repository names neither" | rewritten |
| `apps/desktop/src/renderer/view/ready-worktree.ts` "What the row says while keeping is off and the main checkout names no setup", the sentence it names, and "names no setup file, as where the main checkout could not be read" | rewritten |
| `apps/desktop/src/renderer/renderer.ts` "A daemon of an earlier build names no setup" | stands: it states what an earlier build sends |
| `apps/desktop/src/shared/protocol.ts` "a repository whose main checkout holds neither" | rewritten |

## Removes

- nothing
  why: the work adds a second source beside the repository's two files. The approval, the compare with the shown text and the keeper's saved command stay (decisions C3 and C4 of `frame/plan.md`), and the cases that hold them assert what they asserted.

Framed 2026-12-25 by framer, before the build.
