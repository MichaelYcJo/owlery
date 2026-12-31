<p align="center"><img src="apps/desktop/assets/icon/app-icon.svg" width="200" alt="Owlery의 엠블럼: 검은 둥근 사각형 위의 따뜻한 흰색 올빼미"></p>

# Owlery

*[English](./README.md) · 한국어*

**한 번 답하고 돌아오면, 만들지 않은 AI가 합격시킨 PR이 와 있습니다.**

Owlery(아울러리)는 사용자의 저장소에서 AICD를 돌리는 데스크톱 앱입니다. 사람은 이슈 하나에 대한 질문에 한 번 답하고 자리를 비웁니다. 그 뒤로 설계, 구현, 리뷰 회차, 검수가 사람 없이 이어지고, 누구나 GitHub에서 읽을 수 있는 검수가 달린 PR이 돌아옵니다.

**AICD, 곧 AI-Certified Development가 방법론입니다.** 그 한 줄 문구는 이것입니다. *Zero Self-Approval: 어떤 AI도 자기 작업을 스스로 승인하지 않는다.* 작업을 설계하고, 만들고, 검토하고, 검수하는 AI들은 서로 독립되어 있고, 검수자는 자기가 검수하는 것을 하나도 만들지 않았습니다. 검수는 커밋 하나에 묶이고, 검수 뒤에 들어와 마감 기록보다 많이 바꾼 커밋은 PR에 효력을 잃음으로 보입니다. 방법론은 [AICD 명세](https://github.com/MichaelYcJo/aicd-workflows/blob/main/spec/aicd.ko.md)가 정의하고, Owlery가 그것을 어떻게 따르는지는 [docs/aicd.ko.md](docs/aicd.ko.md)가 밝힙니다. 방법을 한 페이지로 보려면 [AICD 사이트](https://aicd-workflows.pages.dev/ko/)를 여세요.

**Owlery는 AICD를 돌리는 도구 가운데 하나이고, Owl Chain은 그 기본 워크플로입니다.** Owl Chain은 Owlery가 싣고 관리하는 워크플로입니다. proofer의 리뷰 회차, crafter의 수정 패스, 저장소의 전체 검사(broad gate), 검수자의 판정으로 이어집니다. 지금은 Owl Chain에 있는 저장소의 Claude Code 칸이 그것을 싣고, [로드맵](docs/roadmap.ko.md#마일스톤)의 마일스톤 3에서 사람이 넘긴 이슈에 대해 Owlery의 데몬이 그것을 돌립니다.

owlery는 올빼미가 사는 곳을 뜻합니다. 올빼미는 에이전트입니다. Owlery의 엠블럼은 밀랍 없는 올빼미이고, 붉은 밀랍 위의 올빼미는 검수 표식으로, 창은 합격한 검수의 자리에 그것을 그립니다. 자세한 것은 [docs/name.ko.md](docs/name.ko.md)에 있습니다.

## 설치

**Owlery는 아직 완성되지 않은 미리보기입니다.** 마일스톤 3의 이슈 맡기기는 만들어지고 테스트를 거쳤지만, 실제 이슈로 처음부터 끝까지 돌려 본 적은 아직 없고, 첫 공개 릴리스 전에 앱의 여러 부분이 바뀝니다. 실패해도 잃을 것이 없는 저장소에서 쓰고, 깨지는 것은 이슈로 올려 주세요.

Owlery는 Apple 실리콘, 곧 M1 칩 이후의 칩을 쓰고 macOS 13 Ventura 이후를 쓰는 Mac에서 돌아갑니다. Intel Mac이나 그보다 이전의 macOS에서는 열리지 않습니다.

1. 최신 릴리스에서 `Owlery-arm64.dmg`를 내려받습니다: <https://github.com/MichaelYcJo/owlery/releases/latest/download/Owlery-arm64.dmg>. 릴리스마다의 다운로드는 [릴리스 페이지](https://github.com/MichaelYcJo/owlery/releases)에 있습니다.
2. `.dmg`를 열고 Owlery를 응용 프로그램 폴더로 끌어 놓습니다.
3. 응용 프로그램 폴더에서 Owlery를 엽니다.

빌드가 Apple의 Developer ID 인증서로 서명되기 전까지는 macOS가 처음 열기를 막습니다. 알림은 Apple이 이 앱에 악성 소프트웨어가 있는지 확인할 수 없다고 말하고, 앱을 여는 단추는 보여 주지 않습니다. 알림의 문구는 macOS 버전마다 다릅니다. 앱은 이렇게 엽니다.

4. 시스템 설정을 열고, 개인정보 보호 및 보안을 누른 뒤, 아래로 내립니다.
5. Owlery에 관한 줄 옆의 "그래도 열기"(macOS 버전에 따라 "확인 없이 열기", 영어 화면에서는 "Open Anyway")를 누르고, "열기"로 확인합니다.

Owlery는 작업함에서 열립니다. Owlery는 로그인 셸을 거쳐 사용자의 `claude`, `git`, `gh`를 실행합니다. 그래서 셋 다 설치되어 있고, 로그인 셸이 정하는 `PATH`에 있어야 합니다. `claude`는 다른 곳에 있어도 됩니다. 이름이 `claude`인 셸 별칭이 그 파일의 경로만 담고 있으면 됩니다.

**Developer ID 인증서로 서명한 Owlery는 사용자가 시킬 때 스스로 업데이트합니다.** 앱을 시작할 때, 여섯 시간마다, 그리고 Owlery 메뉴에서 "Check for Updates…"를 고를 때 GitHub에 가장 새로 공개된 릴리스를 묻습니다. 초안과 프리릴리스(prerelease)는 내놓지 않습니다. 가장 새 릴리스가 더 새 버전이면 사이드바 아래쪽의 상태 줄이 그 버전을 말합니다. 그 줄을 누르고 "Download"를 누릅니다. Owlery는 내려받은 앱의 서명과 공증, 버전을 확인한 뒤에 "Restart"를 내놓고, 이것을 누르면 Owlery가 종료하고 그 자리에 새 버전을 엽니다. 다시 시작할 때 Owlery의 백그라운드 프로세스는 멈추지 않으므로, 그 프로세스가 붙들고 있는 세션은 계속 돌고 새 창이 거기에 붙습니다. 그냥 종료(Quit)하면 아무것도 설치하지 않습니다. 업데이트가 실패하면 Owlery는 무엇이 실패했는지 말하고 계속 돕니다.

**그 서명 없이 빌드한 Owlery는 스스로 업데이트하지 않습니다.** "Check for Updates…"가 그렇다고 말하고, GitHub에는 아무것도 묻지 않습니다. 새 버전을 손으로 설치하거나 이전 버전으로 돌아가려면 [릴리스 페이지](https://github.com/MichaelYcJo/owlery/releases)에서 그 릴리스의 `.dmg`를 내려받아 응용 프로그램 폴더의 앱을 바꿉니다. 업데이트가 되지 않는 버전에서 벗어나는 길도 이것입니다. 바꾸는 Owlery가 0.8.0보다 이전 버전이면 먼저 Owlery 메뉴에서 "Quit Owlery Completely…"를 고릅니다. 그 버전의 백그라운드 프로세스는 앱 안의 파일을 읽으므로 앱이 바뀐 뒤에는 새 칸을 열지 못하고, 이 메뉴를 고르면 그 프로세스와 그 프로세스가 붙들고 있는 세션이 끝납니다. 바꾸는 Owlery가 0.8.0이나 그 뒤의 버전이면 그냥 종료(Quit)하면 됩니다. 그 백그라운드 프로세스는 앱 밖에 둔 파일 사본에서 돌기 때문에, 앱을 바꾸는 동안에도 그 프로세스와 세션이 계속 돌고, 새 앱이 거기에 붙습니다. 어느 경우든 실행 중인 Owlery를 종료한 다음에 새 앱을 엽니다. Owlery가 실행 중일 때 다른 사본을 열면, 그 사본이 시작하지 않고 실행 중인 Owlery의 창이 앞으로 나올 수 있습니다.

## 실행

릴리스 0.0.1은 여기까지 돕니다. 창은 작업함에서 열립니다. 작업마다 자기 브랜치와 자기 worktree가 생기고, 터미널 칸이 그 worktree에서 열리며, 헤드리스 Claude 세션에 질문 하나를 보낼 수 있습니다. 리뷰 회차와 검수는 [로드맵](docs/roadmap.ko.md#마일스톤)의 마일스톤 2에서 들어왔습니다.

macOS, Node.js, pnpm 10.33.0이 필요합니다. 아래 명령은 Node.js 26.13.1로 돌려 보았습니다. 저장소 맨 위에서 실행합니다.

```
pnpm install
pnpm --filter @owlery/desktop start
```

설치가 Electron의 바이너리를 내려받고, 처음 실행하면 창이 열립니다.

## 작업의 worktree: 설정과 포트

**저장소는 새 worktree가 받을 것을 메인 체크아웃 맨 위의 두 파일에 적고, Owlery는 이 파일을 읽기만 하고 쓰지 않습니다.** `.worktreeinclude`에는 `.gitignore` 문법의 패턴을 적고, 새 worktree는 그 패턴에 맞는 무시된 경로, 예를 들어 `.env`를 메인 체크아웃에서 복사해 받습니다. `.worktreesetup`에는 `pnpm install` 같은 명령 하나를 적고, 새 worktree는 그 명령을 작업의 셸 칸에서 사용자의 로그인 셸로 실행합니다. 저장소가 worktree를 준비해 두면, 이 절의 마지막 문단들이 말하듯 그 명령을 칸 없이 미리 실행합니다. 여러 단계를 돌리려면 `./scripts/setup.sh`처럼 저장소의 스크립트를 명령으로 적습니다. 로그인 셸이 fish, tcsh, csh, nushell이면 그 셸이 내보낸 값을 가지고 `/bin/sh`가 명령을 읽으므로, 명령은 `sh`의 문법으로 적습니다. "New work item" 양식은 작업을 만들기 전에 그 명령을 보여 줍니다. 그 저장소에 승인하지 않은 명령은 돌지 않습니다. 양식에서 "Run this repository's setup command"를 체크하면 명령을 승인하고 돌리며, 박스를 비워 두면 명령 없이 작업만 만듭니다. 저장소 설정에서도 명령을 승인하거나 승인을 거둘 수 있습니다. 명령이 바뀌면 Owlery가 다시 묻습니다. 저장소 설정에서 사용자 자신의 설정도 정할 수 있습니다. "Your setup command"의 명령은 새 worktree에서 저장소의 명령 대신 묻지 않고 돌고, "Your files to copy"에는 같은 문법의 패턴을 더 적습니다. 이 패턴에 맞는 무시된 파일도 새 worktree가 받습니다. 그중 `!`로 시작하는 패턴에 맞는 파일은 복사하지 않습니다. 폴더라면 그 안의 것도 모두 복사하지 않고, 저장소가 그 위의 폴더를 적었어도 같습니다. 그 뒤에 적은 패턴은 경로를 다시 넣습니다. 잘못 친 경로처럼 지금 아무 일도 하지 않는 줄을 저장하면, 설정이 열린 채로 그 줄을 밝힙니다. 줄을 고치거나, 아직 없는 파일을 위해 그대로 둘 수 있습니다. `!`로 시작하는 줄이 새 worktree에서 아무것도 막지 못하면, 그 작업 화면도 그 줄을 밝힙니다. Owlery는 둘을 사용자의 Mac에 두고 저장소에는 쓰지 않습니다. 양식과 설정과 설정 명령을 시작하는 대화 상자는 명령이 사용자의 것인지 저장소의 것인지 말합니다. 설정의 명령이 보이는 곳마다, 글의 순서를 뒤집는 문자처럼 볼 수 없는 문자는 코드로 섭니다. 설정이 실패해도 작업은 만들어진 채 쓸 수 있습니다. 작업의 줄은 "Setup failed"라고 말하고, 작업 화면은 무엇을 복사했는지와 명령이 어떻게 끝났는지 말하며, 설정을 다시 돌리게 해 줍니다.

**작업마다 다른 작업이 갖지 않은 이어진 포트 열 개를 갖습니다.** 첫 포트는 41000부터 47990까지의 10의 배수이고, 다른 프로그램이 이미 listen하고 있는 묶음은 건너뜁니다. 설정 명령과 작업의 모든 칸은 묶음을 세 변수로 받습니다.

| 변수 | 담는 것 |
|---|---|
| `OWLERY_PORT` | 묶음의 첫 포트 |
| `OWLERY_PORT_COUNT` | 묶음의 포트 수, `10` |
| `PORT` | 다시 첫 포트. 많은 개발 서버가 이 변수를 읽습니다 |

그래서 같은 개발 서버를 띄우는 두 작업이 같은 포트를 달라고 하지 않습니다. 자기 설정에서 포트를 읽는 서버는 `pnpm dev --port $OWLERY_PORT`처럼 명령에 `$OWLERY_PORT`를 적으면 그 포트를 받습니다. 세 변수는 사용자의 로그인 셸이 시작되기 전에 정해지므로, 사용자의 프로필이 그중 하나를 정하면 프로필이 이깁니다. 작업 화면은 작업의 포트를 "Ports" 아래에 보여 줍니다. Owlery는 포트를 위해 어떤 파일도 쓰지 않습니다. 포트를 `.env`에 두고 싶은 저장소는 `.worktreesetup` 명령에서 직접 씁니다. 작업은 보관된 동안 묶음을 그대로 갖고, 삭제될 때 놓아 줍니다.

**저장소는 worktree 하나를 준비해 둘 수 있고, 그러면 새 작업은 설정이 끝난 채로 시작합니다.** 저장소 설정에서 "Keep a worktree ready"를 체크합니다. 설정은 새 worktree가 돌릴 명령을 보여 줍니다. 그러면 Owlery는 새 작업이 출발할 커밋에 worktree 하나를 만들고, 설정이 가리키는 무시된 파일을 그 안에 복사하고, 그 명령을 칸 없이 사용자의 로그인 셸로, 그 worktree만의 포트 묶음과 함께 실행합니다. 이 명령은 다른 모든 무거운 명령 뒤에 차례를 받고, 준비해 둔 worktree의 설정이 아닌 명령이 청하면 언제든 차례를 내놓으며, 그런 명령이 차례를 쥐고 있는 동안에는 차례를 받지 않습니다. 브랜치를 고르지 않고 "New work item"으로 만든 작업은 준비해 둔 worktree를 양식이 보여 준 폴더로 옮겨 가져갑니다. 설정 칸은 시작하지 않고, 작업의 줄은 설정을 보이지 않으며, 작업 화면은 설정이 미리 돌았다고 말합니다. 기준이 움직였거나, `.worktreeinclude`나 `.worktreesetup`, 사용자 자신의 설정, 또는 설정이 복사하는 파일이 바뀌었거나, 준비해 둔 worktree가 아직 준비되지 않았으면, 작업은 전처럼 설정되고 Owlery는 준비해 둔 worktree를 다시 만듭니다. Owlery는 박스를 체크할 때 보여 준 명령이나, 그 뒤에 저장한 사용자 자신의 명령만 실행합니다. 저장소의 명령은 승인한 뒤에만 실행하고, 승인하기 전에는 worktree를 준비해 두지 않습니다. 사용자 자신의 명령이 없고 `.worktreesetup`이 다른 명령을 담게 되면, 새 명령으로 설정을 저장할 때까지 아무 worktree도 준비해 두지 않습니다. 설정은 준비해 둔 worktree가 기다리는지, 설정되는 중인지, 준비되었는지, 실패했는지, 막혔는지와 그 까닭을 말합니다.

**준비해 둔 worktree는 늘 디스크를 차지하고, Machine 대화상자가 정하는 상한 아래의 worktree로 셉니다.** 그 상한을 넘게 되거나 디스크에 남는 공간이 그 대화상자의 "Disk kept free"가 정한 값(바꾸기 전에는 10 GB)보다 적어지면 Owlery는 준비해 두지 않습니다. `git worktree list`는 그것을 `owlery ready worktree`라는 이유로 잠긴 worktree로, 저장소의 다른 worktree 곁에 이름이 `.owlery-ready-`로 시작하는 폴더로 보여 줍니다. 설치가 자기 폴더의 경로를 적어 두어 폴더를 옮기면 깨지는 저장소는, 가상 환경의 스크립트가 그렇듯, 준비를 꺼 둡니다. 준비를 끄면 준비해 둔 worktree를 지웁니다. git이 지우기를 거절했거나 git이 지우는 동안 데몬이 멈췄다면 그 worktree는 잠긴 채 남고, 데몬은 시작할 때마다 다시 지워 봅니다. 그 저장소가 아직 Owlery에 있든 아니든 같습니다. 해 본 뒤에도 폴더가 남아 있으면 Machine 대화상자가 "Ready worktrees not removed" 아래에 그 폴더와 git이 지우지 않은 까닭, 그리고 손으로 할 일을 적습니다. 릴리스 0.8.0의 데몬은 준비해 둔 worktree를 잠금을 푼 채 어디에도 적지 않고 남길 수 있었고, 어느 시작도 그것을 찾지 못합니다. `git worktree list`는 그것을 잠금 없이, 이름이 `.owlery-ready-`로 시작하는 폴더로 보여 주며, `git worktree remove --force <folder>`로 지울 수 있습니다. 이전 빌드의 데몬은 그것을 그대로 두며, `git worktree unlock <folder>` 다음에 `git worktree remove --force <folder>`로 지울 수 있습니다. 이 빌드의 데몬을 다시 시작하면, 그 저장소의 준비가 아직 켜져 있을 때는 그것을 준비해 둔 worktree로 계속 쓰고, 준비가 꺼져 있을 때는 지웁니다.

## GitHub의 검수 검사

저장소를 연결하면 Owlery는 그 저장소에 워크플로 `.github/workflows/owlery-inspection.yml`을 커밋합니다. 이 워크플로는 PR마다 Owlery의 PR 검사를 돌리고, 검사는 작업이 `agentory/` 아래에 커밋한 기록을 읽습니다. 검사는 판정을 PR의 head 커밋에 `inspection`이라는 이름의 GitHub 커밋 상태로 올립니다. 상태의 설명은 아래 표의 제목이고, 상태의 링크는 워크플로의 실행을 엽니다. 그 실행의 요약에는 가장 새 판정 블록과 검사가 거절한 줄이 하나하나 있습니다. 커밋 상태는 어느 워크플로 실행에도 속하지 않으므로, 푸시의 실행을 취소하는 본문 수정이 판정을 가리지 않습니다. 커밋 상태에는 중립이 없으므로, 아무것도 판정하지 않은 결과는 그 제목을 달고 GitHub에서 통과하고, Owlery는 그 제목으로 그것을 중립이라고 읽습니다. 워크플로는 바로 그 커밋을 체크아웃하고, GitHub가 PR마다 마련하는 그 커밋과 베이스의 머지 커밋은 체크아웃하지 않습니다. 그래서 베이스가 얻었고 브랜치가 아직 머지하지 않은 변경은 검수도 전체 검사의 실행도 무효로 만들지 않습니다. 다만 검수한 브랜치가 다른 브랜치의 일을 되돌려 두었고 베이스가 검수 뒤에 그 일을 얻으면, 이제 PR이 베이스가 가진 일을 지우므로 검수가 효력을 잃습니다. GitHub는 베이스가 움직여도 검사를 다시 돌리지 않으므로, 푸시나 본문 수정 같은 PR의 다음 이벤트까지는 전의 상태를 그대로 보입니다. 앱은 베이스를 가져온 뒤 효력을 잃은 것으로 읽고 머지하지 않습니다. 워크플로 자신의 잡 `records`는 `inspection`이 실패하면 실패하고, 통과하면 통과합니다. 앱이 없는 사람도 거기서 판정을 읽고, PR 본문 맨 위의 검수 구역에서도 읽습니다. 검수 구역은 작업의 `inspection.md`에 있는 가장 새 판정 블록을 그대로 옮긴 것입니다. 검수 뒤에 마감 기록보다 많이 바꾼 커밋을 올리면 검수가 효력을 잃고, 새 검수가 합격할 때까지 검사가 실패합니다. 해결을 git이 만든 베이스 머지는 검수를 그대로 두고, 브랜치와 베이스가 함께 바꿨는데 git이 충돌 없이 머지한 파일도 그렇습니다. 검수한 브랜치가 되돌려 둔 일을 베이스가 가져오는 머지는 예외입니다. 그 머지 뒤에는 머지한 커밋에서 전체 검사가 돌 때까지 검사가 실패합니다. 기준 브랜치가 테스트 전체를 돌리는 검사를 밝힌 저장소는 예외이고, 아래에서 설명합니다. 검사는 앱과 같은 커밋된 기록을 읽고, 앱이 합격시킨 검수 뒤에 들어온 것은 같은 예외와 다른 하나를 빼면 둘이 똑같이 판정합니다. 워크플로나 액션을 바꾸는 브랜치에 그 검사의 이름을 가져오는 베이스 머지는 앱에서 검수의 효력을 잃게 하고, 검사는 그대로 통과합니다. 앱의 체인이 커밋하지 않은 기록, 곧 손으로 쓰거나 다른 도구가 쓴 기록은 둘이 다르게 판정할 수 있습니다. 합격한 검수와 효력을 잃은 검수의 제목은, 제목이 가리키는 판정 블록마다 `workflow: owl-chain` 줄이 있으면 Owl Chain을 밝히고, 그렇지 않으면 어떤 워크플로도 밝히지 않습니다. 이 줄은 검수를 낸 워크플로를 밝히려고 Owlery가 쓰는 줄입니다.

| `inspection`의 결과 | 제목 | 언제 |
|---|---|---|
| 통과 | "Cleared by the Owl Chain at"과 검수한 커밋. 다른 워크플로의 검수나 워크플로를 밝히지 않은 검수에는 "Cleared at"과 검수한 커밋 | head 커밋에 합격한 검수가 있는 ready 상태의 PR, 그리고 ready가 되면 통과할 draft |
| 실패 | "Not cleared: the repository's list of accepted inspectors does not read" | base에 있는 받아들이는 검수자 목록이 읽히지 않는 ready 상태의 PR. 검사가 작업의 가장 새 판정 블록을 판단할 때만입니다 |
| 실패 | "Not cleared: inspected by"와 base의 받아들이는 검수자 목록에 없는 모듈을 하나씩, 그 뒤에 ", which the repository does not accept". 모듈을 밝히지 않은 판정 블록은 "no named module"로 씁니다 | 검사가 판단하는 작업의 가장 새 판정 블록이 base의 목록에 없는 검수자 모듈을 밝히거나 모듈을 밝히지 않은 ready 상태의 PR. 읽히지 않는 목록이 아니면 다른 거절이 함께 있어도 이 제목입니다 |
| 실패 | "Inspection of the Owl Chain lapsed: the branch or its base changed after"와 검수한 커밋. 다른 워크플로의 검수나 워크플로를 밝히지 않은 검수에는 "Inspection lapsed: the branch or its base changed after"와 검수한 커밋 | 검수 뒤에 들어온 커밋이나 베이스가 검수의 효력을 잃게 한 ready 상태의 PR, 그리고 기준 브랜치가 테스트 전체를 돌리는 검사를 밝히지 않은 저장소에서 베이스 머지가 전체 검사의 가장 새 실행을 head 뒤에 남긴 PR. 베이스 머지가 검수 자체의 효력을 잃게 하는 곳은 PR이 여전히 바꾸는 경로 가운데, 머지의 해결이 head의 내용을 바꾼 경로, 곧 머지 커밋이 두 부모를 git이 스스로 머지한 결과와 다른 경로나 검수한 커밋이 갈라진 뒤로 베이스의 내용이 바뀐 경로, PR의 변경을 머지나 브랜치 자신의 커밋이 되돌린 경로, 곧 베이스가 바꾼 적 없는 경로는 갈라진 곳의 내용으로, 베이스가 바꾼 경로는 검수한 커밋이 바꿨던 경우에 한해 베이스의 내용으로 되돌린 경로, 그리고 부모가 둘보다 많은 머지처럼 해결을 읽을 수 없는 머지뿐입니다. 검수한 커밋이 되돌려 둔 다른 브랜치의 일을 베이스가 얻으면, 뒤에 들어온 커밋이 없어도 검수는 효력을 잃습니다 |
| 실패 | "Not cleared: no inspection at the head commit" | head 커밋에 합격한 검수가 없는 ready 상태의 PR |
| 실패 | "Not cleared: the work item's route takes no inspection" | 같은 PR에서, 합격한 검수가 없는 작업마다 그 `routing.md`의 `Inspection`이 `none`일 때([docs/aicd.ko.md](docs/aicd.ko.md#작업의-경로)) |
| 실패 | "The body lacks a screenshot's link" | head 커밋에서 작업의 `screenshots/` 아래 있는 파일 가운데, head 커밋과 같은 그 파일이 든 커밋을 가리키는 링크가 본문에 없는 파일이 있고([docs/design.ko.md](docs/design.ko.md#창을-바꾸는-pr은-스크린샷을-싣습니다)), 검사의 다른 부분은 거절하지 않은 ready 상태의 PR |
| 실패 | "The records are refused" | 기록이 검사의 다른 부분에서 거절된 ready 상태의 PR |
| GitHub에서는 통과, Owlery에서는 중립 | "Draft: judged when it is ready" | ready가 되면 거절될 draft |
| GitHub에서는 통과, Owlery에서는 중립 | "Skipped for a hotfix branch: no cleared inspection at the head commit" | 브랜치 이름이 저장소의 hotfix 접두사로 시작하는 ready 상태의 PR. 다른 브랜치였다면 위의 실패 제목 가운데 하나나 "Not judged: no work item is declared"가 섰을 때입니다 |
| GitHub에서는 통과, Owlery에서는 중립 | "Skipped for a hotfix branch: cleared at the head commit, with other refusals" | 같은 PR이되, head 커밋에 효력을 잃지 않았고 base의 받아들이는 검수자 목록이 받아들이는 합격한 검수가 있으며, 검사의 다른 부분이 그 PR을 거절할 때입니다 |
| 통과 | "Not judged: no work item is declared" | hotfix 브랜치가 아닌 브랜치에서 작업을 하나도 밝히지 않은 PR |
| 실패 | "The inspection check could not run" | 검사가 체크아웃이나 판정 기준인 base 브랜치를 읽지 못했을 때 |

**저장소는 자기 PR을 통과시킬 수 있는 검수자 모듈을 밝힐 수 있습니다.** 그 이름들을 `agentory/config.json`의 키 `Accepted inspectors`에 `["owl-chain"]` 같은 배열로 쓰고, 검사는 그 배열을 PR의 기준 브랜치에서, 검사가 대조하는 커밋에서 읽습니다. 목록이 무엇을 받아들이고 거절하는지는 [docs/aicd.ko.md](docs/aicd.ko.md#검수와-그-검사)에 있습니다. 목록보다 앞선 검사를 받는 워크플로는 그 목록을 읽지 않는 검사를 돌리고, 워크플로가 더 나중의 검사로 옮겨질 때까지 그렇습니다. 위의 두 제목이 각 거절을 밝힙니다.

**이름이 저장소의 hotfix 접두사로 시작하는 브랜치는 다른 브랜치라면 거절되거나 판정 없이 통과했을 자리에서, GitHub에서는 통과하고 Owlery는 중립이라고 읽는 검사를 받습니다.** 급한 수정은 검수를 기다릴 수 없습니다. 접두사는 `agentory/config.json`의 키 `Hotfix prefix`이고, 검사는 그것을 PR의 기준 브랜치에서, 검사가 대조하는 커밋에서 읽습니다. 키가 무엇을 담는지와 검사의 어떤 결과가 중립으로 바뀌는지는 [docs/aicd.ko.md](docs/aicd.ko.md#검수와-그-검사)에 있습니다. 실행의 요약은 브랜치와 접두사, 파일, 그것을 읽은 base로 시작하고, 그 뒤로 다른 브랜치에서처럼 거절한 것을 하나하나 적습니다. 접두사보다 앞선 검사를 받는 워크플로는 접두사를 읽지 않는 검사를 돌리고, 그 검사는 그런 PR도 다른 PR처럼 실패시킵니다.

**저장소는 테스트 전체를 돌리는 검사를 밝힐 수 있고, 그러면 `inspection`은 전체 검사의 기록을 요구하지 않습니다.** GitHub가 PR에 늘어놓는 그 검사의 이름을 `agentory/config.json`의 키 `Test runner`에 쓰고, `inspection`은 그 키를 PR의 기준 브랜치에서, 자신이 대조하는 커밋에서 읽습니다. 앱도 그 키를 작업의 베이스에서 읽습니다. 거기에 검사가 밝혀져 있으면 앱은 검수 전에 `Broad gate` 명령을 돌리지 않고 그 기록도 읽지 않으며, 밝혀진 검사가 PR의 head에서 테스트 전체를 돌립니다. 밝혀진 검사가 어떻게 끝났는지는 `inspection`이 읽지 않습니다. 앱은 합격한 head에서 작업의 PR을 머지하기 전에 그것을 읽고, GitHub 페이지에서 하는 머지는 기준 브랜치의 규칙만이 막습니다. 키가 무엇을 담는지와 검사를 밝히기 전에 무엇을 확인하는지는 [docs/aicd.ko.md](docs/aicd.ko.md#검수와-그-검사)에 있습니다. 키보다 앞선 검사를 받는 워크플로는 그런 기록이 없는 작업을 여전히 거절하는 검사를 돌립니다.

**검사를 필수로 정하는 것은 저장소의 관리자입니다.** 관리자는 GitHub에서 base 브랜치에 걸린 저장소 규칙 가운데 상태 검사 통과를 요구하는 규칙에 `inspection`을 어느 출처에서 오든 받도록 넣고, 그것이 와야 할 앱을 밝히지 않습니다. 검사가 그것을 워크플로 실행의 토큰으로 커밋 상태로 올리기 때문입니다. Owlery는 저장소의 설정을 하나도 바꾸지 않고, 앱의 "Records and check" 대화 상자도 같은 것을 말합니다. 포크에서 온 PR은 `inspection`을 받지 않습니다. GitHub가 그 워크플로 실행에 상태를 쓸 수 없는 토큰을 주기 때문입니다. 그래서 필수 검사는 관리자가 통과시킬 때까지 그 PR을 붙잡아 둡니다.

**예전 Owlery로 연결한 저장소는 커밋 하나로 AICD의 형식으로 옮깁니다.** Owlery는 예전 형식의 기록을 하나도 읽지 않고 거기서 체인을 돌리지 않으며, 저장소의 줄은 기록이 예전 형식이라고 말합니다. "Records and check" 대화 상자는 기록을 AICD의 형식으로 `agentory/`에 옮기고 예전 워크플로를 `owlery-inspection.yml`로 바꾸는 커밋을 보여 주고, 사람이 확인할 때까지 아무것도 쓰지 않습니다. 옮기기 전에 합격한 검수는 옮기는 커밋에서 효력을 잃습니다. 예전 워크플로가 올리던 검사를 요구하던 규칙은 그 자리에 `inspection`을 요구해야 합니다. 옮긴 뒤에는 어떤 워크플로도 그 검사를 올리지 않기 때문입니다. 옮기기 전에 기록을 가졌던 작업의 브랜치는 체인 명령의 `migrate`로 자기 기록을 옮깁니다. 예전 형식이 무엇인지는 [docs/architecture.ko.md](docs/architecture.ko.md#기록은-저장소에-커밋합니다)가 밝힙니다.

**판정은 검사이고, 승인 리뷰가 아닙니다.** Owlery는 리뷰를 쓰지 않으며, PR은 [docs/aicd.ko.md *모든 워크플로에 성립하는 것*](docs/aicd.ko.md#모든-워크플로에-성립하는-것) 항목 7이 정하는 조건 아래에서만 머지합니다. 사람이 그 작업의 목적지로 머지를 골랐다는 것과 PR의 head에서 검수가 합격이라는 것이 그 조건에 듭니다. 사람이 작업 화면에서 "Merge"를 누르는 것은 그 사람 자신의 머지이고 그 사람의 `gh`로 하므로, 위의 조건은 그 누름을 막지 않습니다. 누름은 PR이 가리키는 base가 무엇이든 그리로, 브랜치의 head에서 검수가 합격이거나 브랜치가 hotfix 브랜치일 때 [docs/aicd.ko.md *모든 워크플로에 성립하는 것*](docs/aicd.ko.md#모든-워크플로에-성립하는-것) 항목 7이 누름에 주는 조건 아래에서 머지하고, 나머지는 필수 검사를 비롯한 base에 걸린 GitHub의 규칙이 정합니다.

## 문서

| 문서 | 담은 것 |
|---|---|
| [docs/aicd.ko.md](docs/aicd.ko.md) | Owlery가 AICD를 돌리는 방식. Owlery의 선택, 원칙마다 가져오는 것, Owlery 자신의 이름과 기록 형식, 검사, 워크플로가 무엇인지, 모든 워크플로에 성립하는 것 |
| [docs/product.ko.md](docs/product.ko.md) | 약속, 누구를 위한 것인가, 검수를 보여 주는 세 자리, 성능 가설과 벤치마크 계획, 일부러 하지 않는 것, 첫 세션 |
| [docs/architecture.ko.md](docs/architecture.ko.md) | 앱, 데몬, 에이전트 어댑터, Owl Chain의 관계, Owlery가 출발한 곳, 순서와 판단의 분담, 첫 마일스톤의 모양을 정하는 규칙과 첫 버전 다음에 오는 것, 메모리 설계, 화면 프레임워크, 편집기 부품, 만들기 전에 잴 것 |
| [docs/testing.ko.md](docs/testing.ko.md) | 데스크톱 앱의 테스트 묶음에서 테스트를 쓰고 돌리는 법. 레이어, 월드, git, 대역 스크립트, 기다림, 파일마다 견주는 예산, 실행을 재는 법, 작업 하나와 `check`가 거치는 실행 |
| [docs/roadmap.ko.md](docs/roadmap.ko.md) | Owlery가 무엇을 어떤 순서로 만들고 언제 끝났다고 보는가. 첫 버전의 마일스톤, 그 순서의 근거, 완료 기준, 남겨 둔 결정 |
| [docs/name.ko.md](docs/name.ko.md) | 이름의 뜻과 출처, 발음, 알고 가야 할 것, 엠블럼 |
| [docs/design.ko.md](docs/design.ko.md) | 창이 어떻게 보이고 어떻게 말하는가. 원칙, 세 테마와 테마마다 그릴 때 쓰는 모든 값, 부분의 형태와 그 상태, 문구의 말투, 피하는 것, 창을 바꾸는 PR이 싣는 스크린샷 |

## Owlery가 출발한 곳

Owlery는 같은 방법론을 돌리는 Claude Code 플러그인 [AgenticSeal](https://github.com/MichaelYcJo/AgenticSeal)에서 출발했습니다. 소유자는 2026-11-28에 AICD는 방법론이고 제품은 그것을 드러낼 뿐이라고 정했습니다. 그래서 그 플러그인은 이름 `agentic`을 그대로 쓰고, 두 도구 모두 기록을 `agentory/`에 두기로 했습니다(MichaelYcJo/AgenticSeal#1651, MichaelYcJo/AgenticSeal#1658). Owlery는 그 플러그인에 기대어 돌지 않습니다. 역할 묶음과 PR 검사는 그 플러그인의 파일에서 출발한 Owlery의 것이고, 순서는 Owlery의 코드가 실행합니다. 무엇을 가져왔는지와 가져온 파일의 라이선스는 [docs/architecture.ko.md](docs/architecture.ko.md#owlery가-출발한-곳)에 있습니다.

## 라이선스

Apache License 2.0입니다. 고른 까닭과 다른 프로젝트의 코드를 가져오는 규칙은 [docs/architecture.ko.md](docs/architecture.ko.md#라이선스와-다른-프로젝트의-코드)에 있습니다. Owlery와 AgenticSeal이라는 이름과 올빼미 엠블럼은 이 라이선스의 대상이 아니며, 무엇이 적용되는지는 [TRADEMARKS.md](TRADEMARKS.md)가 밝힙니다.
