# Owlery의 AICD

*[English](./aicd.md) · 한국어*

**Owlery는 개발을 편하게 하는 도구이고, 그 기본 워크플로인 Owl Chain이 AICD, 곧 AI-Certified Development를 돌립니다. 그 방법은 [AICD 명세](https://github.com/MichaelYcJo/aicd-workflows/blob/main/spec/aicd.ko.md)가 정의합니다.** Owlery는 그것을 강제하지 않습니다. 사람은 작은 변경을 AICD의 일이 아님을 알고서 에이전트 하나에게 직접 맡길 수도 있습니다([docs/product.ko.md](product.ko.md#우리가-약속하는-것)). 명세는 방법의 원칙을 담습니다. Owlery는 그중 Owlery에 도움이 되는 것을 가져가고, 명세가 바뀌면 그 변경을 다른 원천과 같이 따져 볼 뿐 규칙으로 따르지는 않습니다. 이 문서는 Owlery가 AICD를 어떻게 돌리는지, 원칙마다 무엇을 가져오는지, Owlery 자신의 이름과 기록 형식, 그리고 데이터로서의 Owl Chain을 밝힙니다. Owlery는 AICD를 바탕으로 만든 또 하나의 제품인 AgenticSeal 플러그인에서 출발했고([Owlery가 출발한 곳](architecture.ko.md#owlery가-출발한-곳)), 플러그인도 명세도 Owlery를 정의하지 않습니다.

## Owlery가 AICD를 돌리는 방식

| 무엇 | Owlery의 선택 |
|---|---|
| harness | 데스크톱 앱의 데몬. 단계마다 자기 샌드박스 안의 역할 세션으로 띄웁니다. 그리고 Claude Code 세션이 Owl Chain을 싣는 창의 칸 |
| 참여자 | orchestrator, framer, crafter, proofer, 검수자(inspector). 역할 묶음에 tracer는 없습니다. orchestrator는 작업을 돌리는 세션이면서 역할 묶음의 에이전트이기도 하고, 데몬의 체인에서 질문과 `undecided` 판정을 판단합니다 |
| 실행이 끝나는 곳 | 경로의 목적지가 정하는 곳: 브랜치, PR, 또는 작업의 base로의 머지([작업의 경로](#작업의-경로)) |
| 최초 뒤에 생긴 질문 | 데몬이 코드와 정책으로 정하고, 그 결정을 `decisions.md`에 기록하고, 계속 갑니다. 사람은 무엇을 물었고 무엇을 골랐는지를 inbox에서 읽습니다. 처음의 묶음 뒤에는 어떤 질문도 작업을 멈추지 않습니다. orchestrator가 하나하나 정하며, 방식은 [순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)에 있습니다. 최초의 묶음은 이슈에서 맡긴 작업에 대해 앱의 질문 화면에서 묻고, 한 번 맡길 때 만든 작업들의 질문을 모두 담습니다([플러그인이 아니라서 달라지는 것](architecture.ko.md#플러그인이-아니라서-달라지는-것)). 칸에서는 `Automation`이 `yes`이면 질문의 기본값으로 가고 `frame/questions.md`에 적으며, `No default can be taken: `으로 시작하는 질문만 사람에게 갑니다(#363) |
| 누가 기록을 쓰고 순서를 지키는지 | Owlery의 코드가 커밋된 기록에서 합니다([모든 워크플로에 성립하는 것](#모든-워크플로에-성립하는-것)) |
| base 머지 | 무엇을 빚지는지는 머지 커밋에서, 그 해결이 바꾼 것으로 읽습니다. [Owlery가 읽는 세 상태](#owlery가-읽는-세-상태)가 해결을 읽는 대로입니다. 회차 뒤에 해결이 작업의 디렉터리 밖 경로를 바꾼 머지는 그 해결을 읽는 검증 회차를 빚지고, 검수한 커밋 뒤의 머지는 그 절이 말하는 대로 검수를 그대로 두거나 효력을 잃게 하며, 머지가 전체 검사의 입력에 드는 경로를 바꿨으면 머지한 head에서 전체 검사를 빚집니다 |
| `undecided` 판정에 누가 먼저 답하는지 | orchestrator 에이전트이고, 그 판단은 `decisions.md`에 커밋됩니다. 판정의 상한 뒤에 일어나는 일은 [순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)에 있습니다 |

## Owlery가 원칙마다 가져오는 것

| 원칙 | Owlery가 지키는 것과 그 자리 |
|---|---|
| 1. 질문은 작업을 붙잡지 않는다 | 처음의 묶음 뒤에는 어떤 결정도 작업을 멈추지 않습니다. orchestrator가 하나하나 정하고, 되돌리기 비싼 결정은 가장 되돌리기 쉬운 쪽으로 정해 `heavy:` 줄을 달며, 컴퓨터 밖으로 나가는 행동은 준비해서 사람의 몫인 `step:`으로 남기고 작업은 PR까지 계속 갑니다. [플러그인이 아니라서 달라지는 것](architecture.ko.md#플러그인이-아니라서-달라지는-것)의 *사람에게 묻기* 행, 그리고 나중의 답이 그 결정을 뒤집는 `decisions.md`([기록은 저장소에 커밋합니다](architecture.ko.md#기록은-저장소에-커밋합니다)) |
| 2. 만든 쪽은 합격시키지 않는다 | 아래 불변식 1 |
| 3. 독립된 AI들이 thread의 기록으로 소통한다 | 역할 세션은 사람의 설정, 훅, 서버 없이 시작하고([역할 세션은 사용자 환경에서 떼어 띄웁니다](architecture.ko.md#역할-세션은-사용자-환경에서-떼어-띄웁니다)), 데몬은 단계마다의 프롬프트를 커밋된 기록에서 씁니다 |
| 4. 검수는 커밋 하나의 것이다 | 아래 불변식 2 |
| 5. 정확한 것은 스크립트가 답한다 | Owlery의 코드가 전체 검사를 돌리고 그 종료 코드를 읽습니다. `executed`, `read`, `unverified` 표시는 역할 묶음의 proofer와 agent contract에 있고, 아직 어떤 코드도 그것을 읽지 않습니다(#367) |
| 6. 판단은 원천 문서에 기댄다 | `decisions.md`의 결정, 판단, 질문은 모두 `grounds:`를 가지고, 역할 묶음의 core가 그 규칙을 밝힙니다 |
| 7. 규칙은 판단을 위한 지침이다 | 역할 묶음의 core. 묶음의 어떤 문서도 순서를 다시 쓰지 않고, 순서는 코드가 지킵니다([순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)) |
| 8. 어느 쪽도 건너뛰지 못하는 연결이 있다 | 아래 불변식 1부터 7. 데몬의 체인에서는 하나하나를 코드가 지킵니다. 칸에서는 판단하는 역할을 사람의 설정이 묶고(#286), 합격한 검수에서만 PR을 연다는 것은 검사만 지킵니다(#369) |
| 9. 메커니즘은 비용에 비춰 남긴다 | 역할 묶음의 core, 그리고 작업의 비용을 그 회차들이 찾은 것 옆에 보여 주는 검수 시트([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)) |
| 10. 문서는 누가 여는지에 따라 자른다 | Owl Chain의 두 파일은 단계마다 띄울 때 싣는 문서를 밝힙니다([세션마다 싣는 것](architecture.ko.md#세션마다-싣는-것)) |
| 11. 기록은 임시이다 | settle. 사람은 Owlery의 settle 리더가 남기지 않는 작업 폴더를 창에서 지웁니다([기록은 저장소에 커밋합니다](architecture.ko.md#기록은-저장소에-커밋합니다)). Owlery의 settle은 아직 규칙 변경을 쓰지 않고 `gaps.md`의 줄도 읽지 않으며(#139), 이 저장소는 플러그인으로 settle합니다 |
check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/role-bundle-texts.test.ts

## 이름

방법의 이름은 명세의 것입니다([이름](https://github.com/MichaelYcJo/aicd-workflows/blob/main/spec/aicd.ko.md#7-이름)). 방법론은 2026-12-17까지 IADD라는 이름이었고(MichaelYcJo/aicd-workflows#19), 그 이름으로 쓴 기록과 커밋은 그 철자를 그대로 가지며, Owlery는 그것을 AICD의 철자 옆에서 읽습니다. 아래는 Owlery 자신의 이름입니다.

| 무엇 | 이름 |
|---|---|
| Owlery의 기본 워크플로 | 문장에서는 Owl Chain, 워크플로와 검수자 모듈의 이름으로는 `owl-chain` |
| 기록 폴더 | `agentory/`. *directory*와 *repository*처럼 지은 이름으로, 에이전트의 작업을 두는 곳 |
| PR 검사 | `inspection` |
| 앱 | 기본 워크플로가 AICD를 돌리는 개발 도구 Owlery |

앱의 이름은 Owlery로 둡니다. 소유자가 2026-11-28에 개념과 함께 정했습니다. AICD는 방법론이고 Owlery는 그것을 기본 워크플로로 돌리는 개발 도구이며, "owl"만으로는 W3C의 OWL, Odoo의 OWL, Owl Carousel과 겹칩니다([docs/name.ko.md](name.ko.md)).

## 기록

**Owlery가 남기는 저장소의 작업 기록은 `agentory/` 아래에 커밋되어 있습니다.** 이것은 Owlery 자신의 형식입니다. 데몬은 여기 적은 그대로 쓰고, 데몬과 PR 검사도 그대로 읽습니다. 다른 점은 [Owlery가 읽는 세 상태](#owlery가-읽는-세-상태)에 있습니다. AgenticSeal 플러그인이 0.40.0 전의 릴리스에서 `seal/` 아래에 쓴 형식의 기록은 마이그레이션만 읽고, 사람이 먼저 읽는 커밋 하나로 `agentory/`로 옮깁니다([기록은 저장소에 커밋합니다](architecture.ko.md#기록은-저장소에-커밋합니다)).

### 루트와 그 설정

- **`agentory/README.md`는 `# What AICD keeps in agentory/` 줄이나 `# What IADD keeps in agentory/` 줄로 시작합니다.** 두 줄 모두 표식입니다. Owlery는 설정이 새로 만드는 루트와 예전 형식에서 옮기는 루트에 방법론의 이름으로 쓴 AICD 줄을 쓰고, 이미 있는 루트는 고쳐 쓰지 않습니다. 데몬과 체인 명령, PR 검사는 두 줄 가운데 어느 것으로 시작하는 `README.md`든 루트의 것으로 읽고, 저마다 읽는 두 줄을 Owlery가 쓰는 줄과 따로 적습니다. 0.10.2보다 앞선 Owlery 릴리스의 검사는 IADD 줄만 받으므로, 설정이 루트를 새로 만들 때 Owlery 워크플로가 그런 릴리스에 고정되어 있으면 같은 커밋에서 그 워크플로를 옮깁니다. 자기 `agentory/`를 두면서 그 `README.md`가 두 줄 어느 것으로도 시작하지 않는 저장소는 설정에서 거절됩니다. 저장소를 연결하면 이 폴더와 그 안의 `README.md`, `config.json`을 씁니다. 루트는 커밋되고, Owlery는 트리 밖에 루트를 두지 않습니다.
- **`agentory/config.json`**에는 항목마다 키 하나가 있습니다. Owlery는 `Commit and pull request language`, `Record language`, `Broad gate`를 쓰고, `Broad gate`, `Heavy commands`(기기에서 차례를 기다리는 명령), `Check inputs`(검사마다 읽는 경로), `Tests reading paths`(주어진 경로를 읽는 테스트 파일을 꼽는 명령), `Workflow`(작업의 routing이 워크플로를 밝히지 않을 때 저장소의 작업이 도는 워크플로의 이름)를 읽습니다. `Workflow`는 [워크플로를 두는 곳과 나누는 법](#워크플로를-두는-곳과-나누는-법)에 있습니다. `Check inputs` 가운데 데몬과 PR 검사는 전체 검사의 항목을 읽고, 데몬은 무거운 명령마다의 항목도 읽습니다. PR 검사는 `Policy root`와, 작은 마지막 수정 패스의 한도인 `Small change`도 읽습니다. 이 한도는 [검수와 그 검사](#검수와-그-검사)에 있습니다. PR 검사와 Owlery의 체인은 저장소가 받아들이는 검수자 모듈인 `Accepted inspectors`를 작업의 기준이 담은 그대로 읽고, 이것도 같은 절에 있습니다.
- `agentory/workflows/<이름>.json`에는 저장소가 직접 둔 워크플로가 있고, 폴더 `agentory/workflows/<이름>/`에는 그 워크플로가 밝히는 자체 문서가 있습니다([워크플로를 두는 곳과 나누는 법](#워크플로를-두는-곳과-나누는-법)). `agentory/inspectors/<이름>.json`에는 저장소가 직접 둔 검수자 모듈이 있고, 폴더 `agentory/inspectors/<이름>/`에는 그 모듈이 밝히는 자체 문서와 기록 템플릿이 있습니다([워크플로를 두는 곳과 나누는 법](#워크플로를-두는-곳과-나누는-법)).
- **`agentory/parity.json`**은 마이그레이션을 선언하고, PR 검사만 이 파일을 읽습니다. 이 파일이 있고 PR이 `docs/`와 `agentory/` 밖의 경로를 바꾸면, 검사는 이 파일의 `Baseline commit`을 가리키는 `original:` 줄이 없는 회차 블록을 하나하나 거절하고, `straight to the PR`로 가는 작업의 가장 새 판정 블록도 그렇게 거절합니다. Owlery는 `original:` 줄을 쓰지 않습니다([기록은 저장소에 커밋합니다](architecture.ko.md#기록은-저장소에-커밋합니다)).

### 작업의 경로

**작업의 경로는 그 작업에 워크플로 뼈대의 어느 단계가 도는지를 정하고, 목적지는 실행이 어디서 끝나는지를 정합니다.** 사람은 둘을 작업을 만들 때 "New work item" 양식에서 고르거나, 경로를 간직하지 않은 작업이면 그 작업의 Claude Code 칸에서 칸이 처음 고치기 전에 같은 경로들 가운데서 고르며, 칸에는 머지가 없습니다. Owlery는 칸의 답을 양식의 답처럼 간직하고, `routing.md`의 행이 그것을 담습니다. 사람은 나중에 작업 메뉴의 "Route…"에서 바꾸는 까닭과 함께 둘을 바꿉니다. 작업 화면에서 바꾸는 것은 사람이 끼어드는 일입니다. Owlery는 그것을 사람의 답으로 간직하고, 까닭과 함께 `routing.md`에 써서 다음에 할 단계를 읽기 전에 그 파일만 커밋합니다. 단계가 도는 동안에는 커밋하지 않으므로, 순서는 그 단계부터 바뀐 경로를 따릅니다. 작업 디렉터리가 서기 전에 바꾸면 디렉터리를 선언합니다. 다만 기록을 만들지 않는 직접 경로로 바꿀 때는 선언하지 않고, 디렉터리가 선 뒤에는 직접 경로로 바꾸는 것을 거절합니다. 사람이 손으로, 또는 브랜치의 어느 세션이든 `routing.md`를 고치면 그것도 따릅니다. 그 편집은 머지를 거둘 수는 있어도 주지는 못합니다. Owlery가 머지하는 PR은 Owlery 창에서, 양식에서든 릴리스를 여는 대화 상자에서든 작업 화면에서든, 사람이 직접 한 답이 "Merge into <base>"인 작업의 것뿐이고, 그 답은 Owlery가 간직하며 브랜치의 어떤 파일도 바꾸지 못합니다.
check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/chain-pane.test.ts apps/desktop/test/daemon-route-commit-panes.test.ts apps/desktop/test/route-change.test.ts

| 경로 | 창의 말 | 무엇이 도는지 | `routing.md` | 누가 고를 수 있는지 |
|---|---|---|---|---|
| Owl Chain 전체 | Whole Owl Chain | Owl Chain 뼈대의 모든 단계: 지적 수정을 곁들인 리뷰 회차, 전체 검사, 검수 | `Review` `through the review chain`, `Inspection` `the inspector`. `Inspection` 행이 없는 라우팅도 같게 읽습니다 | 사람, 또는 경로를 맡았을 때의 orchestrator |
| 검수만 | Inspection only | 리뷰 회차 없이 전체 검사와 검수 | `Review` `straight to the PR`, `Inspection` `the inspector` | 사람, 또는 orchestrator |
| 리뷰만 | Review only | 지적 수정을 곁들인 리뷰 회차만 돌고, 전체 검사와 검수는 없습니다. 체인은 `reviewed` 단계에서 끝나고, 그 브랜치의 PR은 `Not cleared: the work item's route takes no inspection`이라는 제목으로 검사에서 실패합니다 | `Review` `through the review chain`, `Inspection` `none`, `Destination` `stop before the pull request` | 사람, 또는 사람이 고른 목적지를 그대로 두는 orchestrator |
| 직접 경로 | Direct, no records | 사람의 칸에서 에이전트 하나가 하고, `agentory/threads/` 아래에 디렉터리를 두지 않습니다. 커밋마다 `AICD-Routing: no work item`으로 끝나고, 검사는 그 PR을 `Not judged: no work item is declared`로 통과시킵니다 | `routing.md` 없음 | 사람만. orchestrator는 맡은 경로를 기록을 둔 채 직접으로 판단할 수 있으며, 그 방식은 아래 문단이 밝힙니다 |

**orchestrator에게 맡긴** 경로("Leave it to the orchestrator")는 따로 선 경로가 아닙니다. orchestrator는 작업이 끝났는지를 누가 정하는지, 결과가 틀리면 무엇을 잃는지, 작업이 얼마나 크고 얼마나 분명히 적혀 있는지를 따져 작업의 뼈대가 둔 경로 가운데 하나, Owl Chain의 뼈대에서는 Owl Chain 전체, 검수만, 리뷰만, 직접 가운데 하나를 고르고 그 근거를 적습니다. 판단하기 전까지 routing에는 Owl Chain 전체의 행과, 판단이 아직 없는 `route` 블록이 들어 있습니다. 판단은 `Review`와 `Inspection`을 고른 경로로 다시 쓰고(직접은 `Review` `straight to the PR`와 `Inspection` `none`), 블록에 그 날짜, 읽은 커밋 또는 `nothing built`, 근거를 채웁니다. 다른 행은 그대로 두며, 사람이 고른 목적지와 머지도 그렇습니다. 직접으로 판단한 작업은 작업 디렉터리를 그대로 두고 리뷰 회차도 전체 검사도 검수도 돌리지 않으며, 브랜치에 만든 것이 있으면 그 판단은 사람이 볼 일을 `decisions.md`에 단계로 남깁니다. 검수가 없는 경로는 목적지가 무엇이든 브랜치에서 끝납니다. Owlery의 체인은 검수가 통과한 head에서만 PR을 열고, Owlery는 검수한 것만 머지하기 때문입니다. 만들기 전에 내린 검수만 판단과 직접 판단은, 만든 diff를 보고 다시 내립니다. 사람은 블록을 지우는 행 수정으로 끼어들거나, 묶음의 경로 질문에 판단과 다른 경로를 답해 끼어듭니다. 그 답은 행을 고쳐 쓰고 블록을 뺍니다. 블록이 없는 routing에는 판단이 요구되지 않습니다. 판단한 경로를 그대로 답하면 블록은 남고, 그 판단이 만든 뒤의 diff에서 다시 요구되면 그때 다시 내립니다.
check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts

| 목적지 | 창의 말 | `routing.md` | 어디서 제공하는지 |
|---|---|---|---|
| 브랜치에서 멈춤 | Stop at the branch | `Destination` `stop before the pull request` | 직접 경로를 뺀 모든 경로. 리뷰만에서는 이것 하나뿐입니다 |
| PR 열기 | Open the pull request | `Destination` `open the pull request`, `Merge` `the person`. `Merge` 행이 없는 라우팅도 같게 읽습니다 | Owl Chain 전체, 검수만, orchestrator에게 맡긴 경로. 기본값입니다 |
| base로 머지 | Merge into `<base>` | `Destination` `open the pull request`, `Merge` `Owlery` | 같은 경로들에서, 작업의 base가 사람이 머지하는 브랜치의 어느 패턴에도 맞지 않을 때. 사람만 양식이나 릴리스를 여는 대화 상자나 작업 화면에서 고릅니다 |

**사람이 머지하는 브랜치는 저장소마다 둔 설정이고, GitHub ruleset이 브랜치 이름을 쓰는 문법의 패턴 목록이며, 사람이 바꾸기 전까지는 `~DEFAULT_BRANCH` 하나입니다.** 패턴에서 `*`는 이름의 한 마디 안에서, `**`는 `/`를 넘어 맞고, `**/`는 온전한 마디 0개 이상에 맞으므로 GitHub이 읽는 대로 `qa/**/*`가 `qa/foo`에 맞습니다. `~DEFAULT_BRANCH`는 저장소의 기본 브랜치를 가리키므로 `main`, `release/*`, `hotfix/**`를 함께 둘 수 있습니다. Owlery는 ruleset 문법의 다른 부분을 읽지 않습니다. `?`, 대괄호 묶음, 백슬래시, `~ALL`처럼 `~DEFAULT_BRANCH`가 아닌 `~` 이름, `refs/heads/` 접두어를 담은 패턴은 설정이 거절하고, 그런 패턴이 그래도 머지에 이르면 모든 base에 맞으므로 머지를 통과시키지 않습니다. base는 리모트 이름을 빼고 읽습니다. 저장소의 기본 브랜치는 목록이 무엇을 담든 늘 사람이 머지하는 브랜치에 듭니다. `~DEFAULT_BRANCH`를 뺀 목록은 브랜치를 더할 뿐이고, 기본 브랜치를 빼지 않습니다. 머지 목적지는 작업의 base가 기본 브랜치가 아니고 어느 패턴에도 맞지 않을 때만 제공하고, Owlery가 머지하는 곳은 그 둘이 다 성립하는 base뿐입니다([모든 워크플로에 성립하는 것](#모든-워크플로에-성립하는-것) 7). Owlery가 기본 브랜치를 모르면 어느 base든 기본 브랜치일 수 있으므로, 머지는 제공되지도 이루어지지도 않습니다.
check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/repository-settings.test.ts apps/desktop/test/merge-into-base.test.ts

**`Inspection`은 `the inspector`나 `none`으로, `Merge`는 `the person`이나 `Owlery`로 답합니다.** 두 행은 `Planning`, `Implementation`, `Automation`처럼 있어도 없어도 됩니다. 행이 없거나, 두 번 적혔거나, 다른 답을 담으면 `the inspector`와 `the person`으로 읽으므로, 두 행이 생기기 전에 쓴 라우팅은 전과 같게 읽힙니다. `stop before the pull request` 아래의 `Merge` 행은 `the person`으로 읽습니다. 머지에는 PR이 있어야 하기 때문입니다.

**직접 경로는 창의 작업을 그대로 두고, 기록에는 작업을 만들지 않습니다.** 창에서 작업은 브랜치, worktree, 그리고 inbox의 줄입니다. 기록에서 작업은 `agentory/threads/` 아래의 디렉터리이고, 직접 경로는 그것을 쓰지 않습니다. 그래서 트레일러 `AICD-Routing: no work item`과 검사의 제목 `Not judged: no work item is declared`는 기록의 작업을 말하고, 창은 이 경로를 "Direct, no records"라고 부릅니다.
check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle-texts.test.ts

**뼈대는 자기가 돌리는 단계의 경로를 두고, 라우팅의 행이 뼈대가 돌리지 않는 단계를 밝히면 작업은 멈춥니다.** `rounds-then-inspection`은 위의 모든 경로를 둡니다. `inspection-alone`은 `Review` 행이 `straight to the PR`인 경로, 곧 검수만과 판단된 직접이 쓰는 행을 두고, orchestrator에게 맡긴 경로는 판단되기 전까지 둡니다. 이 뼈대에서 `Review` 행이 `through the review chain`인 라우팅은 멈춤을 뺀 모든 단계를 멈춥니다. 그 문장은 `routing.md`, 그 행, 뼈대, 뼈대가 두는 경로를 밝히고, 읽히지 않는 `Models` 행이 단계를 멈추는 것과 같습니다. Owlery는 그 때문에 행을 고쳐 쓰지 않고, 사람이 "Route…"로 경로를 바꿉니다. 경로의 판단, 묶음의 경로 질문, 칸의 경로 질문은 뼈대가 두는 경로만 내놓습니다. 칸의 경로에 아무도 답하지 않으면 체인 명령은 `rounds-then-inspection`에서는 Owl Chain 전체를, `inspection-alone`에서는 검수만을 씁니다. PR 검사는 `Review` 행을 읽고 워크플로는 읽지 않으며, 리뷰 회차를 밝힌 라우팅의 브랜치에 회차 기록이 없으면 거절합니다.
check: apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/inspection-state.test.ts

### 작업의 디렉터리

작업 하나의 기록은 `agentory/threads/<seconds>-<slug>/`에 있습니다. `<seconds>`는 디렉터리를 만든 시각, 곧 이슈에서 고른 작업을 만든 때, 작업 화면에서 경로를 바꾼 때, 또는 체인을 처음 시작한 때이고, `<slug>`는 브랜치 이름의 마지막 부분을 slug로 만든 것이며, 그것이 비면 `work-item`입니다. 읽는 쪽은 디렉터리를 이름이 아니라 그 `routing.md`의 `Branch` 행으로 찾습니다.

| 파일 | 담는 것 |
|---|---|
| `routing.md` | `Review`, `Destination`, `Inspection`, `Merge`, `Planning`, `Implementation`, `Automation`, `Models`, `Branch` 행과 그 까닭. `Review`는 `through the review chain`이나 `straight to the PR`로, `Destination`은 `open the pull request`나 `stop before the pull request`로 답합니다. 이 두 답과 `Branch`가 없는 파일은 어떤 작업도 선언하지 않습니다. `Inspection`은 `the inspector`나 `none`으로, `Merge`는 `the person`이나 `Owlery`로 답하며, [작업의 경로](#작업의-경로)가 읽는 대로 읽습니다. orchestrator에게 맡긴 경로에는 `route` 블록이 하나 더 있고, 판단을 내리면 그 블록에 판단이 남습니다 |
| `frame/design.md`, `frame/plan.md`, `frame/questions.md` | 설계, 단계, 그리고 답이나 기본값을 붙인 질문 |
| `decisions.md` | 묻지 않고 내린 결정, 판단, 처음에 묶음으로 물은 질문, Owlery의 이전 빌드에서 작업을 세웠던 질문, 사람의 몫으로 남긴 단계 하나하나. `decision:`, `question:`, `step:`으로 여는 블록이고, 블록마다 `grounds:`와 상태가 있습니다. 묶음에 질문이 없었으면 `batch: none` 블록 하나를 둡니다 |
| `trail/phases/phase-N.md` | 단계 하나를 지으며 찾은 것 |
| `trail/rounds/round-N.md` | 리뷰 회차 하나 |
| `trail/gate.md` | 전체 검사의 통과한 실행 하나하나 |
| `trail/refusals.md` | 역할 세션의 허용 범위가 거절한 도구 호출마다 한 행. 열은 `Stage`, `Role`, `Tool`, `What the call does`, `Rule`입니다 |
| `gaps.md`, `changelog.md`, `pr.md` | 검증하지 못한 것, 다음 릴리스 노트의 항목(PR 본문이 *What changed* 아래에 통째로 싣습니다), 그리고 Owlery가 어느 본문에도 옮기지 않는 글 |
| `inspection.md` | 검수 |
| `issue.md` | 작업을 고른 이슈. 작업을 만들 때 `gh`가 준 그대로이며, `issue: <number>`로 열고 `url:`, `title:`, `state:`, `picked:`를 담는 `aicd` 블록, 이어서 이슈의 본문과, GitHub가 숨기지 않은 댓글 가운데 데몬이 읽는 기록의 크기 한도에 드는 것을 하나하나 저마다의 울타리 안에 두고, 빠뜨린 댓글의 수를 적습니다 |

**마감 기록은 `trail/gate.md`, `inspection.md`, `trail/refusals.md`, `pr.md`, 그리고 작업 디렉터리 바로 아래에서 이름이 `pr.*.md`에 맞는 파일, 곧 `pr.md` 옆의 `pr.<lang>.md`이며, 경로는 글자 그대로 맞춰 봅니다.** 앞의 셋은 Owlery의 코드가 씁니다. 전체 검사의 실행, 판정, 그리고 검수자의 역할이 거절당한 호출입니다. `pr.md`와 `pr.<lang>.md`는 Owlery가 어느 본문에도 옮기지 않는 글이고, AgenticSeal 플러그인 아래의 실행은 합격 판정 뒤에 어느 쪽도 검수하지 않는 보고로 이것을 씁니다. PR의 검사와 데몬은 같은 목록을 읽으므로, 판정 뒤에 커밋한 `pr.md`는 GitHub에서도 창에서도 검수를 그대로 둡니다(#1189).
check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/daemon-hand-save.test.ts

**`trail/comments/batch-N.md`는 사람의 줄 댓글 한 묶음이나, 다른 사람이 PR에 쓴 댓글과 PR에서 실패한 검사 가운데 사람이 넘긴 것의 한 묶음을 담습니다.** 댓글은 crafter의 패스가 닫는 지적 사항입니다. 순서는 보류, 경로의 판단, 설계 다음에, 그리고 다른 모든 단계보다 먼저 그 패스를 빚지며, 모든 댓글에 닫는 블록이 설 때까지 빚집니다. 작업 항목의 워크플로가 수정 패스가 없는 뼈대를 돌리면, 묶음은 그 이유를 말하며 체인을 멈춥니다. PR 검사는 이 폴더를 읽지 않습니다.
check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/comment-batch.test.ts

**`trail/gate-failures/failure-N.md`는 crafter의 패스가 답하는 검사의 실패 하나를 담습니다.** 데몬의 체인은 검사가 혼자 돌고도 실패했을 때 이 기록을 쓰고, 순서는 `fixed`로 닫힌 뒤에 검증 회차를 빚집니다. PR 검사는 이 폴더를 읽지 않습니다.
check: apps/desktop/test/chain-failed-gate.test.ts apps/desktop/test/chain-standing.test.ts apps/desktop/test/gate-failure-record.test.ts

### 기록의 블록

- **스크립트가 읽는 필드는 `aicd` 블록 안에 둡니다.** 다른 모든 fence 바깥에서, 백틱 세 개와 `aicd`만 있는 줄이나 백틱 세 개와 `iadd`만 있는 줄로 여는 fenced block입니다. `iadd`는 방법론의 이전 이름의 철자이고, 이름을 바꾸기 전에 쓴 기록이 모두 이것을 담습니다. 블록을 읽는 쪽은 모두 두 여는 줄을 똑같이 읽고, Owlery는 `aicd`를 씁니다. 줄은 모두 `name: value`로 쓰는 필드이고, 첫 줄의 키가 블록의 종류를 밝힙니다.
- **리뷰 회차**에는 `target: <commit> against <base>`로 여는 블록이 하나 있고, 검증 회차는 `target: <commit>, fixes <a>..<b>`로 씁니다. 이 블록은 `original:`을 많아야 하나 가집니다. 발견은 `## Findings` 아래 저마다 `### <n>. <증상>` 절에 서고, `severity:`로 여는 블록을 가집니다. 값은 `must`나 `should`이지만 읽는 쪽은 아무 낱말이나 받습니다. 블록에는 `location:`과, 주장이 밝히는 경우의 `evidence:`, 그리고 `regression:`과 `reopens:` 가운데 많아야 하나가 있습니다. `regression:`은 `round-<N>#<n>`이나 `round-<N>`을, `reopens:`는 `round-<N>#<n>`을 가리킵니다. 블록은 `kind:`를 하나 가질 수 있고, 이 줄은 결함을 찾은 읽기를 `promise not shown`, `handover mismatch`, `decision changed`, `frame gap`, `unforeseen defect`, `acted-on record` 가운데 하나로 밝힙니다. 블록은 `recurs: round-<N>#<n>`도 하나 가질 수 있고, 이 줄은 발견이 서 있는 단위를 앞서 짚은 발견을 가리키며 아무것도 닫지 않습니다. 두 줄이 모두 없는 블록은 전과 같이 읽힙니다. 닫는 블록은 `verdict:`(`fixed <commit>`, `rejected`, `deferred <home>`)로 열고, `answer:`와 `location:`을 가질 수 있습니다. 확인은 `confirms: round-<N>#<n>` 또는 `confirms: none` 블록입니다.
- **검수**는 검수자가 돌 때마다 덧붙이고 고치지 않는 블록 하나입니다. `target: <commit> against <base>`, 많아야 하나인 `original:`, 몇 줄이든 될 수 있는 `confirms: round-<N>#<n>`, 그리고 `cleared`, `withheld reason: <…>`, `undecided question: <…>` 가운데 하나로 쓰는 `Verdict:`가 이 차례로 있습니다. `confirms:` 줄은 마지막 회차 기록의 발견 가운데 검수자가 검증 회차 대신 그 닫힘을 읽은 발견을 가리키며, 한 발견을 한 번만 가리킵니다. 이 줄이 없는 블록은 전과 같이 읽힙니다. Owlery의 코드는 `built-by:`(작업을 만든 세션 하나하나), `inspected-by:`, `model:`, `rules:`(`owlery <version>`), `workflow:`, `inspector:`를 더합니다.
- **gate 기록**에는 통과한 실행마다 `run: <commit> against <base commit>` 블록이 하나씩 있고, 돈 검사가 전체 검사가 아니면 블록에는 검수자 모듈에 있는 그 검사의 이름을 밝히는 `check: <이름>` 줄이 하나 있습니다. `check:` 줄이 없는 블록은 전체 검사의 실행이고, 전체 검사의 가장 새 실행을 읽는 곳은 PR 검사를 비롯해 모두 그런 블록 가운데 가장 새것을 읽습니다.
- orchestrator에게 경로를 맡긴 **`routing.md`**에는 `route: left to the orchestrator`로 여는 블록이 하나 있습니다. orchestrator가 판단하기 전에는 이 줄만 있고, 판단한 뒤에는 `judged:`(날짜, `YYYY-MM-DD`), `read:`(diff를 읽은 커밋 전체, 또는 `nothing built`), `by: orchestrator`, `grounds:`가 함께 붙습니다. 네 줄은 함께 있거나 함께 없습니다. 이 블록은 데몬과 체인 명령만 읽고, pull request 검사는 블록이 있는 routing의 행을 블록이 없을 때와 똑같이 읽습니다.
- **`decisions.md`**에는 결정마다 `decision: <id> <kind>`로 여는 블록이 하나씩 있습니다. kind는 `route`, `default`, `scope`, `answered`, `chosen`, `fold`, `local` 가운데 하나입니다. 블록에는 `decided:`, `grounds:`, 결정을 되돌리기가 왜 비싼지 말하는 많아야 하나인 `heavy:`, 많아야 하나인 `by:`, `state:`(`decided`, `reversed`, `applied <commit>`, `carried <home>`), 그리고 `decided`가 아닌 상태에서는 `reversal:`이 있습니다. 질문은 `question: <id>`로 여는 블록이고, `asks:`, `grounds:`, 많아야 하나인 `by:`, 몇 개든 되는 `option:` 줄, 많아야 하나인 `default:`, `state:`(`open`이나 `answered`), 그리고 답한 뒤의 `answer:`가 있습니다. 처음에 묶음으로 물은 질문에는 `asked: batch`도 있고, 답이 작업의 경로를 고쳐 쓰는 질문에는 `sets: route`와 그 질문이 내놓는 경로마다 `option:`이 있습니다. 묶음에 사람에게 물을 질문이 없었던 기록에는 `batch: none`으로 여는 블록 하나와 그 `grounds:`가 있습니다. 이 블록들은 데몬만 읽습니다.
- **사람의 몫으로 남긴 단계**는 `decisions.md`에서 `step: <id>`로 여는 블록이고, `does:`, `how:`, `grounds:`, 많아야 하나인 `by:`, `state:`(`left`나 `taken`)가 있습니다. 만든 브랜치에서 orchestrator가 직접으로 판단하면 하나를 쓰고, 그 `how:`는 사람이 무엇을 볼지 말합니다. 단계의 답이 컴퓨터 밖으로 나가는 행동마다 `leaves:`로 열고 `how:`와 `grounds:`를 담은 블록을 주면 하나씩 쓰고, orchestrator의 `step` 판단도 하나를 쓰며, 지적을 `follow-up`으로 정리한 정리도 하나를 씁니다. 그 단계는 그런 지적마다 후속 이슈를 하나씩 올립니다([순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)). 작업 화면에서 사람이 "Mark taken"을 누르면 `taken`이 됩니다.
- **모델의 권고**는 `routing.md`의 판단된 블록 안에 `recommends: <stage> <model>: <grounds>` 줄로 서고, 줄의 수는 정해져 있지 않습니다. 이슈에서 넘겨받은 작업의 묶음이 쓰이기 전에 orchestrator의 판단이 씁니다. 단계의 범위 안에서 적용한 모델은 같은 블록 안에 `applies: <stage> <model>: <grounds>` 줄로 섭니다. 범위가 orchestrator의 모델을 가장 가까운 끝으로 옮겼다면 `applies: <stage> <model> in place of <recommended>: <grounds>` 줄로 서고, 이 줄을 쓰는 커밋이 그 모델을 routing의 `Models` 행에 적습니다. 빌드한 diff로 다시 판단해도 이 줄은 남습니다. 사람이 판단된 경로 대신 다른 경로를 고르면 블록이 줄과 함께 빠지고, 줄마다 적용한 모델도 routing의 `Models` 행이 아직 그 모델을 담고 있으면 그 행에서 빠집니다. 그래서 판단 뒤에 사람이 적은 모델은 남습니다. 답이 한 단계의 모델을 정하는 묶음의 질문은 `sets: model <stage>`를 담고, 선택지는 사람이 고를 수 있는 모델들이며, 그 답이 routing의 `Models` 행을 씁니다. 두 줄 모두 데몬과 체인 명령만 읽습니다.
check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks-text.test.ts apps/desktop/test/word-taken.test.ts

- **줄 댓글 한 묶음**은 `batch: <N>`으로 여는 블록 하나에 `sent:`, `head:`, `by:`를 담고, `## Findings` 절의 지적 사항과 닫는 블록은 회차의 문법을 따릅니다. 각 지적 사항의 블록은 `severity: must`로 열고 그 댓글이 붙은 쪽의 줄을 `location:`에 담으며, `rejected`로 닫는 블록은 crafter의 `answer:`를 담습니다. 지적 사항의 블록 밖에서 그 줄들과, `The person's words:` 줄 아래의 사람의 말은 각각 펜스 블록에 들어가며, 블록 안의 어떤 줄도 그 펜스를 닫지 못합니다. PR에서 넘겨받은 댓글은 그 댓글이 붙은 쪽의 줄을, 줄 없이 파일에 단 것이면 그 파일을, 리뷰나 대화의 댓글이면 PR 전체를 뜻하는 `` `.` ``을 `location:`에 담습니다. 그 블록 밖에서는 한 줄이 쓴 사람과 그것이 무엇인지와 GitHub의 주소를 말합니다. GitHub의 diff 조각이 있으면 그것과, `The words on the pull request:` 줄 아래의 쓴 사람의 말이 각각 같은 규칙의 펜스 블록에 들어갑니다. PR에서 실패하고 사람이 넘긴 검사는 `The check <name> failed`를 제목으로 하는 부분이 되고, 그 지적 사항의 블록은 `` `.` ``을 `location:`에 담으며, 블록 밖의 한 줄이 그 검사와 실패한 head 전체와 주소를 말합니다. 그 부분은 실패의 글을 담지 않습니다.
check: apps/desktop/test/comment-batch.test.ts

- **검사의 실패**는 `failure: <N>`으로 여는 블록 하나에 `check:`, `head:`, `exit:`를 담고, 명령이 출력한 글은 담지 않습니다. 닫는 블록은 `verdict:`로 열고 `fixed <commit>`이나 `rejected`를 적습니다. `fixed`로 닫는 블록은 실행이 출력한 철자 그대로의 실패한 케이스를 `case:` 줄로 하나 이상 담고, `rejected`로 닫는 블록은 crafter의 `answer:`를 담습니다.
check: apps/desktop/test/gate-failure-record.test.ts apps/desktop/test/gate-failure-pass.test.ts

- **plan의 선행 작업**은 `frame/plan.md`에 많아야 하나 있는 블록에 적습니다. 그 블록의 한 줄은 `build-after: none`이거나, `build-after:` 뒤에 이슈를 하나 이상 `#<N>`으로 적은 것입니다. 이슈는 한 번씩만 적고 빈칸 하나로 띄웁니다. framer가 이 블록을 쓰고, 블록은 이 작업의 구현 단계가 시작하기 전에 그 작업의 PR이 base에 머지되어야 하는 이슈를 적습니다([docs/architecture.ko.md *순서는 코드가, 판단은 orchestrator가*](architecture.ko.md#순서는-코드가-판단은-orchestrator가)). 그런 블록이 없는 plan은 선행 작업을 적지 않은 것입니다. 이 블록은 데몬만 읽습니다. 설계의 커밋에서 읽어서, 읽히지 않는 블록과 두 번째 블록과 작업 자신의 이슈를 거부하고, 체인의 `build` 단계마다 읽습니다.
check: apps/desktop/test/prerequisites-record.test.ts apps/desktop/test/chain-frame.test.ts

### Owlery가 읽는 세 상태

| 상태 | 언제 |
|---|---|
| 합격 | 가장 새 판정이 `cleared`이고, 마감 기록 밖에서 PR이 여전히 바꾸는 경로 가운데 그 커밋 뒤의 브랜치 자신의 커밋이나 머지의 해결이 바꿨고 그 커밋 뒤로 head의 내용이 바뀐 경로도, 그 커밋이 베이스에서 갈라진 뒤로 베이스의 내용이 바뀌었는데 head가 그 내용을 담지 않은 경로도 없고, PR이 더는 바꾸지 않는 경로 가운데 그 갈라진 뒤로 베이스가 바꾸지 않았는데 그 커밋 뒤로 head의 내용이 바뀐 경로, 곧 커밋이나 머지의 해결이 PR의 변경을 되돌린 경로도 없고, PR이 그 커밋에서 바꿨는데 그 커밋 뒤의 브랜치 자신의 커밋이나 머지의 해결이 그 변경을 베이스의 내용으로 되돌린 경로도 없고, 그 커밋 뒤의 머지 가운데 해결을 읽을 수 없는 머지가 없고, 데몬의 체인이 head에서 빚진 단계가 없을 때 |
| 효력을 잃음 | 가장 새 판정이 `cleared`인데, 그 뒤의 브랜치 자신의 커밋이 마감 기록보다 많이 바꿨거나, 그 뒤의 머지가 *합격* 행이 허락하지 않는 경로를 남겼거나 해결을 읽을 수 없는 머지이거나, head가 그 합격 커밋을 더는 담지 않을 때, 또는 데몬에서 체인이 head에서 단계를 빚지고 있거나 head에 있는 기록이 읽히지 않을 때 |
| 합격 아님 | head에 판정 블록이 없거나, 가장 새 판정이 `withheld`나 `undecided`일 때 |

**머지의 해결은 머지 커밋이 두 부모를 git이 스스로 머지한 결과에 견줘 바꾼 것이고, 모든 독자가 그렇게 읽습니다.** `git show --remerge-diff --ignore-submodules=none --format= --name-only <merge>`가 찍는 경로가 그것입니다. git이 만든 머지에는 경로가 하나도 없고, 누군가 손으로 해결했거나 머지 커밋에서 바꾼 경로마다 하나씩 있습니다. 부모가 둘이 아닌 머지와, 2.36보다 오래된 git에서처럼 명령이 실패하는 머지는 해결을 읽을 수 없는 머지이고, 작업의 디렉터리 밖 경로를 바꾼 해결로 칩니다. 데몬은 검사의 러너처럼 git의 전역 설정과 시스템 설정 없이 명령을 돌리므로, 사람이 둔 머지 드라이버나 `merge.*` 설정은 어느 쪽 읽기도 바꾸지 않습니다. 작업의 디렉터리 밖에서 독자마다 자기가 시작하는 커밋, 곧 회차는 마지막 회차의 대상, 전체 검사는 가장 새 실행의 커밋 뒤로 브랜치 자신의 커밋을 훑습니다. 검사의 회차 부분과 데몬의 리뷰 회차는 그 커밋마다, 그리고 머지마다 해결을 읽고, 검사의 전체 검사 부분은 그 커밋마다 읽고 두 트리를 비교합니다. 머지가 들여온 베이스의 커밋은 베이스 자신의 회차가 읽었으므로 훑지 않고, git이 그 커밋들을 스스로 머지해 낸 내용도 훑지 않습니다. 그 내용은 머지한 head에서 전체 검사가 읽습니다. 검수 자체는 *합격* 행이 가리키는 경로에서 트리로 읽습니다. 그래서 검수 뒤에 바꿨다가 되돌린 기록은 합격으로 남고(#365), 해결을 git이 만든 베이스 머지도 검수를 그대로 둡니다.
check: apps/desktop/test/merge-resolution.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/chain.test.ts

PR 검사는 `decisions.md`를 읽지 않습니다. 그래서 창에서 검수의 효력을 잃게 하는 열린 질문이나 뒤집힌 결정이 있어도 검사는 합격으로 남습니다. 검사가 거절하는 기록은 효력을 잃음이 아니라 거절로 검사를 실패시킵니다([pr-check/README.md](../pr-check/README.md)).

### trailer

- `AICD-Routing: <작업>`은 단계를 기록하는 커밋마다 있습니다.
- `AICD-Built-By: <세션>`은 페이즈나 수정 패스를 기록하는 커밋에 그것을 만든 세션을 밝힙니다.
- IADD로 이름을 바꾸기 전에 쓴 커밋에는 `Seal-Routing:`이나 `Seal-Built-By:`가 있습니다. 검사는 `AICD-Routing:`, `IADD-Routing:` 옆에서 `Seal-Routing:`도 읽고, 데몬은 `AICD-Built-By:`, `IADD-Built-By:` 옆에서 `Seal-Built-By:`도 읽으며, Owlery는 둘 다 쓰지 않습니다.
- 방법론의 이전 이름으로 쓴 커밋에는 `IADD-Routing:`이나 `IADD-Built-By:`가 있습니다. 검사와 데몬은 `AICD-Routing:`, `Seal-Routing:` 옆에서 `IADD-Routing:`도 읽고, 데몬은 `AICD-Built-By:`, `Seal-Built-By:` 옆에서 `IADD-Built-By:`도 읽으며, Owlery는 그 두 키를 쓰지 않습니다. 읽는 쪽은 저마다 읽는 키를 Owlery가 쓰는 키와 따로 적으므로, 쓰는 키를 바꿔도 모든 키를 계속 읽습니다.
  check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/stage-records.test.ts apps/desktop/test/daemon-reads-records.test.ts

### 검수와 그 검사

**검사 `inspection`은 PR의 head 커밋에 검수의 상태를 보입니다.** 이 검사는 앱 없이 GitHub에서 돌고, 앱과 같은 커밋된 기록을 읽습니다. 검사가 올리는 제목 하나하나는 `README.ko.md` *GitHub의 검수 검사*에 있습니다.
check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check-post.test.ts

**검사와 Owlery의 체인은 검수가 확인한 작은 마지막 수정 패스를 검증 회차 대신 받아들입니다.** 마지막 회차 기록에 `fixed <commit>`으로 닫힌 발견이 있고 그 수정이 작업의 기록만 고친 것이 아니면, 검사는 그 기록의 `target:` 뒤 커밋을 셉니다. 작업의 디렉터리와 `config.json`의 `Small change`가 가진 `tests` glob에 맞는 경로를 빼고, 그 커밋들이 바꾼 파일은 하나 이하여야 하고 더하고 지운 줄은 `lines`보다 적어야 합니다. `Small change`는 객체입니다. `lines`는 1 이상의 정수이고 빠지면 50이며, `tests`는 git이 읽는 glob이고 빠지면 `**/tests/**`, `**/test/**`, `**/__tests__/**`입니다. 읽히지 않는 키는 셈을 내지 않습니다. 커밋들이 이 셈으로 작으면 검사는 검증 회차를 요구하지 않고, 그런 발견마다 `inspection.md`의 가장 새 판정 블록에 `confirms:` 줄을 요구합니다. 그렇지 않으면 마지막 기록의 `rejected` 발견에서처럼 검증 회차를 요구합니다. 이 셈은 AgenticSeal의 *A small change*에서 정확히 정해지는 조건입니다. 판단이 드는 두 조건, 곧 변경을 빼면 실패하는 케이스가 있다는 것과 다른 프로그램이 읽는 형식을 바꾸지 않는다는 것은 검수자의 몫이고, 검수자의 `confirms:` 줄은 검수자가 둘을 읽었다는 뜻입니다. Owlery의 체인은 데몬에서든 pane에서든 같은 키에서 읽은 같은 셈으로 같은 것을 요구하고, 작업의 기록 안에만 있고 그 기록만 고친 수정에는 확인을 요구하지 않습니다. 검수의 프롬프트는 `confirms:` 줄이 요구되는 발견을 하나하나 밝힙니다. `cleared` 판정은 그 발견을 모두 확인하고, 검수자가 확인하지 않은 발견은 `withheld` 사유에 적힙니다. 검수한 커밋의 판정이 그런 발견을 확인하지 않은 채 남기면 다음 단계는 검증 회차이고, 그 회차는 다른 모든 닫힘에 답하듯 그 발견에 답하므로, 다시 열린 발견은 회차와 수정 패스로 돌아갑니다. 그러면 그런 작업에서 창과 검사는 기록을 누가 썼든 같은 답을 냅니다. 검수를 받지 않는 경로, 곧 검토만 하는 경로는 수정 패스를 읽는 검수자가 없으므로 크기와 상관없이 모든 수정 패스 뒤에 검증 회차를 요구합니다.
check: apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/small-change.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-inspection.test.ts

**저장소는 자기가 받아들이는 검수자 모듈을 밝히고, 다른 모듈의 검수는 그 저장소의 PR을 하나도 통과시키지 못합니다.** `agentory/config.json`의 키 `Accepted inspectors`에는 모듈 이름의 목록이 있고, `owl-chain`도 목록이 밝힐 때만 받아들입니다. 키가 없으면 모든 모듈을 받아들입니다. 검사와 Owlery의 체인은 목록을 작업의 기준이 담은 그대로 읽습니다. 그래서 자기 모듈을 목록에 더한 브랜치는 아직 병합하지 않은 그 목록이 아니라 기준의 목록으로 판단됩니다. 검사는 판단하는 작업의 가장 새 판정 블록이 목록에 없는 모듈을 밝히거나 모듈을 밝히지 않으면 ready 상태의 PR을 실패시키고, 그 제목에 그런 모듈을 하나씩 밝힙니다. Owlery의 체인은 모듈이 목록에 없는 작업의 단계를 어떤 세션도 띄우기 전에 거절하고, 데몬에서도 창에서도 그 파일과 키와 모듈을 밝힙니다. 읽히지 않는 목록은 없는 것으로 읽지 않고 거절합니다. 검사는 검수를 판단하는 ready 상태의 PR을 실패시키고, 체인은 그 저장소의 작업마다 단계를 거절하며, 둘 다 그 까닭을 밝힙니다. 이 규칙보다 앞선 버전의 검사를 받는 워크플로의 저장소는 목록을 읽지 않는 검사를 돌립니다.
check: apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/accepted-inspectors.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/chain-workflow.test.ts

**검수의 프롬프트는 어떤 회차도 읽지 않은 것과, 게이트의 실행이 남긴 메모를 읽는 규칙을 밝힙니다.** 마지막 회차 기록에 작업의 기록만 고친 수정으로 `fixed` 닫힌 발견이 있으면, 프롬프트는 그 발견을 그 기록의 target과 함께 `round-<N>#<n>`으로 밝히고, 검수자는 그 수정이 기록에 쓴 문장을 하나하나 검수한 커밋에 대어 읽습니다. 그 target 뒤에 브랜치 자신의 커밋이 작업의 디렉터리 밖 경로를 바꾸었으면, 베이스의 병합을 빼고, 프롬프트는 그 커밋을 하나하나 밝힙니다. 검수자는 어떤 `fixed` 닫힘도 짚지 않는 커밋을 이슈, 프레임, 작은 변경의 판단이 드는 두 조건에 대어 읽습니다. 검수자 모듈의 한 검사의 가장 새 실행이 `trail/gate.md`에서 자기 블록 위에 글을 남겼으면, 곧 게이트가 넘어간 케이스나 기계에 부하가 걸린 채 실패한 앞선 실행을 적었으면, 프롬프트는 그것을 읽는 검수자의 규칙을 밝힙니다. diff가 바꾼 코드를 그 케이스가 다루는 파일을 밝힌 메모는 `withheld` 사유가 됩니다. 실행이 통째로 건너뛴 테스트 파일의 줄, 곧 `The run at`으로 시작하는 줄은 게이트가 넘어간 파일의 메모가 아니고 `withheld` 사유도 되지 않습니다. 검수자는 그 줄을 실행이 돌리지 않은 것을 스스로 밝힌 것으로 읽습니다. 건너뛴 파일은 제 스크립트로만 돌고, 그 뒤의 전체 검사도 모두 그 파일을 건너뛰기 때문입니다(`docs/testing.ko.md` *작업 하나가 거치는 실행*). 그 실행이 남긴 글은 그 블록과 파일에서 바로 위의 실행 블록 사이에 선 글이며, 위의 블록은 어느 검사의 것이어도 됩니다. 같은 검사의 그보다 앞선 실행이 남긴 메모는 사유가 되지 않습니다. 검사는 브랜치가 그 입력을 바꾼 뒤에만 다시 돌므로, 그런 사유는 작업의 수정이나 케이스를 고친 베이스의 병합 뒤에 도는 그 검사의 실행에서 끝나고, 다른 검사의 블록은 아무 사유도 끝내지 않습니다. 이 셋은 모두 데몬이 커밋된 기록과 브랜치에서 계산하므로 검수자가 스스로 찾아 읽지 않아도 되고, 어떤 회차도 읽지 않은 수정은 크기와 상관없이 읽는 쪽에 닿습니다. AgenticSeal 0.50.2의 검수자는 이 셋을 읽고, #700의 작업 하나가 이를 Owlery의 검수자에 맞춰 받아들였습니다.
check: apps/desktop/test/chain-prompts.test.ts apps/desktop/test/role-bundle-review.test.ts

**이름이 저장소의 hotfix 접두사로 시작하는 브랜치에서는 검사가 ready 상태의 PR을 거절하거나 작업을 선언하지 않았다고 통과시킬 자리에서 neutral로 끝납니다.** 접두사는 `agentory/config.json`의 키 `Hotfix prefix`이고, PR의 base가 가진 그대로 읽으므로 브랜치가 스스로를 hotfix 브랜치로 만들 수 없습니다. 키가 없으면 접두사는 `hotfix/`입니다. JSON `null`은 접두사가 없다는 뜻이고, 읽히지 않는 값도 기본값이 아니라 접두사가 없는 것으로 읽습니다. 그런 브랜치의 ready 상태 PR을 검사가 실패시키거나 작업을 선언하지 않았다고 통과시킬 자리에서, 검사는 `NEUTRAL`로 끝나고 제목은 "Skipped for a hotfix branch: no cleared inspection at the head commit"이며, head에 합격한 검수가 있는데 검사의 다른 부분이 거절하면 "Skipped for a hotfix branch: cleared at the head commit, with other refusals"입니다. 요약은 거절한 것을 그대로 하나하나 적습니다. head에 합격한 검수가 있고 다른 거절이 없으면 다른 브랜치처럼 통과하므로, 새 검수로 돌아가는 길이 검사를 합격으로 돌립니다. GitHub은 `NEUTRAL`로 끝난 필수 검사를 통과시키지만 Owlery의 머지는 그러지 않습니다. `NEUTRAL`로 끝난 `inspection`은 아무것도 판정하지 않았기 때문입니다([모든 워크플로에 성립하는 것](#모든-워크플로에-성립하는-것) 7). 이 예외는 검수를 기다릴 수 없는 급한 수정을 위한 것이고 누구든 브랜치 이름을 그렇게 지을 수 있으므로, Owlery는 이 예외로 연 PR을 하나하나 기록하고 그 수를 보입니다.
check: apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/hotfix-prefix.test.ts

## 워크플로

**워크플로는 블록을 맞추듯 짜 맞춥니다.** 사람은 뼈대를 고르고, 각 단계가 담는 것(각 역할의 프롬프트, 스킬, 모델, 제공자)을 고치고, 워크플로가 끝에 다는 검수자 모듈을 등록합니다. Owl Chain은 Owlery의 기본 AICD 워크플로이자 시스템 설정입니다. 사람이 다른 워크플로를 고르거나 만들기 전까지 저장소가 돌리는 워크플로입니다. 사람이 만든 워크플로는 Owl Chain 옆에 놓이고, Owlery가 가진 Owl Chain을 대신하지 않습니다.

### 데이터로서의 워크플로

- **워크플로**는 뼈대 하나, 단계마다의 내용, 검수자 모듈 하나를 가리키는 JSON 파일 하나입니다.
- **뼈대**는 워크플로의 모양입니다. 어떤 종류의 단계가 돌고, 어떤 순서로 돌고, 각 단계가 다음 단계에 무엇을 넘기고, 언제 다음으로 넘어가는지입니다. 뼈대는 코드입니다. 뼈대의 이름은 커밋된 기록을 읽어 다음에 할 단계를 돌려주는 함수 하나를 고릅니다. 사람은 뼈대를 고르고, 직접 쓰지 않습니다. Owl Chain의 뼈대는 `rounds-then-inspection`입니다.
- **단계**는 단계 종류 하나의 내용입니다. 역할의 이름, 에이전트의 정의, core와 agent contract 다음으로 띄울 때 싣는 문서, 어댑터의 이름인 제공자, 그리고 모델입니다. 모델의 `null`은 CLI의 기본 모델입니다. 단계 종류마다의 도구 허용 범위는 코드에 남고, 어떤 워크플로 파일도 에이전트 정의도 그것을 적거나 넓히지 않습니다.
- **검수자 모듈**은 검수 전에 Owlery가 돌리는 검사들, 검수자 자신의 단계, 검수자가 답할 때 쓰는 기록의 템플릿을 가리키는 JSON 파일 하나입니다. 검사는 이름 하나와 저장소의 `config.json`에 있는 명령 하나, 곧 `Broad gate`나 `Heavy commands`의 한 항목이고, Owlery의 코드가 그 커밋에서 돌리고 종료 코드로 읽습니다. 통과한 실행은 `trail/gate.md`의 블록 하나가 되고, 그 검사가 전체 검사가 아니면 블록의 `check:` 줄이 검사의 이름을 밝힙니다.

Owl Chain의 두 파일 `workflows/owl-chain.json`과 `inspectors/owl-chain.json`은 역할 묶음에 들어 있고, `apps/desktop/role-bundle/README.md` *The Owl Chain's two files*가 둘을 설명합니다. Owlery의 데몬과 체인 명령은 두 가지로 띄울 때 모두 각 단계를 이 두 파일에서 읽고, 뼈대나 형식을 지키지 않는 파일은 그 파일과 키를 밝혀 거절합니다.
check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/claude-role-decisions.test.ts

**단계는 다음 가운데 모델을 처음 밝히는 것의 모델로 돕니다.** 작업의 `routing.md`에 적힌 작업의 선택, 사람이 그 단계에 정한 기본 모델, 워크플로 파일이나 모듈 파일에서 그 단계의 `model`, 그리고 CLI의 기본 모델 순서입니다. 두 실행 모두 한 함수에서 이 모델을 받고, 장부의 항목은 그 단계를 띄운 모델을, 칸의 세션이 돌린 단계라면 `owed`가 그 단계에 건넨 모델을 밝힙니다. Owl Chain의 두 파일은 모든 단계에 `opus`를 밝히므로, 아무것도 정하지 않은 사람의 단계는 모두 Opus로 돕니다. 사람은 `fable`, `opus`, `sonnet`, `haiku` 가운데서 고릅니다. Claude Code 2.1.332가 읽고, 창의 세션이 서브에이전트를 띄울 때 받는 별칭 네 개입니다. 판정 블록의 `model:` 줄은 검수한 모델을 밝힙니다.
check: apps/desktop/test/stage-models.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/daemon-role-sessions.test.ts

**저장소가 직접 둔 워크플로 파일은 Owl Chain의 파일과 같은 형식이고, 단계마다의 문서와 모델을 바꿉니다.** 이름은 소문자와 숫자로 된 마디를 붙임표 하나씩으로 이은 것이고, 파일의 `workflow` 키가 그 이름을 담습니다. 파일은 Owlery의 뼈대 하나와 검수자 모듈 하나를 밝힙니다. 그 모듈은 `owl-chain`이거나, 이름으로 밝힌 저장소의 자체 모듈입니다. 단계의 `agent`는 역할 묶음에 있는 그 단계 역할의 정의이거나, `./`로 시작하는 경로로 밝힌 워크플로 자체 폴더의 에이전트 정의입니다. 뒤의 것은 다음 문단이 다룹니다. 단계의 `documents`는 역할 묶음의 문서를 밝히거나, `./`로 시작하는 경로로 워크플로의 자체 폴더 `agentory/workflows/<이름>/`의 문서를 밝힙니다. 띄울 때는 core와 agent contract 다음에 목록의 순서대로 싣습니다. 단계의 `provider`는 `claude`입니다. `model`은 사람이 고르는 별칭 가운데 하나이고 `null`일 수 없습니다. 창의 서브에이전트 도구는 다른 이름을 받지 않고, 띄울 때 모델을 주지 않으면 묶음의 정의는 Owl Chain의 모델로 돌기 때문입니다. Owlery는 이것을 지키지 않는 파일을 저장소 안의 경로와 키를 밝혀 거절합니다.
check: apps/desktop/test/workflow.test.ts apps/desktop/test/workflow-repository.test.ts apps/desktop/test/chain-command-stages.test.ts

**범위가 있는 단계는 그 범위 안에서 돕니다.** 사람은 단계의 기본 모델 옆에 그 단계가 받을 수 있는 가장 낮은 모델과 가장 높은 모델을 정할 수 있습니다. 순서는 `haiku`, `sonnet`, `opus`, `fable`이고, 정하지 않은 끝은 그쪽을 열어 둡니다. 사람의 기본 모델, 단계의 워크플로 파일이나 모듈 파일, CLI의 기본 모델이 범위 밖의 모델을 주면, 그 모델은 범위에서 가장 가까운 끝으로 옮겨 갑니다. 순서에 자리가 없는 모델, 곧 모델의 전체 이름이나 CLI의 기본 모델은 범위의 가장 높은 끝으로 옮겨 가고, 가장 높은 끝을 열어 둔 범위에서는 가장 낮은 끝으로 옮겨 갑니다. 이때 실행은 순위를 `range`로 밝힙니다. 작업의 `Models` 행은 그 작업이 스스로 고른 것이므로, 어떤 범위도 그 행을 옮기지 않습니다.
check: apps/desktop/test/stage-models.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts

**워크플로 자체의 단계 에이전트 정의는 그 단계의 프롬프트만 바꿉니다. 정의는 자기 역할을 밝히고, 도구도 모델도 다른 설정도 적지 않습니다.** 정의는 워크플로 폴더에 있는 파일이고, 작업의 커밋이 담은 그대로 읽습니다. 머리말에는 단계의 역할인 `name`이 있고, `description`이 있을 수 있으며, 다른 키는 없습니다. 그래서 도구나 모델이나 권한을 적은 정의는 그 파일과 키를 밝혀 거절하고, `name`이 단계의 역할이 아닌 정의도 거절합니다. 정의의 본문이 그 단계의 프롬프트입니다. 그 단계를 띄울 때는 역할 묶음에서 그 단계 짝의 단계 에이전트를 띄웁니다. 단계 에이전트는 Owlery의 빌드가 짝마다 쓰는 정의이고, 그 도구는 Owlery의 코드가 주는 그 짝의 허용 범위이며, 그 글은 세션의 정의가 규칙 파일에 실린 것이라고 말합니다. 규칙 파일에는 머리말 다음, core와 agent contract와 단계의 문서 앞에 정의의 본문이 들어갑니다. 그래서 워크플로 자체의 정의로 도는 단계는 데몬의 역할 세션에서도 창의 서브에이전트에서도, 정의가 무엇을 말하든 그 허용 범위의 도구만 갖습니다. 거절된 정의는 파일의 키가 거절될 때와 같이 그 워크플로를 거절합니다.
check: apps/desktop/test/agent-definition.test.ts apps/desktop/test/workflow-repository.test.ts apps/desktop/test/claude-stage-agents.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-workflow.test.ts

**저장소가 직접 둔 검수자 모듈은 Owl Chain의 모듈과 같은 형식이고, 검수자의 문서와 모델과 기록 템플릿을 바꿉니다.** 이름은 소문자와 숫자로 된 마디를 붙임표 하나씩으로 이은 것이고, 파일의 `inspector` 키가 그 이름을 담습니다. `checks`는 Owl Chain의 모듈처럼 저장소의 전체 검사를 한 번 밝히고, 그 앞이나 뒤에 저장소의 `Heavy commands`에 있는 다른 명령을 하나씩, 도는 순서대로 밝힐 수 있습니다. 단계는 `inspector`로 돌고, 그 `agent`는 역할 묶음에 있는 검수자의 정의입니다. 그래서 어느 모듈에서나 검수자는 자기 허용 범위의 도구를 갖습니다. 단계의 `documents`와 모듈의 `record`는 역할 묶음의 문서를 밝히거나, `./`로 시작하는 경로로 모듈의 자체 폴더 `agentory/inspectors/<이름>/`의 문서를 밝힙니다. 검수자를 띄울 때는 core와 agent contract 다음에 목록의 순서대로 문서를 싣고, 그 뒤에 기록 템플릿을 통째로 싣습니다. 검수자는 자기 정의가 밝힌 템플릿 대신 이 템플릿으로 답합니다. 회차의 제목과 판정 블록은 템플릿이 무엇을 말하든 Owlery의 형식을 지킵니다. 단계의 `provider`는 `claude`이고, `model`은 사람이 고르는 별칭 가운데 하나입니다. Owlery는 이것을 지키지 않는 모듈을 저장소 안의 경로와 키를 밝혀 거절합니다.
check: apps/desktop/test/workflow.test.ts apps/desktop/test/inspector-repository.test.ts apps/desktop/test/chain-command-workflows.test.ts

**워크플로 파일은 Owlery의 두 뼈대 가운데 하나를 밝히고, 그 `stages`는 그 뼈대가 가진 단계 종류의 내용만 담습니다.** Owl Chain의 뼈대인 `rounds-then-inspection`은 `frame`, `build`, `round`, `fix-pass`, `judgment`를 두고, 이 단계들은 차례로 framer, crafter, proofer, crafter, orchestrator로 돕니다. `inspection-alone`은 `frame`, `build`, `judgment`를 두고, 이 단계들은 차례로 framer, crafter, orchestrator로 돕니다. 이 뼈대는 구현 뒤에 Owl Chain의 경로 *검수만*처럼 전체 검사와 검수를 돌리고, 리뷰 회차, 지적 수정, 수렴 판단은 돌리지 않습니다. 두 뼈대 모두 워크플로의 검수자 모듈이 정한 검수로 끝나고, 단계 종류마다의 도구 허용 범위는 두 뼈대에서 같습니다. Owlery는 다른 뼈대를 밝히거나, 뼈대에 없는 단계를 밝히거나, 뼈대에 있는 단계가 빠진 파일을 그 파일과 키를 밝혀 거절합니다.
check: apps/desktop/test/workflow.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/chain-command-stages.test.ts

**뼈대는 커밋된 기록의 함수인 코드로 남고, 어떤 워크플로 파일도 순서를 적지 않습니다.** [모든 워크플로에 성립하는 것](#모든-워크플로에-성립하는-것)의 규칙은 저마다 그 함수의 성질이고, 케이스가 Owlery가 가진 뼈대마다 각 규칙을 지킵니다. 순서를 엔진이 돌리는 단계, 간선, 조건의 데이터로 쓰면, 사람의 파일마다 모든 커밋을 읽은 검수로 끝난다는 것을 따로 보여야 하고, 파일 하나의 실수가 아무 단계도 읽지 않은 것을 합격시키는 체인이 됩니다. PR 검사는 앱 없이 저장소가 고정한 버전으로 돌고 `Review` 행에서 두 모양, 리뷰 회차가 있는 것과 없는 것만 읽으며, 둘 다 전체 검사와 검수 앞에 섭니다. 그래서 다른 모양의 뼈대가 남긴 기록은 Owlery가 무엇을 돌렸든 검사를 통과하지 못합니다. 사람에게 필요한 모양은 Owlery의 한 릴리스에서 함수 하나와 그 케이스로 더합니다. 이슈 #349가 두 번째 뼈대를 더할 때 #322의 처음 선택과 견주어 이것을 다시 따졌습니다.

**전체 검사의 단계는 작업의 검수자 모듈에 있는 검사를 모듈의 순서대로 하나씩 돌리고, 처음 실패한 검사에서 그 이름을 밝히며 멈춥니다.** 검사의 명령은 단계를 읽은 head가 담은 `config.json`의 `Broad gate` 값이거나 `Heavy commands`에 있는 그 검사의 항목 값이고, 검사의 입력은 `Check inputs`에 있는 그 검사의 항목이며, 전체 검사의 항목과 같은 식으로 읽습니다. Owlery는 검사의 명령을 띄우기 전에 모듈이 밝힌 모든 검사의 명령을 읽고, `config.json`에 명령이 없는 검사가 있으면 그 검사와 키를 밝히며 단계를 멈춥니다. [모든 워크플로에 성립하는 것](#모든-워크플로에-성립하는-것) 5가 말하는 대로, 단계는 가장 새로 통과한 실행이 head에서 성립하지 않는 검사만 돌립니다. 그래서 입력이 바뀌지 않은 검사는 다시 돌지 않습니다. 검사마다 전체 검사가 도는 그대로 돕니다. 전체 검사의 자리에서 기기의 차례를 받고, 같은 시간 한도를 지키며, 자기 몫의 메모 파일을 받고, 기기가 부하를 넘긴 동안 첫 실행이 실패했으면 혼자서 한 번 더 돕니다. 통과한 실행은 다음 검사가 시작되기 전에 블록으로 커밋되고, 실패한 실행은 실행 블록을 커밋하지 않습니다. 검수는 모듈의 모든 검사가 head에서 성립할 때만 빚집니다. 전체 검사의 단계가 돌린 실행만 셈에 들어가므로, 빌드 단계나 사람이 같은 명령을 돌린 것은 그 검사의 실행이 아닙니다.
check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-command-workflows.test.ts apps/desktop/test/gate-checks-values.test.ts

**검수의 프롬프트는 작업의 검수자 모듈에 있는 검사를 하나하나 밝히고, 브랜치가 검사의 명령이나 입력을 바꾼 곳도 하나하나 밝힙니다.** 검사의 실행이 검수한 커밋보다 앞선 커밋을 밝히면 프롬프트는 그 커밋을 밝힙니다. 검수한 커밋과, 그 커밋이 작업의 기준과 마지막으로 공유한 커밋에서 검사의 명령, 곧 `Broad gate`나 `Heavy commands`에 있는 그 검사의 항목이 다르거나 `Check inputs`에 있는 그 검사의 항목이 다르면, 프롬프트는 그 검사와 키와 두 값을 밝힙니다. 검사는 브랜치 자신의 `config.json`이 담은 명령을 돌리므로, 이것이 없으면 브랜치가 diff 말고는 드러나는 것 없이 자기 검사를 약하게 만들 수 있습니다.
check: apps/desktop/test/gate-checks.test.ts apps/desktop/test/chain-prompts.test.ts

**데몬의 체인에서 검사가 혼자 돌고도 실패하면 crafter의 패스가 그 실패에 답하고, 회차가 수정을 읽고, 검사가 다시 돕니다. 패스가 밝힌 케이스에서 검사가 다시 실패하면 체인이 멈춥니다.** 혼자 돌고도 실패했다는 것은 기기가 부하를 넘기지 않은 실행이나 혼자 도는 두 번째 실행에서 명령이 스스로 0이 아닌 코드로 끝났다는 뜻입니다. 데몬은 그것을 실패 기록으로 커밋하고, 어떤 커밋에도 담기지 않는 실행의 출력을 패스에 넘깁니다. 패스는 실행이 출력한 철자 그대로 실패한 케이스를 밝히며 기록을 `fixed`로 닫거나 `rejected`로 닫습니다. 닫는 블록은 어떤 검사도 통과시키지 않고, 전체 검사의 단계가 돌려 통과한 실행만 성립합니다. 검사가 혼자 돌고 다시 실패했는데 그 출력에 지난 패스가 밝힌 케이스가 있으면, 지난 패스가 실패를 `rejected`로 닫았으면, 또는 마지막 회차가 회차의 상한에 닿았으면 체인은 이유를 말하며 멈춥니다. 그래서 이 반복은 회차로 끝납니다. 리뷰 회차가 없는 경로, 수정 패스가 없는 뼈대, 패널의 체인 명령은 실패를 넘기지 않고, 실패한 검사는 거기서 사람을 위해 멈춥니다.
check: apps/desktop/test/chain-gate-failures.test.ts apps/desktop/test/chain-failed-gate.test.ts apps/desktop/test/chain-gate.test.ts

### 워크플로를 두는 곳과 나누는 법

Owl Chain의 두 파일은 앱에 실려 나가고, 앱의 버전이 곧 두 파일의 버전입니다. 저장소가 직접 둔 워크플로는 `agentory/workflows/<이름>.json`에 커밋되어 있고, 그 워크플로의 자체 문서는 폴더 `agentory/workflows/<이름>/`에 있습니다. Owlery는 작업이 치러야 할 단계를 읽는 커밋이 담은 그대로 이 파일과 문서를 읽습니다. 그래서 팀은 저장소로 그 파일을 나누고, 검수한 커밋은 검수가 읽은 그대로의 파일을 담고, 커밋되지 않은 변경은 따르지 않습니다. 저장소가 직접 둔 검수자 모듈은 `agentory/inspectors/<이름>.json`에 커밋되어 있고, 그 모듈의 자체 문서와 기록 템플릿은 폴더 `agentory/inspectors/<이름>/`에 있습니다. Owlery는 이것들을 워크플로를 읽는 그 커밋에서 읽습니다. 사람이 단계에 정한 기본 모델은 데몬의 상태이고, 데몬의 실행 폴더에 있는 `stage-models.json`에 두며, 설정 창에서 정합니다. 작업 하나의 선택은 그 작업의 `routing.md`에 있는 `Models` 행입니다. `round: sonnet, inspection: fable`처럼, 선택이 있는 단계마다 단계 이름과 쌍점과 모델을 적고 쉼표로 잇습니다. 읽히지 않는 행이 있으면 그 단계는 뜨기 전에 그 행을 밝히는 문장으로 멈춥니다. 그래서 아무도 고르지 않은 모델로 도는 단계는 없습니다. PR 검사는 이 행을 읽지 않습니다. 사람이 단계에 정한 범위는 기본 모델 옆, 실행 폴더의 `stage-ranges.json`에 두며, 이것도 설정 창에서 정합니다. 이 행에는 사람의 답과, 사람이 정한 범위 안에서 orchestrator가 고른 모델이 적힙니다. 이슈에서 넘겨받은 작업의 경로를 묶음이 쓰이기 전에 orchestrator가 판단할 때, orchestrator는 범위에 모델이 둘 이상 든 단계마다 모델을 고를 수 있고, 프레임 단계도 그 가운데 하나입니다. Owlery는 그 선택을 묻지 않고 이 행에 적으며, 범위 밖의 모델은 범위에서 가장 가까운 끝으로 옮겨 적습니다. 범위가 없고 묶음 뒤에 도는 단계는 대신 묻습니다. 묶음은 권고를 질문 하나로 묻고 그 답이 이 행을 씁니다. 범위에 모델이 하나만 든 단계는 판단하지 않습니다. 창의 세션은 경로를 묻는 호출 안에서 권합니다. `owl-chain`이라는 이름은 두 폴더 모두에서 앱만 씁니다. 작업의 커밋에 `agentory/workflows/owl-chain.json`이나 `agentory/inspectors/owl-chain.json`이 있으면 Owlery는 그 작업의 어떤 단계도 띄우지 않고 그 파일을 밝힙니다.

나눠 쓰는 워크플로나 검수자 모듈은 저장소에 있는 그 파일들입니다. 사람은 그 파일의 사본을 자기 `agentory/` 아래에 커밋해서 받아들이고, 사본에는 어디서 왔는지를 적습니다. Owlery는 어떤 모듈이 좋은지 막아 서는 문을 두지 않습니다. 판단은 사람이 하고, 모듈의 값어치는 누가 받아들이는지로 드러납니다.

**검수가 무엇을 뜻하는지는 그 블록에서 읽습니다.** 블록은 워크플로와 검수자 모듈을 밝힙니다. 읽는 사람은 검수한 커밋에서 워크플로의 파일과 모듈의 파일을 열거나, `owl-chain`이면 `rules:` 줄이 밝히는 Owlery 버전의 역할 묶음을 엽니다. 저장소가 직접 둔 워크플로도 역할 묶음의 문서를 밝히고, 그 문서는 그 버전의 묶음에 있습니다. 검사의 제목은, 제목이 가리키는 판정 블록마다 `workflow: owl-chain`이 있으면 Owl Chain을 밝힙니다.

**작업은 자기 `routing.md`의 `Workflow` 행이 밝힌 워크플로로 돌고, 그 행이 없으면 `agentory/config.json`의 `Workflow` 키가 밝힌 워크플로로, 그것도 없으면 Owl Chain으로 돕니다.** 행과 키는 워크플로의 이름을 담고, 어느 쪽에서든 `owl-chain`은 Owl Chain을 가리킵니다. 그래서 기본값이 다른 워크플로인 저장소에서도 작업 하나는 Owl Chain으로 돌 수 있습니다. 둘 다 워크플로의 파일을 읽는 그 커밋에서 읽습니다. 읽히지 않는 행이나 키, 그 커밋에 파일이 없는 이름, 불러오는 코드가 거절하는 파일이 있으면 그 단계는 뜨기 전에 파일과 키, 또는 그 행을 밝히는 문장으로 멈춥니다. 읽히지 않는 `Models` 행과 같습니다. 그래서 아무도 고르지 않은 워크플로로 도는 단계는 없습니다. 워크플로의 `inspector`가 그 커밋에 없는 모듈을 밝히거나 불러오는 코드가 모듈을 거절하면, 전체 검사를 포함해 그 작업의 단계마다 같은 식으로 멈춥니다. 단계의 순서와 단계 종류마다의 도구 허용 범위는 어느 워크플로에서나 Owlery의 것이고, 검수자의 에이전트는 어느 검수자 모듈에서나 역할 묶음의 것입니다. 브랜치 자신의 커밋이 단계가 도는 워크플로의 파일이나 그 폴더의 경로를 바꿨으면, 라운드와 검수의 프롬프트는 그 경로를 하나씩 밝힙니다. 브랜치의 세션이 뒤 라운드가 싣는 문서를 바꿀 수 있기 때문입니다. PR 검사는 이 행도 키도 읽지 않습니다. Owlery의 코드는 이 행을 쓰지 않습니다. 사람이나 브랜치의 세션이 쓰고, Owlery가 `routing.md`를 고쳐 쓸 때는 이 행을 그대로 둡니다.
check: apps/desktop/test/workflow-choice.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/chain-prompts.test.ts apps/desktop/test/workflow-choice-names.test.ts

**사람은 나눠 쓰는 워크플로나 검수자 모듈을 그 저장소의 주소에서, 먼저 읽은 커밋 하나로 받아들이고, 사본은 `source` 키에 그 주소와 자신이 온 커밋을 적습니다.** 주소는 사용자나 비밀번호를 담지 않은 `https://` 주소이거나 `file://` 주소이고, `<owner>/<repo>`는 GitHub의 저장소를 가리킵니다. Owlery는 사람의 git으로 출처의 `HEAD`가 가리키는 커밋에서 출처를 읽고, 저장소가 자기 것을 두는 경로에 있는 워크플로와 모듈을 하나씩 보여 줍니다. 그때 주소, GitHub 주소가 밝히는 소유자, 불러오는 코드가 각 파일에서 읽은 것을 함께 보여 줍니다. 불러오는 코드가 거절하는 파일과, 저장소에 이미 다른 파일로 있는 이름은 받아들이기를 내놓지 않습니다. 사본은 출처의 파일에 `repository`와 `commit`을 담은 `source`를 더한 것과, 같은 이름의 출처 폴더를 파일 하나하나 그대로 옮긴 것입니다. 검수자 모듈이 출처 자신의 것인 워크플로는 그 모듈과 함께 받아들입니다. 커밋은 무엇이든 쓰기 전에 경로 하나하나와 제목과 브랜치를 보여 주고, 그 경로만 담고, 저장소의 훅을 돌리고, 푸시하지 않습니다. 출처의 `HEAD`가 가리키는 커밋의 트리가 사본의 파일이나 폴더에서 사본의 커밋과 다르면 사본에는 새 판이 있습니다. 대화상자는 열릴 때 이를 확인하고, 새 판으로 올리는 일도 먼저 읽는 같은 커밋으로 출처의 새 판을 사본 위에 씁니다. `source` 키가 없는 워크플로나 모듈은 저장소 자신의 것이고, 사람은 다른 사람이 읽을 수 있는 주소로 저장소를 푸시해서 펴냅니다. Owlery는 나눠 쓰는 파일을 모으거나 보관하는 서비스를 돌리지 않습니다. 그래서 출처를 읽을 수 없어도 커밋된 사본은 모두 그대로 돕니다.
check: apps/desktop/test/copy-source.test.ts apps/desktop/test/source-reads.test.ts apps/desktop/test/adoption.test.ts apps/desktop/test/daemon-adoptions.test.ts apps/desktop/test/view-adoptions.test.ts

**사람은 나눠 쓰는 워크플로나 검수자 모듈을 그 저장소가 단 토픽 `owlery-workflow`로 GitHub 전체에서 찾고, 받아들이기 전에 그 출처를 밝힌 사본이 GitHub에 몇 개 있고 어느 저장소에 있는지 봅니다.** 검색은 사람이 누를 때만 사람 자신의 `gh`로 GitHub에 닿고, GitHub의 검색이 그 토픽과 사람이 적은 낱말로 내놓는 저장소를 가장 최근에 푸시된 것부터 보여 줍니다. 각 저장소는 다른 출처처럼 그 주소로 보여 줍니다. 수는 GitHub의 코드 검색이 출처의 경로에서 찾는 사본의 수입니다. 사본마다 `source` 키에 출처의 주소를 밝히고, 사람이 읽을 수 있는 저장소의 기본 브랜치에 있는 것만 셉니다. 그래서 이 수는 적어도 그만큼이라는 수이지 전수가 아닙니다. 데몬은 검색과 수 세기에 GitHub가 준 답을 1분 동안 간직하고, 같은 요청에는 GitHub가 언제 준 답인지 밝히며 그 답으로 답합니다. 그래서 다시 묻는 사람은 GitHub의 한도를 쓰지 않습니다. 저장소의 대화상자는 저장소가 GitHub 주소에 자기 워크플로나 모듈을 둘 때 토픽을 달자고 내놓고, 사람이 확인할 때만 답니다. 보여 준 모듈을 저장소의 `Accepted inspectors`가 빼놓았거나, 보여 준 워크플로의 모듈을 빼놓았으면, 사람이 받아들이기 전에 그렇다고 밝힙니다. `gh`가 없거나 로그인하지 않았을 때, GitHub의 검색 한도에 걸렸을 때는 저마다 이유를 밝히고, 주소로 보기, 받아들이기, 새 판으로 올리기는 그 어느 것도 필요하지 않습니다. Owlery는 모듈을 스스로 판단해 순서를 매기지 않으므로, 모듈의 가치는 누가 받아들이는지에서 드러납니다.
check: apps/desktop/test/github-search.test.ts apps/desktop/test/github-answers.test.ts apps/desktop/test/shared-search.test.ts apps/desktop/test/shared-users.test.ts apps/desktop/test/publish-mark.test.ts apps/desktop/test/daemon-shared-github.test.ts apps/desktop/test/github-search-limit.test.ts

### 모든 워크플로에 성립하는 것

워크플로 파일이 무엇을 말하든, 그 파일이 밝힌 뼈대가 무엇이든, Owlery의 코드가 명세의 불변식 일곱 가지([모든 workflow의 불변식](https://github.com/MichaelYcJo/aicd-workflows/blob/main/spec/aicd.ko.md#5-모든-workflow의-불변식))를 아래처럼 지킵니다.

1. **만든 쪽은 합격시키지 않는다.** 검수하는 세션은 작업을 하나도 만들지 않았습니다. 검수하는 세션이 작업을 만든 세션 가운데 하나이면 Owlery는 판정을 쓰지 않고, 검사도 그런 블록을 거절합니다. 저장소가 직접 둔 검수자 모듈에서는, 브랜치가 기준과 마지막으로 공유한 커밋 뒤로 그 모듈의 파일이나 그 폴더의 파일을 바꿨으면 Owlery는 전체 검사도 검수도 돌리지 않고 바뀐 경로를 하나씩 밝힙니다. 그 파일들은 검수자의 규칙이므로, 그러지 않으면 작업을 만든 세션이 자기 작업을 판정하는 쪽의 규칙을 쓰게 되기 때문입니다.
2. **커밋 하나.** 검수는 커밋 하나를 가리킵니다. 그 커밋 뒤로 마감 기록 말고 다른 것이 바뀌지 않았을 때만 head에서 합격이고, 그렇지 않으면 효력을 잃습니다. 해결을 git이 만든 베이스 머지는 예외입니다. 이 답은 head에 커밋된 기록에서만 읽습니다. Owlery가 그것을 어떻게 읽는지는 [Owlery가 읽는 세 상태](#owlery가-읽는-세-상태)에 있습니다.
3. **판단하는 쪽은 판단 대상을 고치지 않는다.** 기록은 하나하나 Owlery의 코드가 쓰고 커밋하며, 리뷰하거나 검수하는 단계는 파일을 쓰는 도구를 하나도 갖지 않습니다. 데몬의 체인에서는 단계의 세션이 그 허용 범위가 정한 샌드박스 안에서 돕니다. 칸에서는 역할이 자기 도구를 정의에 적은 서브에이전트이고, 사람의 권한 설정이 그 호출에 답합니다. 이 부분은 이슈 #286이 맡습니다.
4. **아무도 건너뛰지 못하는 연결은 코드가 지킨다.** 다음에 할 단계는 커밋된 기록에서 뼈대의 함수를 거쳐 나옵니다. 어떤 문서도, 어떤 에이전트도 단계를 시작하거나, 순서를 정하거나, 건너뛰지 않습니다.
5. **선언한 검사는 검수한 커밋에서 성립한다.** Owl Chain의 검수자 모듈은 저장소의 `Broad gate` 명령을 유일한 검사로 밝히고, 저장소가 직접 둔 모듈은 그보다 많은 검사를 밝힐 수 있습니다. Owlery의 코드가 검사마다 돌리고, 통과한 실행은 하나하나 `trail/gate.md`에 있습니다. 검사의 실행은 검수한 커밋에서 돌았거나, 그보다 앞선 커밋에서 돌았고 `config.json`의 `Check inputs`가 밝히는 그 검사의 입력 가운데 두 커밋 사이에서 다른 경로가 없으며, 그 사이 브랜치 자신의 커밋이 그 입력의 경로를 바꾼 적이 없을 때 검수한 커밋에서 성립합니다.
6. **검수는 무엇이 자신을 냈는지 밝힌다.** 판정 블록은 워크플로, 검수자 모듈, 작업을 만든 세션 하나하나, 검수한 세션, 그 모델, Owlery의 버전을 밝힙니다.
7. **hotfix 브랜치가 아니면 합격한 검수 없이는 PR이 없고, 판정은 검사다.** Owlery의 체인은 합격한 head에서만 PR을 열고, 릴리스를 닫는 일은 PR을 하나 더 엽니다. 릴리스 브랜치에서 기본 브랜치로 가는 릴리스의 PR이고, 이 PR은 작업을 선언하지 않으므로 검사는 `Not judged: no work item is declared`로 통과시킵니다([순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)). 사람이 작업 화면에서 누르면 합격한 head에서도 PR을 열고, 이름이 저장소의 hotfix 접두사로 시작하는 브랜치에서는 검수 없이도 엽니다([검수와 그 검사](#검수와-그-검사)). Owlery는 이렇게 연 PR을 하나하나 기록하고 그 수를 보입니다. 급한 수정은 검수를 기다릴 수 없고, 소유자가 2026-11-19에 이 예외를 정했습니다. Owlery는 검사 `inspection`을 올리며, 리뷰를 쓰지 않습니다. Owlery가 PR을 머지하는 것은 사람이 그 작업의 목적지로 머지를 골랐고, 그 PR이 사람이 그때 고른 base로 가고 그 base가 사람이 머지하는 브랜치가 아니며, 사람이 바꾼 작업의 경로가 커밋을 기다리지 않고 그 작업의 체인이 돌고 있지 않으며(그 커밋은 head를 옮기고 그 체인은 head를 다시 판정하기 때문입니다, #705), PR의 head에서 검수가 합격이고, 그 head가 Owlery가 PR 본문과 함께 마지막으로 보낸 커밋이어서 본문이 그 검수를 담고, 그 head가 GitHub에 있는 base의 끝 커밋을 품고, GitHub가 그 head에 늘어놓는 검사마다 가장 새 실행이 통과했거나, 중립으로 끝났거나, GitHub가 건너뛰었으며 그중 검사 `inspection`이 `SUCCESS`로 끝났고, 그 head에서 GitHub Actions의 워크플로마다 가장 새 실행이 끝나 통과했거나, 중립으로 끝났거나, GitHub가 건너뛴 동안뿐입니다. `NEUTRAL`이나 `SKIPPED`로 끝난 `inspection`은 아무것도 판정하지 않았으므로 통과가 아닙니다. 같은 head에서 같은 이벤트로 돈 같은 워크플로의 더 늦은 실행이 대신한 검사 실행은 어디에서도 읽지 않습니다. 다만 Owlery가 실행의 이벤트를 읽지 못한 검사는 그 검사의 실행을 모두 읽습니다. 검사 `inspection`은 GitHub가 그 실행을 어느 워크플로와 이벤트 아래에 두든 이름만으로 가장 새 실행을 읽습니다. Owlery는 한 base로 PR을 한 번에 하나씩 머지하고, 여럿의 머지가 한꺼번에 요구되면 먼저 만든 작업이 먼저 가며, 저장소와 base에 걸린 GitHub의 규칙이 함께 허락하는 방식으로, 그 가운데 사람의 기본 방식이 있으면 그것으로 머지합니다. 사람이 머지하는 브랜치로 Owlery가 머지하는 것은 기본 브랜치로 가는 릴리스의 PR 하나뿐입니다. 사람이 "Open a release" 대화 상자에서 열었고 거기서 릴리스의 머지와 태그를 Owlery에 맡긴다고 답한 릴리스를 닫는 일 안에서, [순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)가 말하는 조건이 설 때만 머지합니다. head가 base의 끝 커밋을 품지 않은 PR은 기다립니다. base가 움직여도 GitHub은 검사를 다시 돌리지 않기 때문입니다. 작업의 PR은 리뷰 하나가 변경을 요청했고, 같은 로그인이 뒤에 남긴 리뷰가 승인하지 않았고, 누구도 GitHub에서 그 요청을 기각하지 않은 동안에도 기다립니다. 봇의 리뷰도 여기에 들고, 의견만 남긴 리뷰는 아무것도 바꾸지 않으며, 작업의 줄은 누가 변경을 요청했는지 대며 기다린다고 말합니다. Owlery는 이를 위해 머지 차례에서 GitHub에 머지를 청하기 바로 전에 PR의 리뷰를 모두 읽고, 그 읽기가 실패하면 머지를 멈춥니다. 그 읽기 뒤에 올라온 요청은 보지 못합니다. 동료의 변경 요청은 사람이 앞서 맡긴 머지가 넘어서지 않기를 바라는 단 하나의 멈춤입니다. 릴리스의 PR도 사람이 Owlery에 머지를 맡긴 릴리스를 닫는 일 안에서 같은 규칙으로 기다립니다. 닫는 일은 머지 차례에서 그 PR의 리뷰를 모두 읽고, 변경 요청이 서 있거나 그 읽기가 실패하면 머지를 멈추며, "Open a release" 대화 상자의 릴리스 줄이 닫는 일이 무엇을 기다리는지 말하는 자리에서 누가 변경을 요청했는지 댑니다. 사람이 GitHub에서 릴리스의 PR을 직접 머지하면 그 요청을 넘어 머지되고, 닫는 일은 그 머지에 태그를 답니다. 사람이 머지하는 브랜치는 저장소의 기본 브랜치와, 저장소 설정이 담은 패턴에 맞는 브랜치이고, 기본 브랜치는 설정이 무엇을 담든 그 안에 듭니다. 사람이 작업 화면에서 "Merge"를 누르는 것은 사람 자신의 머지이고 사람의 `gh`로 위의 방식에 따라 한 base로 한 번에 하나씩 하므로, 위의 조건은 그 누름을 막지 않고 다음 조건만 막습니다. 데몬은 누르는 순간 브랜치의 head와 그 head의 검수와 PR을 다시 읽고, PR이 열려 있고 draft가 아니며 GitHub의 PR head가 브랜치의 head이고, 그 head에서 검수가 합격이고 작업의 체인이 PR 단계가 실패한 곳에서 멈춰 있지 않으며 그 head가 PR이 보냈다고 저장한 커밋, 곧 Owlery가 PR 본문과 함께 마지막으로 보낸 커밋이며, 사람이나 pane의 세션이 열어서 Owlery가 열려 있는 것을 찾은 PR에는 Owlery가 그 head에서 합격한 검수를 본문에 써넣기 전까지 그런 커밋이 없는 것(이슈 #1463)이거나, 그 head에 합격한 검수가 없고 브랜치가 hotfix 브랜치일 때만 머지합니다([검수와 그 검사](#검수와-그-검사)). 데몬은 그 head를 GitHub에 밝히므로, 읽은 뒤에 head가 움직였으면 GitHub이 머지를 거절합니다. 나머지는 base에 걸린 GitHub의 규칙이 정하고 필수 검사도 그 안에 듭니다. GitHub이 충돌, 막힌 머지, 뒤처진 head를 알리면 작업 화면이 단추 옆에서 그것을 말하고, GitHub이 거절하면 GitHub이 댄 까닭을 보입니다. 변경을 요청한 리뷰는 누름을 막지 않습니다. 작업 화면은 PR의 댓글을 마지막으로 읽은 대로, 변경 요청이 서 있는 로그인을 단추 옆에 하나하나 대고, 누르면 그 요청을 넘어 머지합니다. Owlery는 합격한 검수 없이 hotfix 브랜치에서 누름으로 한 머지를 하나하나 기록하고 그 수를 보입니다.
check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-records.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/chain-skeletons.test.ts apps/desktop/test/daemon-open-pull-request.test.ts apps/desktop/test/pr-check-hotfix.test.ts apps/desktop/test/daemon-merge-pull-request.test.ts apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/release-close.test.ts apps/desktop/test/daemon-release-close.test.ts apps/desktop/test/changes-requested.test.ts apps/desktop/test/merge-reviews.test.ts apps/desktop/test/watch-merge.test.ts

### Owl Chain에만 있는 것

리뷰 회차와 수정 패스, 회차가 수렴하는지에 대한 판단, 회차의 상한, 역할 묶음 `agents/`의 역할 정의, 검수의 표 둘은 Owl Chain의 것입니다. 다른 워크플로는 이것들을 하나도 갖지 않을 수 있습니다. `inspection-alone`은 리뷰 회차를 돌리지 않고, 워크플로 자체의 단계는 그 폴더의 정의로 돌 수 있습니다. **전체 검사는 Owl Chain만의 것이 아닙니다. 모든 검수자 모듈이 전체 검사를 한 번 밝히고, Owl Chain의 모듈은 그것을 검수 전의 유일한 검사로 밝힙니다.** 저장소가 직접 둔 모듈은 그 옆에 `Heavy commands`의 다른 명령을 밝힐 수 있고, 그 검수는 어떤 검사가 돌았는지를 밝힙니다. 그래서 Owl Chain의 검수가 보증하는 것, 곧 전체 검사의 입력에서 검수한 커밋과 트리가 같은 커밋에서 전체 검사가 통과했다는 것은 어느 검수자 모듈의 검수도 보증합니다([docs/product.ko.md](product.ko.md#검수가-보장하는-것과-보장하지-않는-것)).

Owl Chain의 회차는 `reopens:`나 `recurs:` 줄로 이어진 지적의 사슬이 세 번째 지적에 이를 때, orchestrator가 회차가 수렴하지 않는다고 판단할 때, 그리고 회차의 상한에서 모든 지적을 고치기를 멈춥니다. Owlery의 데몬이 체인을 돌리면 그 회차부터 열린 `must`는 orchestrator가 정리하고, 열린 `should`는 저마다 후속 이슈로 갑니다. 칸에서는 체인이 거기서 멈추고 사람의 말을 기다립니다([순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가)).

### 아직 어떤 코드도 읽지 않는 것

검수자 모듈의 단계 에이전트는 역할 묶음에 있는 검수자의 정의입니다. 워크플로 자체의 단계는 그 폴더의 정의를 밝힐 수 있지만(#756), 모듈의 단계는 그럴 수 없기 때문입니다(#781). 창에서 워크플로와 검수자 모듈을 고치는 편집기는 마일스톤 `workflows: a person's own, and shared`에 있는 이슈 #350의 것입니다. 역할 묶음에는 tracer도 `agentory/parity.json`을 읽는 것도 없으므로, Owlery의 어떤 단계도 어떤 검사도 저장소의 코드를 그 파일이 밝힌 원본과 견주지 않습니다.
