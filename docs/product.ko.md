# 제품: 검수에 합격한 PR

*[English](./product.md) · 한국어*

## 무엇을 약속하는가

**한 번 답하면, 만들지 않은 AI가 합격시킨 PR이 옵니다. 검수는 커밋 하나에 묶이고, 그 뒤에 마감 기록보다 많이 바꾼 커밋이 들어오면 효력을 잃습니다.**

사람은 이슈 하나에 대한 질문에 한 번 답하고 자리를 비웁니다. 그 뒤로 설계, 구현, 리뷰 회차, 전체 검사, 독립 판정이 사람 없이 이어집니다. 저장소가 전체 검사를 돌리는 GitHub 검사를 밝혔으면, 전체 검사는 판정 뒤에 그 검사가 PR에서 돌립니다. 마지막에 작업을 하나도 만들지 않은 검수자가 합격시켜야만 PR이 열립니다. 그 판정의 근거는 사용자의 저장소에 남습니다.

**Owlery는 먼저 개발을 편하게 하는 도구입니다. AICD를 돌리는 Owl Chain을 기본 워크플로로 싣지만, 그것을 강제하지는 않습니다.** 사람은 작은 변경을 AICD의 일이 아님을 알고서 에이전트 하나에게 직접 맡길 수도 있고, 그 PR은 작업 항목이 선언되지 않았다고 보입니다(#372). 경로를 orchestrator에게 맡긴 사람도 그 판단으로 같은 가벼움을 얻을 수 있습니다. 작업이 끝났는지를 사람의 눈이 정하고 틀린 결과를 1분 안에 다시 할 수 있으면, orchestrator는 경로를 직접으로 판단합니다. 그러면 리뷰 회차도 전체 검사도 검수도 돌지 않고, 기록은 남으며, 사람이 살펴보는 일이 그 사람의 단계로 남습니다(#453). 소유자가 2026-11-28에 정했습니다. "owlery에서 iadd워크플로우를 default로 제공한다. 하지만 이것만 강제하는건 아니다 그러므로 direct(작은기능, 사용자가 인지하고있는 단일 에이전트를 통한 명령)도 제공하는것은 당연하다". AICD, 곧 AI-Certified Development는 *Zero Self-Approval: 어떤 AI도 자기 작업을 스스로 승인하지 않는다.*라는 한 줄 아래의 방법론입니다. [AICD 명세](https://github.com/MichaelYcJo/aicd-workflows/blob/main/spec/aicd.ko.md)가 그것을 정의하고, Owlery가 그것을 어떻게 따르는지는 [docs/aicd.ko.md](aicd.ko.md)가 밝힙니다. 워크플로가 무엇인지, 모든 워크플로에 성립하는 것도 거기 있습니다. 워크플로는 짜 맞출 수 있습니다. 사람은 뼈대를 고르고, 단계마다 프롬프트, 스킬, 모델, 제공자를 고치고, 워크플로가 끝에 다는 검수자 모듈을 등록합니다. 앱은 그 형식으로 쓴 첫 워크플로로 Owl Chain을 싣고, 저장소는 그 옆에 자기 워크플로와 검수자 모듈을 둘 수 있습니다([워크플로를 두는 곳과 나누는 법](aicd.ko.md#워크플로를-두는-곳과-나누는-법)). Owl Chain은 사람이 다른 워크플로를 고르거나 만들기 전까지 저장소가 돌리는 시스템 설정이고, 아래의 절은 모두 Owl Chain을 말합니다.

**경로를 묻는 질문에 `agentic`이라고 답했다면, 어떤 질문도 실행 전체를 멈추지 않습니다.** `agentic`은 작업마다 어느 경로로 갈지를 orchestrator에게 맡기고 자리를 비우겠다는 답입니다. 사람에게 물을 것은 요청의 첫 편집 전에, 그 요청이 맡긴 모든 작업의 것을 한 묶음으로 한 번만 묻습니다. 그 뒤에 생긴 질문은 먼저 코드와 정책을 기준으로 결정합니다. 정책은 저장소의 문서, 설정, 앞선 작업의 기록입니다. 그 결정은 묻지 않고 내린 결정으로 기록합니다. 묻지 않고 내린 결정은 그 작업의 줄에 개수로 보이고, 미리보기와 작업 화면에는 근거와 함께 하나씩 나옵니다. 돌아온 사람은 작업 화면에서 결정을 뒤집을 수 있습니다. 묶음 뒤의 어떤 결정도 작업을 멈추지 않습니다. 되돌리기 비싼 결정은 가장 되돌리기 쉬운 쪽으로 정하고, 작업의 줄과 PR 맨 위에 무거운 결정으로 표시해 사람이 머지 전에 읽게 합니다. 배포나 공개처럼 컴퓨터 밖으로 나가는 행동은 준비만 해서 사람의 몫인 단계로 남기고, 작업은 PR까지 계속 갑니다. Owlery는 GitHub 이슈에 질문을 올리지 않습니다. 이렇게 하지 않으면 늦게 생긴 질문 하나 때문에 사람이 돌아올 때까지 실행 전체가 멈춥니다. 약속이 없애려는 것이 바로 그 기다림입니다.
check: apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/decision-handed.test.ts

## 누구를 위한 것인가

이미 Claude Code 세션을 여럿 돌리고 터미널에서 일하는 개인 개발자, 오픈소스 메인테이너, 2~10인 팀의 테크 리드입니다. 이들의 병목은 에이전트가 만든 PR을 다시 읽는 일입니다. 엔터프라이즈는 대상이 아닙니다. 보안 인증, SSO, 감사 요구를 첫 1년 안에 감당할 수 없기 때문입니다. 비개발자와 채팅 화면에서 일하기를 좋아하는 사람도 대상이 아닙니다. 누구를 위해 만들지를 고른 결정이고, 그래서 데스크톱 앱에는 채팅 화면이 없습니다([일부러 하지 않는 것](#일부러-하지-않는-것)).

## 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널

Owlery의 첫 화면은 터미널 칸이 아니라 작업함입니다. 작업마다 상태 하나가 한 줄로 보입니다. 질문 대기, 효력을 잃음, 진행 중, 합격 가운데 하나이고, 합격시킬 검수가 없는 작업이면 끝남이나 잠듦입니다. 돌아온 사람이 "검수에 합격한 것 둘, 답을 기다리는 것 하나"를 먼저 보게 하려는 것입니다. 사람이 마지막으로 본 뒤에 바뀐 작업이 있으면 앱은 작업함보다 먼저 요약 화면을 보입니다. 요약 화면은 무엇이 바뀌었는지를 한 문장으로 말하고, 바뀐 작업마다 줄을 하나씩 두며, 터미널이 없고, 한 번에 작업함으로 넘어갑니다. 마지막으로 본 때와 지금 가운데 한쪽에서만 데몬이 새 커밋 수를 알려 준 작업은, 그 수로는 바뀐 것으로 보지 않습니다. 데몬이 다시 시작한 직후가 그런 때입니다. 바뀐 작업이 없거나 앞서 본 기록이 없으면 요약 화면을 건너뛰고 작업함을 엽니다. 요약 화면은 언제든 한 번에 다시 열 수 있습니다. 마지막으로 본 때는 창이 뒤로 가거나, 가려지거나, 닫힐 때 데몬이 기록합니다. 맡기고 자리를 비운다는 약속에 맞는 첫 화면입니다.

바탕은 셋입니다. 작업함, 설계부터 검수까지 사람 없이 도는 Owl Chain, 그리고 검수 시트입니다. 사람이 이슈부터 맡긴 작업에서는 Owl Chain이 터미널에서 돌지 않습니다. 데몬이 단계마다 에이전트를 뒤에서 띄우고, 그 결과가 작업함과 검수 시트에 나옵니다. 사람이 직접 모는 브랜치에서는 그 칸의 세션이 리뷰 회차부터 검수까지의 단계를 돌립니다. 아래의 두 길이 이것을 말합니다.

- **사람이 직접 일하는 세션은 터미널로 엽니다.** 첫 버전에서 사람이 일을 시키는 세션은 터미널 칸에 띄운 에이전트의 CLI입니다. Claude Code, Codex CLI, 그 밖의 CLI 무엇이든 됩니다. Owl Chain을 쓰는 저장소의 Claude Code 칸은 Owlery의 역할 묶음을 그 세션에만 싣습니다. Owl Chain은 Owlery의 기본 워크플로입니다. 묶음의 역할들이 브랜치를 리뷰하고, 리뷰가 찾은 것을 고치고, 검수합니다. 저장소에 설치된 PR 검사가 Owlery의 것이면 그 저장소는 Owl Chain을 씁니다. Owlery는 프로세스를 쉽게 쓰게 하려고 있는 제품이므로, 프로세스가 사람이 이미 일하고 있는 세션 안으로 들어갑니다(저장소 소유자, 2026-11-24). 묶음은 명령줄로 그 세션에 들어가고, Owlery는 사람의 Claude Code 파일을 하나도 쓰지 않습니다. 그래서 사람이 쓰던 플러그인과 스킬은 묶음 옆에서 그대로 동작합니다. 그 밖의 칸은 모두 CLI를 그대로 띄운 것입니다. 셸, 다른 에이전트의 CLI, 다른 저장소의 Claude Code 칸이 그렇습니다. 거기서는 CLI의 기능이 앱 밖에서와 똑같이 쓰이고, 에이전트마다 앱이 따로 지원할 것이 없습니다. 로그인은 사용자의 CLI가 갖고, Owlery는 로그인을 제공하지 않습니다. 구독으로 쓸지 API 키로 쓸지도 사용자가 CLI에서 고릅니다.
- **앱은 작업함에 필요한 것만 읽습니다.** 세션이 일하는 중인지, 사람을 기다리는지, 끝났는지, 그리고 그 브랜치에 새 커밋이 들어왔는지입니다. 앞의 것은 Claude Code가 훅으로 알려 주고 사람이 턴을 중단한 곳에서는 세션 로그로 알려 주며, 뒤의 것은 git이 보여 줍니다. 어디서 작업하든 검수 뒤에 마감 기록보다 많이 바꾼 커밋이 들어오면 검수가 효력을 잃습니다. 해결을 git이 만든 베이스 머지는 예외로, [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 밝히는 경우들 말고는 검수를 그대로 두고, 전체 검사는 [Owlery가 AICD를 돌리는 방식](aicd.ko.md#owlery가-aicd를-돌리는-방식)이 다시 받는다고 말하는 때에만 다시 받습니다. 데스크톱은 대화를 채팅으로 다시 그리지 않습니다. 같은 세션을 채팅 모양으로 보여 주는 것은 휴대폰뿐입니다([휴대폰: 같은 세션을 채팅 모양으로](#휴대폰-같은-세션을-채팅-모양으로)).
- **가볍게 둡니다.** 여기서 가벼움은 절대값이 아니라 상대적인 것입니다. 채팅 화면과 터미널을 함께 얹고 IDE 수준의 편집기, 브라우저, 팀 관리, 클라우드까지 올리는 제품은 메모리와 설치 용량이 더 듭니다. Owlery는 얹는 것이 적어 덜 듭니다. Electron은 그대로 두고, 가벼움은 범위와 측정으로 지킵니다. Owlery는 메모리를 될 수 있는 대로 적게 쓰고, 아무도 쓰지 않는 기능은 메모리를 쓰지 않습니다. 장면(다시 잴 수 있게 적어 둔 앱의 한 상태)마다 드는 메모리는 재서, 비교할 만한 제품의 같은 장면과 나란히 공개합니다. 터미널 넷이 보이는 앱 자체는 약 500 MB였습니다. 이 수치는 한 장면을 잰 값이고, 어떤 기능의 상한도 아닙니다. 창은 하나만 쓰고, 터미널은 보이는 것만 그리고, 단계가 끝난 에이전트 프로세스는 끝냅니다. 그래서 메모리는 열어 둔 작업 수가 아니라 지금 일하는 단계 수에 따라 늘어납니다. 동시에 도는 에이전트와 worktree의 수, 그리고 한 화면에 한 번에 보이는 칸 수는 사람의 컴퓨터에서 읽어 정한 기본값이고, 사람이 그 값을 보고 바꿉니다([메모리 설계](architecture.ko.md#메모리-설계), [성능에서의 차이](#성능에서의-차이)).

그 위에 우리 것이 얹힙니다. 검수로 가는 길은 둘입니다.

- **Claude Code 칸에서 일하면, 그 세션이 Owl Chain을 돌립니다.** Owl Chain을 쓰는 저장소에서는 칸의 세션이 자기가 만든 브랜치를 PR이 열리기 전에 리뷰 회차, 저장소의 전체 검사, 검수자까지 가져갑니다. 칸의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면 세션은 회차에서 바로 검수자로 가고, 그 검사는 PR이 열린 뒤에 돕니다. 세션은 역할마다 묶음의 서브에이전트로 띄웁니다. 순서를 지키고, 전체 검사를 돌리고, 기록을 쓰는 것은 Owlery의 코드입니다. 그래서 앱과 검사는 칸에서 나온 검수를 다른 검수와 똑같이 읽습니다. 릴리스 0.0.3에서 칸의 체인은 세션이 만든 것을 놓고 리뷰 회차부터 검수까지 돕니다. 프로세스의 단계로서의 설계와 구현은 둘째 길과 함께 옵니다. 체인 없이 만든 브랜치, 곧 다른 에이전트의 칸이나 Owl Chain을 쓰지 않는 저장소에서 만든 브랜치는 칸에서 검수를 받지 못합니다. 다른 에이전트가 만든 브랜치의 검수는 그런 브랜치를 기록하는 방식이 정해진 뒤에 옵니다([architecture.ko.md](architecture.ko.md)의 만드는 순서).
- **이슈부터 맡깁니다.** 질문 묶음에 한 번 답하면 설계, 구현, 리뷰, 검수까지 데몬이 사람 없이 이어 갑니다. 위의 약속은 이 길을 말합니다.

두 길 모두 끝은 같은 검수이고, 검수 뒤에 마감 기록보다 많이 바꾼 커밋이 들어오면 효력을 잃습니다. [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 검수를 그대로 둔다고 말하는 베이스 머지는 예외입니다.

**작업의 줄에는 묻지 않고 내린 결정이 보이고, 멈춰 둔 작업의 줄에는 그 질문이 보입니다.** 멈춰 둔 작업은 사람을 기다리는 작업들과 함께 놓이고, 그 줄은 기다리는 첫 질문을 말합니다. 결정은 아무것도 멈추지 않습니다. 줄에는 사람이 아직 보지 못한 결정이 몇 개인지와, 뒤집혀서 단계를 기다리는 결정이 몇 개인지가 보입니다. 작업 화면에는 결정마다 근거가 함께 나옵니다. 사람은 거기서 메시지를 적어 결정을 뒤집고, 그 메시지는 작업의 기록에 남습니다. 머지된 커밋에 그 뒤집기가 없으면 작업 화면은 머지된 것에 반영되지 않았고 어느 settle도 읽지 않는다고 말하고, 이슈로 넘기는 길을 내놓습니다. 사람의 말이 기록에는 적혔는데 아직 어느 커밋에도 없으면 작업 화면이 그 사실과 까닭을 말하고, 그 말의 커밋이 실패했으면 작업의 줄도 그렇게 말합니다. 요약 화면은 마지막으로 본 뒤에 내려진 결정을 사람을 기다리는 작업과 따로 셉니다. 작업함은 사람이 아직 보지 못한 것을 보여 주고, 근거는 작업의 기록에 남습니다. 작업을 보관하면 그 작업의 결정은 작업과 함께 작업함과 요약 화면에서 빠지고, 답한 질문은 사람이 다음에 본 뒤로는 작업 화면에 나오지 않습니다.
check: apps/desktop/test/view-decisions.test.ts apps/desktop/test/view-questions.test.ts apps/desktop/test/view-summary.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts apps/desktop/test/daemon-record-reads-pane.test.ts apps/desktop/test/daemon-word-panes.test.ts apps/desktop/test/records-sent.test.ts

**설정이 실패해도 작업은 만들어지고 쓸 수 있으며, 그 작업의 줄이 실패를 알립니다.** 저장소가 적은 명령이 도는 동안 줄에는 "Setting up"이 뜹니다. 복사가 실패했거나, 명령이 0이 아닌 코드로 끝났거나, 신호가 명령을 끝냈거나, 사람이 칸을 닫거나 데몬이 멈춰서 명령보다 칸이 먼저 끝났거나, 사람이 본 뒤에 `.worktreesetup`이 바뀌어 명령이 돌지 않았으면 "Setup failed"가 뜹니다. 설정이 성공하면 줄은 그대로입니다. 줄에는 사람이 할 일만 싣기 때문입니다. 작업 화면은 무엇을 복사했는지, 무엇을 왜 복사하지 못했는지, 명령이 어떻게 끝났는지를 보여 주고, 설정을 다시 돌리게 해 줍니다. 다시 돌리면 빠진 것을 복사하고 화면이 보여 준 명령을 새 칸에서 돌립니다. "New work item" 양식은 사람이 작업을 만들기 전에 그 명령을 보여 주고, 작업을 만들 때는 `.worktreesetup`이 여전히 그 명령일 때에만 돌립니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)).
check: apps/desktop/test/daemon-panes-setup.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/daemon-panes-setup-no-pane.test.ts apps/desktop/test/setup-again.test.ts

**에이전트가 질문하는 작업의 줄에는 그 질문과 에이전트가 내놓은 선택지가 보이고, 창은 답을 받지 않습니다.** 미리보기와 작업 화면에는 선택지마다 그것을 고르면 어떻게 되는지 에이전트가 적은 말이 함께 나옵니다. 사람은 CLI가 묻고 있는 에이전트의 칸에서 답합니다. 창은 알려 줄 뿐 대화하지 않기 때문입니다([원칙](design.ko.md#원칙)). 질문과 선택지는 에이전트의 이벤트에서 읽고, 터미널에서는 읽지 않습니다([전체 구성](architecture.ko.md#전체-구성)).
check: apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-panes-agent-state.test.ts apps/desktop/test/agent-state.test.ts

**작업은 자기 브랜치가 기준 브랜치보다 커밋 몇 개만큼 앞서 있고 몇 개만큼 뒤처져 있는지를 보여 줍니다.** 뒤처진 개수는 기준 브랜치에는 있고 작업의 브랜치에는 없는 커밋의 수입니다. 그래서 사람은 검수를 받거나 병합하기 전에 기준이 움직였다는 것을 압니다. 두 수 모두 사람의 클론이 가진 기준을 놓고 셉니다. Owlery는 이 수를 세려고 원격에 묻지 않으므로, 원격의 브랜치를 기준으로 한 수는 사람이 fetch할 때 바뀝니다. 기준이 움직인 것은 사람이 마지막으로 본 뒤 그 작업이 바뀐 것으로 세지 않습니다.
check: apps/desktop/test/branch-since-base.test.ts apps/desktop/test/daemon-reads-branches.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/daemon-reads-branches-pane.test.ts

**작업의 줄은 그 작업에서 돌고 있는 단계를 말합니다.** 체인이 단계를 돌리고 있고 그 줄에 사람이 필요한 것이 없는 동안, 줄의 둘째 행은 "Proofer, round 2"처럼 단계를 짧게 말하고, 줄의 나이는 단계가 시작한 때부터 셉니다. 질문이나 자기 pane 때문에 기다리는 줄은 단계가 도는 동안에도 기다린다고 말합니다.
check: apps/desktop/test/view-line.test.ts apps/desktop/test/approval-line.test.ts

**PR이 머지된 작업은 줄에도 요약에도 결정을 보이지 않습니다.** 머지는 보관과 마찬가지로 그 작업의 결정을 작업함, 요약, 결정 필터에서 내립니다. 후속 이슈를 올리는 단계는 사람이 끝냈다고 표시할 때까지 줄에 남습니다. 맡긴 머지가 그 단계를 기다리지 않기 때문입니다. 작업 화면은 결정 하나하나를 근거와 함께 계속 보이고, 작업의 기록은 그것들을 그대로 둡니다.
check: apps/desktop/test/view-line.test.ts

**요약 화면은 사람이 마지막으로 본 뒤에 합격한 검수와 효력을 잃은 검수를 맨 앞에 둡니다.** 마지막으로 본 뒤에 검수가 합격했거나 효력을 잃은 작업은 바뀐 작업이고, 사람을 기다리는 상태가 새로 생겼을 때처럼 요약 화면을 엽니다. PR에서 돌아온 것을 사람이 넘겨서 생긴 효력 상실은 그렇게 세지 않고, 그 작업은 줄의 상태와 함께 섭니다. 요약 화면의 문장은 그런 작업을 먼저 세고("2 cleared, 1 inspection lapsed, 1 needs you"), 바뀐 작업 하나를 한 번만 셉니다. 그 작업들의 줄이 맨 앞에 옵니다. 줄마다 검수가 묶인 커밋과 그 앞에 돈 리뷰 회차 수, 또는 검수가 효력을 잃은 까닭을 말하고, 그 작업의 검수 표식을 함께 보입니다. 다만 마지막으로 본 뒤에 검수가 합격했어도 PR이 열려 있고 그 head에서 Owlery가 GitHub의 `inspection` 검사를 실패로 읽는 작업은 무엇이 남았는지를 줄이 말하므로, 줄의 상태로 세고("1 needs you") 그 상태의 자리에 둡니다. 이 작업도 커밋과 회차를 말하고, 그 뒤에 `The check "inspection" failed on GitHub at the pull request's head.`를 덧붙입니다. 요약 화면에 어느 작업이 나오는지는 창을 불러올 때 정하고, 줄마다 하는 말은 그 작업의 지금 모습입니다. 그래서 효력을 잃은 뒤에도 검수에 합격했다고 보이는 줄은 없습니다. 마지막으로 본 때나 지금 가운데 한쪽에서 데몬이 작업의 검수를 아직 읽지 못했으면, 검수로는 바뀐 것으로 보지 않습니다. 데몬이 다시 시작한 직후가 그런 때입니다. 창을 불러온 뒤에 데몬이 읽은 검수는 읽힌 때에 요약 화면에 들어갑니다.
check: apps/desktop/test/view-summary.test.ts apps/desktop/test/last-look.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/daemon-inbox-reads.test.ts apps/desktop/test/inspection-apart.test.ts

**새 작업은 worktree를 만들고, 그 브랜치는 사람이 고른 것이거나 Owlery가 나중에 작업의 이름으로 만드는 것입니다.** "New work item" 양식은 바탕 아래에 저장소의 브랜치들을 보이고, 맨 앞에 "No branch yet"을 둡니다. 사람이 고른 브랜치는 그대로 체크아웃되고, 다른 worktree가 체크아웃한 브랜치는 고를 수 없습니다. 브랜치도 이슈도 고르지 않으면 worktree는 바탕에서 detached 상태로 서고, 저장소에는 브랜치가 하나도 생기지 않습니다. Owlery는 worktree의 첫 커밋 때나 사람이 작업의 이름을 바꿀 때 중 먼저 오는 때에 브랜치를 만들고, 이름은 `owlery/` 뒤에 작업의 이름을 붙입니다. 첫 커밋 때 브랜치를 만들던 git이 끝나지 않았고 워크트리가 그 브랜치 위에 서 있지 않으면 작업 화면이 그 사실과 이유를 말하고, Owlery는 다음 커밋 때나 이름을 바꿀 때 다시 만듭니다. git이 브랜치를 만들고 나서 끝나지 못했으면, 예를 들어 그 뒤에 도는 훅이 끝나지 않았으면, 그 브랜치의 다음 커밋 때까지, 또는 Owlery의 데몬이 다시 시작할 때까지 작업 화면이 git이 끝내지 못한 것을 말합니다. 그 전에 worktree가 스스로 올라선 브랜치는, 에이전트의 `git switch -c`가 만드는 것처럼, 그대로 작업의 브랜치가 됩니다. 그래서 만들 때마다 생기던, 아무것도 가리키지 않는 이름의 브랜치가 저장소에 더는 생기지 않습니다.
check: apps/desktop/test/worktrees.test.ts apps/desktop/test/branch-making.test.ts apps/desktop/test/daemon-branch-making.test.ts apps/desktop/test/daemon-creation.test.ts apps/desktop/test/daemon-work-items.test.ts apps/desktop/test/daemon-reads-branches.test.ts apps/desktop/test/daemon-creation-panes.test.ts apps/desktop/test/daemon-reads-branches-pane.test.ts apps/desktop/test/work-item-setting.test.ts apps/desktop/test/creation-checks.test.ts

**"New work item" 양식은 작업의 경로와 실행이 끝나는 곳을 작업을 만들 때 받고, 작업 화면이 나중에 그것을 바꿉니다.** Owl Chain을 쓰는 저장소에서 양식은 [작업의 경로](aicd.ko.md#작업의-경로)의 경로와 목적지를 보이고, Owl Chain 전체와 PR 열기가 먼저 골라져 있습니다. Owlery는 그 답을 시각과 함께 간직하고, 체인을 처음 시작할 때, 또는 이슈에서 고른 작업이고 그 브랜치를 가리키는 디렉터리가 없으면 작업을 만들 때 그 행을 `routing.md`에 쓰며, 작업의 Claude Code 칸마다 그 답을 알립니다. 직접 경로의 칸은 역할 묶음을 싣지 않고, 그 세션은 커밋마다 선언된 작업이 없다는 트레일러로 끝내라는 말을 듣습니다. 경로를 간직하지 않은 작업은 그 Claude Code 칸이 처음 고치기 전에 칸에서 같은 목록으로 경로를 묻고, 그 목록에 머지는 없습니다. Owlery는 그 답을 양식의 답처럼 간직합니다. 나중에 바꾸는 것은 사람이 끼어드는 일입니다. 작업 메뉴의 "Route…"가 사람의 까닭과 함께 경로와 목적지를 바꾸고, Owlery는 그것을 `routing.md`에 써서 다음에 할 단계 전에 커밋합니다. 사람이 `routing.md`를 직접 고쳐도 다음에 할 단계가 그것을 따릅니다. 파일의 편집은 머지를 거둘 수는 있어도 주지는 못합니다. 브랜치의 어느 세션이든 `routing.md`를 쓸 수 있기 때문이고, Owlery가 머지하는 PR은 Owlery 창에서 사람이 직접 한 답이 머지를 맡긴 작업의 것뿐입니다([docs/aicd.ko.md *작업의 경로*](aicd.ko.md#작업의-경로)). 사람이 머지하는 브랜치, 곧 Owlery가 머지를 제공하지 않는 브랜치는 저장소의 설정이고, 기본 브랜치는 늘 그 안에 듭니다.
check: apps/desktop/test/view-route.test.ts apps/desktop/test/protocol.test.ts apps/desktop/test/view-menus.test.ts apps/desktop/test/view-decisions.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/daemon-route-work-item-panes.test.ts apps/desktop/test/route-change.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/hooks-commands.test.ts apps/desktop/test/pane-chain-texts.test.ts apps/desktop/test/creation-checks.test.ts apps/desktop/test/merge-into-base.test.ts

**작업은 GitHub에 있는 저장소의 열린 이슈에서 시작할 수 있고, 작업을 만든 때의 이슈를 그대로 지닙니다.** "New work item" 양식은 이름 위에 "Issue" 칸을 둡니다. 사람이 그 칸에 초점을 두면 데몬은 사람의 `gh`로 저장소의 열린 이슈 가운데 사람에게 할당된 것을 "Assigned to you" 아래 먼저, 그다음 새것을 "Newest open issues" 아래 보이고(이슈마다 한 번, 각각 100개까지, 새것만 있으면 제목 없이), 사람은 키보드나 포인터로 하나를 고르고, ⌘Return이나 ⌘를 누른 채 눌러 다른 이슈를 더합니다. 낱말을 치면 제목, 라벨, 로그인으로 목록을 거릅니다. 치기를 멈추면 Owlery는 GitHub의 검색 문법을 읽는 `gh issue list --search`로 저장소의 열린 이슈를 GitHub에서 그 낱말로 찾고, 찾은 이슈 가운데 목록이 보이지 않는 것을 나머지 뒤에 "Found on GitHub" 아래 보입니다. 번호를 치거나 이슈의 주소를 붙여 넣으면 목록에 없는 이슈에도 닿습니다. PR의 번호는 받지 않습니다. 이슈 하나를 고르면 이름 칸에 그 제목이 들어가고, "Open"이 만들기가 다음 문단이 말하는 대로 그 이슈를 맡길지("Nothing: Owlery builds it"), 터미널 칸과 함께 작업을 만들지를 "Remember my choice, and don't ask again" 상자와 함께 묻습니다. 간직한 선택은 묻지 않고 쓰이며, 양식은 그것이 간직한 선택이라고 말합니다. Settings 대화 상자가 그 선택을 모든 저장소에 대해 보여 주고, 바꾸거나 잊게 합니다. 만들 때 데몬은 이슈를 다시 읽고, 브랜치를 고르지 않았으면 브랜치를 바로 만들고, 작업의 디렉터리에 `routing.md`와, `gh`가 준 이슈의 제목과 본문과 댓글을 담은 `issue.md`를 씁니다. 고른 브랜치를 가리키는 디렉터리가 이미 있으면 그 디렉터리에 `issue.md`를 씁니다. 그 routing이 경로를 정해 두었고 framer를 지목하지 않으며 기록에 묶음이 없으면 `decisions.md`에 `batch: none` 블록도 곁에 씁니다. 그리고 setup이 돌기 전에 쓴 것을 커밋합니다. 그래서 판정은 고른 때의 이슈를 읽고, 나중에 고친 이슈에 기대지 않습니다. 바탕에 기록 자리가 없거나, hook이 그렇게 만들 수 있듯 커밋이 실패하면, 만들기는 방금 만든 worktree와 브랜치를 지우고 까닭을 말하며, 양식은 고른 이슈를 그대로 둡니다. 다만 hook이 만든 커밋처럼 저장소의 다른 ref가 갖고 있지 않고 메시지에 `AICD-Routing` 줄도 없는 커밋이 그 브랜치에 있으면, 브랜치를 남기고 그 이름을 말합니다. 이슈를 고르고 "Direct, no records" 경로를 고르면 무엇을 읽거나 만들기 전에 거절합니다. direct 경로는 기록을 만들지 않는데, 이슈의 기록은 그 안에 서기 때문입니다. 양식은 그렇다고 말하고 고른 것을 그대로 둡니다. 다른 작업이 이미 지닌 이슈는 목록에서 그렇다고 말하고, 그래도 고를 수 있습니다. 작업의 줄은 제목 뒤에 이슈 번호를 보이고, 작업 화면은 사실 목록에 이슈를 적으며, 둘 다 GitHub의 이슈를 엽니다. `gh`가 없거나, 로그인하지 않았거나, GitHub의 원격을 찾지 못하면 칸이 사람이 손쓸 수 있는 문장으로 그렇다고 말하고, 이슈 없이도 작업을 만들 수 있습니다. Owlery는 이슈에 마일스톤 말고는 아무것도 쓰지 않습니다. 마일스톤은 사람이 마일스톤의 이슈에서 릴리스를 열 때 답니다([docs/architecture.ko.md *순서는 코드가, 판단은 orchestrator가*](architecture.ko.md#순서는-코드가-판단은-orchestrator가)). `gh issue list`와 `gh issue view`를 부르고, 그 누름에서 `gh issue edit --milestone`을 부르며, `gh issue`의 다른 명령은 부르지 않습니다.
check: apps/desktop/test/issues.test.ts apps/desktop/test/issue-record.test.ts apps/desktop/test/daemon-creation-issues.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/view-form.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/issues-text.test.ts apps/desktop/test/creation-checks.test.ts

**맡긴 일의 질문은 한 화면에 서고, 사람은 한 번 답합니다.** "New work item" 양식은 이슈 하나나 여럿을 한 번에 맡깁니다. 하나는 "Open"이 "Nothing: Owlery builds it"일 때 맡기고, 둘 이상은 늘 맡깁니다. 작업마다 사람에게 물을 질문은 선택지와 미리 골라 둔 기본값과 함께 질문 화면에서 기다리고, 한 번에 만든 작업이 모두 제 질문을 갖추면 알림 하나가 그렇다고 알립니다. 그런 작업의 줄은 "Waiting for answers"라고 말합니다. 사람은 키보드만으로 답하고, 한 번 눌러 모든 기본값을 택할 수 있으며, 맡긴 일 전체의 답을 한 번에 보냅니다. 그때까지 맡긴 작업은 어느 것도 제 질문을 낸 단계 다음의 단계를 돌리지 않습니다. 물을 것이 없었던 작업은 화면을 건너뛰고, 작업 화면에 그렇다는 것과 그 까닭이 나옵니다. 나중에 생긴 질문은 이 화면에 오지 않습니다. [무엇을 약속하는가](#무엇을-약속하는가)가 말하는 대로 결정되어 작업 화면에 나옵니다.
check: apps/desktop/test/view-questions.test.ts apps/desktop/test/view-issue-field.test.ts apps/desktop/test/question-screen.test.ts apps/desktop/test/work-item-form.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/word-taken.test.ts

**브랜치가 아직 머지되지 않은 다른 작업의 커밋을 가져온 작업은 사람을 기다리고, 그 작업의 줄은 그 일을 어떻게 가져오는지 말합니다.** 그 줄은 사람을 기다리는 작업들 사이에 서고, 둘째 행은 작업이 멈춰 선 질문과 멈춘 체인의 문장 다음에 옵니다. 그 문장은 그 일을 가져온 커밋, 가져온 커밋, 그 커밋의 작업을 말하고, PR 검사가 그 트레일러를 거절한다고 말한 뒤, 그 커밋 없이 브랜치를 다시 만들고, 그 일은 `git show`로 읽고, 그 일이 squash로 머지되면 베이스를 머지하라고 말합니다. 줄은 그 문장을 자기 폭이 담는 만큼만 보이고, 줄의 미리보기와 작업 화면은 그 문장을 끝까지 보입니다. 작업의 PR이 머지되면 줄은 머지된 PR의 상태를 따르고, 미리보기와 작업 화면은 그 문장을 더 보이지 않습니다.
check: apps/desktop/test/view-line.test.ts apps/desktop/test/daemon-reads-records.test.ts

**작업의 줄은 규칙 하나로 상태 하나를 얻고, 그 상태는 데몬이 보냅니다.** 어느 쪽에서 오든 사람을 기다리는 것이 먼저이고, 그다음은 어느 쪽에서 오든 일하는 것, 그다음은 브랜치가 주는 것, 그다음은 턴을 끝낸 칸입니다. 줄은 질문으로 세워져 있을 때, 요청의 묶음이 준비되었고 질문이 열려 있을 때(제 것이든 다른 작업의 것이든), 체인이 멈췄을 때, 브랜치가 다른 작업의 머지되지 않은 커밋을 가져왔을 때, 칸이 기다릴 때 사람을 기다립니다("Needs you"). 체인이 단계를 돌리거나, 두 단계 사이에 있거나, 계정의 사용 한도가 다시 채워지기를 기다릴 때, 칸이 체인의 단계를 돌릴 때, 요청이 그 작업 하나가 설계되기를 기다릴 때, 칸이 일할 때 진행 중입니다("Working"). 그다음으로, head의 검수가 효력을 잃었고 PR이 머지되지 않았으면 효력을 잃음입니다("Inspection lapsed"). 열린 PR에 사람이 무언가를 묻는 글을 썼고 사람이 그것을 crafter에게 넘기지도 치워 두지도 않았으면 기다립니다. 사람이 맡긴 머지를 리뷰의 변경 요청 때문에 Owlery가 멈추고 있으면 기다리고, 누가 변경을 요청했는지 댑니다. PR의 검사가 도는 동안은 진행 중이고, 검사 하나가 실패하면 기다립니다. PR이 머지되거나 닫혔으면 끝남입니다. head에서 검수가 유지되면 합격이고("Cleared"), 맡긴 머지가 닫는 중인 릴리스를 기다리면 그 릴리스의 이름을 댑니다. 경로가 검수를 거치지 않고 회차가 유지되면, 그리고 칸이 턴을 끝냈으면 끝남입니다. 그 밖에는 잠듦입니다. 컴퓨터 차례를 기다리는 단계는 진행 중이고, 줄이 그렇게 말합니다. 묻지 않고 내린 결정, 무거운 결정, 사람에게 넘긴 질문, 사람의 몫으로 남긴 단계는 상태를 바꾸지 않고, 줄은 어느 상태에서든 그것을 표시합니다. 합격은 검수에서만 나오므로, 검수자를 거치지 않는 경로와 직접 경로의 작업은 합격을 보이지 않습니다. 작업함은 줄을 상태별로 Needs you, Inspection lapsed, Working, Cleared, Finished, Asleep의 순서로 묶고, ⇧J와 ⇧K는 다음 상태와 앞 상태로 옮기며, 종은 사람이 필요한 줄과 검수가 효력을 잃은 줄을 셉니다. 요약 화면은 바뀐 작업 하나를 한 번씩 세는데, 마지막으로 본 뒤에 합격했거나 효력을 잃었으면 그것으로, 아니면 지금 상태로 셉니다. 데몬은 칸의 이벤트, 체인, 기록, git으로 상태를 짓고 터미널이 찍는 것에서는 짓지 않으며, 그 상태를 중립적인 값으로 보내 모든 클라이언트가 똑같이 읽게 합니다.
check: apps/desktop/test/line-state.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view-lists.test.ts apps/desktop/test/view-summary.test.ts

**작업마다 자기 포트 열 개를 갖고, 작업 화면이 그 포트를 보여 주며, 작업의 칸과 설정이 그 포트를 받습니다.** 그러지 않으면 같은 개발 서버를 띄우는 두 작업이 같은 포트를 달라고 합니다. 작업의 칸과 설정 명령은 첫 포트를 `OWLERY_PORT`와, 많은 개발 서버가 읽는 `PORT`에서, 포트 수를 `OWLERY_PORT_COUNT`에서 찾습니다. 서버가 자기 설정에서 포트를 읽는 저장소는 `.worktreesetup`에서 그 설정에 `$OWLERY_PORT`를 씁니다. Owlery는 포트를 위해 어떤 파일도 쓰지 않습니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)).
check: apps/desktop/test/view-facts.test.ts apps/desktop/test/daemon-panes-setup.test.ts

**작업함은 사람이 push할 수 있는 저장소의 초안 릴리스를 작업들의 그룹 뒤에 보이고, 하나를 누르면 GitHub에서 그 초안이 열려 사람이 거기서 고치고 게시할 수 있습니다.** 릴리스의 패키지 워크플로는 owner가 고른 빌드를 게시할 때까지 GitHub Release를 초안으로 두고([릴리스와 트래커](roadmap.ko.md#릴리스와-트래커)), GitHub는 저장소에 push할 수 있는 호출자에게만 초안을 보입니다. 데몬은 사람의 `gh` 호출 한 번으로 저장소의 최신 릴리스 100개와 그 저장소에 대한 사람의 권한을 읽습니다. 창이 붙을 때, 새로 고칠 때, 저장소가 더해질 때 읽고, 창이 붙어 있는 동안에는 사람이 push할 수 있는 저장소마다 15분에 한 번 읽으며, 한 번에 저장소 하나씩 읽습니다. 읽은 것은 메모리에만 둡니다. 그룹은 필터에서 상태를 고르지 않고 검색에 아무것도 치지 않았을 때만 서고, 가장 새 초안이 먼저 오며, 초안마다 제목, 태그, 저장소, 만든 지 얼마나 되었는지를 말합니다. 초안은 owner가 원하는 만큼 기다릴 수 있으므로 작업함의 문장에도, 종에도, 요약에도 세지 않고 알림도 띄우지 않으며, 기록에는 나오지 않습니다. 저장소를 마지막으로 읽은 것이 실패했으면 그 줄들은 마지막으로 성공한 읽기가 준 그대로 남고, 그룹은 GitHub를 언제 마지막으로 읽었는지와 읽기가 왜 실패했는지 말합니다. **그룹은 그런 저장소의 태그 가운데 push 때 돈 실행이 실패했고 어느 릴리스도 이름으로 갖지 않은 태그도 초안 앞에 보이고, 하나를 누르면 GitHub에서 그 실행이 열립니다.** 패키지 워크플로가 업로드 전에 실패하면 초안이 남지 않으므로, 이 줄이 없으면 릴리스의 빌드가 없다는 것을 아무것도 말하지 않습니다. 데몬은 같은 차례에 저장소의 초안을 읽은 뒤, 사람의 `gh` 호출 한 번으로 최신 태그 10개와 각 태그가 가리키는 커밋의 첫 체크 스위트 100개를 더 읽습니다. 태그의 push 때 돈 워크플로의 가장 새 스위트가 통과하지 못하고 끝났고(success, neutral, skipped가 아닌 모든 결론), 최신 릴리스 100개 가운데 초안이든 게시된 것이든 그 태그를 이름으로 가진 것이 없을 때 그 태그가 보입니다. 줄은 태그, 저장소, 워크플로, 실행이 끝난 지 얼마나 되었는지를 말하고, 그 태그의 릴리스가 서거나 다시 돌린 실행이 통과하면 사라집니다. 태그를 읽는 것이 실패하면 마지막으로 성공한 읽기의 줄이 남고, 그 까닭은 따로 한 문장으로 말합니다. Owlery는 행의 "Publish…"가 여는 대화 상자에서 사람이 "Publish"를 누를 때만 초안을 게시하고, 그 밖에는 릴리스를 고치지 않으며, 지우지도 않고, 워크플로를 다시 돌리지도 않습니다.
check: apps/desktop/test/draft-releases.test.ts apps/desktop/test/daemon-drafts.test.ts apps/desktop/test/view-drafts.test.ts

**작업함의 초안 행은 "Publish…"를 내놓고, 그 대화 상자는 Owlery가 릴리스의 changelog 조각으로 지은 노트를 보이며, 거기서 "Publish"를 누르면 대화 상자에 있는 노트로 사람의 `gh`를 통해 초안을 게시합니다.** 게시는 컴퓨터 밖으로 나가는 일이고 사람의 일이므로([릴리스와 트래커](roadmap.ko.md#릴리스와-트래커)), 그 누름만 게시하고 타이머도, 체인의 단계도, 에이전트도 게시하지 않습니다. 대화 상자는 사람의 `gh`로 릴리스를 다시 읽고, 릴리스 태그에서 저장소의 git 기록으로 노트를 짓습니다. 그 태그 앞의 가장 새 릴리스 태그 이후 커밋들이 더한 changelog 조각을 더한 차례대로 넣고, settle이 태그 전에 조각을 지우므로 조각마다 그 커밋들 가운데 그것을 가진 가장 새 커밋에서 읽으며, 조각마다 그것을 더한 PR의 번호 아래에 둡니다. 클론에 그 태그가 없으면 데몬은 저장소를 가리키는 원격에서 그 태그 하나만 가져옵니다. 대화 상자는 노트의 범위가 어느 태그 다음에서 시작하는지와 노트가 몇 개 PR의 조각을 담는지 말하고, 사람은 누르기 전에 노트를 고칠 수 있습니다. 초안이 GitHub에서 쓴 노트를 이미 가지고 있으면 입력 칸은 그 노트로 열리고, 입력 칸 위의 문장은 그 노트가 지은 노트 대신 놓였다고 말하거나, Owlery가 노트를 짓지 못했으면 짓지 못한 까닭을 말합니다. 대화 상자는 그 노트 하나를 릴리스에 대한 자기 읽기로 열릴 때와 "Publish"를 누를 때 다시 읽고, 대화 상자가 열린 뒤 GitHub의 노트가 바뀌었으면 "Publish"는 아무것도 게시하지 않고 대화 상자가 그렇다고 말하므로, 누름이 GitHub에서 쓴 노트를 모르는 새 바꾸는 일은 없습니다. 작업함의 초안 읽기는 노트를 읽지 않습니다. 상자 "Mark as the latest release"는 prerelease가 아닌 게시된 릴리스 가운데 더 높은 버전이 있지 않으면 체크된 채로 시작합니다. GitHub가 latest로 표시한 릴리스가 릴리스 페이지와 설치된 앱에 제안되는 것이기 때문이고, GitHub는 prerelease를 latest로 표시하지 않으므로 prerelease에서는 체크되지 않은 채로 남습니다. 누르면 릴리스를 다시 읽어 GitHub가 아직 초안으로 가진 릴리스만 게시하고, 그 뒤 곧바로 저장소의 초안을 읽으므로, GitHub가 그 릴리스를 게시된 것으로 읽으면 행이 사라집니다. GitHub가 거절하거나 그 사이에 초안이 게시되거나 지워졌으면 대화 상자가 그렇다고 말하고 노트를 그대로 둡니다. 대화 상자 "Open a release"에서 빌드가 초안으로 기다리는 닫힌 릴리스의 행도 같은 "Publish…"를 내놓고, 누르면 그 대화 상자를 닫고 이 대화 상자를 그 초안에 엽니다.
check: apps/desktop/test/release-note.test.ts apps/desktop/test/daemon-publish-draft.test.ts apps/desktop/test/view-publish-draft.test.ts apps/desktop/test/publish-draft-view.test.ts

**서명된 Owlery가 업데이트를 받는 저장소의 초안이 창에서든 GitHub에서든 게시된 것을 데몬이 읽으면, 창은 설치된 서명된 앱들이 그 버전을 제안받는지를 한 번 말합니다.** 서명된 앱은 GitHub가 latest로 표시한 릴리스를 제안받고, 그 릴리스가 업데이트 파일을 가질 때만 그렇습니다([플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)). 그래서 알림은 설치된 서명된 앱들이 그 버전을 제안받는다고 말하거나, GitHub의 latest 릴리스가 다른 것이어서 또는 그 릴리스에 업데이트 파일이 없어서 제안받지 않는다고 말합니다. 데몬은 앞선 읽기가 가졌던 초안을 다음 읽기가 게시된 것으로 찾을 때 게시를 알아보므로, 데몬이 뜨기 전에 한 게시는 말하지 않고, 알림 뒤에 붙은 창은 그것으로 알림을 띄우지 않습니다. 다른 저장소의 게시는 어떤 설치된 Owlery에도 제안되지 않으므로 알림을 띄우지 않습니다.
check: apps/desktop/test/release-offer.test.ts apps/desktop/test/daemon-drafts.test.ts apps/desktop/test/view-notifications.test.ts

**작업함은 두 브랜치 이상의 전체 검사가 이 컴퓨터에서 실패시킨 테스트를 초안 묶음 앞의 묶음 "Failing on this machine"에 보이고, 행마다 Owlery가 그 테스트에 대해 제안하는 이슈를 내놓습니다.** 릴리스 0.10.4에서 작업 일곱 개의 전체 검사가 모두 주인의 Mac에서 `apps/desktop/test/daemon-files-starts.test.ts`의 테스트 하나를 실패시켰고, 작업마다 같은 우회 방법을 손으로 적었습니다(#1566). 릴리스 0.11.0에서는 #1140과 #1477의 전체 검사가 변경이 건드리지 않은 빌드한 앱 파일을 실패시켰습니다(#1587). 데몬은 저장소마다 공유 git 폴더의 `owlery-run-failures` 폴더에 테스트 묶음이 남긴 실패한 실행의 기록을 읽습니다([docs/testing.ko.md *작업 하나가 거치는 실행*](testing.ko.md#작업-하나가-거치는-실행)). 전체 검사가 브랜치 위에서 돌렸고 실패한 실행의 기록을, 그 기록이 짚은 테스트마다 한 번, 테스트 밖에서 실패했다고 짚은 파일마다 한 번 셉니다. 그런 실행이 두 브랜치 이상에서 실패시킨 테스트를 보이고, 한 브랜치의 여러 커밋에서 돈 실행은 한 번으로 셉니다. 데몬은 창이 연결될 때, 새로 고칠 때, 저장소가 더해질 때 읽고, 창이 연결된 동안에는 그 폴더에 기록이 쓰일 때마다 읽습니다. 읽은 것은 메모리에만 둡니다. 묶음은 아무 상태도 고르지 않고 검색에 아무것도 치지 않았을 때 서고, 행마다 테스트, 그 파일, 저장소, 가장 최근 실패의 나이, 브랜치마다의 이름, 가장 최근 메시지의 첫 줄을 적습니다. "Copy issue"는 이슈의 제목과 본문을 클립보드에 넣습니다. 본문은 테스트와 그 파일, 브랜치마다 가장 최근에 실패한 실행의 커밋과 시각, 사람의 홈 폴더를 `~`로 적은 가장 최근 메시지의 첫 줄, 그리고 테스트를 실패시키는 원인을 Owlery가 읽지 않았다는 문장을 담습니다. Owlery는 이슈를 올리지 않습니다. 이 테스트는 작업함의 어느 문장에도, 종에도, 요약에도 세지 않고, 알림을 띄우지 않으며, 기록 목록에도 오르지 않습니다. 컴퓨터 탓인지, 부하 탓인지, 작업의 변경 탓인지는 사람이 판단할 일이기 때문입니다. 앞선 빌드가 쓴 기록은 브랜치도 전체 검사 여부도 적지 않으므로 어느 테스트에도 세지 않습니다.
check: apps/desktop/test/kept-runs.test.ts apps/desktop/test/failing-cases.test.ts apps/desktop/test/daemon-failing-cases.test.ts apps/desktop/test/view-failing-cases.test.ts apps/desktop/test/failing-case-issue.test.ts apps/desktop/test/failing-cases-view.test.ts

**사람은 저장소에 worktree 하나를 준비해 두게 할 수 있고, 그러면 "New work item" 양식으로 만든 작업은 설정이 끝난 채로 시작합니다.** 스위치는 저장소 설정에서 `.worktreesetup`이 담은 명령 옆에 있고, 그 명령만을 아무도 기다리지 않는 동안 컴퓨터의 가장 낮은 우선순위로 돌립니다. 준비해 둔 worktree를 가져간 작업은 줄에 설정을 보이지 않고, 작업의 보기는 설정이 미리 돌았다고 말합니다. 기준이 움직였거나, 설정 파일이나 복사할 경로가 바뀌었거나, 준비해 둔 worktree가 아직 준비되지 않았으면, 생성은 전처럼 설정을 돌립니다. 준비해 둔 worktree는 늘 사람의 worktree 상한 하나와 디스크를 차지하며, 한도가 그것을 막으면 설정이 그렇게 말합니다.
check: apps/desktop/test/ready-worktree.test.ts

**PR에서 돌아온 것은 사람의 말로 고치고, 작업함은 돌아가는 길을 한 가지로 보입니다.** 작업의 PR에서 실패한 검사와 다른 사람이 거기 쓴 댓글은 각각 작업으로 돌아오고, 저절로 시작하는 것은 없습니다. 사람은 작업 화면에서 고칠 것을 고르고, 실패한 검사와 댓글을 함께 한 번 눌러 한 묶음으로 넘기며, crafter의 패스가 그 묶음을 닫습니다. Owlery의 체인이 작업을 돌리면, 넘기기가 돌아가는 길을 끝까지 돌립니다. 패스, 고친 것을 읽는 리뷰 한 회차, 전체 검사, 검수자, 그리고 새 head를 PR에 push하는 것입니다. 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면, 기기에서 도는 전체 검사 대신 그 검사가 push한 head에서 돕니다. 검사는 다시 돌리면 풀리는 까닭으로도 실패하고, 고칠 때마다 사람의 사용량이 들며, 댓글은 사람의 판단을 묻습니다. 그래서 어느 것이 돌아가는 길만큼 값어치가 있는지는 사람이 정합니다. 넘긴 때부터 검수가 다시 합격하고 검사가 통과할 때까지, 작업의 줄은 돌아가는 길이 지나는 어느 상태에서든 돌아온 것을 말합니다. 넘기기가 만든 효력 상실에는 알림이 오지 않고 요약 화면도 그것을 효력 상실로 세지 않으며, 돌아가는 길이 끝나면 돌아온 것을 말하는 알림 하나가 옵니다.
check: apps/desktop/test/came-back.test.ts apps/desktop/test/view-came-back.test.ts apps/desktop/test/view-notifications.test.ts apps/desktop/test/view-summary.test.ts apps/desktop/test/comment-batch.test.ts apps/desktop/test/daemon-line-comments.test.ts

## 검수

Owl Chain의 검수자는 리뷰 회차가 끝나고 전체 검사가 통과한 뒤에 일합니다. 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면 검수자는 회차가 끝나면 바로 일하고, Owlery는 PR의 head에서 그 검사가 통과한 뒤에만 합격한 head에서 머지합니다([docs/aicd.ko.md *검수와 그 검사*](aicd.ko.md#검수와-그-검사)). 모든 당사자의 주장을 이슈와 트리에 대조하고, 판정을 특정 커밋에 묶습니다. 검수의 기록은 그 결과를 아래 항목으로 보여 줍니다.

| 항목 | 뜻 |
|---|---|
| tree | 검수한 커밋과 브랜치 |
| base | 기준 브랜치의 커밋 |
| item | 작업 항목 |
| gate | 전체 검사가 기기에서 통과한 커밋. 기록에 그런 실행이 있을 때만 |
| test runner | PR의 head에서 전체 검사를 돌리는 GitHub 검사. 작업의 기준이 밝혔을 때만. 앱이 기준에서 읽으며 어느 기록에도 없음 |
| rounds | 리뷰 회차 수 |

앱은 이 검수를 세 자리에서 보여 줍니다.

1. **작업마다 승인 줄.** 작업 하나가 framer, crafter, proofer, 검수자를 거쳐 어디까지 왔는지를 작업 화면과 미리보기에서 보여 줍니다. 줄은 경로가 무엇이든 자리 넷을 그 순서로 모두 둡니다. 작업의 경로가 거치는 역할, 경로가 없는 작업에서는 Owl Chain 전체가 거치는 역할, 그리고 작업의 라우팅이 framer를 밝혔을 때의 framer는 경로 안에 있습니다. 경로가 빼는 역할은 건너뛴 역할이고, 무언가 그 역할을 말하기 전까지 그 자리는 자기 표시로 건너뛰었다고 말합니다. 그래서 끝난 작업이 끝나지 않은 것으로 읽히지 않습니다. 자리에는 표시와 역할 이름, 그리고 짧은 메모가 있습니다. 메모는 시작하지 않았는지, 건너뛰었는지, 일하는 중인지, 사람을 기다리는지, 어떻게 끝났는지를 말합니다. 이 줄은 작업의 기록, 체인의 상태, 그리고 체인 명령이 칸의 세션에 건넨 단계로 그리고, 훅은 읽지 않습니다. 기록에서는 설계가 있는지, 브랜치의 커밋, 기록된 리뷰 회차, 전체 검사의 마지막 실행, 검수자의 마지막 판정을 읽고, 체인에서는 지금 도는 단계와 실패한 단계를 읽습니다. 칸에서는 세션이 단계를 돌리므로, 역할의 자리는 체인 명령이 그 단계를 건넨 때부터 명령이 역할의 답을 기록하거나, 건넬 단계가 없다고 하거나, 칸이 닫히거나 그 프로세스가 끝날 때까지 일하는 중입니다. 기다리거나 실패한 자리는 줄 아래에 그 까닭을 말합니다. 작업 화면에서 시작한 자리는 누를 수 있는 단추입니다. 누르면 검수 시트가 앞에 오고, 그 자리의 역할이 돈 단계마다 시트에 표시됩니다.
check: apps/desktop/test/chain-records.test.ts apps/desktop/test/daemon-record-reads.test.ts apps/desktop/test/daemon-work-items-pane-stage.test.ts apps/desktop/test/view-approval-line.test.ts apps/desktop/test/view-inspection.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/approval-line.test.ts apps/desktop/test/inspection-sheet-view.test.ts
2. **PR의 검수.** [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 적은 상태 `cleared`가 서고, 그 밖의 것을 바꾼 브랜치 자신의 커밋을 리뷰 회차가 모두 읽었으면, 검수는 브랜치의 head 커밋에서 합격입니다. 검수 뒤에 들어와 마감 기록보다 많이 바꾼 브랜치 자신의 커밋은 검수의 효력을 잃게 합니다. 베이스를 머지한 커밋은 [Owlery가 읽는 세 상태](aicd.ko.md#owlery가-읽는-세-상태)가 말하는 대로 검수를 그대로 두거나 효력을 잃게 하고, 전체 검사는 [Owlery가 AICD를 돌리는 방식](aicd.ko.md#owlery가-aicd를-돌리는-방식)의 머지 행이 다시 받는다고 말하는 때에만 다시 받습니다. 작업의 줄은 검수가 합격했으면 불이 든 검수 표식을, 효력을 잃었으면 둘로 갈라진 표식을 보입니다. 작업 화면과 미리보기의 커밋 목록은 리뷰 회차마다 읽은 커밋, 전체 검사가 돈 커밋, 검수가 가리키는 커밋, 그리고 그 뒤에 마감 기록 말고 다른 것을 처음 바꾼 커밋, 곧 검수의 효력을 잃게 한 커밋에 표시를 붙입니다. 검수가 효력을 잃으면 그 줄은 사람을 기다리는 상태가 되고, 알림이 오고, 검수의 자리가 왜 효력을 잃었는지를 말합니다. PR에서 돌아온 것을 사람이 넘겨서 생긴 효력 상실에는 알림이 오지 않고, 줄이 돌아온 것을 말합니다([바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널](#바탕-작업함-owl-chain-검수-시트-그리고-불러-쓰는-터미널)). 작업 화면 아래쪽의 검수의 자리가 돌아가는 길을 내놓습니다. 검수가 효력을 잃었거나 브랜치의 가장 새 판정이 `withheld`나 `undecided`이면 "New inspection"을 내놓고, 브랜치에 판정이 하나도 없고 그 PR이 열려 있으면, 이를테면 hotfix 브랜치에서는, "First inspection"을 내놓습니다. PR이 머지된 뒤에는 어느 것도 내놓지 않습니다. 누르면 데몬이 그 작업의 체인을 시작하고, 칸의 세션이 돌리는 체인도 같은 기록에서 같은 단계를 빚집니다. 곧 마지막 회차 뒤의 커밋을 놓고 리뷰 한 회차, 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝히지 않았으면 새 head에서 전체 검사, 그리고 검수자이고, 단계마다 프롬프트는 효력을 잃은 검수와, 그 효력을 잃게 한 커밋이나 베이스와 함께 효력을 잃은 경로를 밝힙니다. 그 커밋이 `Small change`의 셈으로 작으면 마지막 수정 단계가 늘 그렇듯 회차는 오지 않습니다. 다만 그 회차 뒤에 사람의 줄 코멘트 묶음이 있으면 회차가 옵니다. 체인이 시작할 수 없거나 내놓을 것이 없으면 누름은 거절되고, 까닭이 그 밑에 섭니다. PR에서는 `inspection` 검사가 같은 기록을 읽어 판정하고, 앱이 있든 없든 같습니다. 검수의 효력을 잃게 한 커밋이 올라가면 그 검사가 실패하고, 검사의 제목이 검수가 효력을 잃었다고 말합니다. Owlery가 합격시킨 검수 뒤에 들어온 것에 대해서는 앱과 검사가 같은 답을 내도록 맞춰져 있습니다. 다만 베이스 머지가 가져온 검사의 이름은 검사가 읽지 않습니다. Owlery의 실행이 쓰지 않은 기록, 곧 손이나 다른 도구로 쓴 기록에는 둘이 서로 다른 답을 낼 수 있습니다. Owlery가 합격으로 읽는 열린 PR의 head에서 그 검사를 실패로 읽으면 작업의 줄은 사람을 기다리며 "Check failed: inspection, though Owlery reads it cleared"라고 말합니다. 다만 열린 질문이나 도는 단계처럼 실패한 검사보다 앞서는 것이 줄의 상태를 정하면 줄은 그것을 말합니다. 창이 연결되어 있는 동안에는 Owlery가 검사의 실패를 읽을 때마다 같은 말을 하는 알림이 하나 오고, 알림을 끈 작업과 화면이 초점을 가진 창의 앞에 있는 작업에는 오지 않습니다. 창이 연결될 때 이미 있던 실패는 알리지 않고 줄이 말합니다. Owlery가 그 head에서 검수를 아직 합격으로 읽지 않았을 때, 이를테면 브랜치를 읽기 전에 알린 실패는 "Check failed: inspection"이라고 말하고 다시 알리지 않으며, 나머지는 줄이 말합니다.
check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/view-inspection.test.ts apps/desktop/test/view-line.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/view-approval-line.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/approval-line.test.ts apps/desktop/test/new-inspection.test.ts apps/desktop/test/daemon-new-inspection.test.ts apps/desktop/test/new-inspection-view.test.ts apps/desktop/test/inspection-apart.test.ts
3. **검수 시트.** 리뷰가 잡아서 PR 전에 고친 결함과 단계별 비용을 나란히 보여 줍니다. 검수가 제값을 하는지를 사용자 자신의 수치로 보여 주는 자리입니다. 검수에 합격한 작업을 열면 검수 시트가 먼저 보입니다. 시트에는 검수 기록이 있고, 그 아래에 리뷰 회차마다 지적이 파일과 줄, 그 지적을 고친 커밋과 함께 놓이며, 회차 옆에는 그 회차를 위해 돈 단계들이 비용, 토큰, 걸린 시간과 함께 놓입니다. 잡아서 고친 결함은 고쳤다고 닫힌 지적 가운데 뒤 회차가 다시 열지 않은 것입니다. 아무것도 잡지 못한 회차는 그렇다고 말하고 그 비용을 함께 보입니다. 구독 로그인에서 나온 비용에는 "converted"라는 말이 붙고, 환산한 비용과 청구되는 비용은 서로 더하지 않습니다. 에이전트가 가격을 모르는 비용에는 "a guess"라는 말이 붙고, 합계는 그 가운데 얼마가 추정인지 말합니다. 멈춘 단계는 멈출 때까지 든 비용을, 그 자리를 이은 단계와 따로 보여 줍니다. 효력을 잃은 검수의 시트는 그대로 남고, 검수의 효력을 잃게 한 커밋이 있으면 그 커밋을 말합니다. 새 검수가 합격하면 시트는 그 기록 위에 앞서 합격했던 검수를 하나하나 그 커밋과 함께, 그 효력을 잃게 한 커밋이 있으면 그 커밋과 거기서부터 돈 단계의 비용도 함께 보이고, 그 돌아가는 길에서 PR에서 돌아와 넘겨진 실패한 검사와 댓글을 하나하나 그것을 고친 커밋이나 crafter의 답과 함께 보입니다. 그 커밋에 손으로 한 커밋처럼 routing trailer가 없으면, 시트는 그 커밋이 체인 밖에서 만들어졌다고 말합니다. 아직 검수가 없는 작업은 지금까지의 회차와 비용을 보입니다. 단계마다 그 단계가 읽은 커밋, 그 단계를 돌린 세션과 그 계정, 그 단계에 주어진 문서, 그리고 작업 디렉터리에 남긴 기록이 함께 놓입니다. 기록은 설계, 단계(phase) 기록, 회차 기록, 전체 검사 기록, 검수 가운데 하나입니다. 누르면 브랜치의 head 커밋에 담긴 그 기록을 보여 줍니다. 데몬 밖에서 돈 단계는 기록만으로 놓입니다. 체인의 단계가 데몬 밖에서, 곧 칸의 세션이나 다른 도구에서 돌았으면 시트는 그렇다고 말하고 그 단계의 비용을 보이지 않습니다. Owlery가 읽은 비용이 없기 때문입니다. PR 본문은 같은 지적과 같은 합계를 따로 둔 구역에 싣습니다.
check: apps/desktop/test/inspection-sheet.test.ts apps/desktop/test/inspection-sheet-records.test.ts apps/desktop/test/inspection-sheet-view.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-sections.test.ts

**작업의 PR은 작업 화면에서 합격한 head에서만, 또는 hotfix 브랜치에서 엽니다.** 작업에 브랜치가 있고 열려 있거나 머지된 PR이 없으면, 작업 화면의 PR 자리가 "Open pull request"를 내놓습니다. 다만 합격한 head에서 체인이 PR 단계가 실패한 곳에서 멈췄으면, 그 자리는 대신 "Retry pull request"를 내놓고, 이 누름은 체인의 그 단계를 다시 돌립니다([docs/architecture.ko.md *순서는 코드가, 판단은 orchestrator가*](architecture.ko.md#순서는-코드가-판단은-orchestrator가)). 합격한 head에서 누르면 그 커밋을 푸시하고, 체인의 PR 단계가 보내는 것과 같은 본문으로 사람의 `gh`를 통해 PR을 엽니다. 그래서 검사 `inspection`은 그 PR에도 같은 판정을 냅니다. head가 합격하지 않았으면 누름은 아무것도 열지 않고 까닭을 말하며, 합격한 검수로 돌아가는 길을 그 옆에 내놓습니다. 이름이 저장소의 hotfix 접두사로 시작하는 브랜치에서는 누름이 합격한 검수 없이 PR을 열고 접두사 때문이라고 말합니다. 접두사는 `agentory/config.json`이 다른 것을 정하지 않으면 `hotfix/`입니다. 작업 화면과 "Records and check" 대화 상자는 그 저장소에서 이렇게 열린 PR이 몇 개인지 보입니다. 그 뒤로 PR은 작업과 함께 있습니다. 작업의 줄이 그것을 보이고, 작업 화면은 GitHub이 알리는 대로 그 검사들을 늘어놓습니다.
check: apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pull-request-offer.test.ts apps/desktop/test/open-pull-request-view.test.ts

**사람은 작업 화면에서 작업의 열린 PR을, 그 head에서 검수가 합격해 있는 동안이나 hotfix 브랜치에서 머지합니다.** PR이 열려 있으면 작업 화면의 PR 자리가 "Merge"를 내놓습니다. PR이 draft이거나 head에 합격한 검수가 없으면 단추는 눌리지 않고 그 밑에 까닭이 서며, 검수가 효력을 잃었으면 그 효력을 잃게 한 커밋을 밝히고, 합격한 검수로 돌아가는 길이 그 옆에 섭니다. 합격한 head에서도 네 경우에는 단추가 눌리지 않고 그 밑에 까닭이 섭니다. 첫째는 [docs/aicd.ko.md *모든 워크플로에 성립하는 것*](aicd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건 가운데 작업의 체인에 대한 조건에 누름이 거절당할 때로, 작업의 PR 단계가 멈춘 곳에서는 그 위의 "Retry pull request"가 그 단계를 다시 돌립니다. 둘째는 Owlery가 마지막으로 읽은 GitHub의 PR head가 PR이 보냈다고 저장한 커밋, 곧 Owlery가 PR 본문과 함께 마지막으로 보낸 커밋이 아닐 때입니다. 열려 있는 채로 Owlery가 찾은 PR은 Owlery가 head에 합격한 검수를 본문에 쓰기 전까지 그 커밋을 저장하지 않으므로, 본문이 그 검수를 담지 않습니다. 셋째는 Owlery가 마지막으로 읽은 브랜치의 head가 Owlery가 마지막으로 읽은 GitHub의 PR head가 아닐 때로, 합격한 검수로 돌아간 뒤 아무것도 push하지 않았을 때가 그렇습니다. 이때 까닭은 두 head를 대고, 브랜치를 push하거나 GitHub의 head를 브랜치에 가져오라고 알립니다. 넷째는 작업의 기준이나 PR이 GitHub에서 머지될 기준이 테스트 전체를 돌리는 검사를 밝혔고([docs/aicd.ko.md *검수와 그 검사*](aicd.ko.md#검수와-그-검사)), Owlery가 마지막으로 읽었을 때 그 검사가 PR의 head에서 통과해 있지 않을 때입니다. 이때 까닭은 그 검사의 이름과 거기서의 상태를 댑니다. 이름이 저장소의 hotfix 접두사로 시작하는 브랜치에서는 합격한 검수 없이 머지하고, 접두사 때문이라고 말하며, 작업 화면과 "Records and check" 대화 상자는 그 저장소에서 이렇게 머지된 PR이 몇 개인지 보입니다. 이 브랜치에서도 브랜치의 head가 GitHub의 PR head가 아니면, 단추는 셋째 경우의 까닭을 밑에 두고 눌리지 않습니다. PR이 base와 충돌하거나, base의 규칙이 머지를 막거나, head가 base보다 뒤처졌다고 GitHub이 알리면 단추 옆의 문장이 그렇다고 말하고, 단추는 그대로 눌립니다. 거절하는 것은 GitHub이기 때문입니다. 합격한 head에서 Owlery가 `inspection` 검사를 실패로 읽어도 단추는 그대로 눌립니다. 머지는 사람 자신의 것이고, base의 규칙이 그 검사를 필수로 정했으면 GitHub이 거절하기 때문입니다. 이때 단추 옆의 문장은 그 검사와 GitHub이 그 실행에 준 제목을 말하고, 제목이 없으면 Owlery가 갖고 있지 않다고 말합니다. 누르면 브랜치의 head와 그 검수를 다시 읽고, GitHub의 PR head가 그 head일 때만 base에 걸린 GitHub의 규칙이 허락하는 방식([docs/aicd.ko.md *모든 워크플로에 성립하는 것*](aicd.ko.md#모든-워크플로에-성립하는-것) 7)으로 사람의 `gh`를 통해 머지하며, 그 head를 밝혀서 움직인 head는 GitHub이 거절하게 합니다. 합격한 head에서는 두 기준 가운데 어느 쪽이든 밝힌 검사가 있으면 그 검사가 거기서 통과했을 때만 머지합니다. 필수 검사나 충돌로 GitHub이 머지를 거절하면 단추 밑에 GitHub이 댄 까닭이 섭니다. PR이 머지되면 작업의 줄은 "Merged"라고 말하고, PR 자리는 보관 대화 상자를 여는 "Archive"를 내놓습니다. 이 머지는 사람 자신의 것이므로 routing의 머지도, 사람이 머지하는 브랜치도 이것을 막지 않으며, 다른 모든 사람을 위해 base를 지키는 것은 필수 검사 `inspection`이고, base가 `Test runner`로 검사를 밝혔으면 ruleset이 함께 필수로 정해야 하는 그 검사입니다.
check: apps/desktop/test/merge-offer.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/test-runner-press.test.ts apps/desktop/test/merge-pull-request-view.test.ts apps/desktop/test/view-records.test.ts apps/desktop/test/inspection-apart.test.ts

## 검수는 제품의 것이고, 어디서든 같은 모양으로 나옵니다

검수를 세 층으로 나눕니다. 판정하는 쪽은 바뀔 수 있어도, 기록과 표시는 제품이 정하고 어디서든 같게 둡니다.

| 층 | 무엇인가 | 누구의 것인가 |
|---|---|---|
| 판정하는 쪽 | 리뷰 회차와 검수자를 맡는 에이전트 | 역할의 정의는 제품의 것. 첫 버전의 실행본은 Owlery 역할 묶음을 실은 Claude이고, 같은 역할 정의를 옮기면 다른 모델로 바꿀 수 있음 |
| 검수 기록 | 어느 커밋을 어느 기준에 대해 판정했는지, 전체 검사가 통과한 커밋과 그 실행이 판정한 커밋에서도 성립하는지(기록에 그런 실행이 있을 때), 리뷰 회차 수, 판정. 그리고 누가(어느 모델, 어느 규칙 버전) 판정했는지 | 제품. 사용자의 저장소에 파일로 남음 |
| 표시 | 앱의 작업함과 검수 시트, PR 본문, GitHub의 검사 결과, 터미널, 휴대폰 | 제품. 모두 같은 기록을 읽음. 검수 시트와 PR 본문은 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면 그 이름도 댐 |

이렇게 나눌 수 있는 근거는 Owlery의 기록에 있습니다. 판정의 결과는 `inspection.md` 안의 `aicd` 블록(검수한 커밋과 판정)이라는 평범한 텍스트이고, PR에서 그것을 확인하는 `chain_check`는 Python 스크립트입니다. 어느 쪽도 Claude가 있어야 돌지 않습니다. Claude에 묶인 것은 판정하는 쪽, 곧 에이전트 정의뿐입니다.

두 가지는 판정하는 쪽이 바뀌어도 지킵니다.

- **만든 쪽은 자기 작업을 합격시키지 못합니다.** AICD의 *Zero Self-Approval*입니다. 여기서 쪽은 모델이 아니라 세션을 말합니다. 검수 기록에 만든 세션과 검수한 세션을 함께 적고, 둘이 같으면 검수가 아닙니다. 판정하는 세션은 만든 세션의 대화를 하나도 갖지 않고 파일만 읽으므로, 다른 Claude 세션이 만든 것을 Claude 세션이 판정할 수 있습니다. 판정하는 쪽이 만든 쪽과 다른 모델에서 돌면, 다른 회사의 모델이든 같은 회사의 다른 모델이든 모델까지 갈라집니다. 그러면 둘이 같은 결함을 함께 놓칠 가능성이 줄고, 검수 기록에 그것도 남습니다.
- **누가 검수했는지와 무엇이 검수를 냈는지가 검수에 보입니다.** 검수하는 모델이 여럿이 되고 사람이 워크플로를 짤 수 있게 되면 검수의 무게도 달라지므로, 보는 사람이 그것을 알아야 합니다. 판정 블록은 모델, 워크플로, 검수자 모듈을 밝힙니다.

앱에는 테마가 있고, 테마는 색, 글꼴, 질감, 검수 표식에 드는 빛, 그리고 가장자리와 괘선과 표시의 형태를 바꿉니다. 어느 테마도 배치, 문구, 표식의 그림, 밀랍의 붉은색을 바꾸지 않으며, 모든 테마에서 붉은색은 검수 표식에만 씁니다. 단추와 표시와 실패는 다른 색을 씁니다. 창의 테마는 셋입니다. 처음 실행할 때 여는 Night watch, 그리고 Register와 Desk입니다. 테마마다 어두운 모양과 밝은 모양이 있고, 사람은 하나를 고르거나 시스템의 모양이 고르게 둡니다. 테마 하나하나는 [docs/design.ko.md](design.ko.md)가 정합니다.
check: apps/desktop/test/themes.test.ts apps/desktop/test/appearance.test.ts

## 파일 탐색기와 편집기

사람이 검수 시트만 보고 머지를 판단하기 어려울 때가 있습니다. 리뷰가 짚은 줄이 실제로 어떻게 생겼는지 봐야 할 때가 있고, 주석 한 줄이나 이름 하나, `.env` 파일의 값처럼 직접 고치는 편이 빠른 때도 있습니다. 그래서 앱은 파일을 보고 고치는 가벼운 편집기를 갖습니다.

- **작업마다 그 작업의 트리를 봅니다.** 작업은 각자 worktree(같은 저장소를 작업마다 따로 꺼내 둔 폴더)에서 돌므로, 탐색기도 고른 작업의 worktree를 보여 줍니다. 기준 브랜치에서 바뀐 파일에는 표시가 붙습니다.
- **검수 시트에서 바로 들어갑니다.** 리뷰가 짚은 지적을 누르면 그 파일의 그 줄이 열리고, 그 지적을 고친 커밋의 diff를 함께 볼 수 있습니다.
- **에이전트가 그 작업을 고치는 동안에는 편집을 막습니다.** 같은 파일을 사람과 에이전트가 동시에 고치면 어느 쪽 변경이 남을지 정할 수 없기 때문입니다. 작업이 사람의 답을 기다리거나 검수에 합격한 뒤에는 고칠 수 있습니다.
- **사람이 고친 것도 리뷰를 거쳐야 다시 검수에 합격합니다.** Owl Chain은 마지막 리뷰 회차 뒤의 변경을 어떤 회차도 읽지 않은 채로 두지 않습니다. 그래서 사람의 편집은 커밋이 되고, 검수 뒤의 편집은 그 커밋이 마감 기록보다 많이 바꿨으면 검수의 효력을 잃게 합니다. 검수의 자리는 그 자리에서 효력을 잃은 것을 보입니다. 검수의 자리와, 손으로 한 커밋 뒤에는 Changes 탭의 막대가 그 자리에서 새 검수를 내놓습니다. 누르면 데몬이 체인을 시작하고, 칸의 세션이 돌리는 체인도 같은 것을 가져옵니다. 곧 리뷰 한 회차와 검수자가 마지막 회차 뒤에 바뀐 것을 읽고, 그 프롬프트는 검수의 효력을 잃게 한 커밋을 밝힙니다. `Small change`의 셈으로 작은 변경은 회차 대신 검수자가 읽습니다.
- **`.env`처럼 git이 무시하는 파일은 커밋이 되지 않습니다.** 고쳐도 검수가 효력을 잃지 않고, 리뷰 회차도 돌지 않습니다. 새로 만든 worktree는 저장소가 `.worktreeinclude`에 적은, git이 무시하는 파일을 `.env`처럼 메인 체크아웃에서 복사해 받습니다. 저장소가 아무것도 적지 않았으면 새 worktree에는 `.env`가 따로 없어서, 사람이 맨 먼저 채우는 파일인 경우가 많습니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)).
- **앱 밖에서 고친 것은 트리를 지켜봐서 잡습니다.** 사람은 자기 편집기나 셸로도 파일을 고칠 수 있고, 앱은 그것을 막을 수 없습니다. Owl Chain의 단계가 그 작업을 고치는 동안 트리가 바뀌면, 데몬은 그 단계를 멈추고 사람에게 알립니다. 사람이 돌린 테스트는 전체 검사로 치지 않습니다. 테스트 결과 가운데 검수가 기대는 것은 저장소에 정해 둔 전체 검사 명령을 Owlery의 코드가 돌린 결과뿐입니다. 작업의 기준이 그 명령을 돌리는 GitHub 검사를 밝혔으면 검수는 어떤 테스트 결과에도 기대지 않고, Owlery가 합격한 head에서 하는 머지가 그 검사의 통과에 기댑니다.
- **고칠 것을 말로 맡길 수도 있습니다.** 줄을 골라 "여기를 이렇게 바꿔"라고 남기면, 앱은 그것을 리뷰 지적과 같은 모양으로 crafter에게 넘깁니다. 고친 뒤에는 고친 크기와 상관없이 리뷰 한 회차가 코멘트마다 그 닫힘과 함께 읽고, 새 검수를 받습니다. 사람이 직접 고치든 말로 맡기든 합격한 검수로 돌아오는 길은 같습니다.
- **큰 수정은 사용자의 편집기로 엽니다.** 언어 서버, 확장, 디버거가 필요한 일은 앱이 맡지 않습니다.

- **작업 항목의 화면은 바뀐 내용을 자기 탭에 보여 주고, 파일의 diff는 그 파일이 화면에 있거나 화면 가까이 있는 동안만 그립니다.** "Changes" 탭은 한 번에 한 가지를 보여 줍니다. 브랜치가 베이스 브랜치와 마지막으로 함께 가진 커밋 이후에 바꾼 파일, 스테이징된 변경, 스테이징되지 않은 변경과 추적되지 않는 파일, 화면의 커밋 목록에서 누른 커밋 하나, 또는 작업 항목의 터미널 하나에서 에이전트가 한 마지막 턴입니다. 데몬이 각각을 git에서 읽습니다. 마지막 턴은 턴이 시작할 때와 끝날 때 데몬이 쓰는 워크트리의 스냅숏 두 개 사이의 변경이고, 그 경계는 에이전트의 훅에서 읽으며 터미널이 출력한 것에서 읽지 않습니다. diff가 너무 커서 그릴 수 없는 파일은 그렇다고 말하고 사람의 편집기에서 열립니다. 이 탭은 어떤 파일도 바꾸지 않습니다.
check: apps/desktop/test/diff-view.test.ts apps/desktop/test/daemon-diffs.test.ts apps/desktop/test/diff-reads.test.ts apps/desktop/test/diff-request.test.ts

- **작업 항목의 변경은 그 Changes 탭에서 스테이징하고 커밋하고 푸시합니다.** 사람은 스테이징되지 않은 변경에서 파일 하나 전체나 헝크 하나를 스테이징하고, 스테이징된 변경에서 그것을 다시 내립니다. 포인터로도 키보드로도 합니다. 헝크는 git이 나눈 그대로이고 누르는 순간 다시 읽으므로, 보기가 읽은 뒤에 바뀐 파일은 거절합니다. 사람은 메시지를 써서 스테이징된 것을 자기 git 신원과 저장소의 훅으로 커밋하고, 브랜치를 그 PR이 가는 원격에, 그 원격이 브랜치를 두고 있는 이름으로 푸시합니다. 그래서 사람이 다른 이름으로 올린 브랜치는 그 PR이 선 자리에서 움직이고, 그 곁에 두 번째 브랜치가 생기지 않습니다. 강제로 푸시하는 일은 없습니다. 원격이 거절한 푸시는 git이 한 말을 그대로 보여 줍니다. 작업 항목의 체인이 돌거나, 그 세션이 일하거나, 터미널의 단계나 워크트리의 넓은 검사가 서 있는 동안에는 스테이징과 커밋을 이유와 함께 거절합니다. 무시 규칙이 이름 붙인 경로는 스테이징하지도 커밋하지도 푸시하지도 않고, 저장소가 일부러 커밋한다고 이름 붙이지 않은 `.env` 파일은 푸시하지 않습니다([기록은 저장소에 커밋합니다](architecture.ko.md#기록은-저장소에-커밋합니다)). 이렇게 만든 커밋도 다른 커밋처럼 마감 기록보다 많이 바꿨으면 통과한 검수를 실효시킵니다.
check: apps/desktop/test/daemon-hand-git.test.ts apps/desktop/test/index-acts.test.ts apps/desktop/test/hand-git-view.test.ts apps/desktop/test/daemon-hand-git-pane.test.ts apps/desktop/test/hand-git-act.test.ts

- **줄 댓글은 사람이 보낼 때까지 대기 중으로 남고, 보내면 crafter에게 한 묶음으로 갑니다.** Changes 탭에서 사람은 한 줄이나 여러 줄에 댓글을 남기고, 댓글을 고치거나 지우고, 작업 항목의 대기 중인 댓글을 모두 봅니다. 데몬이 댓글을 들고 있으므로 앱을 다시 시작해도, 데몬을 다시 시작해도 남습니다. 보내면 댓글들이 작업 항목의 기록에 지적 사항의 기록 하나로 쓰여 커밋되고, 작업 항목의 체인은 그 기록에 대한 crafter의 패스를 빚집니다. 데몬이 작업 항목의 체인을 돌리면 데몬이 그 패스를 돌리고, 그렇지 않으면 터미널의 체인이 다음 `owed`에서 돌리며, 사람의 터미널에는 아무것도 입력하지 않습니다. crafter는 각 댓글을 고치거나 이유와 함께 거절합니다. 작업 항목을 무엇이 바꾸는 동안과 워크트리에 커밋되지 않은 작업이 있는 동안에는 보내기를 이유와 함께 거절합니다. 경로에 공백, 콜론, `#`, 백틱이 있거나 경로가 `/`로 시작하는 파일에는 댓글을 남길 수 없습니다. 기록의 위치가 그 경로를 가리킬 수 없기 때문입니다.
check: apps/desktop/test/daemon-line-comments.test.ts apps/desktop/test/comment-stages.test.ts apps/desktop/test/line-comments-view.test.ts apps/desktop/test/line-comment-spans.test.ts apps/desktop/test/comment-send.test.ts

- **다른 사람이 작업의 PR에 쓴 것은 작업으로 돌아오고, 사람은 고른 댓글을 한 묶음으로 crafter에게 넘깁니다.** 다른 로그인이 쓴 리뷰, diff의 줄이나 파일에 단 댓글, 대화의 댓글은 작업 화면에 서고, 봇의 것은 따로 모이며, 줄에 단 댓글은 Changes 탭에서 그 줄을 엽니다. 무언가를 묻는 사람의 글은, 사람이 치워 두거나 넘길 때까지 줄을 기다리게 하고 누가 썼는지 말하며 알림이 옵니다. 넘기면 고른 댓글이 작업의 줄 댓글 한 묶음으로 쓰이고, crafter의 패스가 사람 자신의 댓글처럼 그것을 닫습니다. Owlery는 PR에 아무것도 쓰지 않습니다.
check: apps/desktop/test/daemon-pull-request-comments.test.ts apps/desktop/test/comment-batch.test.ts apps/desktop/test/view-pull-request-comments.test.ts apps/desktop/test/line-state.test.ts

- **작업 화면은 작업 트리의 파일을 따로 된 탭에 보여 주고, 파일 하나를 그 줄에서 엽니다. 작업을 바꾸는 것이 없는 동안 사람은 그 파일을 거기서 고치고, 무엇이 작업을 바꾸는 동안에는 읽기만 합니다.** 탭 "Files"는 작업 트리의 맨 위 폴더를 나열하고, 데몬은 사람이 폴더를 열 때 그 폴더의 항목을 git과 디스크에서 읽습니다. 그래서 창은 열린 폴더만 붙듭니다. 브랜치가 기준 브랜치와 마지막으로 함께 가진 커밋과 달라진 파일과 폴더에는 표시가 붙고, 커밋된 것, 스테이징된 것, 스테이징되지 않은 것, 추적되지 않은 것을 모두 셉니다. 파일에는 더해졌는지, 바뀌었는지, 지워졌는지가 표시되고, 폴더에는 그런 파일을 담고 있다는 표시가 붙습니다. `.env`처럼 git이 무시하는 파일과 폴더는 자기 잉크로 나열되고, 무시되는 폴더와 작업 트리 안의 저장소는 열리지 않습니다. 파일은 트리에서, 오른쪽 단의 바뀐 파일에 있는 "Open file"에서, Changes 탭의 파일에 있는 "Open file"에서 사람이 선택한 줄로, 그리고 지적 사항의 파일에 있는 "Open file"에서 그 지적의 줄로 열립니다. 탭은 작업 트리에 있는 그대로의 파일을 그리고, 파일을 연 곳의 커밋, 인덱스, 스냅숏과 그 파일이 다르면 그렇다고 말하고, 데몬의 한도를 넘는 파일을 어떤 줄에서 열었으면 비교하지 않았으니 그 줄이 지금은 다른 곳에 있을 수 있다고 말합니다. 바이너리 파일, 링크, 데몬의 한도인 2 MiB를 넘는 파일은 이름만 말하고 그리지 않으며, 너무 큰 파일은 사람이 쓰는 편집기로 열 수 있게 합니다. 탭은 작업 항목의 헤드나 변경이 움직이거나 그 작업의 터미널 칸이 상태를 바꿀 때, 그리고 "Refresh"를 누를 때 다시 읽습니다. 폴더나 파일을 읽지 못했다면, 작업 트리의 폴더가 돌아왔을 때처럼 작업을 붙드는 까닭이 그 뒤로 바뀌었을 때 읽지 못한 것만 다시 읽습니다. 다른 부분이 앞에 오면 사람이 고치고 저장하지 않은 파일의 글 말고는 아무것도 붙들지 않습니다.
check: apps/desktop/test/files-view.test.ts apps/desktop/test/file-reads.test.ts apps/desktop/test/daemon-diffs.test.ts apps/desktop/test/view-files.test.ts

- **작업 항목을 바꾸는 것이 없는 동안 사람은 Files 탭에서 파일을 고치고 저장하며, 추적되는 파일의 저장은 손으로 만든 커밋입니다.** 작업 항목의 체인이 돌거나, 그 세션이 일하거나, 터미널 칸의 단계나 작업 트리의 넓은 검사가 서 있는 동안 파일은 읽기 전용으로 그려지고, 파일의 머리가 그 까닭을 말합니다. 파일이 열려 있을 때 그중 하나가 시작되면 파일은 그 자리에서 읽기 전용이 되고, 저장하지 않은 글은 그대로 남습니다. 작업 트리의 폴더가 없는 동안에도 같습니다. 다만 브랜치의 헤드가 움직였거나 사람이 파일을 열어서 저장하지 않은 글이 없는 파일을 그동안 읽게 되면, 나중에 다시 읽혀 그려질 때까지 읽지 못한 까닭이 그 자리에 나옵니다. 키보드가 글에 있었다면 어느 쪽이든 그 키보드를 빼앗지 않으므로, 그사이 사람이 키보드를 옮기지 않았다면 파일을 다시 고칠 수 있게 되었을 때 글에 이어서 칠 수 있습니다. 저장은 작업 트리의 차례에서 파일을 씁니다. 그 차례에서 데몬은 작업 항목을 붙드는 것이 없는지, 그리고 디스크가 고치기 시작한 때의 글을 아직 담고 있는지를 다시 읽고, 그렇지 않으면 아무것도 쓰지 않고 거절합니다. 고치기 전에 브랜치의 헤드, 인덱스, 디스크가 그 파일을 똑같이 담고 있었고 무시 규칙이 그 파일을 가리키지 않으면, 저장은 그 경로 하나를 사람이 쓴 메시지, 사람의 git 신원, 저장소의 훅으로 커밋하고 트레일러를 붙이지 않습니다. 그래서 그 커밋은 사람이 고친 것만 담습니다. 그 커밋은 다른 커밋과 마찬가지로 마감 기록보다 많이 바꿨으면 통과된 검수를 무효로 만들고, 그때 파일의 머리가 새 검수를 내놓습니다. `.env`처럼 무시 규칙이 가리키는 파일은 쓰기만 하고 커밋하지 않으며, 그 저장은 아무것도 무효로 만들지 않습니다. 고치기 전에 커밋되지 않은 변경을 담고 있던 파일과 추적되지 않는 파일은 쓰기만 하고 Changes 탭에서 커밋하도록 남기며, 그 변경이 커밋되거나 지워질 때까지 체인과 넓은 검사는 그 작업 트리를 거절합니다. 검수를 읽을 때 변경으로 세지 않는 작업 항목의 마감 기록은 창에서 저장하지 않습니다. 바이트가 UTF-8이 아니거나 줄바꿈이 섞인 파일은 읽기 전용이고, 저장은 파일의 줄바꿈, 마지막 줄의 끝, 바이트 순서 표시, 모드를 그대로 둡니다. 한글 음절을 조합하는 중에 저장하면 그 음절까지 담은 글이 저장됩니다. 저장하지 않은 글은 화면의 다른 부분이 앞에 있는 동안 남아 있고, 데몬도 그 글을 보관합니다. 창은 사람이 치는 동안 그 글을 데몬에 넘깁니다. 페이지를 다시 불러오거나 앱을 끝내거나 데몬을 다시 시작한 뒤에는 탭 "Files"에 저장하지 않았다는 표시가 다시 서고, 파일은 그 글을 담은 채 저장하지 않은 상태로 열립니다. 그래서 그런 끝이 잃는 것은 많아야 예고 없이 끝나기 직전에 친 글입니다. 사람이 창에서 고른 끝, 곧 "Restart Daemon…", "Quit Owlery Completely…", 업데이트로 다시 시작하기는 먼저 그 글을 넘깁니다. 디스크가 고치기 시작한 때의 글을 더는 담고 있지 않으면 머리가 파일이 디스크에서 바뀌었다고 말하고, 고친 것을 버릴 길을 내놓습니다. 고친 것은 사람이 저장하거나 버리거나 파일이 담은 글로 되돌릴 때, 그리고 작업 항목을 보관하거나 삭제할 때 함께 사라집니다. 데몬이 보관한 글이 파일이 담은 글과 같으면 Files 탭이 그것을 되찾을 때 사라집니다. 저장하지 않았다는 표시는 그 각각의 순간에 탭 "Files"에서 사라지고, 데몬이 다음 목록을 보낼 때까지 남지 않습니다.
check: apps/desktop/test/hand-save.test.ts apps/desktop/test/daemon-hand-save.test.ts apps/desktop/test/view-file-edit.test.ts apps/desktop/test/file-edit.test.ts apps/desktop/test/view-unsaved-edits.test.ts apps/desktop/test/unsaved-edit-kept.test.ts
- **워크플로 파일과 검수자 모듈은 Files 탭에서 열리고, 저장하기 전에 읽는 쪽의 거절이 그 자리에 보입니다.** 워크트리의 `agentory/workflows/<name>.json`이나 `agentory/inspectors/<name>.json` 파일이고 `<name>`이 소문자와 숫자로 된 부분을 하이픈 하나씩으로 이은 이름이면, 데몬은 탭이 그린 글을 저장했든 아니든 읽습니다. 단계가 시작할 때 커밋된 파일을 읽는 바로 그 코드로 읽고, 그 파일 옆의 것은 브랜치의 head 커밋이 가진 대로 읽습니다. 파일의 머리는 읽는 쪽의 문장을 그대로 말합니다. 그 글이 커밋된 뒤 단계가 시작하다가 이 파일에서 멈추면 하는 말과 같은 문장이고, 다른 점은 하나입니다. 검수자 모듈 자신의 파일은 Owl Chain의 skeleton으로 읽으므로, 다른 skeleton을 쓰는 워크플로의 단계가 모듈의 역할을 거절할 때는 그 skeleton을 가리킵니다. 거절이 가리키는 키의 줄에는 표시가 서고, 글에 그 키가 없으면 글에 있는 가장 가까운 윗키의 줄에 서며, 워크플로가 가리키는 모듈이 거절되면 `inspector`의 줄에 섭니다. 읽는 쪽은 첫 거절에서 멈추므로 머리는 한 번에 하나를 말합니다. 그 밖의 거절은 머리에서만 말합니다. JSON이 아닌 글, 파일의 맨 위에서 난 거절, 글에 그 키도 윗키도 없는 거절, 이름이 `owl-chain`인 파일의 거절이 그렇습니다. 파일이 `./`로 여는 경로로 가리키는 자기 폴더의 문서나 정의는 브랜치의 head 커밋이 가진 대로 읽고, 그 커밋이 갖고 있지 않으면 거절됩니다. 단계는 커밋된 것을 읽기 때문입니다. 글이 바뀔 때와 브랜치의 머리가 움직일 때 다시 읽고, 읽지 못했다면 작업을 붙드는 까닭이 그 뒤로 바뀌었을 때에도 다시 읽습니다. 읽는 쪽의 거절은 저장을 막지 않습니다.
check: apps/desktop/test/workflow-draft.test.ts apps/desktop/test/daemon-workflow-drafts.test.ts apps/desktop/test/view-json-places.test.ts apps/desktop/test/view-workflow-edit.test.ts apps/desktop/test/workflow-edit.test.ts
- **단계의 provider와 모델, 그리고 워크플로가 가리키는 검수자 모듈은 손으로 치는 대신 파일 머리의 메뉴에서 고를 수 있습니다.** 메뉴에는 데몬이 아는 것이 섭니다. 저장소 자신의 파일의 단계가 가리킬 수 있는 provider와 모델이 서고, 모듈 자리에는 `owl-chain`과 브랜치의 head 커밋이 보통 파일로 가진 모듈 파일이 하나씩 섭니다. 고르면 그 값이 파일의 글에 한 번의 편집으로 쓰이고, 되돌리기가 그것을 물립니다. 그래서 저장이 쓰는 것은 여전히 글 하나뿐입니다. 파일에 적힌 값이 고를 수 있는 것 가운데 없으면 고를 수 없는 값이라는 말과 함께 메뉴에 서고, 길면 잘려 보이며, 사람이 고르기 전에는 어떤 메뉴도 그 값을 다시 쓰지 않습니다. 메뉴는 고쳐 쓸 값이 글에 있는 자리에만 서므로, 글이 JSON이 아닌 동안에는 하나도 서지 않습니다.
check: apps/desktop/test/workflow-draft.test.ts apps/desktop/test/view-json-places.test.ts apps/desktop/test/view-workflow-edit.test.ts apps/desktop/test/workflow-edit.test.ts
- **워크플로 파일이나 검수자 모듈의 머리는 저장이 어느 작업 항목을 바꾸는지 말합니다.** 작업 항목은 저마다 자기 브랜치의 head 커밋에서 워크플로와 모듈을 읽습니다([워크플로를 두는 곳과 나누는 법](aicd.ko.md#워크플로를-두는-곳과-나누는-법)). 그래서 커밋되는 저장은 그 저장을 한 작업 항목이 그 파일을 돌릴 때 그 작업 항목을 다음 단계부터 바꾸고, 다른 작업 항목은 그 커밋이 그 작업 항목의 브랜치에 닿기 전까지 바꾸지 않습니다. 추적하지 않는 파일의 저장처럼 아무것도 커밋하지 않는 저장은, 그 파일이 커밋되기 전까지 어떤 작업 항목도 바꾸지 않습니다. 데몬이 작업 항목의 브랜치를 읽고 나면, 머리는 이 가운데 어느 것인지 말하거나, 이 작업 항목이 어느 워크플로를 돌리는지 Owlery가 읽지 못한다고 말합니다. 저장소의 다른 작업 항목 가운데 자기 브랜치가 같은 이름의 워크플로나 모듈을 고르는 것의 이름을 대고, 이 작업 항목을 검수하는 모듈이면 브랜치의 커밋이 그 모듈을 바꿀 때 이 작업 항목의 전체 검사와 검수가 멈춘다는 것도 말합니다([모든 워크플로에 성립하는 것](aicd.ko.md#모든-워크플로에-성립하는-것) 1). 이름이 `owl-chain`인 파일에는 이런 말을 하지 않습니다. 그 파일을 돌리는 작업 항목이 없기 때문입니다. 작업 항목의 화면은 브랜치가 고른 워크플로를 그 선택이 읽힐 때, 그 워크플로가 가리키는 검수자 모듈을 모듈의 이름이 읽힐 때 사실 가운데 적고, 파일이 저장소 자신의 것이면 "Open file"을 붙입니다.
check: apps/desktop/test/view-workflow-edit.test.ts apps/desktop/test/view-facts.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/workflow-edit.test.ts

## 휴대폰: 같은 세션을 채팅 모양으로

책상에서는 에이전트의 CLI를 터미널에 띄워 일합니다. 휴대폰(첫 버전에서는 iPad·iPhone 앱, 안드로이드는 그다음)은 그 터미널 세션을 채팅 모양으로 보여 줍니다. 두 번째 세션이 아니라, 같은 세션을 두 모양으로 보는 것입니다. 휴대폰은 Owlery가 훅을 읽어 둔 에이전트마다 이렇게 하고(첫 버전에서는 Claude Code, 다른 에이전트는 그 훅을 확인한 뒤), 다른 세션은 그 터미널을 그대로 엽니다. 그 연결은 어느 에이전트 회사의 서버도 거치지 않습니다([architecture.ko.md](architecture.ko.md)의 「밖에서 붙기」).

| 휴대폰이 하는 일 | 방법 |
|---|---|
| 대화를 채팅으로 보기 | CLI의 훅을 기본으로, CLI가 디스크에 남기는 세션 기록을 보조로 읽습니다. 터미널 화면은 읽지 않습니다 |
| 권한 요청을 허용하거나 거절하기 | CLI의 권한 요청 훅이 휴대폰의 답을 기다렸다가 허용이나 거절을 돌려줍니다 |
| 답하기, 새 지시 | 데몬이 그 터미널에 입력으로 넣습니다. 터미널이 입력을 기다릴 때만 넣습니다 |
| 멈추기 | 데몬이 중단 키를 보냅니다 |
| 그 밖의 것 | 터미널 화면을 그대로 엽니다. 슬래시 메뉴, 모델 고르기처럼 CLI에만 있는 조작은 채팅으로 옮기지 않습니다 |

휴대폰은 작업함, 질문 묶음, 검수도 보여 줍니다. 모두 데스크톱과 같은 기록을 읽습니다. 각각을 어떻게 읽는지는 [architecture.ko.md](architecture.ko.md)의 「휴대폰: 터미널 세션을 채팅 모양으로」에 있습니다.

## 음성 입력 (첫 버전 다음)

음성 입력은 첫 버전 다음에 넣습니다. 말하는 쪽이 치는 쪽보다 빠른 자리에 둡니다.

- **질문 묶음에 답할 때.** 무엇보다 자리를 비운 채 휴대폰으로 답할 때입니다.
- **줄을 고른 뒤 지시할 때.** 편집기나 검수 시트에서 코드를 가리키고 무엇을 바꿀지 말하는 경우입니다.

말을 무엇으로 알아들을지는 「결정을 남겨 둔 것」에 있습니다.

## 성능에서의 차이

차이는 모두 한 구조에서 나옵니다. Owl Chain은 단계마다 결과를 파일(설계, 회차 기록, 검수)로 넘기고 그 단계의 에이전트를 끝냅니다. 대화 하나가 작업 하나를 끝까지 들고 가는 구조와 다른 점입니다.

아래는 모두 가설입니다. 이 가운데 둘째만 앱 자체에서 잰 수치가 있고, 그 숫자와 잰 날짜, 재는 방법은 `apps/desktop/measurements/memory.md`에 있습니다. 비교할 제품에서 같은 장면을 잰 값은 아직 없습니다. 나머지는 아직 재지 않았습니다.

| 가설 | 왜 그렇게 보는가 |
|---|---|
| Owl Chain이 쓰는 메모리가 열린 작업 수가 아니라, 지금 일하는 단계 수에 비례한다 | 끝난 단계의 Claude 프로세스는 살려 둘 이유가 없습니다. Claude 프로세스 하나는 345~679 MB를 씁니다(2026-11-17 측정) |
| 터미널 넷이 보이는 앱 자체는 같은 장면에서 비교할 만한 제품보다 메모리를 덜 쓴다 | 창 하나에 보이는 터미널만 그리면, Electron에서 WebGL 터미널 4개가 460~492 MB였습니다(2026-11-17 측정). 같은 장면에서 앱 자체는 약 500 MB였습니다(491.1~503.4 MB, 2026-11-19 측정). 이 수치는 한 장면을 잰 값이고, 기능의 상한이 아닙니다([메모리 설계](architecture.ko.md#메모리-설계)). 내장 브라우저는 두지 않습니다 |
| 에이전트마다 컨텍스트가 일정하다 | 각 단계는 앞 단계의 파일만 읽고 시작합니다. 확인 회차는 앞 회차의 세션을, 뒤따르는 검수는 가장 새 검수의 세션을 이어 시작할 수 있지만 컨텍스트가 한도 안일 때만 그러므로, 대화가 길어지며 컨텍스트가 쌓이지 않습니다 |
| 멈춘 작업을 거의 공짜로 재개한다 | 상태가 파일에 있으므로 다음 단계를 새로 띄우면 됩니다 |
| 같은 릴리스 안의 작업끼리 머지 충돌이 적다 | framer가 같은 릴리스의 다른 작업과 겹치는 곳을 판단하고, 어느 쪽이 먼저 머지할지를 설계에 적습니다 |

### 벤치마크 계획

같은 저장소의 이슈 10개를 단일 에이전트 방식의 도구와 Owlery에서 각각 처리하고, 아래를 잽니다.

- 최대 메모리(macOS phys_footprint 합계)
- 머지된 PR 하나당 토큰
- 턴마다의 지연
- 머지 충돌 수
- 처음부터 머지까지 걸린 시간

작업 하나에 단계를 네다섯 번 띄우므로, 토큰은 단일 에이전트보다 더 들 것 같습니다. 그래서 이 벤치마크는 비용과 함께 "리뷰가 PR 전에 잡은 결함"을 나란히 보여 줘야 합니다.

## 일부러 하지 않는 것

- 첫 버전에서 검수하는 쪽(리뷰 회차와 검수자)의 실행본은 Claude와 Owlery 역할 묶음만 씁니다. 세션의 터미널에서는 어느 에이전트의 CLI든 돌릴 수 있지만, 검수의 품질은 우리가 통제할 수 있는 쪽에 둡니다. 칸에서도 같습니다. 칸의 브랜치를 판정하는 역할은 그 칸의 Claude Code 세션이 Owlery의 묶음에서 띄운 서브에이전트이고, 다른 에이전트의 칸은 체인을 싣지 않습니다.
- 데스크톱에 채팅 화면을 두지 않고, 사람이 모는 에이전트를 SDK로 다루는 어댑터도 두지 않습니다. SDK 위에 만든 채팅 화면은 CLI 기능의 일부만 씁니다(슬래시 명령, 플러그인, 스킬, 새 기능이 늦거나 빠집니다). 그리고 화면에 보이는 것이 에이전트의 실제 동작을 한 번 해석한 것이 됩니다. 사람은 에이전트의 CLI에서 일하고, 세션을 채팅 모양으로 그리는 것은 휴대폰뿐입니다([휴대폰: 같은 세션을 채팅 모양으로](#휴대폰-같은-세션을-채팅-모양으로)).
- IDE, 칸반, 내장 브라우저를 만들지 않습니다. 파일을 보고 고치는 가벼운 편집기는 두지만, 언어 서버, 확장, 디버거는 넣지 않습니다([파일 탐색기와 편집기](#파일-탐색기와-편집기)).
- 팀 관리, 역할, 관리자 화면을 만들지 않습니다. 사람마다 자기 컴퓨터에서 Owlery를 돌리고, 계정 없이 로컬에서 동작합니다. 팀은 검수 기록이 이미 들어 있는 저장소와 PR로 일을 나눕니다.
- 첫 버전에는 안드로이드와 윈도우 앱을 넣지 않습니다. 둘 다 그 뒤에 더하고([플랫폼과 그 순서](architecture.ko.md#플랫폼과-그-순서)), 데몬의 프로토콜은 그들에게도 열어 둡니다.
- 클라우드 샌드박스를 직접 운영하지 않습니다.
- 기록을 커밋하지 않는 모드를 두지 않습니다. 검수의 근거가 커밋에 묶여야 약속이 서기 때문입니다. 그래서 작업 기록을 트리에 둘 수 없는 저장소는 대상이 아닙니다([architecture.ko.md](architecture.ko.md)의 기록은 저장소에 커밋합니다).
- PR이 열린 뒤에 도는 리뷰 봇을 만들지 않습니다. 그런 도구와 함께 쓸 수 있습니다.
- 처리량을 내세우는 문구("100x")를 쓰지 않습니다.
- **Owlery는 사람의 말 없이 그 사람의 결과물을 지우지 않습니다.** 목록에서 내보내는 길은 보관이고, 보관은 아무것도 잃지 않습니다. 디스크를 비우려고 작업의 폴더를 지우는 보관은 그 전에 바뀐 파일, 스테이징한 내용, 추적하지 않는 파일, git이 무시하는 파일과, 다른 브랜치나 원격이나 태그에 없는 커밋을 데몬의 실행 폴더에 간직합니다. 복원은 그 하나하나를 같은 경로에 보관 때 그대로 되돌리고 셋업을 다시 돌립니다. 빠지는 것은 대화 상자가 크기와 함께 이름으로 보여 주는 무시된 폴더뿐이고, 사람은 그 폴더를 하나씩 남길 수 있습니다. 폴더를 남기는 보관은 디스크에서 아무것도 바꾸지 않습니다. 삭제는 사람이 확인한 뒤에 작업의 worktree와, Owlery가 그 작업을 위해 만든 로컬 브랜치를 지웁니다. 보관이 작업의 폴더를 지웠다면, 삭제는 worktree 대신 보관이 데몬의 실행 폴더에 간직한 파일과 커밋을 지우고, 삭제 대화 상자는 worktree의 것을 보여 줄 때처럼 그 하나하나를 이름으로 보여 줍니다. Owlery가 머지를 되돌리면서 그 안에 쓰인 것을 남긴 사본도 삭제와 함께 지우고, 삭제 대화 상자는 사본에 담긴 글을 추적하지 않는 파일 가운데 이름으로 보여 줍니다. 데몬이 그 사본의 어떤 폴더를 읽지 못하면 거기 담긴 글 대신 그 폴더를 추적하지 않는 파일 가운데 하나로 세고, 삭제는 사본을 디스크에 그대로 둡니다. 사람이 작업을 만들 때 고른 브랜치와 worktree가 스스로 올라선 브랜치는 남고, 삭제 대화상자가 그렇게 말합니다. 다른 브랜치에 없는 커밋, 커밋하지 않은 변경, 추적하지 않는 파일, 그런 사본에 담긴 글을 잃게 될 때는, 대화 상자가 그것들을 이름으로 보여 주고 사람이 강제 삭제를 고른 뒤에만 지웁니다. 대화 상자는 종류마다 앞의 500개를 적고 나머지는 수로 셉니다. `.env`처럼 git이 무시하는 파일은 이름으로 보여 주고, 강제 삭제 없이 worktree와 함께 지웁니다. 저장소를 Owlery에서 뺄 때는 사람이 그 자리에서 고르지 않는 한 디스크에서 아무것도 지우지 않습니다. 한 선택은 작업의 worktree와 로컬 브랜치를 삭제처럼 지우고, 다른 선택은 저장소 폴더를 휴지통으로 옮깁니다. 원격의 브랜치는 어떤 경우에도 지우지 않습니다.
check: apps/desktop/test/daemon-work-items-archive.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/worktree-loss.test.ts apps/desktop/test/worktree-archive.test.ts apps/desktop/test/daemon-archive.test.ts apps/desktop/test/daemon-archive-panes.test.ts apps/desktop/test/daemon-work-items-archive-panes.test.ts apps/desktop/test/daemon-repositories-panes.test.ts apps/desktop/test/archive-delete.test.ts

## 첫 세션에서 사용자가 보는 것

1. 자기 저장소의 실제 이슈 하나를 고르면, 질문을 한꺼번에 받고 답합니다.
2. 그 뒤로는 사람 없이 진행됩니다. 리뷰 기록에 "구현이 놓치고 리뷰가 잡아 PR 전에 고친 결함"이 파일과 행 단위로 남습니다.
3. 검수자의 검수가 커밋 SHA와 함께 PR에 붙습니다.
4. 그 작업의 비용이 단계별로 나뉘어, 회차마다 잡은 결함과 나란히 보입니다.

에이전트를 직접 다루고 싶은 사용자는 Owl Chain을 쓰는 저장소에서 작업함으로부터 Claude Code 칸을 열고 평소처럼 일을 시킵니다. 칸의 세션이 그 브랜치를 Owl Chain으로 가져가고, 사용자는 2와 3을 봅니다. 4는 그 브랜치의 비용을 보이지 않습니다. Owlery는 칸에서 돈 단계의 비용을 읽지 않고, 검수 시트가 그렇다고 말합니다.

첫 작업에서 리뷰가 아무것도 잡지 못하면 증거가 약해집니다. 그래서 결함을 심어 둔 예제 저장소로 시작하는 길도 함께 둡니다.

## 검수가 보장하는 것과 보장하지 않는 것

신뢰를 내세우는 제품은 한 번의 실패에 크게 흔들립니다. 그래서 첫 릴리스 전에 검수의 범위를 문서로 적습니다.
- **어느 검수자 모듈 아래의 검수든 보장하는 것:** 작업을 하나도 만들지 않은 검수자가 이슈와 트리를 대조했다는 것. 그리고 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝히지 않았으면, 저장소가 전체 검사의 입력으로 밝힌 경로에서 트리가 검수한 커밋과 같은 커밋에서 전체 검사가 통과했다는 것. 모든 검수자 모듈은 전체 검사를 밝히고, 저장소가 직접 둔 모듈은 그 옆에 다른 검사를 더 밝힐 수 있습니다. Owlery는 그 검사를 모두 검수 앞에서 돌리되, 전체 검사는 기준이 그런 검사를 밝히지 않았을 때만 돌립니다. 하나라도 실패하면 검수는 돌지 않으며, 검수는 어느 검사가 돌았는지 밝힙니다([docs/aicd.ko.md](aicd.ko.md#owl-chain에만-있는-것)).
- **보장하지 않는 것:** 버그가 없다는 것, 그리고 프레임, 단계 기록, 회차 기록처럼 실행을 적기만 한 기록이 참이라는 것. 검수자는 그런 기록에서 만난 문장을 검수한 커밋이 부정하면 적어 두기만 하고, 그것으로 `withheld`를 내지 않습니다. 작업의 기준이 전체 검사를 돌리는 GitHub 검사를 밝혔으면 검수는 테스트 전체를 두고도 아무것도 보장하지 않습니다. 그것을 보장하는 것은 PR의 head에서 그 검사가 통과했다는 사실입니다. Owlery가 합격한 head에서 하는 머지는 모두 그 통과를 기다리고, GitHub 페이지에서 하는 머지는 기준의 규칙이 그 검사를 요구할 때만 기다립니다.

이 절의 정확한 문구는 아직 정하지 않았습니다.

## 결정을 남겨 둔 것

| 결정 | 선택지 | 판단 기준 |
|---|---|---|
| 첫 세션 | 사용자의 저장소 / 결함을 심은 예제 저장소 | "잡아낸 것"을 반드시 보여 줘야 하는가, 사용자 자신의 데이터라는 신뢰가 먼저인가 |
| 검수하는 쪽의 모델 | Claude만 / 다른 회사의 모델도 리뷰에 씀 | 다른 회사의 모델이 리뷰하면 독립성은 커집니다. 다른 모델에는 역할 정의를 그 런타임의 형식으로 옮긴 실행본이 필요합니다([architecture.ko.md](architecture.ko.md)의 Owlery가 출발한 곳) |
| 바깥에서 만든 브랜치의 기록 | 사람이 다룬 세션의 에이전트를 검수 기록에 적음 / 지금처럼 `the session`으로 적음 | 앞의 절반은 마일스톤 2에서 정했습니다. 검수 기록은 작업을 만든 세션 하나하나와 검수한 세션을 적고, 판정한 세션이 만든 세션 가운데 하나인 기록은 PR 검사가 거절합니다([기록은 저장소에 커밋합니다](architecture.ko.md#기록은-저장소에-커밋합니다)). 사람이 터미널 창에서 다룬 세션은 어느 에이전트가 돌았든 `the session`으로 적습니다. 그래서 Codex가 만든 브랜치는 Codex의 세션이 아니라 사람의 세션으로 기록됩니다. 남은 것은 그 세션의 에이전트를 기록에 적을지이고, 첫 버전 다음의 Codex 창에 필요합니다(이슈 #112) |
| PR 중심으로 넓히기 | 넓히지 않음 / 클라우드 에이전트가 연 PR도 검수함 | 사람이 읽어야 할 에이전트 PR이 가장 많이 쌓이는 자리입니다. 다만 "PR이 열린 뒤 도는 리뷰 봇을 만들지 않는다"는 결정과 부딪힙니다 |
| 다른 모델에게 판정을 열 조건 | 열지 않음 / 같은 판정 사례에서 Claude 판정자와 견줄 만한 결과를 낸 모델만 엶 | 검수의 무게가 검수자에 따라 갈리지 않는가. AgenticSeal 플러그인의 평가 사례로 잴 수 있음 |
| 사람이 직접 짠 워크플로와 검수자 모듈 | Owl Chain만 / 사람이 워크플로를 짜고 그 검수자 모듈을 등록할 수 있게 하고, 워크플로와 모듈을 검수에 밝힘 | 2026-11-27의 방향(이슈 #322)이 뒤의 것을 고릅니다. 사람은 워크플로를 짜고 그것이 끝에 다는 검수자 모듈을 등록하며, 검수는 둘을 밝혀 읽는 사람이 그 무게를 판단하게 하고, Owlery는 어떤 모듈이 좋은지 막아 서는 문을 두지 않습니다([docs/aicd.ko.md](aicd.ko.md#워크플로)). 남은 것은 누가 검수하든 검수의 무게가 같은지이고, 위 행과 같은 기준입니다. 사람이 자기 터미널 세션에서 쓰는 플러그인은 어느 쪽이든 그대로 동작합니다. Owlery의 묶음을 실은 Claude Code 칸에서는 묶음 옆에서 동작합니다. 묶음은 그 세션에만 실리고, Owlery는 사람의 파일을 하나도 쓰지 않기 때문입니다. 지금 역할 세션은 사용자 환경에서 떼어 띄웁니다([역할 세션은 사용자 환경에서 떼어 띄웁니다](architecture.ko.md#역할-세션은-사용자-환경에서-떼어-띄웁니다)) |
| 검수 기록에 서명 | 텍스트만 / 서명을 붙임(예: Sigstore, gitsign) | 지금의 `aicd` 블록은 누구나 손으로 쓸 수 있습니다. 서명은 "이 기록을 Owlery가 만들었다"는 것까지만 보증하고, 리뷰가 제대로 됐다는 것은 보증하지 않습니다 |
| 음성 입력의 음성 인식 | 기기 안에서 / 사용자가 고른 인식 서비스 | 한국어를 기기 안에서 쓸 만큼 알아듣는가. 음성을 바깥 서비스로 보내는 것은 계정 없이 로컬에서 동작한다는 원칙과 어긋나므로, 그쪽은 사용자의 선택으로 둡니다([음성 입력](#음성-입력-첫-버전-다음)) |