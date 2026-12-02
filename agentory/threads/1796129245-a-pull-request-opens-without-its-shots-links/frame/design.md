# Design: a pull request opens without its shots' links (#553)

## Grounding

The tree as read at `00d76b45`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The link's form, `![what it shows](../blob/<commit>/<path>?raw=true)`, with `<commit>` the full id of a commit that holds the file and `<path>` its path from the repository's top, and one link for every file under the work item's `screenshots/`. H1 and H2 state it as the count reads it, and the rule changes on this section, in both editions, say where the links stand and add the refusal. |
| `docs/architecture.md` *Records are committed to the repository* | The body's sections the daemon writes between marker lines, what the check reads of the body, and the pane's `body`. *Scope* items 4 and 5 add a third section, and the rule changes on this section, in both editions, state it and what the check now reads. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | Its account of the chain command, which says that `body` composes the body's two sections. *Scope* item 5 adds the screenshots' section to that file, and the rule change on this section, in both editions, states it. |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own, and a file under `apps/desktop/src` or `apps/desktop/test` stays under 1,000 lines: *Scope* items 1 and 4 and the test files they name. |
| `docs/testing.md` *The runs of a work item* | What each phase's *Verified by* cell runs: the files that read a changed path under the launcher, the typecheck, and the built-app batch where a phase changes what the app is built from (phase 2). |
| `CLAUDE.md` *Framing and research* | The section *What the daemon could do beyond the issue* below. |

- **G1. The daemon's body carries no screenshot link and no part of `gaps.md`.** `executed`: `git grep -n 'raw=true' 00d76b45 -- apps/desktop/src apps/desktop/role-bundle` printed nothing. `read`: `apps/desktop/src/daemon/github.ts` composes a new body from Read before merging, the inspection section, the inspection sheet, `changelog.md`, the newest run of `trail/gate.md` and `decisions.md`, and rewrites only its two marked sections in an open pull request's body. So a refusal alone would refuse every body the daemon composes for a work item that committed shots, and nothing of the daemon's chain could put the links in: *Scope* item 4 and `frame/plan.md` A1 stand on it.
- **G2. In a pane the session opens the pull request with the file the chain command's `body` writes.** `read`: `apps/desktop/src/daemon/chain-command-stages.ts` writes the inspection section and the sheet into a file of the run folder, and `apps/desktop/role-bundle/skills/inspection/SKILL.md` hands that file to `gh pr create --body-file`. *Scope* item 5 stands on it.
- **G3. The check reads nothing of a body that holds no inspection marker, and passes a body that links none of the work item's shots.** `read`: the body arm of `pr-check/skills/code-review/scripts/chain_check.py` names such a body as not read and returns. `executed` in a clone under the scratch directory: `git fetch https://github.com/MichaelYcJo/owlery.git pull/518/head`, a worktree at its head `ef904887`, a payload `{"pull_request": {"draft": …, "body": …}}` from `gh pr view 518 -R MichaelYcJo/owlery --json body,isDraft`, and `GITHUB_EVENT_PATH=<payload> python3 <clone at 00d76b45>/pr-check/skills/code-review/scripts/chain_check.py --baseline $(git merge-base ef904887 v0.3.0)`, run in that worktree, exited 0 and printed one notice, that the body holds no `<!-- owlery:inspection -->` line. That body was composed by `agentic pr-body` and holds no Owlery marker, so the count reads the whole body and not a section: `frame/plan.md` A2 stands on it, and the run is the shape of phase 1's run on the real path.
- **G4. Of release 0.3.0's pull requests, #511 and #518 linked none of their shots, and #537 and release 0.3.1's #571 linked each at a commit that holds the head's file.** `executed` on 2026-12-01: for each pull request, its head from `gh pr view <N> --json headRefOid,headRefName,body`, its work item's directory found by the `Branch` row of a `routing.md` at that head, the files `git ls-tree -r --name-only <head> -- <directory>/screenshots` lists, and each link of the body matched by `grep -oE '\]\(\.\./blob/[^)]*\)'`. #511: 12 files, 0 linked. #518: 48 files, 0 linked. #537: 18 files, 18 linked. #571: 6 files, 6 linked. Each link of #537 and #571 names a commit of 40 lowercase hexadecimal digits, and `git rev-parse <commit>:<path>` equals `git rev-parse <head>:<path>` for each. The links of #537 stand indented in a list item, and the longest is 218 characters, so 48 such links take at most 10,608 characters with an indent and a line ending each, under a sixth of the 65,536 the daemon's body keeps to. H1 and `frame/plan.md` A3 stand on it, and phase 1's run on the real path uses #518 and #537.
- **G5. The check this repository runs is the copy of `pr-check/` at the release the workflow pins.** `read`: `.github/workflows/owlery-inspection.yml` clones Owlery at a release's tag, or at its branch until the tag exists, and runs `chain_check.py` from that clone. So the count holds this repository's pull requests once the pin names a release whose tree holds it, and this work moves no pin (`frame/plan.md` *Overlap with the release*).
- **G6. The check runs on Python 3.12 or newer with the standard library alone, and finds each script it loads by a path from its own file.** `read`: `pr-check/README.md` *The pull request check*. *Scope* item 1 stands on it.
- **G7. Where a new module goes.** `read`: `agentory/config.json` `Check inputs`: `apps/desktop/src/shared/` is an input of `screenshots` and `apps/desktop/src/daemon/` is not, and `apps/desktop/src/` is an input of `test:app`. `executed`: `wc -l` gave `apps/desktop/src/daemon/github.ts` 738, `apps/desktop/src/daemon/daemon-pull-request.ts` 527, `apps/desktop/src/daemon/chain-command-stages.ts` 476, `pr-check/skills/code-review/scripts/chain_check.py` 2951. `frame/plan.md` A4 and A5 stand on it.
- **G8. No text of the role bundle asks a role to write or count a screenshot's link.** `executed`: `git grep -n -i 'screenshot\|raw=true' 00d76b45 -- apps/desktop/role-bundle` printed two lines, of `agents/crafter.md` and `skills/verify/SKILL.md`, each on the runs a work item's change owes and neither on a link. `## Removes` stands on it.
- **G9. The policy root has no index.** `executed`: `ls docs/README.md` found no file. Each `file:` of `## Rule changes` is taken from the documents under `docs/` and their `.ko.md` editions.
- **G10. AgenticSeal#1730 asks the same count of the plugin.** `read`: `gh issue view 1730 --repo MichaelYcJo/AgenticSeal`, open on 2026-12-01: `agentic pr-body`, or the chain check over the body, refuses a body and names each file under the work item's `screenshots/` that has no link of the same form at a commit that holds it. Owlery takes the form and the count, which H1 and H2 state, and none of the plugin's code: `pr-check/` is Owlery's own and follows no AgenticSeal release (`pr-check/README.md` *Where the files come from*), so this work waits on nothing of #1730.

## Scope

In scope:

1. **The check counts the links.** For each judged work item, the check reads every line of the pull request's body for links of H1 and refuses each file of H2 that no link holds (H3), whether or not the body holds an inspection section. The count stands in a module of its own, `pr-check/lib/shots.py`, and `chain_check.py` wires it beside the body arm. Its cases stand in a new file, `apps/desktop/test/pr-check-shots.test.ts`, which the `add` of `## Rule changes` names. S1 to S6.
2. **The check's title for the count.** A ready pull request that the count alone refuses gets the title of H3, and the table of titles in `README.md` *The inspection check on GitHub* and in `README.ko.md` gains its row. S1.
3. **The check's own texts say what it reads**: `pr-check/README.md` *The pull request check* and the account of the arms at the head of `chain_check.py` (`## Removes`).
4. **The daemon writes the links itself.** Wherever the daemon composes a body, it writes one link of H1 for each file of H2 between the marker lines of H4, and cuts none of them to fit the body's limit. The reading of the files at a commit, the composition of the section and the count stand in a module of its own, `apps/desktop/src/daemon/shot-links.ts`, whose cases stand in two new files, which the `add` of `## Rule changes` names: `apps/desktop/test/shot-links.test.ts` holds the module and the chain command's `body`, and `apps/desktop/test/shot-links-stage.test.ts` holds the pull request stage, whose cases start a `Daemon` and so name the layer `pty` (`docs/testing.md` *The layers*). S7 to S11.
5. **The daemon's three writers carry the section**: a new pull request's body, an open pull request's body that the stage rewrites, and the file the chain command's `body` writes for a pane. S7, S8, S9.
6. **The daemon refuses a body that the count refuses** before it sends or writes it, naming each file (H5). S11.
7. **The rules**, in `## Rule changes`.

Out of scope:

- **A refusal at a commit, or a reader of `gaps.md`.** The count reads the body, where the person sees the shots, and a commit holds no body.
- **Whether the shots show the views the change touched.** That is a judgment of meaning, which the review holds (`docs/design.md` *A pull request that changes the window carries its screenshots*, its sentence that no gate decides whether a pull request changes the window).
- **AgenticSeal's `agentic pr-body`.** It is the plugin's side, AgenticSeal#1730 (G10). This repository's bodies, which that command composes, are held by Owlery's check once the pin reads it (G5).
- **The pin of `.github/workflows/owlery-inspection.yml`.** #570 moves it to the release this work merges into (`frame/plan.md` *Overlap with the release*).
- **A notice for a link that names a shot in another form**, such as a short commit or an absolute address. The refusal names the file, and the form stands in the rule (`frame/plan.md` A9).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A body with no link | Given a ready pull request whose work item's `screenshots/` holds files at the head commit and whose body links none of them, as #518's. When the check runs. Then it refuses each file on the work item's directory, naming the file's path and that the body holds no link to it, and where nothing else is refused the title is H3's. | `apps/desktop/test/pr-check-shots.test.ts`; phase 1's run at #518 |
| S2 Every file linked | Given a body that holds one link of H1 for each file, on any of its lines, in a list item or not, with or without an inspection section. Then the count refuses nothing. | `apps/desktop/test/pr-check-shots.test.ts`; phase 1's run at #537 |
| S3 A stale link | Given a file taken again after its link was written, so the link's commit holds another version of it, or a link whose commit the clone does not hold. Then the file is refused, naming that its links name no commit that holds it as the head commit does. | `apps/desktop/test/pr-check-shots.test.ts` |
| S4 No shots, or no body | Given a work item with no file under `screenshots/`, the count refuses nothing whatever the body holds. Given a run with no body to read (`--worktree`, or a payload without one), the count refuses nothing, and the notice the check prints says that no link was counted either. Given an empty body (GitHub's `null`) and a file, the file is refused. | `apps/desktop/test/pr-check-shots.test.ts` |
| S5 A draft, and other refusals | Given a draft, the result is neutral, as for every refusal. Given a ready pull request that another arm refuses too, the title is the one the check gives today, and the summary lists every refusal, the count's among them. | `apps/desktop/test/pr-check-shots.test.ts` |
| S6 Several work items | Given a pull request that declares two work items, each with files, the count reads each item's files and refuses each unlinked file on its own item's directory. | `apps/desktop/test/pr-check-shots.test.ts` |
| S7 The daemon opens a pull request | Given a cleared work item whose `screenshots/` holds files at the head. When the stage opens the pull request. Then the body holds H4's section with one link of H1 for each file, and the count of S2 refuses nothing. Given one with no file, the body holds no such section. | `apps/desktop/test/shot-links.test.ts`; `apps/desktop/test/shot-links-stage.test.ts` |
| S8 The daemon rewrites an open body | Given an open pull request whose body an earlier build of the daemon or a person wrote, with or without H4's section. When a cleared inspection sends the stage to it. Then the section stands with a link for each file at the head, after the inspection sheet where it stood nowhere, every line outside Owlery's sections is unchanged, and where no file stands any longer the section is gone. A body that holds either of H4's markers otherwise than once each is refused, as one with the other sections' markers is today. | `apps/desktop/test/shot-links.test.ts`; `apps/desktop/test/shot-links-stage.test.ts` |
| S9 A pane's body | Given a pane's session at a cleared head with files under `screenshots/`. When it runs the chain command's `body`. Then the file holds the section beside the two others. | `apps/desktop/test/shot-links.test.ts`; phase 2's run on the real path |
| S10 The body's limit | Given a body that passes the limit, the parts the daemon cuts today give way and no link of the section is cut. | `apps/desktop/test/shot-links.test.ts` |
| S11 The daemon's refusal | Given a body the daemon would send in which the count of S1 or S3 refuses a file. Then the stage fails, or the chain command's `body` refuses, with a sentence naming each file, and no body is sent or written. | `apps/desktop/test/shot-links.test.ts`; `apps/desktop/test/shot-links-stage.test.ts` |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **A link that holds a file.** The body's text holds `![`, an alt text of any characters but `[`, `]` and a line ending, then `](../blob/`, a commit of 40 characters each of `0-9a-f`, `/`, a path of one or more characters with no white space, `(`, `)` or `?`, then `?raw=true)`. The path is read percent-decoded as UTF-8, and the daemon writes as `%XX` each byte of a path that is not an ASCII letter, a digit, `-`, `.`, `_`, `~` or `/`. Such a link holds the file of H2 whose path equals the decoded path where the object id git gives for `<commit>:<path>` equals the one it gives for the head commit's file. A link may stand on any line of the body, and the count reads every line. | the count of the check (phase 1); the daemon's section and count (phase 2); AgenticSeal's `agentic pr-body` and whoever writes a link by hand |
| H2 | **The files counted.** For each judged work item, every file git carries at the head commit under `<the work item's directory>/screenshots/`, at any depth. | the same readers as H1 |
| H3 | **The check's refusal.** One refusal for each file of H2 that no link of H1 holds, on the work item's directory, naming the file's path and saying either that the body holds no link to it or that each of its links names a commit that does not hold it as the head commit does. A ready pull request whose refusals are all the count's fails with the title `The body lacks a screenshot's link`. A draft is neutral, and the titles of the other refusals and their order are unchanged. | the person on GitHub, through the check's title and summary; `README.md` *The inspection check on GitHub* |
| H4 | **The daemon's section.** The lines `<!-- owlery:shots -->` and `<!-- /owlery:shots -->`, each a marker line as `apps/desktop/src/daemon/github.ts` reads one, around the links the daemon writes. The daemon finds and replaces its section by them in a body it rewrites, and refuses a body that holds either of them otherwise than once each, or the closing one before the opening one. | a later build of the daemon that rewrites a body this one wrote |
| H5 | **The daemon's refusal.** The pull request stage fails, and the chain command's `body` refuses, with a sentence that names each file H3 would refuse, and sends or writes no body. | the person, on the work item's line and in the pane |

## Rule changes

- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: The check refuses a section that differs from that block, and reads no other line of the body.
  to: The check refuses a section that differs from that block. Of the body's other lines it reads only the screenshots' links, which it counts as [docs/design.md *A pull request that changes the window carries its screenshots*](design.md#a-pull-request-that-changes-the-window-carries-its-screenshots) states.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: In a pane the chain command's `body` writes the same two sections into a file of the run folder, and the session opens the pull request with that file.
  to: Where the work item committed screenshots, the daemon also writes their links between two marker lines of their own, as docs/design.md states, and rewrites that section with the other two. In a pane the chain command's `body` writes the same sections into a file of the run folder, and the session opens the pull request with that file.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The body is composed from the work item's records, and `pr.md` holds quotes alone, so each link stands in the work item's `gaps.md` *Not done*: one link for every file under its `screenshots/`, at the commit that holds that file, and a run that takes the shots again rewrites each link to the commit that holds its new file.
  to: The body holds one link for every file under the work item's `screenshots/`, at a commit that holds that file as the head commit holds it, so a run that takes the shots again moves each link to a commit that holds its new file. Owlery's daemon writes the links itself wherever it composes a body, in a new pull request's body, in an open one's it rewrites and in the file the chain command's `body` writes, between the lines `<!-- owlery:shots -->` and `<!-- /owlery:shots -->`, and cuts none of them to fit the body's limit. A body another tool composes carries them where that tool puts them: `agentic pr-body`, which composes this repository's bodies from the records with `pr.md` holding quotes alone, copies them from the work item's `gaps.md` *Not done*.
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **A body that leaves a committed screenshot without its link is refused, by the daemon before it sends the body and by the check `inspection` on GitHub.** Whether each file has its link is a count, so a script answers it and no reader has to, after the misses this section names. Each file under a judged work item's `screenshots/` at the head commit counts. A link counts for it where it reads as the form above, with a commit of forty lowercase hexadecimal digits, a path that decodes to the file's path, and a tree at that commit that holds the file as the head commit holds it. The refusal names each file. The check reads every line of the body for the links, wherever they stand, and refuses a ready pull request with the title "The body lacks a screenshot's link" where no other part of the check refuses it.
    check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: `body` composes the pull request body's two sections.
  to: `body` composes the pull request body's sections: the inspection section, the inspection sheet, and the screenshots' links where the work item committed screenshots.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: `body`는 PR 본문의 두 구역을 씁니다.
  to: `body`는 PR 본문의 구역들을 씁니다. 검수 구역과 검수 시트를 쓰고, 작업이 스크린샷을 커밋했으면 스크린샷의 링크도 씁니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 검사는 그 블록과 다른 구역을 거절하고, 본문의 다른 줄은 읽지 않습니다.
  to: 검사는 그 블록과 다른 구역을 거절합니다. 본문의 다른 줄에서는 스크린샷의 링크만 읽고, `docs/design.ko.md`의 「창을 바꾸는 PR은 스크린샷을 싣습니다」가 적은 대로 셉니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 칸에서는 체인 명령의 `body`가 같은 두 구역을 실행 폴더의 파일에 쓰고, 세션이 그 파일로 PR을 엽니다.
  to: 작업이 스크린샷을 커밋했으면 데몬은 그 링크도 따로 둔 두 표시 줄 사이에 `docs/design.ko.md`가 적은 대로 쓰고, 다른 두 구역과 함께 다시 씁니다. 칸에서는 체인 명령의 `body`가 같은 구역들을 실행 폴더의 파일에 쓰고, 세션이 그 파일로 PR을 엽니다.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: PR 본문은 작업의 기록으로 짜이고 `pr.md`에는 인용만 들어가므로, 링크는 그 작업의 `gaps.md` *Not done*에 둡니다. `screenshots/` 아래 파일마다 링크를 하나씩 달고 각 링크에는 그 파일이 든 커밋을 적으며, 스크린샷을 다시 찍으면 링크마다 새 파일이 든 커밋으로 고쳐 씁니다.
  to: PR 본문에는 작업의 `screenshots/` 아래 파일마다 링크가 하나씩 있고, 각 링크에는 head 커밋에 있는 그대로 그 파일이 든 커밋을 적습니다. 그래서 스크린샷을 다시 찍으면 링크마다 새 파일이 든 커밋으로 옮깁니다. Owlery의 데몬은 본문을 짜는 곳마다, 곧 새 PR의 본문, 다시 쓰는 열린 PR의 본문, 체인 명령의 `body`가 쓰는 파일에서 링크를 직접 `<!-- owlery:shots -->`와 `<!-- /owlery:shots -->` 두 줄 사이에 쓰고, 본문의 한도에 맞추려고 하나도 자르지 않습니다. 다른 도구가 짜는 본문에는 그 도구가 두는 곳에 링크가 있습니다. 이 저장소의 본문을 기록으로 짜고 `pr.md`에는 인용만 두는 `agentic pr-body`는 작업의 `gaps.md` *Not done*에서 링크를 옮겨 옵니다.
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **커밋한 스크린샷의 링크를 빠뜨린 본문은 거절합니다. 데몬은 본문을 보내기 전에, 검사 `inspection`은 GitHub에서 거절합니다.** 파일마다 링크가 있는지는 세면 되는 일이므로, 이 절이 적은 누락을 겪은 뒤로는 스크립트가 답하고 읽는 사람이 셀 필요가 없습니다. 판정하는 작업의 head 커밋에서 `screenshots/` 아래 있는 파일을 모두 셉니다. 링크가 위의 형식으로 읽히고, 커밋이 소문자 16진수 마흔 자리이고, 경로를 풀면 그 파일의 경로이고, 그 커밋의 트리에 head 커밋과 같은 그 파일이 있으면 그 파일의 링크로 셉니다. 거절은 파일마다 이름을 짚습니다. 검사는 링크를 찾아 본문의 모든 줄을 읽고, 검사의 다른 부분이 거절하지 않는 준비된 PR은 제목 "The body lacks a screenshot's link"로 거절합니다.
    check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The account of the body arm that says no other line of the body is read | `pr-check/skills/code-review/scripts/chain_check.py` *(the module's opening account of the arms, its `body` entry)* | The same account, which names the count of *Scope* item 1 beside the body arm |
| The comment that no arm reads another line of the body | `pr-check/skills/code-review/scripts/chain_check.py#SECTION_OPEN` | The comment above the markers, which says that the count reads the whole body for links and the body arm reads the section alone |
| The sentence that of the body the check reads the inspection section alone | `pr-check/README.md` *The pull request check* | The same paragraph, which says that the check also counts the screenshots' links over the whole body |

The work adds a mechanism, a count with a refusal in the check and in the daemon. Nothing of the tree goes in return, since nothing in it counts the links: G8 shows no role text that asks for the count, and #537's inspection caught its miss by a reader's look that no text assigns. What it would have caught is G4: two of release 0.3.0's pull requests, #511 and #518, opened with 60 files and no link.

## What the daemon could do beyond the issue

The daemon sees every work item's commits, records, hook events and check results on the machine. What it could do with the shots, the cheapest first:

1. **Write the links itself** in every body it composes, so no person or agent counts them. In scope, *Scope* item 4.
2. **Tell AgenticSeal how Owlery answers #1730**: the plugin's `agentic pr-body` could compose the links from the tree as the daemon does, rather than copy them from `gaps.md`. A comment on AgenticSeal#1730, the orchestrator's act, not in this work.
3. **Name a screenshot run whose files no commit took.** A hook event of a phase's session shows the run of `screenshots` and the folder it wrote under `apps/desktop/screenshots/`, so at the phase's close the daemon could say that the work item's `screenshots/` holds none of them. An issue to file.
4. **Show the shots in the work item's view**, from the same files at the head, so the person looks at them in the window before the pull request opens. An issue to file.
5. **Show which shots changed against the base's**, by comparing each file's object id with the same view's in the newest work item of the base that took it, so a review reads the views that moved first. An issue to file.

Framed 2026-12-01 by framer, before the build.
