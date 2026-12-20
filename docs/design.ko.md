# 디자인: 창이 가진 자기 모습

*[English](./design.md) · 한국어*

이 문서는 Owlery의 창이 어떻게 보이고 어떻게 말하는지를 적습니다. 원칙, 세 테마, 테마가 그릴 때 쓰는 모든 값, 부분마다의 형태, 문구의 말투, 그리고 피하는 것입니다. 창을 바꾸는 변경은 이 문서에 대어 읽습니다. 창과 이 문서가 다르면 둘 가운데 하나가 틀린 것이고, 그 차이를 찾은 변경이 어느 쪽이 틀렸는지 말합니다. 테마가 무엇을 바꿀 수 있는지는 [product.ko.md](product.ko.md)가 정하고, 테마 하나하나는 이 문서가 정합니다.

## 원칙

창을 바꾸는 변경은 아래를 모두 지킵니다. 지키지 않으려면 같은 PR에서 이 문서를 고치고 이유를 적습니다.

1. **밀랍으로 된 것은 검수 표식 하나입니다.** 붉은색은 검수 표식에만 씁니다. 단추와 표시와 실패는 다른 색을 씁니다. 그래서 화면의 붉은색은 언제나 작업을 하나도 만들지 않은 검수자가 이 커밋을 합격시켰다는 뜻입니다. 올빼미는 검수 표식이 있는 자리에 그리고, Night watch에서는 기다리는 표시의 눈으로 그리며, 창의 다른 곳에는 그리지 않습니다.
2. **창은 알리고, 대화하지 않습니다.** 창은 작업마다 에이전트가 무엇을 했고 무엇이 필요한지를 보입니다. 말풍선, 프롬프트 입력 상자, 모델이 만들었다는 표시는 그리지 않습니다. 작업함의 모든 줄이 에이전트가 한 일이므로 그런 표시는 아무것도 말하지 않습니다.
3. **신호는 하나이고, 사람이 필요한 곳에만 씁니다.** 테마마다 작업에 사람이 필요하다고 말하는 방법이 하나 있습니다. Night watch에서는 눈의 노란색이고, Register와 Desk에서는 진한 잉크로 채운 표시입니다. 포인터가 올라간 곳, 선택한 것, 검색에 맞은 글자, 키보드 초점은 테마의 잉크로 그리고, 어느 것도 Night watch의 노란색을 쓰지 않습니다.
4. **상태는 세 번 말합니다. 형태로, 색으로, 문구로.** 어느 상태도 색만으로 다른 상태와 구분하지 않습니다. Night watch에서 기다림과 실패는 같은 노란색을 씁니다. 밝은 모양에서는 선택된 줄의 글자가 기준을 지키도록 실패 쪽이 한 단계 어둡고, 둘은 형태와 문구로 갈립니다.
5. **테마는 토큰입니다.** 테마는 색, 글꼴, 질감, 검수 표식에 드는 빛, 그리고 가장자리와 괘선과 표시의 형태를 바꿉니다. 배치, 문구, 표식의 그림, 밀랍의 붉은색, 하나뿐인 움직임의 길이는 어느 테마의 것도 아닙니다. 페이지의 선택자와 렌더러의 모듈은 테마나 모양의 이름을 부르지 않습니다.
6. **창은 겉모습에 메모리를 쓰지 않습니다.** 글꼴은 시스템의 것입니다. 어느 테마도 글꼴, 삽화, 판 뒤에 까는 그림을 불러오지 않고, 판 뒤의 것을 흐리게 하지 않습니다.
7. **모서리는 작고, 원은 둥근 것에만 씁니다.** 테마는 모서리 넷으로 된 단계 하나를 정하고, 어느 것도 8px을 넘지 않습니다. 완전한 원은 검수 표식, 상태 표시, 종의 점을 그리고, 단추, 입력 칸, 칩, 사람의 사진에는 쓰지 않습니다.
8. **모든 형태는 여기에 적습니다.** 줄, 단추, 메뉴, 대화 상자는 테마마다 형태가 하나이고, 「부분과 그 상태」에 있습니다. 이 문서에 없는 형태가 필요한 변경은 먼저 여기에 그 형태를 더합니다. 작업마다 제 형태를 따로 그리지 않게 하려는 것입니다. 형태를 그리는 PR이 이 문서의 두 언어판에 그 행을 직접 쓰고, 릴리스의 settle에 남겨 두지 않습니다. settle이 쓰는 행은 형태가 나간 뒤에야 오고, 그때는 고치려던 행을 다른 작업이 이미 고쳐 썼을 수 있습니다.
9. **글자와 표시는 바탕에서 도드라집니다.** 글자는 그 아래 바탕에 대해 4.5 대 1 이상입니다. 24px 이상이거나 굵은 18.66px 이상인 글자는 3 대 1 이상입니다. WCAG 2.2의 AA 수준입니다. 상태 표시와 키보드 초점의 고리는 둘레의 바탕에 대해 3 대 1 이상입니다. 바탕은 그 자리에 실제로 그려진 것입니다. 창의 바탕뿐 아니라 선택한 줄의 바탕과 포인터 아래의 바탕도 해당합니다. 이 기준에 못 미치는 값은 모든 테마에서 바꿉니다. 예전부터 그랬다는 이유로 값을 그대로 두는 테마는 없습니다. 부분을 누르는 동안에만 그려지는 바탕에는 이 기준을 적용하지 않습니다. 그 바탕은 누르는 동안에만 있고, 그 부분의 글자는 누르기 전에 이미 읽었기 때문입니다. 쓸 수 없어 세기의 45%로 그리는 단추에도 이 기준을 적용하지 않습니다.

check: apps/desktop/test/themes.test.ts

## 모든 테마가 함께 가진 것

- **배치와 그 치수.** 단, 글자 크기, 간격의 단계, 부분의 높이와 너비, 그리고 하나뿐인 움직임의 길이 120ms입니다. 페이지 자신의 `:root`에 있고, 「배치의 치수」가 모두 적습니다. 테마는 치수를 갖지 않습니다.
- **문구.** 모든 테마에 한 벌이고, 말투는 「창의 문구가 가진 말투」가 정합니다.
- **검수 표식.** 표식의 그림과 밀랍의 붉은색은 AgenticSeal의 것이고, `TRADEMARKS.md`가 그 권리를 밝힙니다. 검수 전에는 그 자리가 테마 자신의 색조로 바탕에 빈 채로 눌려 있고, 작업함의 줄은 검수의 자리로 끝납니다. 작업에 검수가 없고 작업의 경로가 검수를 두지 않으면, 자리는 아무것도 그리지 않고, 줄에서는 자기 자리만큼의 공간을 그대로 둡니다.
- **시스템의 글꼴.** 문구는 산세리프로, 브랜치, 커밋의 해시, 경로, 줄 수, 터미널은 고정폭 글꼴로 씁니다.
- **붉은색은 검수 표식에만 쓰고, 실패는 붉지 않습니다.**
- **말풍선 표시가 없습니다.** 어느 테마도 기다림을 말풍선으로 그리지 않습니다.
- **어두운 모양과 밝은 모양.**
- **터미널은 어둡게 둡니다.** 터미널은 그 안의 프로그램이 청하는 색을 그리고, 두 모양 모두에서 바탕이 어둡습니다.

## 테마

창의 테마는 셋입니다. Night watch, Register, Desk입니다. 처음 실행하면 어두운 모양의 Night watch로 엽니다.

- **테마와 모양은 따로 고릅니다.** 사이드바의 아래쪽에 고르는 자리가 둘 있습니다. 하나는 Night watch, Register, Desk를 내놓습니다. 다른 하나는 Dark, Light, Match the system을 내놓고, Match the system에서는 창이 열려 있는 동안 모양이 시스템의 모양을 따릅니다.
- **페이지는 둘을 다 지닙니다.** 페이지의 `html`에 있는 `data-theme`은 `night-watch`, `register`, `desk` 가운데 하나이고, `data-appearance`는 `dark`나 `light`입니다. `apps/desktop/src/renderer/themes.css`는 쌍마다 블록 하나를 갖고, 두 테마의 모든 차이는 그 블록의 사용자 정의 속성입니다.
- **고른 것은 남습니다.** 앱의 사용자 데이터 폴더에 있는 `appearance.json`이 `{"theme": …, "appearance": …}`를 갖습니다. `theme`이 `night-desk`, `letter`, `system`인 예전 형식의 파일은 Night watch의 어두운 모양, 밝은 모양, 시스템의 모양으로 읽습니다.

| | Night watch | Register | Desk |
|---|---|---|---|
| 생각 | 창을 엠블럼, 곧 검은 바탕의 흰 올빼미에서 그립니다. 올빼미의 노란 눈이 작업에 사람이 필요하다고 말하는 하나뿐인 색입니다. | 창은 검수에 합격한 작업을 올리는 대장입니다. 그래서 괘선을 친 기록부로 그리고, 그 위에서 잉크가 아닌 것은 검수 표식 하나입니다. | 밤의 따뜻한 책상과 편지지 한 장입니다. 테마가 생기기 전의 창 그대로이고, 잉크만 「원칙」의 기준에 맞게 진해졌습니다. |
| 신호 | 눈의 노란색을 사람이 필요한 곳에 씁니다. 기다리는 표시와 그 문구, 에이전트가 묻는 말의 가장자리, 실패입니다. | 기다림은 진한 잉크, 실패는 황토색입니다. | 기다림은 진한 잉크, 실패는 황토색입니다. |
| 글꼴 | 산세리프만 쓰고, 브랜치와 커밋은 고정폭 글꼴입니다. 세리프는 없고, 에이전트가 한 말도 산세리프로 씁니다. | 문구는 산세리프, 사람이 목록을 따라 내려가며 견주는 사실은 모두 고정폭 글꼴입니다. 브랜치, 커밋, 지난 시간, 개수입니다. 세리프는 Desk가 쓰는 자리에 씁니다. | 산세리프, 브랜치와 커밋의 고정폭 글꼴, 그리고 에이전트가 한 말과 요약 화면의 문장에 쓰는 세리프입니다. 밝은 모양에서는 제목도 세리프입니다. |
| 모서리 | 카드, 조작 단추, 줄, 칩이 8, 6, 6, 4px이고 두 모양이 같습니다. | 2, 2, 0, 0입니다. | 어두운 모양은 8, 6, 6, 4px, 밝은 모양은 4, 5, 5, 3px입니다. |
| 가장자리와 괘선 | 줄은 가장자리가 없는 타일입니다. 에이전트가 한 말은 도드라진 카드이고, 작업에 사람이 필요하면 왼쪽에 신호 색의 가장자리가 생깁니다. | 작업함의 줄마다, 그리고 기록 목록의 행마다 아래에 괘선이 있습니다. 기록 목록은 작업의 커밋, 바뀐 파일, 사실, 그리고 작업 트리 준비(Setup)가 복사했거나 복사하지 못한 경로입니다. 사이드바의 항목은 길잡이라서 괘선이 없습니다. 묶음의 머리는 사이드바의 바탕에 괘선을 친 띠입니다. 단추는 채우지 않고 가장자리로 그립니다. 에이전트가 한 말은 두 괘선 사이에 놓입니다. 앞에 있는 탭은 위쪽에 괘선이 있습니다. | 줄은 가장자리가 없는 타일입니다. 에이전트가 한 말은 도드라진 카드입니다. |
| 선택한 것 | 옅게 물든 타일입니다. | 왼쪽 가장자리에 진한 잉크의 2px 괘선, 그 아래 옅은 바탕입니다. | 옅게 물든 타일입니다. |
| 질감 | 두 모양 모두 없습니다. | 어두운 모양에는 없습니다. 밝은 모양의 오른쪽 단은 괘선이 있는 종이입니다. | 어두운 모양에는 없습니다. 밝은 모양의 오른쪽 단은 괘선이 있는 종이입니다. |
| 상태 표시 | 달의 위상과 올빼미의 눈입니다. 달은 일이 나아간 만큼 채워지는 원판이므로, 일이 얼마나 나아갔는지가 달이 얼마나 찼는지로 읽힙니다. 오른쪽 가장자리만 가늘게 채운 고리는 잠든 것입니다. 원판 없이 가로로 그은 선, 곧 지평선 아래로 진 달은 경로가 건너뛰는 승인 줄의 자리입니다. 반을 채운 원판은 일하는 중이고, 돌지 않습니다. 다 채운 원판은 끝났다는 뜻입니다. 채우는 색은 상태의 색이므로, 밝은 모양에서는 채운 쪽이 더 어둡고, 끝난 작업은 어두운 원판입니다. 눈동자가 있는 뜬 눈은 사람이 필요하다는 뜻입니다. 채운 세모는 실패입니다. 밝은 모양에서는 세모 둘레에 어둡게 한 노란색의 선이 있습니다. 밝은 노란색으로 채우기만 하면 바탕에서 도드라지지 않기 때문입니다. | 서식의 네모 칸입니다. 채운 칸은 사람이 필요하다는 뜻입니다. 반만 채운 칸은 일하는 중입니다. 체크한 칸은 끝났다는 뜻입니다. 빈 칸은 잠든 것입니다. 가로 선 하나로 그어 지운 빈 칸은 건너뛴 것입니다. 세로 획이 든 세모는 실패입니다. | 채운 원판은 사람이 필요하다는 뜻입니다. 도는 고리는 일하는 중입니다. 체크한 원은 끝났다는 뜻입니다. 초승달은 잠든 것입니다. 원 없이 가로로 그은 선은 건너뛴 것입니다. 세로 획이 든 세모는 실패입니다. |
| 승인 줄 | 줄이 자리를 두는 역할의 이름을 한 줄에 두고, 이름마다 앞에 표시를, 아래에 메모를 두며, 괘선으로 잇습니다. | 괘선을 친 블록이고, 줄이 두는 자리마다 한 칸씩입니다. 칸마다 표시와 역할 이름, 이름 아래의 메모가 들어갑니다. 검수자의 칸에 검수 표식이 들어갑니다. | 줄이 자리를 두는 역할의 이름을 한 줄에 두고, 이름마다 앞에 표시를, 아래에 메모를 두며, 짧은 괘선으로 잇습니다. |
| 치르는 값 | 노란색은 대부분의 도구가 경고에 쓰는 색입니다. 그래서 사람이 필요한 작업이 고장으로 읽힐 수 있습니다. | Desk보다 차갑게 읽힙니다. 에이전트가 한 말의 세리프가 스프레드시트로 읽히지 않게 막아 줍니다. | 셋 가운데 이웃 제품과 가장 가깝습니다. 따뜻한 어두운 바탕에 크림색 잉크이고, 밝은 모양에서는 제목이 세리프입니다. |

## 토큰

토큰은 페이지가 그릴 때 쓰는 사용자 정의 속성입니다. 이 절이 모든 토큰 값의 원본이고, `apps/desktop/src/renderer/themes.css`와 `apps/desktop/src/renderer/index.html`에 있는 페이지의 `:root`가 이 절을 따릅니다. 값을 바꾸는 변경은 이 문서, 영어판, 스타일시트를 한 커밋에서 함께 바꿉니다.

check: apps/desktop/test/themes.test.ts

이름이 말하는 것은 아래와 같습니다.

- `--scheme`: 스크롤 막대와 선택 목록처럼 시스템이 직접 그리는 부분을 어둡게 그릴지 밝게 그릴지입니다.
- `--font-*`와 `--weight-*`: 글꼴과 굵기 둘입니다. `--font-title`은 제목, `--font-said`는 에이전트가 한 말과 요약 화면의 문장, `--font-fact`는 지난 시간과 개수, `--font-terminal`은 터미널에 씁니다.
- `--ground*`와 `--texture`: 창, 사이드바, 작업 화면의 오른쪽 단, 카드, 입력 칸의 바탕과 오른쪽 단 위의 질감입니다.
- `--ink*`와 `--rule*`: 진한 것부터 옅은 것까지의 잉크와 괘선입니다.
- `--hover`, `--pressed`, `--selected*`, `--line-edge*`, `--group-*`: 줄, 사이드바의 항목, 탭이 포인터 아래에 있을 때, 눌렸을 때, 선택됐을 때의 바탕입니다. 그리고 사이드바에서 선택한 항목의 가장자리, 작업함의 줄이 가만히 있을 때와 선택됐을 때의 가장자리(가만히 있을 때의 것은 기록 목록의 행도 씁니다), 묶음의 머리의 바탕과 가장자리입니다.
- `--control*`, `--main*`, `--on-main`: 단추, 주 단추, 주 단추 위의 글자입니다.
- `--focus`, `--mark*`, `--badge*`: 키보드 초점의 고리, 검색에 맞은 글자, 새 커밋의 수입니다.
- `--state-*`, `--added`, `--removed`: 상태의 색이고, 상태 표시와 그 문구가 이 색을 씁니다. 기다림과 실패의 표시를 채우는 색, 더한 줄과 뺀 줄의 수, 저장소의 나눠 쓰는 워크플로 대화 상자의 계획이 더하고 빼는 파일의 줄, 그리고 파일의 diff에서 더한 줄과 지운 줄 앞의 `+`와 `−`, 16%로 깐 더한 줄의 바탕도 여기에 있습니다.
- `--terminal-*`: 터미널의 바탕과 잉크, 앞에 있는 탭의 이름표입니다.
- `--tab-green`, `--tab-blue`, `--tab-pink`: 사람이 터미널 칸의 탭에 표시하는 색이고, 탭 메뉴의 줄에 놓인 차례대로입니다. 탭의 막대와 줄의 견본이 이 색으로 그려집니다.
- `--inspection-*`: 검수 표식의 빈 자리의 색조, 합격에 드는 빛, 그리고 밀랍의 붉은색을 빼는 효력을 잃은 검수의 빛입니다. 다른 토큰은 붉은색을 갖지 않습니다.
- `--radius-*`: 카드, 조작 단추, 줄, 칩, 에이전트가 한 말, 검색에 맞은 글자의 모서리입니다.
- `--card-edge`, `--said-*`, `--backdrop`, `--dialog-shadow`, `--field-edge`, `--tab-edge`, `--dot-edge`, `--on-edge`: 페이지가 그림자로 그리는 가장자리, 켜진 아이콘 단추의 가장자리, 에이전트가 한 말의 바탕과 가장자리, 대화 상자의 뒤와 아래에 놓이는 것입니다.
- `--approval-*`: 승인 줄에서 역할 이름과 다음 자리를 잇는 괘선, 블록의 가장자리, 두 자리 사이의 가장자리입니다.
- `--shape-*`: 상태 표시이고, 16단위 정사각형 위의 경로입니다. 상태마다 `--shape-<state>`는 1.5px 선으로 그리고 `--shape-<state>-fill`은 채웁니다. `--shape-working-track`은 도는 부분 아래의 옅은 선이고, `--shape-working-turn`은 도는 부분입니다. `none`은 아무것도 그리지 않습니다. 경로가 건너뛰는 승인 줄 자리의 표시는 잠든 작업의 색 `--state-no-agent`를 쓰고, 모양은 그 자리만의 `--shape-skipped`와 `--shape-skipped-fill`입니다.

### 배치의 치수

어느 테마도 이 값을 바꾸지 않습니다. 페이지의 `:root`에 있습니다.

| 토큰 | 값 |
|---|---|
| `--size-caption` | `11px` |
| `--size-second` | `12px` |
| `--size-text` | `13px` |
| `--size-head` | `15px` |
| `--size-said` | `20px` |
| `--size-title` | `20px` |
| `--size-sentence` | `34px` |
| `--size-terminal` | `12px` |
| `--tracking-title` | `-0.01em` |
| `--weight-changed` | `650` |
| `--space-1` | `2px` |
| `--space-2` | `4px` |
| `--space-3` | `6px` |
| `--space-4` | `8px` |
| `--space-5` | `12px` |
| `--space-6` | `16px` |
| `--space-7` | `20px` |
| `--space-8` | `24px` |
| `--space-9` | `28px` |
| `--space-10` | `36px` |
| `--space-11` | `44px` |
| `--titlebar-height` | `44px` |
| `--sidebar-width` | `256px` |
| `--sidebar-line` | `28px` |
| `--icon-button` | `24px` |
| `--icon` | `16px` |
| `--control-height` | `28px` |
| `--head-height` | `52px` |
| `--tabs-height` | `34px` |
| `--strip-height` | `24px` |
| `--group-height` | `30px` |
| `--line-height` | `46px` |
| `--detail-line` | `26px` |
| `--summary-line-height` | `38px` |
| `--summary-title` | `300px` |
| `--list-width` | `404px` |
| `--facts-width` | `488px` |
| `--fact-label` | `76px` |
| `--said-height` | `260px` |
| `--dialog-width` | `460px` |
| `--menu-width` | `208px` |
| `--menu-width-most` | `340px` |
| `--line-mark` | `12px` |
| `--line-says-least` | `96px` |
| `--link-card-width` | `480px` |
| `--tab-width` | `240px` |
| `--dot` | `6px` |
| `--inspection-size-line` | `18px` |
| `--inspection-size` | `64px` |
| `--inspection-size-large` | `112px` |
| `--motion` | `120ms` |

**창은 가장 좁은 너비인 1,230 포인트보다 좁아지지 않고, 창이 선 디스플레이의 작업 영역이 그보다 좁으면 그 작업 영역의 너비보다 좁아지지 않습니다.** 1,230 포인트는 작업 항목의 탭 줄이 모든 자리의 탭과 "More tabs"를 온전히 담고, 화면의 머리가 단추들을 자기 줄 하나에 온전히 담는 너비입니다. 앱의 창 크기에서 칸 막대는 단추들 옆으로 탭에 216 px만 남겼고, 칸의 탭 하나가 줄의 가장자리 너머 보이지 않는 곳에 섰습니다(#1207). 가장 좁은 너비는 앞에 있는 탭의 더 굵은 글꼴로 그린 자리의 탭들, 저장하지 않았다는 표시가 붙은 "Files", "More tabs", 그리고 머리의 단추들로 정합니다. 사이드바와 오른쪽 단 옆에서 가장 많은 자리를 쓰는 것이 머리의 단추들이고, 그래서 칸의 탭은 언제나 "More tabs"로 닿을 수 있고 머리의 단추는 모두 보입니다. 창은 움직일 때, 그리고 디스플레이가 더해지거나 빠지거나 작업 영역이 바뀔 때 디스플레이를 다시 읽습니다. 그래서 화면이 좁아졌거나 더 좁은 화면으로 옮겨 간 사람의 창은 그 화면까지 좁아질 수 있습니다. 그때도 사이드바와 오른쪽 단은 자기 너비를 지키므로 그런 창에서는 작업 항목 화면에 남는 자리가 적고, #1216이 그것을 열어 두고 있습니다. 백그라운드에서 시작한 앱은 더 작은 화면에서도 자기 크기를 지키듯 어느 화면에서나 가장 좁은 너비를 지키므로, 테스트 묶음은 어느 기계에서나 같은 너비에서 탭 줄을 읽습니다.
check: apps/desktop/test/pane-tabs.test.ts

### Night watch

| 토큰 | 어두운 모양 | 밝은 모양 |
|---|---|---|
| `--scheme` | `dark` | `light` |
| `--font-ui` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` |
| `--font-mono` | `ui-monospace, "SF Mono", Menlo, monospace` | `ui-monospace, "SF Mono", Menlo, monospace` |
| `--font-serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` |
| `--font-title` | `var(--font-ui)` | `var(--font-ui)` |
| `--font-said` | `var(--font-ui)` | `var(--font-ui)` |
| `--font-fact` | `var(--font-ui)` | `var(--font-ui)` |
| `--font-terminal` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` |
| `--weight-title` | `650` | `650` |
| `--weight-said` | `500` | `500` |
| `--ground` | `#0f0f10` | `#f3efe6` |
| `--ground-side` | `#161617` | `#e9e5db` |
| `--ground-column` | `#0f0f10` | `#f3efe6` |
| `--ground-raised` | `#1c1c1e` | `#faf8f2` |
| `--ground-sunken` | `#0a0a0b` | `#fcfaf5` |
| `--texture` | `none` | `none` |
| `--ink-strong` | `#f3efe6` | `#0f0f10` |
| `--ink` | `#dcd9d1` | `#26262a` |
| `--ink-muted` | `#a3a097` | `#53514d` |
| `--ink-faint` | `#908e87` | `#62605c` |
| `--rule` | `rgba(243, 239, 230, 0.1)` | `#d5d0c4` |
| `--rule-soft` | `rgba(243, 239, 230, 0.055)` | `#e2ded3` |
| `--hover` | `rgba(243, 239, 230, 0.05)` | `rgba(15, 15, 16, 0.045)` |
| `--pressed` | `rgba(243, 239, 230, 0.08)` | `rgba(15, 15, 16, 0.07)` |
| `--selected` | `rgba(243, 239, 230, 0.1)` | `rgba(15, 15, 16, 0.085)` |
| `--selected-edge` | `none` | `none` |
| `--line-edge` | `none` | `none` |
| `--line-edge-selected` | `none` | `none` |
| `--group-ground` | `transparent` | `transparent` |
| `--group-edge` | `none` | `none` |
| `--control` | `rgba(243, 239, 230, 0.08)` | `#faf8f2` |
| `--control-hover` | `rgba(243, 239, 230, 0.13)` | `#fffefb` |
| `--control-pressed` | `rgba(243, 239, 230, 0.05)` | `#ece8de` |
| `--control-edge` | `inset 0 0 0 1px rgba(243, 239, 230, 0.1)` | `inset 0 0 0 1px #cbc6b9` |
| `--main` | `#f3efe6` | `#0f0f10` |
| `--main-hover` | `#fbf9f4` | `#26262a` |
| `--main-pressed` | `#dcd9d1` | `#000000` |
| `--on-main` | `#0f0f10` | `#f3efe6` |
| `--focus` | `#f3efe6` | `#0f0f10` |
| `--mark` | `rgba(243, 239, 230, 0.22)` | `rgba(15, 15, 16, 0.14)` |
| `--badge` | `rgba(243, 239, 230, 0.12)` | `rgba(15, 15, 16, 0.1)` |
| `--badge-ink` | `#f3efe6` | `#26262a` |
| `--state-waiting` | `#f2c033` | `#846000` |
| `--state-waiting-fill` | `var(--state-waiting)` | `#e9b61a` |
| `--state-working` | `#dcd9d1` | `#26262a` |
| `--state-finished` | `#908e87` | `#62605c` |
| `--state-no-agent` | `#908e87` | `#62605c` |
| `--state-failed` | `#f2c033` | `#7f5b00` |
| `--state-failed-fill` | `var(--state-failed)` | `#e9b61a` |
| `--added` | `#a9b88a` | `#4f6b2a` |
| `--removed` | `#a3a097` | `#53514d` |
| `--terminal-ground` | `#070708` | `#0f0f10` |
| `--terminal-ink` | `#cfccc4` | `#cfccc4` |
| `--terminal-strong` | `#f3efe6` | `#f3efe6` |
| `--inspection-blank` | `#1b1b1d` | `#ebe7dd` |
| `--inspection-blank-deep` | `#151516` | `#e4e0d5` |
| `--inspection-blank-ring` | `#242426` | `#f6f3ec` |
| `--inspection-blank-owl` | `#2c2c2f` | `#d6d1c4` |
| `--inspection-blank-ground` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` |
| `--inspection-blank-edge` | `inset 0 0 0 1px var(--inspection-blank-ring)` | `inset 0 0 0 1px var(--inspection-blank-ring)` |
| `--inspection-blank-light` | `drop-shadow(0 1px 0 rgba(246, 236, 216, 0.07)) drop-shadow(0 -1px 0 rgba(0, 0, 0, 0.55))` | `drop-shadow(0 1px 0 rgba(255, 255, 255, 0.95)) drop-shadow(0 -1px 0 rgba(120, 95, 60, 0.4))` |
| `--inspection-light` | `drop-shadow(0 1px 0 rgba(255, 150, 130, 0.25)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `drop-shadow(0 1px 0 rgba(120, 10, 10, 0.5)) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--inspection-lapsed-light` | `grayscale(1) brightness(1.6) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `grayscale(1) brightness(1.6) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--radius-card` | `8px` | `8px` |
| `--radius-control` | `6px` | `6px` |
| `--radius-line` | `6px` | `6px` |
| `--radius-chip` | `4px` | `4px` |
| `--radius-said` | `0 var(--radius-card) var(--radius-card) 0` | `0 var(--radius-card) var(--radius-card) 0` |
| `--card-edge` | `inset 0 0 0 1px rgba(243, 239, 230, 0.06)` | `inset 0 0 0 1px #d5d0c4` |
| `--said-ground` | `var(--ground-raised)` | `var(--ground-raised)` |
| `--said-edge` | `var(--card-edge)` | `var(--card-edge)` |
| `--said-edge-waiting` | `inset 2px 0 0 var(--state-waiting)` | `inset 2px 0 0 var(--state-waiting)` |
| `--backdrop` | `rgba(0, 0, 0, 0.6)` | `rgba(15, 15, 16, 0.4)` |
| `--dialog-shadow` | `0 24px 80px rgba(0, 0, 0, 0.6)` | `0 24px 80px rgba(15, 15, 16, 0.3)` |
| `--field-edge` | `inset 0 0 0 1px var(--rule)` | `inset 0 0 0 1px var(--rule)` |
| `--tab-edge` | `1px 0 0 var(--rule), -1px 0 0 var(--rule)` | `1px 0 0 var(--rule), -1px 0 0 var(--rule)` |
| `--tab-green` | `#5fb86f` | `#2e8540` |
| `--tab-blue` | `#6b8cf2` | `#2f6bd0` |
| `--tab-pink` | `#e46fa8` | `#c23f80` |
| `--dot-edge` | `0 0 0 1.5px var(--ground-side)` | `0 0 0 1.5px var(--ground-side)` |
| `--on-edge` | `inset 0 0 0 1px var(--ink-muted)` | `inset 0 0 0 1px var(--ink-muted)` |
| `--mark-edge` | `0 0 0 1px var(--mark)` | `0 0 0 1px var(--mark)` |
| `--radius-mark` | `2px` | `2px` |
| `--approval-rule` | `linear-gradient(var(--rule), var(--rule))` | `linear-gradient(var(--rule), var(--rule))` |
| `--approval-edge` | `none` | `none` |
| `--approval-box-edge` | `none` | `none` |
| `--shape-waiting` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` |
| `--shape-waiting-fill` | `path("M5.5 8a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0z")` | `path("M5.5 8a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0z")` |
| `--shape-working` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` |
| `--shape-working-fill` | `path("M8 2.4A5.6 5.6 0 0 1 8 13.6z")` | `path("M8 2.4A5.6 5.6 0 0 1 8 13.6z")` |
| `--shape-working-track` | `none` | `none` |
| `--shape-working-turn` | `none` | `none` |
| `--shape-finished` | `none` | `none` |
| `--shape-finished-fill` | `path("M1.65 8a6.35 6.35 0 1 0 12.7 0a6.35 6.35 0 1 0-12.7 0z")` | `path("M1.65 8a6.35 6.35 0 1 0 12.7 0a6.35 6.35 0 1 0-12.7 0z")` |
| `--shape-no-agent` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` |
| `--shape-no-agent-fill` | `path("M8 2.4A5.6 5.6 0 0 1 8 13.6A7 7 0 0 0 8 2.4z")` | `path("M8 2.4A5.6 5.6 0 0 1 8 13.6A7 7 0 0 0 8 2.4z")` |
| `--shape-failed` | `none` | `path("M8 2.3l6 10.5H2z")` |
| `--shape-failed-fill` | `path("M8 2.3l6 10.5H2z")` | `path("M8 2.3l6 10.5H2z")` |
| `--shape-skipped` | `path("M2.4 8h11.2")` | `path("M2.4 8h11.2")` |
| `--shape-skipped-fill` | `none` | `none` |

### Register

| 토큰 | 어두운 모양 | 밝은 모양 |
|---|---|---|
| `--scheme` | `dark` | `light` |
| `--font-ui` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` |
| `--font-mono` | `ui-monospace, "SF Mono", Menlo, monospace` | `ui-monospace, "SF Mono", Menlo, monospace` |
| `--font-serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` |
| `--font-title` | `var(--font-ui)` | `var(--font-serif)` |
| `--font-said` | `var(--font-serif)` | `var(--font-serif)` |
| `--font-fact` | `var(--font-mono)` | `var(--font-mono)` |
| `--font-terminal` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` |
| `--weight-title` | `650` | `600` |
| `--weight-said` | `500` | `500` |
| `--ground` | `#1c1a18` | `#f1e9d8` |
| `--ground-side` | `#262321` | `#e8dfcb` |
| `--ground-column` | `#1c1a18` | `#faf5e9` |
| `--ground-raised` | `#262321` | `#faf5e9` |
| `--ground-sunken` | `#171513` | `#fbf7ee` |
| `--texture` | `none` | `repeating-linear-gradient(0deg, rgba(120, 95, 60, 0.028) 0 1px, transparent 1px 3px)` |
| `--ink-strong` | `#f6ecd8` | `#1a1613` |
| `--ink` | `#e4ddcf` | `#2e2924` |
| `--ink-muted` | `#aea697` | `#564d43` |
| `--ink-faint` | `#9b9385` | `#655c51` |
| `--rule` | `rgba(246, 236, 216, 0.13)` | `#d6cab2` |
| `--rule-soft` | `rgba(246, 236, 216, 0.07)` | `#e3d9c4` |
| `--hover` | `rgba(246, 236, 216, 0.045)` | `rgba(46, 41, 36, 0.045)` |
| `--pressed` | `rgba(246, 236, 216, 0.075)` | `rgba(46, 41, 36, 0.07)` |
| `--selected` | `rgba(246, 236, 216, 0.06)` | `rgba(46, 41, 36, 0.05)` |
| `--selected-edge` | `inset 2px 0 0 var(--ink-strong)` | `inset 2px 0 0 var(--ink-strong)` |
| `--line-edge` | `0 1px 0 var(--rule-soft)` | `0 1px 0 var(--rule-soft)` |
| `--line-edge-selected` | `inset 2px 0 0 var(--ink-strong), 0 1px 0 var(--rule-soft)` | `inset 2px 0 0 var(--ink-strong), 0 1px 0 var(--rule-soft)` |
| `--group-ground` | `var(--ground-side)` | `var(--ground-side)` |
| `--group-edge` | `inset 0 -1px 0 var(--rule), inset 0 1px 0 var(--rule-soft)` | `inset 0 -1px 0 var(--rule), inset 0 1px 0 var(--rule-soft)` |
| `--control` | `transparent` | `transparent` |
| `--control-hover` | `rgba(246, 236, 216, 0.045)` | `rgba(46, 41, 36, 0.045)` |
| `--control-pressed` | `rgba(246, 236, 216, 0.075)` | `rgba(46, 41, 36, 0.07)` |
| `--control-edge` | `inset 0 0 0 1px rgba(246, 236, 216, 0.18)` | `inset 0 0 0 1px #bfb193` |
| `--main` | `#f6ecd8` | `#1a1613` |
| `--main-hover` | `#fff8e8` | `#2e2924` |
| `--main-pressed` | `#e4ddcf` | `#0d0b09` |
| `--on-main` | `#201c18` | `#fbf6ea` |
| `--focus` | `#e8c88e` | `#5e3b0f` |
| `--mark` | `rgba(219, 165, 69, 0.4)` | `rgba(162, 96, 10, 0.3)` |
| `--badge` | `rgba(246, 236, 216, 0.12)` | `rgba(46, 41, 36, 0.1)` |
| `--badge-ink` | `#f6ecd8` | `#2e2924` |
| `--state-waiting` | `#f6ecd8` | `#1a1613` |
| `--state-waiting-fill` | `var(--state-waiting)` | `var(--state-waiting)` |
| `--state-working` | `#bdb5a5` | `#564d43` |
| `--state-finished` | `#a39b8c` | `#655c51` |
| `--state-no-agent` | `#9b9385` | `#655c51` |
| `--state-failed` | `#dba545` | `#8f550b` |
| `--state-failed-fill` | `var(--state-failed)` | `var(--state-failed)` |
| `--added` | `#a3b47c` | `#4f6b2a` |
| `--removed` | `#aea697` | `#564d43` |
| `--terminal-ground` | `#151312` | `#1c1815` |
| `--terminal-ink` | `#d6cfc1` | `#d8cfbd` |
| `--terminal-strong` | `#f6ecd8` | `#f6ecd8` |
| `--inspection-blank` | `#292624` | `#ebe2ce` |
| `--inspection-blank-deep` | `#23201e` | `#e6dcc6` |
| `--inspection-blank-ring` | `#312d2a` | `#f4eddd` |
| `--inspection-blank-owl` | `#3b3632` | `#d9ccb2` |
| `--inspection-blank-ground` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` |
| `--inspection-blank-edge` | `inset 0 0 0 1px var(--inspection-blank-ring)` | `inset 0 0 0 1px var(--inspection-blank-ring)` |
| `--inspection-blank-light` | `drop-shadow(0 1px 0 rgba(246, 236, 216, 0.07)) drop-shadow(0 -1px 0 rgba(0, 0, 0, 0.55))` | `drop-shadow(0 1px 0 rgba(255, 255, 255, 0.95)) drop-shadow(0 -1px 0 rgba(120, 95, 60, 0.4))` |
| `--inspection-light` | `drop-shadow(0 1px 0 rgba(255, 150, 130, 0.25)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `drop-shadow(0 1px 0 rgba(120, 10, 10, 0.5)) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--inspection-lapsed-light` | `grayscale(1) brightness(1.6) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `grayscale(1) brightness(1.6) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--radius-card` | `2px` | `2px` |
| `--radius-control` | `2px` | `2px` |
| `--radius-line` | `0` | `0` |
| `--radius-chip` | `0` | `0` |
| `--radius-said` | `0` | `0` |
| `--card-edge` | `inset 0 0 0 1px rgba(246, 236, 216, 0.06)` | `inset 0 0 0 1px #d6cab2` |
| `--said-ground` | `transparent` | `transparent` |
| `--said-edge` | `0 1px 0 var(--rule), 0 -1px 0 var(--rule)` | `0 1px 0 var(--rule), 0 -1px 0 var(--rule)` |
| `--said-edge-waiting` | `0 1px 0 var(--rule), 0 -1px 0 var(--rule)` | `0 1px 0 var(--rule), 0 -1px 0 var(--rule)` |
| `--backdrop` | `rgba(0, 0, 0, 0.6)` | `rgba(46, 41, 36, 0.4)` |
| `--dialog-shadow` | `0 24px 80px rgba(0, 0, 0, 0.6)` | `0 24px 80px rgba(90, 60, 30, 0.35)` |
| `--field-edge` | `inset 0 0 0 1px var(--rule)` | `inset 0 0 0 1px var(--rule)` |
| `--tab-edge` | `inset 0 2px 0 var(--terminal-strong)` | `inset 0 2px 0 var(--terminal-strong)` |
| `--tab-green` | `#5fb86f` | `#2e8540` |
| `--tab-blue` | `#6b8cf2` | `#2f6bd0` |
| `--tab-pink` | `#e46fa8` | `#c23f80` |
| `--dot-edge` | `0 0 0 1.5px var(--ground-side)` | `0 0 0 1.5px var(--ground-side)` |
| `--on-edge` | `inset 0 0 0 1px var(--ink-muted)` | `inset 0 0 0 1px var(--ink-muted)` |
| `--mark-edge` | `0 0 0 1px var(--mark)` | `0 0 0 1px var(--mark)` |
| `--radius-mark` | `0` | `0` |
| `--approval-rule` | `none` | `none` |
| `--approval-edge` | `inset 0 0 0 1px var(--rule)` | `inset 0 0 0 1px var(--rule)` |
| `--approval-box-edge` | `inset 1px 0 0 var(--rule)` | `inset 1px 0 0 var(--rule)` |
| `--shape-waiting` | `none` | `none` |
| `--shape-waiting-fill` | `path("M3 3h10v10H3z")` | `path("M3 3h10v10H3z")` |
| `--shape-working` | `path("M3 3h10v10H3z")` | `path("M3 3h10v10H3z")` |
| `--shape-working-fill` | `path("M3 3h5v10H3z")` | `path("M3 3h5v10H3z")` |
| `--shape-working-track` | `none` | `none` |
| `--shape-working-turn` | `none` | `none` |
| `--shape-finished` | `path("M3 3h10v10H3zM5.6 8.2l1.7 1.7 3.2-3.6")` | `path("M3 3h10v10H3zM5.6 8.2l1.7 1.7 3.2-3.6")` |
| `--shape-finished-fill` | `none` | `none` |
| `--shape-no-agent` | `path("M3 3h10v10H3z")` | `path("M3 3h10v10H3z")` |
| `--shape-no-agent-fill` | `none` | `none` |
| `--shape-failed` | `path("M8 2.3l6 10.5H2zM8 6.6v2.8M8 11.1v.1")` | `path("M8 2.3l6 10.5H2zM8 6.6v2.8M8 11.1v.1")` |
| `--shape-failed-fill` | `none` | `none` |
| `--shape-skipped` | `path("M3 3h10v10H3zM5.5 8h5")` | `path("M3 3h10v10H3zM5.5 8h5")` |
| `--shape-skipped-fill` | `none` | `none` |

### Desk

| 토큰 | 어두운 모양 | 밝은 모양 |
|---|---|---|
| `--scheme` | `dark` | `light` |
| `--font-ui` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif` |
| `--font-mono` | `ui-monospace, "SF Mono", Menlo, monospace` | `ui-monospace, "SF Mono", Menlo, monospace` |
| `--font-serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` | `ui-serif, "New York", "Iowan Old Style", Palatino, Georgia, serif` |
| `--font-title` | `var(--font-ui)` | `var(--font-serif)` |
| `--font-said` | `var(--font-serif)` | `var(--font-serif)` |
| `--font-fact` | `var(--font-ui)` | `var(--font-ui)` |
| `--font-terminal` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` | `ui-monospace, "SF Mono", Menlo, "MesloLGS NF", "MesloLGS Nerd Font", "Hack Nerd Font", "Symbols Nerd Font Mono", "D2Coding", "Apple SD Gothic Neo", monospace` |
| `--weight-title` | `650` | `600` |
| `--weight-said` | `500` | `500` |
| `--ground` | `#1c1a18` | `#f1e9d8` |
| `--ground-side` | `#262321` | `#e8dfcb` |
| `--ground-column` | `#1c1a18` | `#faf5e9` |
| `--ground-raised` | `#262321` | `#faf5e9` |
| `--ground-sunken` | `#171513` | `#fbf7ee` |
| `--texture` | `none` | `repeating-linear-gradient(0deg, rgba(120, 95, 60, 0.028) 0 1px, transparent 1px 3px)` |
| `--ink-strong` | `#f6ecd8` | `#1a1613` |
| `--ink` | `#e4ddcf` | `#2e2924` |
| `--ink-muted` | `#aea697` | `#564d43` |
| `--ink-faint` | `#9b9385` | `#655c51` |
| `--rule` | `rgba(246, 236, 216, 0.09)` | `#d6cab2` |
| `--rule-soft` | `rgba(246, 236, 216, 0.05)` | `#e3d9c4` |
| `--hover` | `rgba(246, 236, 216, 0.045)` | `rgba(46, 41, 36, 0.045)` |
| `--pressed` | `rgba(246, 236, 216, 0.075)` | `rgba(46, 41, 36, 0.07)` |
| `--selected` | `rgba(246, 236, 216, 0.1)` | `rgba(46, 41, 36, 0.09)` |
| `--selected-edge` | `none` | `none` |
| `--line-edge` | `none` | `none` |
| `--line-edge-selected` | `none` | `none` |
| `--group-ground` | `transparent` | `transparent` |
| `--group-edge` | `none` | `none` |
| `--control` | `rgba(246, 236, 216, 0.08)` | `#faf5e9` |
| `--control-hover` | `rgba(246, 236, 216, 0.13)` | `#fffbf1` |
| `--control-pressed` | `rgba(246, 236, 216, 0.05)` | `#efe6d2` |
| `--control-edge` | `inset 0 0.5px 0 rgba(246, 236, 216, 0.14), 0 0.5px 1px rgba(0, 0, 0, 0.35)` | `inset 0 0 0 1px #cfc2a8, 0 1px 0 rgba(120, 95, 60, 0.12)` |
| `--main` | `#f6ecd8` | `#1f2a44` |
| `--main-hover` | `#fff8e8` | `#2b3959` |
| `--main-pressed` | `#e4ddcf` | `#172034` |
| `--on-main` | `#201c18` | `#fbf6ea` |
| `--focus` | `#e8c88e` | `#5e3b0f` |
| `--mark` | `rgba(219, 165, 69, 0.4)` | `rgba(162, 96, 10, 0.3)` |
| `--badge` | `rgba(246, 236, 216, 0.12)` | `rgba(46, 41, 36, 0.1)` |
| `--badge-ink` | `#f6ecd8` | `#2e2924` |
| `--state-waiting` | `#f6ecd8` | `#1a1613` |
| `--state-waiting-fill` | `var(--state-waiting)` | `var(--state-waiting)` |
| `--state-working` | `#bdb5a5` | `#564d43` |
| `--state-finished` | `#a39b8c` | `#655c51` |
| `--state-no-agent` | `#9b9385` | `#655c51` |
| `--state-failed` | `#dba545` | `#8b5107` |
| `--state-failed-fill` | `var(--state-failed)` | `var(--state-failed)` |
| `--added` | `#a3b47c` | `#4f6b2a` |
| `--removed` | `#aea697` | `#564d43` |
| `--terminal-ground` | `#151312` | `#1c1815` |
| `--terminal-ink` | `#d6cfc1` | `#d8cfbd` |
| `--terminal-strong` | `#f6ecd8` | `#f6ecd8` |
| `--inspection-blank` | `#292624` | `#ebe2ce` |
| `--inspection-blank-deep` | `#23201e` | `#e6dcc6` |
| `--inspection-blank-ring` | `#312d2a` | `#f4eddd` |
| `--inspection-blank-owl` | `#3b3632` | `#d9ccb2` |
| `--inspection-blank-ground` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` | `radial-gradient(circle at 40% 35%, var(--inspection-blank), var(--inspection-blank-deep))` |
| `--inspection-blank-edge` | `inset 0 0 0 1px var(--inspection-blank-ring)` | `inset 0 0 0 1px var(--inspection-blank-ring)` |
| `--inspection-blank-light` | `drop-shadow(0 1px 0 rgba(246, 236, 216, 0.07)) drop-shadow(0 -1px 0 rgba(0, 0, 0, 0.55))` | `drop-shadow(0 1px 0 rgba(255, 255, 255, 0.95)) drop-shadow(0 -1px 0 rgba(120, 95, 60, 0.4))` |
| `--inspection-light` | `drop-shadow(0 1px 0 rgba(255, 150, 130, 0.25)) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `drop-shadow(0 1px 0 rgba(120, 10, 10, 0.5)) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--inspection-lapsed-light` | `grayscale(1) brightness(1.6) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.6))` | `grayscale(1) brightness(1.6) drop-shadow(0 3px 4px rgba(90, 60, 30, 0.35))` |
| `--radius-card` | `8px` | `4px` |
| `--radius-control` | `6px` | `5px` |
| `--radius-line` | `6px` | `5px` |
| `--radius-chip` | `4px` | `3px` |
| `--radius-said` | `var(--radius-card)` | `var(--radius-card)` |
| `--card-edge` | `inset 0 0 0 1px rgba(246, 236, 216, 0.06)` | `inset 0 0 0 1px #d6cab2` |
| `--said-ground` | `var(--ground-raised)` | `var(--ground-raised)` |
| `--said-edge` | `var(--card-edge)` | `var(--card-edge)` |
| `--said-edge-waiting` | `var(--card-edge)` | `var(--card-edge)` |
| `--backdrop` | `rgba(0, 0, 0, 0.6)` | `rgba(46, 41, 36, 0.4)` |
| `--dialog-shadow` | `0 24px 80px rgba(0, 0, 0, 0.6)` | `0 24px 80px rgba(90, 60, 30, 0.35)` |
| `--field-edge` | `inset 0 0 0 1px var(--rule)` | `inset 0 0 0 1px var(--rule)` |
| `--tab-edge` | `1px 0 0 var(--rule), -1px 0 0 var(--rule)` | `1px 0 0 var(--rule), -1px 0 0 var(--rule)` |
| `--tab-green` | `#5fb86f` | `#2e8540` |
| `--tab-blue` | `#6b8cf2` | `#2f6bd0` |
| `--tab-pink` | `#e46fa8` | `#c23f80` |
| `--dot-edge` | `0 0 0 1.5px var(--ground-side)` | `0 0 0 1.5px var(--ground-side)` |
| `--on-edge` | `inset 0 0 0 1px var(--ink-muted)` | `inset 0 0 0 1px var(--ink-muted)` |
| `--mark-edge` | `0 0 0 1px var(--mark)` | `0 0 0 1px var(--mark)` |
| `--radius-mark` | `2px` | `2px` |
| `--approval-rule` | `linear-gradient(to right, transparent 25%, var(--rule) 25%, var(--rule) 75%, transparent 75%)` | `linear-gradient(to right, transparent 25%, var(--rule) 25%, var(--rule) 75%, transparent 75%)` |
| `--approval-edge` | `none` | `none` |
| `--approval-box-edge` | `none` | `none` |
| `--shape-waiting` | `none` | `none` |
| `--shape-waiting-fill` | `path("M3.8 8a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0z")` | `path("M3.8 8a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0z")` |
| `--shape-working` | `none` | `none` |
| `--shape-working-fill` | `none` | `none` |
| `--shape-working-track` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` | `path("M2.4 8a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0-11.2 0z")` |
| `--shape-working-turn` | `path("M8 2.4A5.6 5.6 0 0 1 13.6 8")` | `path("M8 2.4A5.6 5.6 0 0 1 13.6 8")` |
| `--shape-finished` | `path("M2.2 8a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0-11.6 0zM5.3 8.2l1.9 1.9 3.6-4")` | `path("M2.2 8a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0-11.6 0zM5.3 8.2l1.9 1.9 3.6-4")` |
| `--shape-finished-fill` | `none` | `none` |
| `--shape-no-agent` | `path("M12.9 9.7A5.6 5.6 0 0 1 6.3 3.1 5.6 5.6 0 1 0 12.9 9.7z")` | `path("M12.9 9.7A5.6 5.6 0 0 1 6.3 3.1 5.6 5.6 0 1 0 12.9 9.7z")` |
| `--shape-no-agent-fill` | `none` | `none` |
| `--shape-failed` | `path("M8 2.3l6 10.5H2zM8 6.6v2.8M8 11.1v.1")` | `path("M8 2.3l6 10.5H2zM8 6.6v2.8M8 11.1v.1")` |
| `--shape-failed-fill` | `none` | `none` |
| `--shape-skipped` | `path("M2.4 8h11.2")` | `path("M2.4 8h11.2")` |
| `--shape-skipped-fill` | `none` | `none` |

## 부분과 그 상태

부분마다 형태는 모든 테마에서 같고, 테마의 토큰으로 그립니다. 바탕이나 색은 포인터가 부분 위로 올 때 120ms에 걸쳐 바뀌고, 그 밖에는 바로 바뀝니다. 줄표는 그 부분에 없는 상태입니다.

| 부분 | 가만히 있을 때 | 포인터 아래 | 눌렸을 때 | 선택됐을 때 | 키보드 초점 | 쓸 수 없을 때 |
|---|---|---|---|---|---|---|
| 주 단추 | `--main` 위에 `--on-main`의 글자, `--radius-control`과 `--control-edge`입니다. 대화 상자와 아래쪽 줄에는 많아야 하나입니다. | `--main-hover` | `--main-pressed` | — | 가장자리에서 2px 바깥에, 단추 둘레의 바탕 위에 `--focus`의 2px 고리가 생깁니다. 고리가 안쪽에 있으면 단추를 채운 색에 묻힙니다. | 세기가 45%가 되고, 포인터에 답하지 않습니다. |
| 단추 | `--control`에 `--control-edge`와 `--radius-control`입니다. | `--control-hover` | `--control-pressed` | — | 가장자리 안쪽에 `--focus`의 2px 고리입니다. 아래 행에서는 이것을 고리라고 부릅니다. | 세기가 45%가 됩니다. |
| 아이콘 단추 | 바탕 없이 `--ink-muted`의 아이콘입니다. | `--hover` 위에 `--ink`의 아이콘입니다. | `--pressed` | 켜는 것이 켜져 있으면 아이콘이 `--on-edge` 안에서 `--ink-strong`입니다. 사이드바의 필터는 상태를 골랐거나 검색어를 입력한 동안 켜져 있고, 무엇을 보이는지 포인터에 말합니다. 예를 들면 "Showing: Needs you, matching "logs""입니다. | 고리입니다. | 세기가 45%가 됩니다. |
| 작업함의 줄 | 바탕이 없고 `--radius-line`과 `--line-edge`입니다. 제목은 `--ink`이고, 사람이 마지막으로 본 뒤에 작업이 바뀌었으면 더 굵은 `--ink-strong`입니다. 지난 시간과 개수는 `--font-fact`와 `--ink-faint`입니다. 두 번째 행에는 줄의 글, 묻지 않고 내린 결정의 수, 작업 트리 준비(Setup)의 문구, 예산을 넘을 것으로 예상되는 지출의 문구, 사람이 마지막으로 본 뒤의 커밋 수를 담은 배지, 검수의 자리가 이 순서로 놓이고, 문구가 없는 부분은 자리를 차지하지 않습니다. 데몬이 작업의 지출이 사람이 정한 예산을 넘을 것으로 예상하면, 그 문구는 `--ink-muted`로 "Likely over budget"이라고 쓰고, 포인터와 화면 낭독기에는 예상 지출이 넘는 예산마다 그 이름("Each work item", 또는 Settings 대화 상자의 단계 낱말), 예상 지출과 예산을 달러나 토큰으로, 그리고 예상을 읽어 낸 통과한 작업의 수를 말합니다. 줄의 글은 에이전트가 한 말이고, 그 자리에 작업의 다른 문장이 오기도 합니다. 작업을 멈춰 둔 질문, 멈춘 체인의 문장, 기준이 아직 갖지 않은 다른 작업의 커밋을 브랜치가 가져왔다고 말하는 문장(줄에는 그것을 가져온 커밋을 말하는 앞부분이 오고, 그 일을 어떻게 가져오는지까지 담은 문장 전체는 미리보기와 작업 화면에 옵니다), "Waiting for the machine", 계정의 사용 한도가 다시 채워지기를 기다리는 체인의 문장, 커밋의 제목, 검색어를 입력하는 동안의 브랜치가 그 예입니다. 결정의 수는 창이 세는 방식대로 수와 낱말 하나로 씁니다. "2 decided, 1 reversed"이고, 사람의 말을 커밋하지 못했으면 그 뒤에 "word not committed"가 옵니다. 그 앞에는 사람에게 남은 단계의 수가 "1 step for you"나 "2 steps for you"로 오고, 마친 단계는 어느 수에도 들지 않습니다. 맨 앞에는 사람이 아직 보지 않은 무거운 결정의 수가 "1 heavy"나 "2 heavy"로 오고, 결정의 수는 그 결정을 더는 세지 않습니다. 포인터에는 온전한 문구를 말합니다. "1 heavy decision, 1 step for you, 2 decisions without asking, 1 reversed"입니다. 결정의 수, 작업 트리 준비의 문구, 예산을 넘을 것으로 예상되는 지출의 문구, 배지는 줄의 글꼴인 `--font-ui`로 `--size-caption` 크기에 쓰고 `--font-fact`로 쓰지 않으므로, 어느 테마에서나 같은 폭을 차지합니다. 줄의 글은 다른 부분이 남긴 자리를 차지하되 `--line-says-least`보다 좁아지지 않고, 글이 더 길면 말줄임표로 끝납니다. 그 하한을 넘어서면 결정의 수가 물러나고, 끝에서부터 말줄임표로 잘리므로 첫 수는 보이는 채로 남습니다. 작업 트리 준비의 문구, 배지, 검수의 자리는 물러나지 않고, 줄은 검수의 자리로 끝납니다. 예산을 넘을 것으로 예상되는 지출의 문구는 결정의 수보다 먼저 물러나고, 그 온전한 문구는 포인터와 화면 낭독기에 남습니다. 목록은 창의 너비와 상관없이 `--list-width`를 지키므로, 행은 어느 너비에서나 같은 방식으로 나뉩니다. | `--hover`이고, 아무것도 선택하지 않습니다. | `--pressed` | `--selected`와 `--line-edge-selected`입니다. 포인터 아래에서도 바탕을 지킵니다. 지난 시간은 `--ink-muted`입니다. 옅은 잉크는 선택한 바탕에서 도드라지지 않기 때문입니다. | 고리입니다. | — |
| 사이드바의 항목 | 바탕이 없고 `--radius-line`입니다. 작업의 줄이 "Cleared"이거나 "Inspection lapsed"이면, 항목은 줄에서처럼 그린 검수 자리로 끝납니다. | `--hover` | `--pressed` | 앞에 있는 것의 항목이 `--selected`와 `--selected-edge`입니다. 그 항목의 지난 시간과 개수는 `--ink-muted`입니다. | 고리입니다. | — |
| 저장소 줄의 검사 표시 | 저장소의 워크플로가 앱보다 오래된 Owlery의 검사를 받으면, 저장소 줄의 "+" 앞에 "Check"라는 낱말과 그 버전이 `--font-fact`와 `--ink-muted`로 섭니다. 바탕이 없는 `--radius-control`의 단추입니다. 신호도 밀랍도 아닙니다. 누르면 기록 자리의 대화 상자가 열리고, 대화 상자는 검사를 옮기는 커밋을 보여 줍니다. 두 버전을 보여 주고, 저장소의 `config.json`이 받아들이는 검수자 목록을 밝혔는데 워크플로가 받는 검사가 목록을 읽는 첫 검사보다 오래되었으면 그 검사가 목록을 읽지 않는다는 한 문장을 그 뒤에 두고, 워크플로 전체를 보여 주고, 그 아래에 "Work items whose records Owlery's readers refuse or did not read"라는 캡션을 두고, 앱의 읽기 도구가 기록을 거절하거나 읽지 못한 작업마다 제목을 `--ink`로, 그 아래에 그 작업의 문장을 `--size-second`의 `--ink-muted`로 줄이지 않고 적습니다. | `--hover` 위에 `--ink`의 글자입니다. | `--pressed` | — | 고리입니다. | — |
| 필터나 검색이 저장소를 하나도 남기지 않은 사이드바 | 저장소들의 자리에 문장 하나가 `--size-second` 크기의 `--ink-muted`로 줄을 바꿔 가며 섭니다. 그 문장은 무엇이 저장소를 하나도 남기지 않았는지 말하고, 사이드바가 그 저장소를 하나도 나열하지 않는다고 말합니다. 예를 들면 "No work item stands under "Needs you", so the sidebar lists none of its 2 repositories."입니다. 그 아래에 "Show every work item"이 섭니다. 이것은 주 단추가 아닌 단추이고, 필터에서 All을 고르고, 검색 칸을 비우고, 키보드를 첫 저장소의 행에 둡니다. 숨긴 저장소가 몇 개인지 말하는 단추는 그 아래에 섭니다. 저장소가 하나라도 남은 곳, 그리고 모든 저장소를 숨긴 곳에는 문장이 서지 않습니다. | — | — | — | — | — |
| 묶음의 머리 | 묶음의 이름은 `--ink-muted`, 개수는 `--ink-faint`와 `--font-fact`이고, `--group-ground` 위에 `--group-edge`입니다. 작업함의 상태별 묶음, 행의 수를 개수로 적는 묶음 "Failing on this machine", 맨 끝 묶음 "Draft releases"가 이 형태를 따르고, 맨 끝 묶음의 개수는 실패한 태그의 행과 초안의 행을 더한 그 행의 수입니다. | — | — | — | — | — |
| 사이드바의 머리 | 캡션 "Repositories"가 있고, 줄 끝에 아이콘 단추 넷이 종, 새로 고침, 필터, "+"의 순서로 섭니다. 새로 고침은 원을 따라 도는 화살표 둘이고, 포인터와 화면 낭독기에 "Read the work items again from git and GitHub."라고 말합니다. 답이 오는 동안에는 화살표가 1.1초에 한 바퀴 돌고, "Reading the work items again…"이라고 말하며, 눌러도 아무것도 보내지 않습니다. | 아이콘 단추와 같습니다. | 아이콘 단추와 같습니다. | 아이콘 단추와 같습니다. 필터가 사이드바를 좁힐 때의 필터입니다. | 고리입니다. | — |
| 기록 목록의 행: 커밋, 바뀐 파일, 작업 화면의 사실, 묻지 않고 내린 결정, 작업 트리 준비(Setup)가 복사했거나 복사하지 못한 경로, 검수 시트에 놓이는 리뷰 회차의 지적과 체인의 단계, 작업함의 초안 릴리스, 작업함의 실행이 실패한 태그, 저장소의 나눠 쓰는 워크플로 대화 상자가 나열하는 워크플로나 검수자 모듈 | 바탕이 없고 `--line-edge`입니다. 초안 릴리스는 작업함의 맨 끝 묶음 "Draft releases"에, 상태별 묶음 뒤에 섭니다. 첫 줄은 `--ink`의 제목이고 자리가 모자라면 말줄임표로 자르며, 그 뒤에 나이가 `--font-fact`와 `--ink-faint`로 옵니다. 그 아래에 태그가 `--font-mono`, `--size-caption`, `--ink-faint`로, 저장소 이름이 `--size-second`, `--ink-muted`로 섭니다. 제목이 없는 릴리스는 태그를 제목으로 보입니다. 행은 이 모두를 담은 단추 하나이고, 포인터 아래에서 `--hover`, 눌리면 `--pressed`, 키보드가 있으면 고리가 들어옵니다. 작업함의 줄이 아니므로, 누르거나 Return이나 Space를 누르면 브라우저에서 GitHub의 그 초안 페이지가 열리고, 사람이 거기서 고치고 게시합니다. 포인터에는 "Opens the draft on GitHub, where it is edited and published"라고 말합니다. 그 단추 뒤에 초안의 행은 주 단추가 아닌 단추 "Publish…"를 두고, 포인터 아래에서 `--hover`, 눌리면 `--pressed`가 들어오며, 누르면 그 초안을 게시하는 대화 상자가 열리고 아무것도 고르지 않습니다. 행은 작업을 고르지도 미리 보는 칸을 보이지도 않으며, J, K, ⇧J, ⇧K는 이 행에 닿지 않습니다. push 때 돈 실행이 통과하지 못했고 어느 릴리스도 이름으로 갖지 않은 태그는 같은 묶음에, 같은 형태의 행으로 초안의 행들 앞에 서고, 실행이 끝난 때가 가장 새 것이 먼저입니다. 첫 줄은 그 워크플로의 실행이 어떻게 끝났는지와 초안이 없다는 것을 "The run of package failed, and no draft stands"처럼 `--state-failed`로 말하고 자리가 모자라면 말줄임표로 자르며, 그 뒤에 실행이 끝난 뒤의 나이가 옵니다. 그 아래에는 초안의 행처럼 태그와 저장소 이름이 섭니다. 취소된 실행은 "was cancelled", 시간이 다 된 실행은 "timed out", 그 밖의 끝은 "did not pass"입니다. 그 행을 누르거나 Return이나 Space를 누르면 브라우저에서 GitHub의 그 실행 페이지가 열려 거기서 실행을 다시 돌릴 수 있고, 포인터에는 "Opens the run on GitHub, where it can be run again"이라고 말합니다. 이 행도 아무것도 고르지 않습니다. 저장소를 GitHub에서 마지막으로 읽은 것이 실패했고 묶음에 그 저장소의 초안이 있으면, 행들 아래에 문장 하나가 `--size-second` 크기의 `--ink-muted`로 줄을 바꿔 가며 서서 그 저장소를 GitHub에서 언제 마지막으로 읽었는지와 마지막 읽기가 왜 실패했는지 말합니다. "GitHub was last read for project 25 min ago, and the latest read failed: gh is not logged in to GitHub, so Owlery cannot read the repository's releases: run `gh auth login` in a terminal, then read again." 저장소의 태그에서 돈 실행을 마지막으로 읽은 것이 실패했고 묶음에 그 저장소의 실패한 태그가 있으면, 그 문장 뒤에 문장 하나가 그 읽기에 대해 같은 것을 말합니다. "The runs at the tags of project were last read 40 min ago, and the latest read failed: gh api graphql exited with code 1: HTTP 502: Bad Gateway." 묶음은 필터에서 상태를 고르지 않고 검색에 아무것도 치지 않았을 때만 서고, 어느 저장소에도 초안이나 실패한 태그가 없으면 아무것도 그리지 않으며, 둘 다 작업함의 문장에 세지 않습니다. 결정은 "Decided without asking" 아래에 서고, 먼저 결정의 종류를 말로 `--ink-strong`, 굵기 500으로 씁니다. "Route", "Default taken", "Scope chosen", "Answered from the tree", "Chosen, easiest to undo", "Fold judged", "Changed on the machine"입니다. 그 뒤에 누가 결정했는지와 지난 시간이 오고, 그 아래에 무엇을 결정했는지, 그리고 "Grounds: " 뒤의 근거가 `--ink-muted`로 옵니다. 되돌리기 비싼 무거운 결정은 목록의 맨 앞에 서고, 무엇을 결정했는지 아래에 "Heavy:"와 왜 되돌리기 비싼지가 결정한 내용과 같은 잉크로 옵니다. 커밋은 미리 보는 칸에서 해시, 제목, 표시, 더하고 뺀 줄, 지난 시간으로 서고, 작업 화면의 사실 칸에서는 제목, 해시, 지난 시간 아래에 표시와 더하고 뺀 줄이 옵니다. 두 곳 모두에서 제목은 열두 글자쯤의 자리를 지키고 그 너머는 말줄임표로 잘리며, 표시와 더하고 뺀 줄은 한 줄에 들어가지 않으면 저마다 잘리지 않은 채 줄을 바꾸므로, 어느 것도 제목이나 지난 시간 밑으로 들어가지 않습니다. 표시는 브랜치의 head에 담긴 기록이 그 커밋을 가리키는 것을 이 차례로 말합니다. 리뷰 회차가 읽은 커밋에는 "Round 2"이고, 여러 회차가 읽었으면 "Rounds 3 and 4"입니다. 전체 검사 기록의 가장 새 실행이 가리키는 커밋에는 "Gate passed"입니다. 검수의 가장 새 판정이 가리키는 커밋에는 "Cleared", "Withheld", "Undecided" 중 하나이고, 검수가 그 커밋에 서 있으면 그 말 앞에 검수의 자리가 `--icon` 크기로 불이 들거나 갈라진 채로 옵니다. 합격한 커밋 뒤에 마감 기록 말고 다른 것을 처음 바꾼 커밋에는 "Lapsed it"입니다. 표시는 저마다 `--font-ui`, `--size-caption`, `--ink-muted`의 말이고 바탕도 가장자리도 없으며, "Lapsed it"은 `--ink-strong`에 굵기 600입니다. 표시는 저마다 포인터와 화면 읽기 프로그램에 "Review round 2 read the branch to this commit"이나 "This commit lapsed the inspection: it is the first after the cleared commit to change more than the closing records"처럼 자기 말 전체를 합니다. 작업의 기록에서 읽지 못한 줄은 결정 아래에 `--state-failed`로 나옵니다. 작업 화면에서 열린 PR의 사실 아래, 멈춘 PR 단계를 다시 돌리는 조작과 머지 단추 앞에는, PR의 마지막 읽기가 실패했으면 그 까닭을 말하는 문장이 서고, 그 뒤에는 Owlery가 GitHub에 있는 PR의 head에 맞춰 본문을 다시 쓰지 못했으면 그 까닭을 말하는 문장이 섭니다. 둘 다 줄을 바꿔 온전히 `--state-failed`로 나오고, 사람이 고를 수 있습니다. 사람의 말이 기록에는 적혔는데 아직 어느 커밋에도 없으면, 미리보기와 작업 화면의 결정 위에 그렇다고 말하는 문장 하나가 잘리지 않고 줄을 바꿔 가며 놓이고, 사람이 그 문장을 선택할 수 있습니다. 그 말이 세션을 기다리는 동안에는 `--ink-muted`이고, 커밋이 실패했으면 `--state-failed`입니다. 작업의 브랜치가 기준이 아직 갖지 않은 다른 작업의 커밋을 가져왔고 그 작업의 PR이 머지되지 않았으면, 미리보기와 작업 화면에서 승인 줄 다음, 사람에게 남은 단계 앞에 어느 커밋이 그것을 가져왔고 그 일을 어떻게 가져오는지 말하는 문장 하나가 `--state-failed`로 잘리지 않고 줄을 바꿔 가며 놓이고, 사람이 그 문장을 선택할 수 있습니다. 복사하지 못한 경로는 잘리지 않고 다 보이고, 그 아래에 복사가 받은 오류가 고정폭 글꼴과 `--state-failed`로 잘리지 않고 줄을 바꿔 가며 놓이며, 사람이 그 오류를 선택할 수 있습니다. 지적은 번호, `--ink`의 증상, 그 오른쪽의 닫힘으로 서고, 증상 아래에 심각도와 `path:line` 꼴의 자리가 `--ink-muted`로 옵니다. 작업 항목의 화면에서 각 자리는 단추이고, 포인터 아래에서 밑줄이 그어지며, 누르면 탭 "Changes"가 그 지적의 파일을 보여 주며 앞에 옵니다. 화면의 오른쪽 열에서 커밋의 줄은 그 줄을 그대로 담은 단추 하나이고, 바뀐 파일의 줄은 그런 단추 뒤에 주 단추가 아닌 단추 "Open file"을 담으며, 모두 포인터 아래에서 `--hover`, 눌렸을 때 `--pressed`입니다. 커밋의 줄은 탭 "Changes"를 그 커밋에서 열고, 파일의 줄은 브랜치의 변경에서 그 파일에 열어 주며, "Open file"은 탭 "Files"에서 그 파일을 맨 위부터 엽니다. 미리보기의 줄은 단추가 아닙니다. 단계는 이름, 모델, 어떻게 끝났는지, 걸린 시간, 비용, 쓴 한도로 서고, 각 칸은 시트 전체에서 한 자리에 서는 열에 놓이며, 열의 이름은 캡션의 잉크로 그 위에 옵니다. 창이 가장 좁은 너비이거나 그보다 넓으면 단계 줄의 어느 칸도 시트의 가장자리 밖에 서지 않으므로, 시트는 옆으로 스크롤되지 않습니다. 시트가 모든 칸을 한 줄에 두기에 좁으면 열의 이름, 어떻게 끝났는지, 비용의 낱말 "converted", 쓴 한도, 단계의 이름이 띄어쓰기에서 줄을 바꾸고, 시간은 시와 분 사이에서만, 모델은 하이픈 뒤에서만 줄을 바꾸며, 금액과 수는 중간에서 끊기지 않습니다. 칸들 아래에는 칸들에 걸쳐 단계의 둘째 줄이 `--ink-muted`, `--size-second`로 줄을 바꿔 가며 놓입니다. 둘째 줄은 단계의 사실을 문장으로 말하고, 단계에 없는 사실은 뺍니다. 단계가 읽은 커밋은 "Read `3f2a9c1`."이고, 회차 자신의 줄에서는 빠집니다. 그 커밋은 회차 부분의 제목이 이미 말하기 때문입니다. 단계를 돌린 세션은 "Session `<id>` under <account>."이고, 항목에 계정이 없으면 " under …"가 빠지며, 항목에 세션이 없으면(칸에서 돈 단계가 그렇습니다) 문장이 없습니다. 단계의 모델들이 쓴 토큰은 "Tokens 12,300 in and 2,100 out, cache 48,000 read and 9,200 written."이고, 각 수는 천마다 쉼표를 둔 온전한 수이며, 어느 모델도 보고하지 않은 수는 "none"이고, 단계가 쓴 것을 보고하지 않았으면 이 문장은 없습니다. 모델은 열에 서고 어느 문장에도 없습니다. 에이전트 정의와 워크플로가 그 단계에 준 문서는 "Given `agents/proofer.md` and `skills/code-review/SKILL.md`."입니다. 단계가 남긴 기록은 "Record `trail/rounds/round-1.md`."이고, 여럿이면 "Records" 뒤에 문장이 잇듯 이어 씁니다. 기록만이 말하는 단계는 "Ran outside Owlery's daemon, which read no session and no cost of it."이라고 말합니다. 줄이 기록을 가리키면 그 뒤에 주 단추가 아닌 단추 "Show the record"가 섭니다. 누르면 줄이 가리키는 기록마다 브랜치의 head 커밋에 담긴 글을 물어 둘째 줄 아래에 두고, 줄이 기록을 여럿 가리키면 글마다 그 경로 아래에 둡니다. 글은 잘리지 않고 고정폭 글꼴, `--size-caption`, `--ink-muted`로 줄을 바꿔 가며 놓이고, 사람이 그 글을 선택할 수 있습니다. 글이 오기 전에는 "Reading the record."가, 거절되면 그 거절이 `--state-failed`로 그 자리에 섭니다. Owlery가 자른 글은 "Owlery shows the first 262,144 characters of this record."로 끝납니다. 기록이 보이는 동안 단추는 "Hide the record"이고, 누르면 기록을 숨깁니다. 시트가 다시 그려져도 키보드는 그 단추에 머뭅니다. | — | — | 승인 줄에서 고른 역할의 단계는 `--selected`에 `--selected-edge`이고, 검토자를 고르면 각 회차의 제목과 지적도 그렇습니다. 그 바탕은 시트의 여백으로 `--space-3`만큼 나가므로, 가장자리는 글의 왼쪽에 서고 글은 표시되지 않은 때의 자리에 그대로 있습니다. 작업 화면의 오른쪽 단에서는 고른 역할의 단계가 가리킨 커밋의 표시가 역할을 고른 동안 같은 바탕과 가장자리를 씁니다. 검토자는 "Round 2"이고, 검수자는 "Gate passed", 판정의 말, "Lapsed it"입니다. 미리보기는 어느 표시도 밝히지 않습니다. | — | — |
| 작업함에서 이 컴퓨터에서 실패하는 테스트 | 바탕이 없고 `--line-edge`이며, 작업함의 묶음 "Failing on this machine"에, 상태별 묶음 뒤와 "Draft releases" 앞에, 가장 최근 실패가 먼저 오게 섭니다. 첫 줄은 `--ink`의 테스트 전체 이름이고, 모든 테스트 밖의 실패는 "Outside a case"이며, 자리가 모자라면 말줄임표로 자르고, 그 뒤에 가장 최근 실패의 나이가 `--font-fact`와 `--ink-faint`로 옵니다. 그 아래에 파일이 `--font-mono`, `--size-caption`, `--ink-faint`로, 저장소 이름이 `--size-second`, `--ink-muted`로 서고, 다음에 "Failed in the broad gates of 2 branches:"와 브랜치마다의 이름이 `--size-second`, `--ink-muted`로, 그다음에 가장 최근 메시지의 첫 줄이 `--font-mono`, `--size-caption`, `--ink-faint`로 섭니다. 모두 자리가 모자라면 말줄임표로 자릅니다. 행 자체는 단추도 작업함의 줄도 아니어서, 작업을 고르지 않고 미리 보기를 보이지 않으며 J, K, ⇧J, ⇧K가 닿지 않습니다. 행 끝에는 「단추」 형태의 단추 하나가 섭니다. "Copy issue"는 포인터에 "Puts an issue for this case on the clipboard"라고 말합니다. | — | — | — | — | — |
| 메뉴 | `--ground-raised` 위의 카드이고 `--radius-card`, `--card-edge`, `--dialog-shadow`입니다. 항목은 `--radius-line`이고, 메뉴의 다른 부분이 시작하는 곳에 괘선이 있습니다. | 항목이 `--hover`입니다. | 항목이 `--pressed`입니다. | 하위 메뉴가 열린 항목은 포인터 아래의 항목처럼 그립니다. | 키보드가 놓인 항목은 포인터 아래의 항목처럼 그리고, 고리는 없습니다. | — |
| 대화 상자 | `--backdrop` 위에 놓인 `--ground-raised`의 카드이고 `--radius-card`, `--card-edge`, `--dialog-shadow`입니다. 머리는 무엇을 하는지 말하고, 글은 무슨 일이 일어날지 말하며, 단추는 오른쪽 아래에 있고 주 단추가 마지막입니다. 발은 대화 상자 자신의 바탕 위에 놓인 줄이고, 단추 위에 여백을 둡니다. 대화 상자가 창보다 크면 대화 상자의 나머지가 발 뒤로 스크롤되고, 단추는 어느 스크롤에서도 창의 아래쪽에 온전히 머물며, 스크롤의 끝에서는 대화 상자의 마지막 줄이 단추 위에 섭니다. 키보드 초점이 옮겨 간 필드와 대화 상자가 보여 주는 거절은, 대화 상자가 그것에서 벗어난 곳에 스크롤되어 있으면 발 위로 들어와 보입니다. 대화 상자의 선택지는 표시와 그 뒤의 글이 한 줄에 섭니다. 켜거나 끄는 선택지의 표시는 네모이고, 둘 가운데 하나를 고르는 선택지의 표시는 동그라미입니다. 고른 동그라미는 `--ink-strong`으로 그리고, 시스템의 강조색은 쓰지 않습니다. | — | — | — | — | — |
| 입력 칸 | `--ground-sunken`에 `--field-edge`와 `--radius-control`이고, 글자는 `--ink-strong`입니다. 무엇을 넣을지 알리는 글자는 입력하기 전까지 `--ink-faint`입니다. | — | — | — | 고리입니다. | 시스템이 입력을 받지 않는 칸을 그리는 대로입니다. |
| 터미널 칸의 탭 | 이름표가 `--ink-muted`이고 닫는 표시가 `--ink-faint`입니다. 터미널 칸이 무대에 있는 탭은 두 모양 모두에서 어두운 `--terminal-ground` 위에 서고, 이름표와 닫는 표시가 `--terminal-ink`입니다. 사람이 색으로 표시한 탭은 아래 가장자리를 따라 폭 전체에 그 색의 토큰으로 높이 2px의 막대를 갖습니다. 막대는 어느 색에서나 같은 모양이고, 탭의 툴팁과 화면 낭독기에 알리는 이름은 "Shell 2, Blue"처럼 색의 낱말로 끝납니다. 터미널 칸의 탭 어디에서든 마우스 오른쪽 단추를 누르면 "터미널 칸의 탭 메뉴"가 열립니다. 시트의 탭 "Inspection sheet"는 터미널 칸의 탭들 앞에 서고, 닫는 표시가 없습니다. 탭 "Changes"는 모든 작업 항목의 화면에서 그 뒤에, 탭 "Files"는 "Changes" 뒤에 서고, 둘 다 터미널 칸의 탭들 앞에 서며 닫는 표시가 없습니다. 자리의 탭인 시트의 탭, "Changes", "Files"는 줄의 처음에 움직이지 않고 서고, 터미널 칸의 탭들은 그 뒤에 줄의 따로 된 부분에 섭니다. 칸의 탭들이 그 부분보다 넓으면 그 부분은 옆으로 스크롤되고 스크롤 막대를 그리지 않으므로, 모든 탭이 칸 막대의 높이를 지킵니다. 그 위에서 휠을 세로로 굴리면 옆으로 밀 때처럼 옆으로 스크롤되고, 줄의 끝에는 "More tabs"가 섭니다. 자리의 탭이 앞으로 와도 아무것도 스크롤되지 않습니다. 앞으로 오는 칸의 탭과, 들어간 작업 항목 화면에서 앞에 있는 칸의 탭은 그 부분의 보이는 자리로 온전히 스크롤되고, 그 부분이 좁아질 때 앞에 있는 칸의 탭도 그렇습니다. 앞에 있는 탭이 그대로인 채 다시 그리면 사람이 스크롤해 둔 자리가 그대로 남습니다. | `--hover` | — | 키보드를 가진 터미널 칸의 탭, 곧 앞에 있는 탭은 `--tab-edge`를 갖고 이름표가 더 굵은 `--terminal-strong`입니다. 시트는 창의 바탕 위에 서므로, 앞에 있는 시트의 탭은 `--selected`와 `--selected-edge`를 갖고 이름표가 더 굵은 `--ink-strong`이며, 앞에 있는 탭 "Changes"와 "Files"도 그렇습니다. | 고리입니다. 터미널 칸이 무대에 있는 탭에서는 고리가 `--terminal-strong`입니다. | — |
| 터미널 칸의 탭 메뉴 | 메뉴의 형태입니다. 터미널 칸의 탭 어디에서든 마우스 오른쪽 단추를 누르면 포인터 자리에 모서리를 두고 열리고, 화면 낭독기에는 "Menu of"와 탭의 이름표로 알립니다. 항목은 차례대로 "터미널 칸의 이름을 바꾸는 대화 상자"를 여는 "Rename…", 색의 줄, 괘선, "Close Pane", 작업의 다른 칸을 모두 닫는 "Close Other Panes", 이 탭 뒤에 선 탭의 칸을 모두 닫는 "Close Panes to the Right"입니다. 색의 줄에는 Green, Blue, Pink, No colour의 네 견본이 놓입니다. 견본은 저마다 화살표 키가 다른 항목처럼 닿는 항목이고, 항목만큼 높고 그만큼 넓으며 `--radius-line`입니다. 견본은 탭에 줄 표시를 그립니다. 색의 토큰으로 그린 폭 14px, 높이 4px의 막대이고, No colour는 같은 막대를 `--ink-faint`의 테두리로만 그립니다. 화면 낭독기에는 견본의 색의 낱말을 알리고, 포인터에는 그 낱말로 시작하는 문장을 알립니다. 견본을 누르면 탭에 그 색을 주거나 탭의 색을 떼고, 메뉴가 닫힙니다. "Rename…"과 색의 줄은 데몬이 터미널 칸의 이름과 색을 간직할 때에만 놓입니다. 더 이른 빌드의 데몬은 둘 다 간직하지 않고, 그때 메뉴는 괘선 없이 닫는 항목만 담습니다. 아무것도 닫지 않을 항목은 빠집니다. 작업에 탭이 하나뿐이면 "Close Other Panes"가 빠지고, 마지막 탭에서는 "Close Panes to the Right"가 빠집니다. 닫는 항목마다 "칸을 닫는 대화 상자"가 말하는 대로 칸을 닫습니다. 시트의 탭에서 마우스 오른쪽 단추를 누르면 메뉴가 열리지 않습니다. | 견본이 `--hover`입니다. | 견본이 `--pressed`입니다. | 탭의 색의 견본, 탭에 색이 없으면 No colour의 견본이 골라진 것이고, `--ink-muted`의 가장자리를 갖습니다. | 키보드가 놓인 견본은 포인터 아래의 견본처럼 그립니다. | — |
| 칸의 찾기 막대 | 칸 화면의 오른쪽 위 모서리에 놓이는 `--ground-raised` 위의 카드이고 `--radius-card`, `--card-edge`, `--dialog-shadow`입니다. ⌘F나 칸 메뉴의 "Find…"로 엽니다. 왼쪽부터 입력 칸이 놓이고, 칸에는 입력하기 전까지 "Find"가 보입니다. 그 다음에 "Match case"와 "Regular expression"이 "Aa"와 ".*"로 그린 아이콘 단추로 놓이고, `--font-fact`와 `--ink-muted`의 개수가 "3 of 17", "No match", "More than 1,000 matches", "Not a regular expression" 가운데 하나를 말하며, "Next match", "Previous match", "Close"가 아이콘 단추로 놓입니다. 터미널에서 맞은 곳마다 `--terminal-ink`로 테두리를 두르고, 앞에 있는 맞은 곳은 터미널의 선택이며 `--terminal-strong`으로 테두리를 두릅니다. "Next match"는 바로 더 오래된 맞은 곳으로 가고, 입력 칸의 Enter와 ⌘G가 같은 일을 합니다. "Previous match"는 가장 새것 쪽으로 돌아가고, Shift+Enter와 ⇧⌘G가 같은 일을 합니다. 입력 칸에서 누른 Escape는 막대를 닫고, 터미널에서 누른 Escape는 프로그램의 것으로 남습니다. | 아이콘 단추가 `--hover`입니다. | `--pressed` | "Match case"와 "Regular expression"은 켜져 있는 동안 아이콘이 `--ink-strong`입니다. | 입력 칸과 단추마다 고리입니다. | 맞은 곳이 없는 동안 "Next match"와 "Previous match"는 세기가 45%가 됩니다. |
| 프로세스가 끝난 칸이 내놓는 것 | 프로세스가 끝난 칸의 화면 아래쪽을 가로지르는 막대이고, 터미널의 층들 위에 놓이며, `--terminal-ground` 위에 서고 위쪽에 `--rule`의 줄이 있습니다. 문장은 `--terminal-ink`와 `--size-text`로 놓이고, 칸이 이어 갈 수 있으면 그 오른쪽에 주 단추 "Resume"이 섭니다. 칸이 끝날 때 에이전트가 일하던 중이었으면, 문장이 그 턴이 끊겼고 저절로 다시 시작하지 않는다고 말합니다. 작업의 폴더나 브랜치가 없어졌거나, 에이전트가 그 대화를 더는 갖고 있지 않거나, 작업이 보관되었으면, 문장이 그중 무엇인지 말하고 단추는 서지 않습니다. "Resume"을 누르면 이어 가기를 보내고, 데몬의 거절은 상태 줄에 적힙니다. 칸이 살아나면 막대가 사라집니다. 이전 빌드의 데몬은 아무것도 내놓지 않고, 막대도 그려지지 않습니다. | — | — | — | — | — |
| 검색에 맞은 글자 | 글자 아래가 `--mark`이고 글자는 `--ink-strong`이며, `--mark-edge`와 `--radius-mark`입니다. | — | — | — | — | — |
| 상태 표시 | 그 상태에 대한 테마의 형태를 상태의 색으로, 16px 너비로 그립니다. "Inspection lapsed"는 사람이 필요한 작업의 표시를, "Cleared"는 끝난 표시를 그립니다. 같은 표시를 쓰는 상태와는 갈라지거나 밝혀진 검수 자리가 구별해 주며, 그 자리는 줄, 사이드바의 항목, 미리 보기와 작업 화면의 검수 자리에 섭니다. 표시는 포인터와 화면 낭독기에 자기 문구를 말합니다. 일하는 중인 표시의 도는 부분은 1.1초에 한 바퀴 돕니다. | — | — | — | — | — |
| 에이전트가 한 말, 그리고 작업을 멈춰 둔 질문 | `--said-ground`에 `--said-edge`와 `--radius-said`이고, 글자는 `--font-said`와 `--ink-strong`입니다. 작업에 사람이 필요하면 가장자리가 `--said-edge-waiting`입니다. 질문의 근거와 선택지가 뜻하는 바는 `--ink-muted`입니다. 에이전트가 질문과 함께 내놓은 선택지는 질문 아래에 번호를 붙인 목록으로 놓이고, 선택지의 이름은 `--ink-strong`, 그것을 고르면 어떻게 되는지는 `--ink-muted`입니다. 여러 개를 고를 수 있는 질문 아래에는 "More than one may be chosen."이라는 말이 `--size-caption`과 `--ink-faint`로 놓입니다. 사람은 에이전트의 칸에서 답하므로, 어느 선택지도 단추가 아니고 카드에는 입력 칸이 없습니다. 묶음의 질문은 작업을 멈춰 둔 질문이 아닙니다. 그 질문은 질문 화면에 놓이고, 작업 화면은 입력 칸 없이 "Waiting for your answers" 아래에 늘어놓으며 요청이 준비되어 있으면 "Answer the questions"를 둡니다. 답한 뒤에는 "Answered in the batch" 아래에 늘어놓습니다. | — | — | — | — | — |
| 질문 화면 | 따로 선 화면입니다. 사이드바의 "Questions", 작업 화면의 "Answer the questions", 요청의 알림을 누르면 열립니다. 맨 위에는 요약 화면과 같은 꼴로 개수를 세는 문장 하나가 놓입니다. "3 questions for 2 work items"이고, 기다리는 질문이 없으면 "No question waits for you."와 그 아래의 주 단추 "Go to the inbox"입니다. 그 아래에는 준비된 요청이 먼저 준비된 것부터 하나씩, 에이전트가 한 말의 꼴에 `--said-edge-waiting`을 두른 카드로 놓입니다. 카드 머리에는 맡긴 때가 캡션으로 "Handed over 12 min ago"처럼 적힙니다. 카드 안에는 묶음의 질문이 열려 있는 작업마다 제목이 `--ink-strong`으로, 이슈 번호가 `--font-fact`와 `--ink-faint`로 놓이고, 그 아래에 그런 질문 하나하나가 작업을 멈춰 둔 질문의 꼴로 놓입니다. 묻는 말, 묻는 이, 근거, 둥근 표시와 이름을 단 선택지, 선택지가 뜻하는 바, 기본값 옆의 "Default"이고, 기본값이 골라져 있습니다. 경로나 단계의 모델을 정하는 질문이 아니면 "Another answer"와 그 입력 칸도 있습니다. 모델을 묻는 질문은 이슈에서 넘겨받은 작업에 orchestrator가 권한 것이 쓰는 질문으로, "Which model does "Review rounds" run on?"처럼 설정 창의 말로 단계를 부르며 묻고, "Fable", "Opus", "Sonnet", "Haiku"를 선택지로 두며, 권한 모델이 골라져 있고 그 선택지는 "The orchestrator's recommendation for this work item."을 뜻합니다. 그 작업의 경로 질문 뒤에 놓입니다. 카드 맨 아래에는 데몬이 보낸 거절이 `--state-failed`로, "⌘Return sends the answers. Each question stands on its default until you choose another."라는 안내가 `--ink-muted`로, 마지막에 주 단추 "Send answers"가 놓입니다. 키보드는 첫 질문의 골라진 선택지에서 시작합니다. 화살표는 질문의 선택을 옮기고, 선택지에서 Tab을 누르거나 입력 칸에서 Return을 누르면 다음 질문으로 가며, ⌘Return은 그 카드의 요청을 보냅니다. 조합 중에는 어떤 키도 동작하지 않으므로, 입력 칸은 조합한 글자를 그대로 둡니다. 작업을 멈춰 두는 질문은 이 화면에 오지 않습니다. | — | — | — | 선택지, 입력 칸, 단추마다 고리입니다. | 답이 가는 동안의 "Send answers"입니다. |
| 사이드바의 "Questions" 항목 | "Inbox" 다음에 놓이는 사이드바의 항목입니다. 물음표를 담은 둥근 표시, "Questions"라는 말, 묶음의 질문이 열려 있는 준비된 요청의 개수가 있고, 그런 요청이 없으면 개수는 비어 있습니다. | 사이드바의 항목과 같습니다. | 사이드바의 항목과 같습니다. | 질문 화면이 앞에 있는 동안, 사이드바의 항목과 같습니다. | 고리입니다. | — |
| 작업 화면 PR의 머지 단추 | 작업 화면의 PR 부분에서 검사들 다음, 이 단추와 함께 서는 일이 없는 PR을 여는 컨트롤의 자리에 놓입니다. `--size-second` 크기의 `--ink`로 줄바꿈되는 단추의 문장, 그다음 `data-way-back` 자리, 그다음 줄 끝에 주 단추가 아닌 단추의 형태의 단추가 섭니다. `data-way-back` 자리는 작업이 검수를 내놓고 머지가 거절되었거나 hotfix 브랜치에서 내놓일 때 검수를 되돌리는 컨트롤 "New inspection" 또는 "First inspection"을 담고, 그 밖에는 숨습니다. 작업이 보관되지 않았고, PR이 열려 있거나 머지되었고, 데몬이 브랜치 head의 검수를 읽었을 때 그립니다. PR이 열려 있고 draft가 아니며 head에서 검수가 합격이고, [docs/aicd.ko.md *모든 워크플로에 성립하는 것*](aicd.ko.md#모든-워크플로에-성립하는-것) 7가 말하는 조건 가운데 작업의 체인에 대한 조건이 누름을 거절하지 않고 Owlery가 마지막으로 읽은 GitHub의 PR head가 PR이 보냈다고 저장한 커밋이고, Owlery가 마지막으로 읽은 브랜치의 head가 그 GitHub의 head이면, 단추는 "Merge"라고 말하고 문장은 "Merges pull request #12 into main through your gh, at the head where the inspection is cleared."라고 말합니다. head에 합격한 검수가 없는 hotfix 브랜치에서도 Owlery가 마지막으로 읽은 브랜치의 head가 Owlery가 마지막으로 읽은 GitHub의 PR head이면 단추는 "Merge"라고 말하고, 문장은 "Merges pull request #12 into main through your gh without a cleared inspection, since the branch's name starts with the hotfix prefix `hotfix/`."라고 말한 뒤 저장소에서 그렇게 머지된 PR의 수를 "No pull request has merged that way in this repository yet." 또는 "3 pull requests have merged that way in this repository."처럼 말합니다. "Records and check" 대화 상자는 같은 수를 hotfix 접두사의 줄 다음 자기 줄에 "3 pull requests have merged from Owlery on a hotfix branch without a cleared inspection."처럼 말합니다. GitHub가 충돌, base의 규칙이 머지를 막음, head가 base보다 뒤처짐을 알리면, 문장은 이어서 "GitHub reports a conflict with main.", "GitHub reports that the rules of main block the merge.", "GitHub reports that the head is out of date with main."이라고 말하고, 머지는 GitHub가 정하므로 단추는 그대로 누를 수 있습니다. 다른 로그인의 리뷰가 변경을 요청했고, 그 로그인이 뒤에 남긴 리뷰가 승인하지 않았고, 누구도 그 요청을 기각하지 않았으면, 문장은 "It merges over the changes dana requested."로 끝나며, 그런 로그인을 먼저 요청한 순서로 "dana and lee"나 "dana, lee and kim"처럼 대고, GitHub가 로그인을 주지 않는 리뷰는 "a deleted account"라고 댑니다. 누름은 사람 자신의 머지이므로 단추는 그대로 누를 수 있습니다. 누름의 답이 오는 동안 단추는 "Merging…"이라고 말하고 누름을 받지 않으며, 데몬이나 GitHub가 거절하면 그 거절이 단추 아래에 `--state-failed`로 다음 누름까지, 또는 PR이 바뀔 때까지 섭니다. PR이 머지되면 단추는 "Archive", 문장은 "Pull request #12 merged."라고 말하고, 누르면 보관 대화 상자가 열립니다. | 단추와 같습니다. | 단추와 같습니다. | — | 고리입니다. | PR이 draft이거나, hotfix 브랜치가 아닌 브랜치에서 검수가 실효되었거나 경로가 검수를 거치지 않았거나 head에 검수가 없거나, 어느 브랜치든 합격한 head에서 작업의 체인에 대한 그 조건이 누름을 거절하거나 Owlery가 마지막으로 읽은 GitHub의 PR head가 PR이 보냈다고 저장한 커밋이 아니어서 본문이 검수를 담지 않거나, 어느 브랜치에서든 단추가 달리 "Merge"라고 말할 자리에서 [docs/product.ko.md *검수*](product.ko.md#검수)의 셋째 경우에 해당하면, 그 단계가 멈춘 곳에서는 멈춘 PR 단계를 다시 돌리는 조작이 그 위에 서고: 세기가 45%가 되고, 문장이 까닭을 "The inspection lapsed at the commit `d4e5f6a`, so the pull request does not merge."처럼 말하고 그 뒤에 실효에 대한 데몬의 문장이 섭니다. |
| 검수의 자리 | 브랜치의 head 커밋에 담긴 검수를 따라 그립니다. 검수 전: 줄에서는 `--inspection-blank-ground`의 원판에 `--inspection-blank-edge`이고, 미리 보는 칸과 작업 화면의 아래쪽에서는 표식의 그림이 빈 자리의 색조로 `--inspection-blank-light` 아래 바탕에 눌려 있습니다. 검수가 head에서 합격했으면: 그려진 그대로의 표식이 `--inspection-light` 아래에 있습니다. 검수 뒤에 들어온 커밋이 검수의 효력을 잃게 했으면: 같은 그림이 비스듬한 금 하나를 따라 둘로 갈라지고, 두 쪽 사이가 벌어진 채로 `--inspection-lapsed-light` 아래에 있습니다. 이 빛은 밀랍의 붉은색을 뺍니다. 금은 페이지가 직접 긋고, 모든 테마에서 같습니다. 자리는 작업의 커밋 목록에서 검수가 가리키는 커밋의 행에도 판정의 표시 앞에 `--icon` 크기로 섭니다(행 *기록 목록의 행*). 자리는 포인터와 화면 읽기 프로그램에 자기 말을 하고, 미리 보는 칸과 작업 화면 아래쪽의 머리는 그 말을 자리 옆에 보입니다. 그 말은 "No inspection yet", "Cleared at 3f2a9c1", "Inspection lapsed, cleared at 3f2a9c1"이고, 검수에 합격한 커밋은 앞의 일곱 글자로 씁니다. 작업 화면 아래쪽에서는 그림 옆에 글이 세로로 한 줄씩 섭니다. 위의 말이 머리이고, 그 아래로 `--ink-muted`의 설명이 오며, 데몬의 체인이 있는 작업에서는 그 체인의 문장이 `--ink`로 옵니다. 설명과 체인의 문장은 `--size-second` 크기이고 줄을 바꿔 씁니다. 검수가 효력을 잃었으면, 검수가 왜 효력을 잃었는지 말하는 검수의 문장이 작업 화면 아래쪽의 머리 밑에 따로 한 줄로 `--ink`로 섭니다. 검수가 브랜치의 head에서 합격했고, 그 커밋이 GitHub에 있는 작업의 열린 PR의 head이며, 그곳에서 `inspection` 검사의 가장 새 실행이 실패했으면, 그 줄에 문장 하나가 `--ink`로 섭니다. 이 문장은 `inspection` 검사를 이름으로 말하고, 그 검사가 GitHub에서 PR의 head에서 실패했다고 말하며, GitHub가 그 실행의 출력에 준 제목을 일반 텍스트로 보입니다. Owlery가 그 실행의 제목을 갖고 있지 않으면 갖고 있지 않다고 말합니다. 데몬과 검사는 같은 기록을 읽으므로 두 답이 나란히 서는 것은 무언가 잘못된 곳뿐이고, 사람은 거기서 어느 쪽을 살펴볼지 알게 됩니다. 작업에 검수가 없고 작업의 경로가 리뷰만 두거나 바로 가는 경로여서 검수를 두지 않으면, 자리는 어느 테마에서도 아무것도 그리지 않습니다. 줄에서는 자기 자리만큼의 공간을 그대로 두므로 줄은 여전히 검수의 자리로 끝나고, 미리 보는 칸과 작업 화면의 아래쪽과 시트의 머리에서는 옆에 그림 없이 말만 섭니다. 그 말은 경로의 말인 "Review only: the route takes no inspection"이나 "Direct: the route takes no inspection"이고, head에서 회차가 성립하면 "Reviewed: the route takes no inspection"이며, 라우팅의 행이 바로 가는 경로로 읽히면 "Direct: your look decides it is done"입니다. 이때 작업 화면 아래쪽의 머리 밑에는 검수의 문장이 서지 않고, 설명과 체인의 문장은 다른 상태에서처럼 섭니다. 회차가 성립하면 줄의 둘째 행은 더 말할 것이 없을 때 같은 말을 하고, 검수가 없는 줄의 상태를 그대로 둡니다. 작업이 새 검수나 첫 검수를 내놓으면, 작업 화면 아래쪽의 검수의 자리는 그 말 뒤에 단추 형태의 단추 "New inspection"이나 "First inspection"을 둡니다. 누름이 거절되면 그 문장이 단추 밑에 `--ink-muted`로 남습니다. 줄과 미리 보는 칸의 검수의 자리에는 누를 것이 없습니다. | — | — | — | — | — |
| 검수 시트 | 무대의 자리에, 자기 탭 뒤에, 창의 바탕 위에 창의 잉크로 서고, 사람이 그 글을 선택할 수 있습니다. 위에서부터: 큰 검수 표식과 그 상태의 말, 효력을 잃은 검수의 문장(`--ink`), 검수의 효력을 잃게 한 커밋과 그 제목을 말하는 "Lapsed by" 줄(`--ink-muted`); `--ink-muted`의 이름표와 그 값으로 된 검수의 기록; `--ink-strong`의 머리 문장들; 캡션의 잉크로 쓴 제목 아래에 지적, 회차의 문장, 단계를 가진 회차마다의 부분; 회차 뒤의 단계들; 그리고 합계, 체인 밖 세션의 줄, 환산 비용에 대한 문장, 쓴 한도에 대한 문장, 거절된 호출입니다. 글 속의 코드는 고정폭 글꼴입니다. 비용은 `--ink`와 `--font-fact`이고, 그 낱말 "converted"는 `--ink-muted`입니다. 단계의 줄에는 비용 뒤에 "Limit used" 열이 `--ink`와 `--font-fact`로 섭니다. 항목이 간직한 사용 창마다 사용량 패널이 부르는 창의 이름과 단계가 도는 동안 그 창이 오른 만큼을 "Weekly limit 2%"처럼 적고, 반올림해 0%가 되는 오름은 "under 1%"로 적으며, 창 사이는 쉼표로 가르고, 항목이 간직한 창이 없으면 비워 둡니다. 쓴 한도를 보이는 줄이 있으면, 쓴 한도에 대한 문장이 그것은 단계가 도는 동안 계정의 창이 오른 만큼이고 그동안 그 계정으로 돈 모든 세션이 거기에 더한다고 말합니다. 단계의 줄에는 단계 이름 뒤에 "Model" 열이 `--ink`로 서고, 사람이 고를 수 있는 모델은 창의 낱말로(`opus`는 "Opus"), 그 밖의 모델은 모델 자신의 글로 적으며, 항목이 모델을 밝히지 않았으면 비워 둡니다. 전체 검사의 줄과 기록만이 말하는 줄이 그렇습니다. 줄의 둘째 행은 세션과 그 계정을 말하고 모델은 말하지 않습니다. 실패한 단계가 어떻게 끝났는지는 `--state-failed`이고, 읽지 못한 줄도 그렇습니다. 열린 지적의 닫힘은 더 굵은 `--ink-strong`이고, 닫힌 지적의 닫힘은 `--ink-muted`입니다. 시트에서 붉은 것은 검수 표식뿐입니다. 기록과 장부가 둘 다 답하기 전, 그리고 둘 중 하나가 거절된 곳에서는 그 자리에 `--ink-muted`의 문장 하나가 섭니다. 작업 화면에서 승인 줄의 자리를 누르면 시트가 그 탭을 누른 것처럼 앞에 오고, 그 자리의 역할이 돈 단계마다 기록 목록의 행이 표시된 단계에 주는 모양으로 표시됩니다. 누른 뒤 두 읽기가 모두 답하면 시트는 처음 표시된 부분으로 한 번 스크롤하고, 그 뒤의 목록은 사람이 옮긴 스크롤을 그대로 둡니다. 시트에 그 역할의 단계가 없으면 검수 표식 앞, 맨 처음에 `--ink`의 문장 하나가 섭니다. "The records at `3f2a9c1` hold no stage of the crafter's."이고, 커밋은 기록을 읽은 head 커밋입니다. 역할은 다른 자리를 누르거나, 터미널 칸이 앞에 오거나, 작업 화면을 떠날 때까지 골라진 채로 있습니다. | — | — | — | — | — |
| Changes 탭 | 무대의 자리에, 탭 "Changes" 뒤에, 창의 바탕 위에 창의 잉크로 서고, 사람이 그 글을 선택할 수 있습니다. 파일들이 그 아래로 스크롤되는 동안 막대 하나가 맨 위에 머뭅니다. 막대에는 탭이 무엇을 보여 줄지 고르는 선택 칸이 입력 칸의 꼴로 서고, 그 선택지는 "Branch", "Staged", "Not staged", "Last turn"이며, 커밋의 줄을 누른 뒤에는 짧은 커밋과 함께 "Commit"이 더해집니다. 그다음에 주 단추가 아닌 단추 "Refresh"가 서고, 그 아래에 `--ink-muted`의 한 문장이 그 출처를 무엇과 무엇 사이에서 읽었는지 말합니다. 마지막 턴이면 누구의 턴인지, 도는 중인지 무엇이 끝냈는지, 시작을 늦게 읽었는지, 다른 터미널 칸의 턴이 곁에서 돌았는지도 말합니다. 막대 아래에는 파일의 수와 줄의 합이 `--font-fact`와 `--ink-muted`로 서고, 그다음 각 파일이 `--ground-raised` 위에 `--line-edge`를 가진 머리 아래에 섭니다. 머리에는 고정폭 글꼴의 `--ink`로 경로가, 그다음 `--font-fact`와 `--ink-muted`로 상태와 줄 수, 또는 "Binary"가 옵니다. 각 머리 아래에는 그 파일이 화면 가까이 있는 동안 파일의 diff가 서고, 그렇지 않은 동안에는 아무것도 서지 않습니다. 탭이 줄을 그리지 않는 파일은 그 까닭을 `--ink-muted`로 말합니다. 바이너리라서, 줄 수와 함께 너무 커서(그 뒤에 주 단추가 아닌 단추 "Open in editor"가 옵니다), 또는 그 출처가 더는 바꾸지 않아서입니다. 목록이 답하기 전까지 그 자리는 `--ink-muted`로 "Reading the changes."라고 말하고, 데몬의 거절은 `--state-failed`로 그 자리에 서며 그 아래에는 아무것도 서지 않습니다. 시트에서 지적의 자리를 누르면 파일들 대신, 지적의 번호와 회차를 단 "Finding"에 맞춘 선택 칸, 그리고 지적의 파일과 그 아래 고친 커밋의 diff가 섭니다. 두 반쪽은 각자 따로 스크롤됩니다. 파일은 지적과 파일, 그 줄과 읽은 커밋을 말하는 `--ink-strong`의 한 문장 아래에, 파일의 diff가 줄을 그리듯 번호 한 열과 함께 통째로 그려지고, 지적의 줄로 스크롤되며, 그 줄과 범위의 각 줄은 `--mark` 위에 섭니다. 그 아래에는 `--ink-muted`의 한 문장이 고친 커밋의 diff 머리가 되거나, 고친 커밋이 그 파일을 바꾸지 않았음을 말하고 그 커밋이 바꾼 파일을 늘어놓거나, 지적이 고쳐지지 않았음을 말합니다. | — | — | — | — | — |
| 파일의 diff | 탭만큼 넓은 `--ground-sunken` 위의 상자로, `--font-mono`와 `--size-caption`으로 git의 hunk들을 한 글로 담습니다. 각 hunk의 머리, 곧 git의 `@@` 줄이 `--hover` 위에 `--ink-muted`로 서고, 그다음 hunk의 줄들이 옵니다. 왼쪽에는 옛 쪽과 새 쪽의 번호 두 열이 `--ground-sunken` 위에 `--ink-faint`로 서고, 그 뒤에 선이 하나 섭니다. 한 줄은 자기가 서 있는 쪽마다 그 쪽의 번호를 갖습니다. 더한 줄은 16%의 `--added` 위에 서고 앞에 `--added`의 `+`가 붙습니다. 지운 줄은 `--selected` 위에 `--ink-muted`로 서고 앞에 `--removed`의 `−`가 붙으며, 어느 줄도 빨갛지 않습니다. git이 파일 끝에 줄바꿈이 없다고 적은 줄은 글 뒤에 "No newline at end of file"을 `--font-fact`와 `--ink-muted`로 답니다. 글은 파일의 글 그대로 한 글자도 다르지 않고, 사람은 그것을 선택할 수 있으나 바꿀 수는 없습니다. | — | — | 선택한 글이 `--mark` 위에 섭니다. | — | — |
| 줄 댓글 단추 | 파일의 diff 왼쪽, 번호 두 열 뒤의 세 번째 열에, hunk의 머리를 뺀 그려진 줄마다 `--font-mono` 두 글자만큼 좁은 단추가 섭니다. 쉴 때는 "+"를 그리지 않아 그 열은 빈 자리로 읽힙니다. 포인터와 화면 낭독기에 "Comment on new line 2", 지운 줄이면 "Comment on old line 2"라고 말하고, 번호 두 열은 화면 낭독기에 아무것도 말하지 않습니다. 누르면 그 줄 아래에 입력창이 열리고, Shift를 누른 채 누르면 같은 파일에 열린 입력창의 범위를 처음 누른 줄부터 이 줄까지로 늘립니다. 파일의 diff에서 줄을 선택하고 Command와 Option과 함께 C를 누르면 그 줄들 위로 입력창이 열립니다. | "+"가 `--ink-muted`로, 포인터가 단추 자체 위에 있으면 `--hover` 위에 `--ink`로 섭니다. | `--pressed` | — | 링이 서고, "+"를 그립니다. 한 파일의 단추들은 Tab이 한 번 멈추는 자리로, 파일 머리의 스테이징 단추 뒤, hunk 머리의 스테이징 단추들 앞에 섭니다. 막 그린 그림에서는 첫 번째로 그린 줄의 단추가, 그 뒤로는 마지막으로 키보드를 받은 단추가 그 자리입니다. ArrowDown과 ArrowUp은 hunk의 머리를 건너 다음 줄과 앞 줄의 단추로 키보드를 옮기고, Enter와 Space는 단추를 누르며, Shift와 화살표는 Shift를 누른 채 누를 때처럼 다음 단추를 누르되 키보드를 열에 그대로 두어, 한 번 더 누를 때마다 범위가 한 줄씩 늘어납니다. 누르기와 Enter와 Space는 키보드를 입력창으로 옮깁니다. 편집기가 줄을 다시 그리는 동안에도 열이 멈추는 자리의 줄이 그려지는 줄 안에 있는 한 키보드는 열에 남고, 그 줄을 밖으로 내보내는 스크롤은 키보드를 페이지에 둡니다(#958). | — |
| 줄 댓글 입력창 | 범위의 마지막 줄 아래에, diff의 양옆에서 들여 선 상자로, `--ground-raised` 위에 `--line-edge`와 `--radius-control`로 서고 창의 글꼴을 `--size-second`로 씁니다. 범위의 줄마다 지적 사항의 줄처럼 `--mark` 위에 섭니다. 몇 줄에 다는 댓글인지 "A comment on 2 lines"를 `--font-fact`와 `--ink-muted`로 말하고, 그 아래에 입력 칸의 꼴로 여러 줄의 칸이 서며 입력창이 열릴 때 키보드를 받고, 탭이 파일을 다시 그리면 키보드를 되찾습니다. 그다음 주 단추 "Save"가 서고, 칸에 공백 말고 글자가 없으면 쓸 수 없습니다. 그 뒤에 단추 "Cancel"이 섭니다. Command와 함께 Return을 누르면 저장하고, Escape는 취소합니다. 데몬이 댓글을 거절하면 그 문장이 아래에 `--state-failed`로 섭니다. 탭이 파일을 다시 그렸는데 범위의 줄이 입력창을 열 때와 달리 읽히면, 이를테면 그 위에 줄을 더한 커밋 뒤라면, 입력창은 말을 지키고, 어떤 줄도 따로 두지 않고, 줄 수 대신 "These lines changed while you wrote. Press a line again to place the comment."라고 말하며, "Save"는 쓸 수 없습니다. 줄 댓글 단추를 누르면 그 말을 담은 채 그 줄 아래로 옮겨 섭니다. | — | — | — | 칸이 링을 받습니다. | "Save"는 주 단추처럼. |
| 줄 댓글 카드 | 댓글을 남긴 출처에서, 그 댓글 범위의 마지막 줄 아래에 입력창의 꼴로 서는 상자입니다. 그 줄의 번호로 그려진 줄이 댓글을 남길 때처럼 읽힐 때만 서고, 그렇지 않으면 서지 않아 댓글은 목록에만 섭니다. 댓글이 가리키는 줄, 곧 "line 2", "lines 2–3", "old line 2"를 `--font-fact`와 `--ink-muted`로 말하고, 그 아래 사람의 말을 줄을 지킨 채 `--ink`로 담고, 그다음 단추 "Edit"과 "Remove"가 섭니다. "Remove"는 그 지우기가 데몬의 답을 기다리는 동안 쓸 수 없습니다. "Edit"을 누르면 카드의 자리에 입력창처럼 그 말을 담은 칸과 "Save", "Cancel"이 섭니다. | — | — | — | — | — |
| 대기 중인 줄 댓글 | Changes 탭 막대의 첫 줄 끝, "Refresh" 뒤이자 커밋 막대의 줄 위에 섭니다. 먼저 개수 "3 comments"가 단추로 서고, 누르면 목록을 열고 닫습니다. 그다음 주 단추 "Send comments"가 서고, 기다리는 댓글이 없거나 보내기가 답을 기다리는 동안에는 쓸 수 없습니다. 목록은 막대 끝의 그 아래에 메뉴처럼 파일들 위로 열립니다. `--ground-raised` 위에 `--card-edge`, `--dialog-shadow`, `--radius-card`로 서고, 창 높이의 60%를 넘으면 따로 스크롤합니다. 작업 항목의 댓글은 출처와 상관없이 남긴 순서대로 한 줄씩 서고, 두 줄 사이에 선이 있습니다. 한 줄에는 고정폭 글꼴의 경로와 줄, 사람의 말, 그다음 "Edit"과 "Remove"가 섭니다. 댓글이 없으면 `--ink-muted`로 그렇다고 말하고 남기는 방법을 말합니다. 막대 끝 아래에는 마지막 보내기가 한 일을 `--ink-muted`의 한 문장으로 말합니다. 만든 묶음과, crafter의 패스가 시작했는지 터미널의 체인을 기다리는지를 말합니다. 데몬이 보내기나 지우기를 거절하면 그 자리에 이유를 `--state-failed`로 말합니다. | 단추처럼, 주 단추처럼. | 단추처럼, 주 단추처럼. | 목록이 열린 동안 개수 단추가 `--selected`와 `--selected-edge`로. | 링. | "Send comments"는 주 단추처럼. |
| 스테이징 단추 | 원천 "Not staged"와 "Staged"에서, 주 단추가 아닌 단추가 파일마다 그 머리 끝에 "Stage file"이나 "Unstage file"로 서고, hunk마다 그 `@@` 줄 끝에 "Stage hunk"나 "Unstage hunk"로 섭니다. hunk의 단추는 그 줄의 높이 안에 `--size-caption`으로 서서, 그림의 줄들이 제자리를 지킵니다. 포인터와 화면 읽기 프로그램에 대는 이름은 무엇에 하는지를 말합니다. "Stage every change of"와 경로, 또는 "Stage the hunk at line"과 줄과 경로입니다. 자기 일이 가는 동안에만 흐려집니다. 데몬이 거절하면 그 말이 탭의 막대에서 원천의 문장 아래에 `--state-failed`로 서고, 그 작업의 다음 일을 누르거나 그 답이 올 때까지 남습니다. | 단추와 같습니다. | 단추와 같습니다. | — | 고리. Tab이 파일과 그 hunk의 차례로 단추마다 닿습니다. 탭이 목록을 다시 읽은 뒤에는 키보드가 있던 단추의 자리에 선 단추가 키보드를 받고, 그 파일이 빠졌으면 다음이나 앞 파일의 단추가, 남은 파일이 없으면 커밋 막대의 칸이 받습니다. | 자기 일이 가는 동안. |
| 커밋 막대 | Changes 탭의 막대 끝에 따로 한 줄로 서고, 발견의 파일을 뺀 모든 원천에 섭니다. 메시지 칸이 입력 칸의 꼴로 두 줄 높이에 줄이 남기는 만큼 넓게 서서 "Message"를 묻고, 그다음 "Commit"과 "Push"가 각각 주 단추가 아닌 단추로 섭니다. 칸에서 ⌘↩를 누르면 커밋합니다. 작업의 검수가 효력을 잃었거나 작업이 새 검수나 첫 검수를 내놓는 동안 그 아래에 되돌아갈 길의 자리가 서고, 둘 다 아니면 아무것도 서지 않습니다. 검수가 효력을 잃은 동안에는 `--state-waiting`으로 "A commit after the cleared commit"과 짧은 커밋과 "lapsed the inspection."을 말합니다. 작업이 검수를 내놓으면 줄에 자리가 있는 한 그 문장 뒤 같은 줄에, 효력을 잃었다는 말이 없으면 홀로 "New inspection"이나 "First inspection" 단추가 서고, 거절된 누름의 문장이 작업 화면 아래쪽에서처럼 단추 밑에 `--ink-muted`로 섭니다. 그 아래에는 데몬이 마지막 커밋이나 푸시에 대해 한 말이 섭니다. 짧은 커밋과 함께 "Committed", 짧은 커밋과 브랜치와 원격과 함께 "Pushed", 또는 그쪽 브랜치가 이미 최신이라는 말이 `--ink-muted`로 서고, 검수가 효력을 잃은 동안의 푸시 뒤에는 열린 풀 리퀘스트의 검사 `inspection`이 푸시한 머리에서 실패한다는 문장이 붙습니다. 거절은 `--state-failed`로 서고, git이 직접 낸 출력은 `--font-mono`와 `--size-caption`으로 git이 찍은 줄 그대로 섭니다. 탭이 목록을 다시 읽는 동안에도 친 글, 커서, 데몬이 한 말은 남습니다. | 단추마다 단추와 같습니다. | 단추마다 단추와 같습니다. | — | 칸과 단추마다 고리. 자기 일이 가는 동안에도, 탭이 목록을 다시 읽는 동안에도 키보드를 지킵니다. | 단추는 자기 일이 가는 동안. |
| 승인 줄 | 미리보기와 작업 화면의 오른쪽 단에서 에이전트가 한 말 다음, 사람에게 남은 단계와 결정 앞에 오는 "Approval line"이라는 머리의 구역입니다. 자리는 framer, crafter, proofer, 검수자 순서로 서고, 줄의 너비를 나눠 갖는 같은 너비의 자리이며, 형태는 「테마」가 그 테마에 정한 것입니다. 줄은 언제나 자리 넷을 모두 둡니다. 작업의 경로가 그 역할의 단계를 돌리면 그 자리는 경로 안의 자리이고, 경로는 [작업의 경로](aicd.ko.md#작업의-경로)가 부르는 이름을 따릅니다. Owl Chain 전체에서는 crafter, proofer, 검수자의 자리이고, 검수만에서는 crafter와 검수자의 자리이며, 리뷰만에서는 crafter와 proofer의 자리이며, 라우팅의 행이 직접으로 읽히는 경로에서는, orchestrator가 그렇게 판단했든 사람이 그 판단의 블록을 지웠든 기록이 남아 있으므로 crafter의 자리입니다. orchestrator에게 맡긴 경로는 orchestrator가 판단하기 전에는 Owl Chain 전체의 자리를, 판단한 뒤에는 판단한 경로의 자리를 경로 안에 둡니다. 작업의 뼈대가 단계를 돌리지 않는 역할의 자리는 어느 경로에서나 경로 밖의 자리입니다([데이터로서의 워크플로](aicd.ko.md#데이터로서의-워크플로)). 리뷰 회차를 돌리지 않는 `inspection-alone`에서는 proofer의 자리가 그렇습니다. 그래서 그 뼈대에서는 Owl Chain 전체의 행을 가진 라우팅에서도, 경로가 없는 작업에서도 proofer의 자리가 경로 밖에 있습니다. 승인 줄을 그리는 모든 경로에서, 라우팅의 `Planning` 행이 framer를 밝히면 framer의 자리는 경로 안에 있습니다. 그 작업의 체인이 구현보다 먼저 설계 단계를 돌리기 때문입니다. 그 행의 답이 세션을 비롯한 그 밖의 것이거나 그 행이 답을 주지 않으면 framer의 자리는 경로 밖에 있습니다. 라우팅의 `Implementation` 행이 세션을 밝히면 crafter의 자리는 경로 안에 남고, 다른 무언가가 그 자리를 말하기 전까지는 사람의 세션이 구현한다고 말합니다. 경로 밖의 자리는 건너뛴 자리입니다. 그 역할이 묻는 열린 질문, 그 역할의 단계가 돌거나 실패한 것, 또는 frame, 검수, 전체 검사의 실행처럼 그 역할이 어디까지 왔는지를 말하는 기록이 그 자리를 말하기 전까지는 "Skipped"라고 말하고, 그 뒤로는 경로 안의 자리처럼 그것을 말합니다. 그래서 끝난 작업의 줄은 끝난 것으로 읽히고, 경로가 돌리지 않는 역할의 자리가 "Not started"로 남지 않습니다. 경로가 없는 작업, 곧 경로를 고르기 전에 만든 작업이나 Owl Chain에 있지 않은 저장소의 작업에서는 crafter, proofer, 검수자의 자리가 경로 안에 있고, framer의 자리는 경로 밖에 있습니다. 사람이 고른 직접 경로의 작업은 승인 줄을 그리지 않습니다. "Approval line"이라는 머리 뒤에는 "New work item" 양식의 "Route" 칸이 부르는 경로의 말, 예를 들어 "Review only"가 오고, orchestrator가 판단한 경로와 사람이 판단의 블록을 지운 라우팅의 직접 경로에는 작업 화면의 "Route" 사실이 부르는 말, 예를 들어 "Direct, left to your look"이 옵니다. 그 말은 "Changes" 머리 뒤의 합계처럼 `--ink-faint`, 굵기 500입니다. 자리마다 그 역할이 어디까지 왔는지의 표시, 첫 글자만 대문자인 역할 이름(`--ink`), 이름 아래의 두 낱말 이하의 메모(`--ink-muted`)가 있습니다. 메모는 경로 안의 시작하지 않은 자리에 "Not started", 아무것도 그 자리를 말하지 않는 경로 밖의 자리에 "Skipped", 라우팅의 `Implementation` 행이 세션을 밝힌 작업의 시작하지 않은 crafter 자리에 "Your session", 사람의 답을 기다리는 자리에 "Needs you"이고, 일하는 중인 자리에는 작업의 체인이 그 역할로 돌리는 단계, 또는 체인 명령이 칸의 세션에 그 역할로 건넨 단계인 "Framing", "Phase 2", "Round 2", "Fix pass", "Judging", 체인이나 칸의 체인 명령이 저장소의 전체 검사를 돌리는 동안의 검수자 자리에는 "Broad gate", 단계가 실패한 자리에는 "Failed", 그 전체 검사가 실패한 검수자의 자리에는 "Gate failed"이며, 그 밖의 끝난 자리에는 "Framed", "1 commit", "3 rounds", "Cleared", "Withheld", "Undecided"처럼 어떻게 끝났는지입니다. 역할 이름은 한 줄에 두고, 작업 화면의 오른쪽 단(`--facts-width`)은 어느 테마에서나 자리의 표시, 가장 긴 역할 이름, 검수의 자리를 한 줄에 담는 자리 넷이 들어가는 너비입니다. 시스템이 스크롤 막대를 보여 주면 단의 스크롤 막대가 그 옆에 자리를 차지합니다. 그래서 자리의 양옆과 그 줄의 간격은 `--space-2`입니다. 자리보다 넓은 메모는 두 낱말 사이에서 줄을 바꿉니다. 전체 검사의 실행이 기록됐고, 브랜치의 head 커밋에 검수가 없고, 보류하거나 결정하지 않은 판정이 없으며, 검수자의 자리가 위에서 사람을 기다리는 자리, 일하는 중인 자리, 단계가 실패한 자리에 정한 메모 가운데 어느 것도 갖지 않으면, 그 자리의 메모는 "Gate passed"입니다. 전체 검사는 검수자 자리의 단계이므로, 그 자리는 시작한 자리입니다. 시작하지 않은 자리와 "Gate passed"라고 말하는 검수자의 자리는 잠든 작업의 표시를, 건너뛴 자리는 「테마」가 테마마다 정한 건너뜀의 표시를, 일하는 중인 자리는 일하는 중의 표시를, 역할이 실패한 자리는 실패의 표시를 씁니다. 전체 검사가 실패한 검수자의 자리는 기다림의 표시를 씁니다. 그 실패는 검수자의 실패가 아니기 때문입니다. 단계가 사용 한도에서 끝난 자리는 "Usage limit"이라고 말하고 기다림의 표시를 씁니다. 한도는 그 역할의 실패가 아니기 때문입니다. 자리들 아래에 오는 그 자리의 줄은 계정과 그 한도가 다시 채워지는 시각을 말합니다. 표시는 포인터와 화면 읽기 프로그램에 역할 이름과 자리의 말 전부를 말하고, 판정이 가리키는 커밋, 단계가 속한 회차, 기다린 시간이나 단계가 돈 시간도 함께 말합니다. 마지막 자리를 뺀 자리마다 역할 이름 뒤에, 테마가 괘선을 그리는 곳에서는 그 자리를 다음 자리와 잇는 괘선이 옵니다. 검수자의 자리에는 그 괘선의 자리에 줄에서처럼 그린 검수의 자리가 아이콘 크기(`--icon`)로 들어갑니다. crafter의 자리는 브랜치가 기준 커밋 뒤에 가진 커밋 가운데 기록만의 커밋이 아닌 것을 세고, 브랜치에 그런 커밋이 없는 동안에는 시작하지 않은 자리입니다. 기록만의 커밋은 바꾼 경로가 하나 이상 있고 그 경로가 모두 작업의 기록 폴더 아래에 있는 커밋이며, 머지는 첫 부모와 견주어 읽습니다. 창이 세는 그 밖의 커밋 수는 기록의 커밋을 포함해 브랜치가 기준 커밋 뒤에 가진 모든 커밋을 셉니다. 커밋된 설계, 리뷰 라운드, 검수는 그 작업의 소식이기 때문입니다. 인박스 줄의 새 커밋 수, 사람이 마지막으로 본 뒤의 커밋 수를 담은 배지와 요약의 수, 작업 화면의 사실 가운데 브랜치가 앞선 개수, 커밋 목록의 맨 아랫줄이 그렇습니다. 검수자의 자리는 브랜치의 head 커밋에서 검수가 합격했을 때만 "Cleared"라고 말합니다. 뒤에 들어온 커밋이 검수의 효력을 잃게 했으면 그 자리는 기다림의 표시와 "Inspection lapsed"라는 메모를 쓰고, 검수가 효력을 잃은 까닭을 말하는 검수의 문장이 자리들 아래에 옵니다. 자리들 아래에는 말할 것이 있는 자리마다 한 줄씩, 역할 이름과 쌍점과 그 글이 옵니다. 그 글은 기다리는 질문, 단계가 실패한 까닭, 또는 판정의 이유나 질문입니다. 이 줄은 `--ink-muted`이고, 실패한 자리의 줄은 `--state-failed`입니다. 작업 화면에서 시작한 자리는 "Gate passed"라고 말하는 검수자의 자리까지 그 자리를 채우는 단추이고, 표시와 이름과 메모를 담으며, 화면 읽기 프로그램에 표시의 말을 합니다. 누르면 그 자리의 역할을 고른 채로 검수 시트가 앞에 오므로, "Gate passed"라고 말하는 자리를 누르면 시트에서 전체 검사의 줄이 표시됩니다. 시작하지 않은 자리, 건너뛴 자리, 미리보기의 모든 자리는 표시로 남습니다. | — | 단추인 자리 아래의 `--hover` | `--pressed` | 고른 자리는 `--selected`에 `--selected-edge`이고, 포인터 아래에서도 그렇습니다. | 단추인 자리의 링입니다. 단이 다시 그려져도 키보드는 그 자리에 머뭅니다. | — |
| 작업 화면의 경로 | 작업에 경로가 있을 때 작업 화면 오른쪽 단에 "Base" 다음, "Worktree" 앞에 서는 "Route"라는 이름의 사실입니다. 모양은 그 단의 다른 사실과 같습니다. orchestrator가 판단한 경로는 판단한 경로의 말인 "Whole Owl Chain", "Inspection only", "Review only", "Direct, left to your look" 가운데 하나 뒤에 ", judged by the orchestrator on"과 날짜, 쌍점, 판단의 근거를 붙여 읽고, 근거는 필요한 만큼 여러 줄로 넘어갑니다. orchestrator에게 맡겼지만 아직 판단하지 않은 경로는 "Left to the orchestrator, not judged yet. The whole Owl Chain stands until it judges."로 읽습니다. 라우팅의 행이 직접으로 읽히고 사람이 판단의 블록을 지운 경로는 기록이 남아 있으므로 "Direct, left to your look"으로 읽습니다. 사람이 고른 경로는 양식의 "Route" 칸에 있는 그 경로의 이름으로 읽습니다. 경로가 없는 작업에는 이 사실이 없습니다. | — | — | — | — | — |
| 작업 화면의 모델 | 작업 브랜치의 routing에 `Models` 행이 있을 때 작업 화면 오른쪽 단에 "Route" 다음에 서는 "Models"라는 이름의 사실입니다. 모양은 그 단의 다른 사실과 같습니다. 행의 단계마다 Settings 대화 상자의 행 순서대로, 대화 상자가 그 단계를 부르는 말 뒤에 쌍점과 모델의 말을 붙여 읽습니다. orchestrator의 판단이 사람의 범위 안에서 적용한 모델은 ", the orchestrator's choice inside your range."와 판단의 근거를 붙여 읽고, 범위가 가장 가까운 끝으로 옮긴 모델은 ", the nearest end of your range in place of the orchestrator's"와 orchestrator가 고른 모델, 그리고 근거를 붙여 읽습니다. 사람이 고른 모델은 마침표만 붙이고 근거 없이 읽습니다. 사람이 배치의 답이나 작업 화면의 변경으로 판단된 경로 대신 다른 경로를 고르면 orchestrator의 판단이 적용한 모델과 함께 routing에서 빠지므로, 이 사실은 사람이 직접 답한 단계만 보이고 남은 단계가 없으면 서지 않습니다. 이전 빌드의 데몬은 모델을 보내지 않으므로 그때 작업 화면에는 이 사실이 없습니다. | — | — | — | — | — |
| 작업 화면의 단계 | 작업의 기록에 사람에게 남은 단계가 있을 때, 예를 들어 orchestrator가 직접으로 판단한 경로가 남긴 확인이 있을 때, 미리보기와 작업 화면의 오른쪽 단에서 승인 줄 다음, 결정 앞에 오는 "Steps for you"라는 머리의 구역입니다. 단계마다 결정의 형태를 따르는 기록 목록의 행입니다. 단계가 요구하는 일이 `--ink-strong`, 굵기 500으로 오고, 남은 단계에는 작업 화면에서 그 행 끝에 버튼의 형태로 "Mark taken"이 옵니다. 그 아래에 사람이 그 단계를 하는 방법과, "Grounds: " 뒤의 근거가 `--ink-muted`로 옵니다. 글은 모두 평문이고 줄바꿈을 지키며, 사람이 고를 수 있습니다. "Mark taken"을 누르면 사람의 표시를 보내고, 데몬의 답이 오면 그 단계는 컨트롤 자리에 `--ink-muted`, `--size-caption`의 "Taken"을 쓰며, 요구하는 일도 `--ink-muted`가 됩니다. 거절은 상태 줄이 말합니다. | — | — | — | — | — |
| 풀 리퀘스트를 여는 조작 | 작업에 브랜치가 있고, 열렸거나 병합된 풀 리퀘스트가 없고, 데몬이 그 머리를 읽었고, 멈춘 PR 단계를 다시 돌리는 조작이 서지 않을 때, 작업 화면의 풀 리퀘스트 구역에서 검수 자리 아래에 섭니다. `--ink`와 `--size-second`로 줄바꿈되는 한 문장이 누르면 무엇이 일어나는지 말하고, 그 뒤에 자리 `data-way-back`이 오는데, 작업이 검수를 내놓을 때는 검수를 되돌리는 조작 "New inspection"이나 "First inspection"이 서고, 그렇지 않으면 숨습니다. 그 뒤 줄 끝에 주 단추 "Open pull request"가 섭니다. 머리에 통과한 검수가 있으면 문장은 통과한 커밋을 말하고 본문에 검수가 실린다고 말합니다. hotfix 브랜치이면 접두사를 말하고, 풀 리퀘스트가 통과한 검수 없이 열리며 그 검사 `inspection`이 검수가 통과할 때까지 neutral로 끝난다고, 그리고 그 저장소에서 그렇게 열린 풀 리퀘스트가 몇 개인지 말합니다. 그 밖에는 풀 리퀘스트가 열리지 않는 까닭을, 검수를 무효로 만든 커밋이 있으면 그 커밋을 들어 말하고, 검수를 되돌리는 조작이 옆에 서지 않을 때는 작업의 패인이 그 체인으로 검수를 받는다고 말합니다. 데몬이 누를 때 머리를 다시 읽으므로 단추는 그때도 눌립니다. 데몬이 누름을 거절한 문장은 단추 아래 `--state-failed`로 섭니다. 풀 리퀘스트가 저장되면 조작 대신 그 번호, 상태, 검사가 구역에 서고, PR이 열려 있거나 머지되었으면 그 뒤 조작의 자리에 머지 단추가 섭니다. 닫힌 채로 저장된 PR은 그 줄들을 두고, 조작은 그 뒤에 섭니다. | 주 단추와 같습니다. | 주 단추와 같습니다. | — | 고리입니다. | 누름이 진행 중인 동안 단추는 "Opening…"이라고 쓰고 눌리지 않습니다. |
| 멈춘 PR 단계를 다시 돌리는 조작 | 작업 화면의 풀 리퀘스트 구역에서 검수 자리 아래, 저장된 PR이 있으면 그 줄들 다음, 풀 리퀘스트를 여는 조작과 머지 단추의 자리 앞에 섭니다. 작업의 체인이 PR 단계가 실패한 곳에서 멈췄고, 브랜치 head에서 검수가 합격이고, PR이 머지되지 않았을 때 섭니다. `--ink`와 `--size-second`로 줄바꿈되는 한 문장이 PR 단계가 멈췄다고 그 단계의 실패와 함께 말하고, 누르면 합격한 커밋에서 그 단계를 다시 돌린다고 그 커밋을 들어 말합니다. 그 뒤 줄 끝에 주 단추 "Retry pull request"가 섭니다. 풀 리퀘스트를 여는 조작은 이 조작과 함께 서지 않습니다. 데몬이 누름을 거절한 문장은 다음 누름까지 단추 아래 `--state-failed`로 섭니다. 체인이 돌기 시작하면 조작은 사라집니다. | 주 단추와 같습니다. | 주 단추와 같습니다. | — | 고리입니다. | 누름이 진행 중인 동안 단추는 "Retrying…"이라고 쓰고 눌리지 않습니다. |
| 계정의 이름 | 작업함의 줄에서는 그 줄의 사실들 뒤에, 칸의 탭에서는 칸의 이름 뒤에, `--font-fact`와 `--ink-faint`로 적은 이름. 계정이 저장소나 작업이 주는 계정과 다를 때만 적습니다. Accounts 대화 상자에서는 계정 하나가 기록 목록의 한 줄이고, 기본인지는 말로 적습니다. 이름 아래에는 `--font-fact`와 `--ink-faint`로 적은 폴더가 있고, 그 아래에 로그인의 상태가 `--size-caption` 크기의 `--ink-muted`로 줄을 바꿔 가며 있습니다. 사용량은 사용량 패널에 있습니다. 이름과 이 줄들은 그 줄의 너비를 다 쓰므로, 이름은 그 줄보다 길 때만 낱말 안에서 줄이 바뀝니다. 그 아래에는 기본인지 적은 말과 그 줄의 단추들이 따로 한 줄에 서고, 다 들어가지 않으면 다음 줄로 넘어갑니다. 목록 아래의 양식에는 적을 칸이 없습니다. "Add an account"를 누르면 곧바로 로그인 칸이 열리고, 로그인이 로그인된 채로 끝나면 로그인이 정한 이름으로 그 계정의 줄이 나타납니다. 로그인 칸은 목록 아래에 있습니다. | — | — | 선택한 줄은 지난 시간을 그리듯 이름을 `--ink-muted`로 그립니다. | — | 이 창이 시작한 로그인이 데몬의 답을 기다리거나 도는 동안 "Add an account"와 각 줄의 "Sign in"은 쓸 수 없으므로, 두 번째 로그인이 대화 상자가 그리는 칸을 바꾸지 않습니다. |
| Machine 대화 상자 | "Machine"이라는 머리를 가진 대화 상자의 형태입니다. 머리 아래에 데몬이 읽은 기계가 `--font-fact`의 한 문장으로, 줄을 바꿔 가며 놓입니다. 그 아래에는 상한마다 행이 하나씩 놓입니다. "Agents at once", "Worktrees", "Panes side by side", "Scrollback lines", "Heavy commands at once", "Hold runs at usage"의 행이고("Hold runs at usage"는 정수 퍼센트이고, 그 문장은 계정의 창 하나가 그 비율만큼 쓰인 동안 체인의 다음 단계가 기다린다고 말합니다), 행마다 상한의 이름, 여덟 글자 너비의 입력 칸, 그 옆의 "Use the default"가 서며, 그 아래에 기본값과 그 값이 나온 수를 말하는 문장이 `--ink-muted`와 `--size-caption`으로 줄을 바꿔 가며 놓입니다. "Use the default"는 주 단추가 아닌 단추이고, 상한이 기본값을 따르고 다른 값을 입력하지 않은 동안에는 쓸 수 없습니다. 데몬이 스크롤백을 보내지 않으면, 이전 빌드의 데몬처럼, "Scrollback lines" 행은 그리지 않습니다. 데몬이 지우지 못한 준비해 둔 worktree가 아직 디스크에 남아 있으면 "Worktrees" 행의 끝에 캡션 "Ready worktrees not removed"가 놓이고, 그 아래에 그런 worktree마다 행이 하나씩 놓입니다. 행에는 폴더가 `--ink`로, 폴더 아래에 지우지 못한 까닭과 사람이 손으로 할 일이 `--ink-muted`로 놓입니다. 기계를 기다리는 세션이 있으면 에이전트 행의 끝에 캡션 "Waiting for the machine"이 놓이고, 그 아래에 기다리는 세션마다 시작할 순서대로 행이 하나씩 놓입니다. 행에는 작업의 이름이 `--ink`로, 이름 아래에 기다리는 일이 `--ink-muted`로 놓입니다. 체인의 단계는 "Proofer, round 1"처럼 그 이름으로 적고, 작업의 체인이 아직 그 단계를 목록에 두지 않은 세션은 "Proofer, round"처럼 역할과 단계로 적습니다. 역할이 없는 세션은 릴리스 0.0.5 전의 데몬만 띄웠고, "Session"과 그 번호로 적습니다. 어느 세션도 프롬프트로 적지 않습니다. 돌거나 기다리는 무거운 명령이 있으면 무거운 명령 행의 끝에 캡션 "Running and waiting"이 놓이고, 그 아래에 명령마다 대기열의 순서대로 행이 하나씩 놓입니다. 행에는 작업의 이름이, 작업이 없으면 명령이 도는 폴더의 마지막 부분이 `--ink`로 놓이고, 그 아래에 도는지 기다리는지, 명령의 이름, 기다리는 명령이 그 자리에 있는 까닭, 돌거나 기다린 시간이 `--ink-muted`로 놓입니다. 돈 무거운 명령이 있으면 캡션 "What ran"이 뒤따르고, 저장소의 명령마다 행이 하나씩 놓입니다. 행에는 저장소의 이름과 명령의 이름이 `--ink`로 놓이고, 그 아래에 실행 횟수, 가장 긴 실행, 가장 많이 쓴 메모리, 가장 높은 부하가 `--ink-muted`로 놓이며, 읽은 값이 없으면 "not read"로 적습니다. 주 단추는 "Save"입니다. | — | — | — | — | — |
| 저장소의 나눠 쓰는 워크플로 대화 상자 | 기록 자리의 대화 상자와 같은 너비의 대화 상자 형태이고, 머리는 "Shared workflows:"와 저장소의 이름입니다. 기록 자리가 있는 저장소의 메뉴에서 "Records and check…" 다음의 "Shared workflows…"로 열리고, 키보드는 "Source address" 칸에 있습니다. 머리 아래에는 Owlery가 사람의 git으로 출처를 읽고, 사람이 커밋을 읽고 확인하기 전에는 아무것도 쓰지 않는다고 말하는 문장 하나가 `--ink-muted`로 놓입니다. 그 아래에 네 부분이 이 차례로 서고, 먼저 `--ink-muted` 캡션 "Copies in this repository"와 사본마다 항목이 섭니다. 그다음은 "Find on GitHub"로, 입력 칸의 형태를 가진 칸이 서고 그 자리 표시 문구는 "Words to match, or none for every repository that publishes"입니다. 칸 옆에는 주 단추가 아닌 단추 "Search GitHub"가 서고, 칸에서 Return을 눌러도 이 단추가 눌립니다. 그 아래에 GitHub 검색이 찾은 것을 말하는 문장이 `--ink-muted`로 놓이고, 답이 오기 전에는 "Searching GitHub…"라고 적습니다. 그 아래에는 검색이 찾은 저장소마다 항목이 섭니다. 그다음은 "Source address"로, 입력 칸의 형태를 가진 칸과 그 옆의 "List"가 서고, "List"는 주 단추가 아닌 단추이며 칸이 비었거나 목록을 읽는 동안에는 쓸 수 없습니다. 그 아래에 읽은 것을 말하는 문장이 `--ink-muted`로 놓이고, 답이 오기 전에는 "Reading the source…"라고 적으며, GitHub 주소의 출처를 GitHub에 세어 달라고 물은 동안에는 그 뒤에 "Counting the copies of its files on GitHub…"를 적습니다. 그 아래에는 출처가 가진 워크플로와 모듈마다 항목이 섭니다. 마지막은 `--ink-muted` 캡션 "This repository's own"으로, 다른 사람이 그것을 받아들일 주소를 말하는 문장이 `--ink-muted`로 놓입니다. 저장소의 `origin`이 GitHub 주소에 있고 그 커밋이 자기 워크플로나 모듈을 가지면, 그 아래에 GitHub 검색이 저장소를 찾는 표시를 저장소가 달았는지 말하는 문장이 `--ink-muted`로 놓이고, 달지 않았으면 그 아래에 주 단추가 아닌 단추 "Mark for search…"가 섭니다. 이 단추를 누르면 그 자리에 표시를 다는 일이 무엇을 하는지 말하는 문장이 `--ink-muted`로 놓이고, 주 단추가 아닌 단추 "Cancel"과 "Add the topic"이 섭니다. "Add the topic"을 누르기 전에는 아무것도 달지 않고, "Add the topic"은 다는 일의 답을 기다리는 동안 쓸 수 없습니다. 그다음에 저장소 자신의 것마다 항목이 섭니다. 검색이나 셈에 대한 GitHub의 답이 Owlery가 1분 안에 GitHub에 묻지 않고 다시 보이는 답이면, 검색의 문장이나 읽은 것을 말하는 문장이 GitHub가 그 답을 준 시각으로 끝납니다. 워크플로와 모듈, 그리고 검색이 찾은 저장소는 저마다 기록 목록의 행 형태를 가진 항목으로 서고, 차례는 이렇습니다. 종류와 이름이나 찾은 저장소의 `<owner>/<repo>`, 그 아래에 불러오는 코드가 그것에서 읽은 줄, 사본이 어디서 왔는지 말하는 줄, GitHub의 코드 검색이 다른 저장소에서 찾는 사본의 수와 그 저장소를 말하는 줄, 저장소의 받아들이는 검수자 목록이 항목의 모듈을 빼놓았을 때 그것을 말하는 줄, 또는 찾은 저장소의 설명, 별의 수, 마지막 푸시, 보관되었는지를 말하는 줄이 `--ink-muted`와 `--size-second`로, 그다음 셈이 실패했으면 그 문장이 `--state-failed`와 `--size-second`로, 그다음 상태나 거절의 문장이 `--ink`와 `--size-second`로, 마지막으로 받아들이거나 새 판으로 올릴 수 있으면 "Adopt…"나 "Update…"가, 검색이 찾은 저장소에는 "List"가 서고, 이것은 주 단추가 아닌 단추입니다. "List"는 저장소의 주소를 "Source address"에 넣고 그것을 나열합니다. 받아들일 수도 새 판으로 올릴 수도 없는 항목은 단추를 그리지 않고 흐리게도 하지 않습니다. 항목은 모두 잘리지 않고 줄을 바꿔 가며 놓입니다. 대화 상자의 말에서 역따옴표 사이에 든 부분, 곧 이름, 커밋, 경로, 주소는 역따옴표를 보이지 않은 채 `--font-mono`와 `--size-caption`으로 그리고, 검수 시트가 코드를 그리는 방식과 같으며, 뒤에 짝이 없는 역따옴표는 적힌 그대로 둡니다. 데몬의 거절은 그 답이 놓였을 자리에 서고, 검색의 거절은 그 입력 칸 아래에, 목록의 거절은 그 입력 칸 아래에, 표시를 읽거나 다는 일의 거절은 표시의 문장 아래에, 계획의 거절이나 데몬이 막은 계획은 계획 안의 문장들 아래에, 커밋의 거절은 발 위에 서며, 모두 `--state-failed`입니다. 데몬이 다른 빌드여서 아무 답도 없으면 대화 상자가 그 답의 자리에서 그렇게 말하고, GitHub를 부르는 요청을 모르는 요청으로 거절하면 그 문장이 검색의 입력 칸 아래에 서고 "Search GitHub"는 쓸 수 없으며 셈과 표시는 보이지 않습니다. 계획은 같은 머리 아래에서 네 부분 대신 놓입니다. 계획의 머리는 "Adopt the workflow"나 "Update the inspector module"와 이름입니다. 그 아래에 계획이 읽는 출처와 커밋, 그리고 계획이 만드는 커밋 하나의 브랜치와 제목이 `--ink-muted`로 서고, 이어서 커밋이 쓰는 경로마다 경로가 `--font-mono`로, 커밋이 거기서 하는 일을 말하는 문장이 `--ink-muted`로, 그 아래에 파일의 줄이 대화 상자 자신의 바탕에 `--card-edge`와 `--radius-card`를 가진 상자에 놓입니다. 상자는 높이가 220px까지이고 넘치면 스크롤하며, `--font-mono`와 `--size-caption`이고 사람이 선택할 수 있습니다. 커밋이 그대로 두는 줄은 `--ink-muted`이고, 커밋이 빼는 줄은 `-`가 붙고 취소선이 그어지며 `--removed`이고, 커밋이 더하는 줄은 `+`가 붙고 `--added`입니다. 글이 아닌 파일은 문장만 있고 줄이 없습니다. 발에는 계획이 있을 때의 "Back"과 "Close"가 있고 둘 다 주 단추가 아닌 단추이며, 계획이 있을 때만 주 단추 "Adopt and commit"이나 "Update and commit"이 섭니다. 이 주 단추는 계획을 읽는 동안, 데몬이 계획을 막았을 때, 체크아웃이 어느 브랜치에도 서 있지 않을 때, 커밋이 아무것도 쓰지 않을 때, 커밋의 답을 기다리는 동안에는 쓸 수 없습니다. | — | — | — | — | — |
| 저장소의 settle 대화 상자 | 기록 자리의 대화 상자와 같은 너비의 대화 상자 형태이고, 머리는 "Settle the records:"와 저장소의 이름입니다. 기록 자리가 있는 저장소의 메뉴에서 "Open a release…" 다음의 "Settle the records…"로 열립니다. 머리 아래에는 Owlery가 아래의 작업 폴더를 적힌 브랜치의 커밋 하나로 지우고, 아무것도 푸시하지 않으며, 지운 설계의 규칙 변경을 정책 문서에 쓰지 않는다는 것과 지운 파일이 저장소의 이력에 남는다는 것을 말하는 문장 하나가 `--ink-muted`로 놓입니다. 그 아래에 커밋의 제목과 커밋이 놓일 브랜치가 `--font-fact`로 섭니다. 그 아래에 두 부분이 이 차례로 섭니다. 먼저 `--ink-muted` 캡션 "Removes"와 커밋이 지우는 작업 폴더가 하나씩 `--font-fact`로 섭니다. 그다음은 `--ink-muted` 캡션 "Keeps"로, 커밋이 남기는 작업 폴더가 하나씩 `--font-fact`로 서고, 그 아래에 그 폴더를 남긴 줄이 하나씩 `--ink-muted`로 줄바꿈되어 놓이며, 줄 번호가 있는 줄은 그 번호로 시작합니다. 작업 폴더가 없는 부분에는 그렇다고 말하는 문장 하나가 `--ink-muted`로 놓입니다. 계획이 막힌 곳에서는 그 문장이 두 부분 위에 `--ink`로 줄바꿈되어 섭니다. 계획을 읽기 전에는 커밋과 두 부분의 자리에 "Reading the records…"가 `--ink-muted`로 놓이고, 계획을 읽지 못한 곳에서는 그 자리에 데몬의 문장이 섭니다. 주 단추는 "Settle"입니다. 계획을 읽기 전, 계획이 막힌 곳, 커밋이 지울 작업 폴더가 없는 곳, 그리고 커밋의 답을 기다리는 동안에는 눌리지 않습니다. 커밋 뒤에도 대화 상자는 열린 채로 계획을 다시 읽습니다. | — | — | — | — | — |
| 초안 릴리스를 게시하는 대화 상자 | 대화 상자 형태이고, 머리는 "Publish"와 초안의 제목이며 제목이 없으면 태그입니다. 작업함의 초안 행에서 "Publish…"로 열리고, 대화 상자 "Open a release"에서 빌드가 초안으로 기다리는 닫힌 릴리스의 행에서도 "Publish…"로 열리며, 이때는 그 대화 상자를 먼저 닫습니다. 머리 아래에 저장소의 이름이 `--ink-muted`로, 태그가 `--font-mono`, `--size-caption`, `--ink-faint`로 섭니다. 그 아래에 노트의 범위가 어느 릴리스 태그 다음에서 시작하는지와 노트가 몇 개 PR의 조각을 담는지, 또는 범위에 조각이 없다는 것, 또는 노트를 짓지 못한 까닭, 또는 초안이 GitHub에서 쓴 노트를 가지고 있을 때 입력 칸이 지은 노트 대신 그 노트로 열린다는 것, 또는 Owlery가 노트를 짓지 못했을 때 입력 칸이 그 노트로 열린다는 것과 짓지 못한 까닭을 말하는 문장 하나가 `--ink-muted`로 줄을 바꿔 가며 놓입니다. 그 아래에 노트가 입력 칸 형태의 여러 줄 입력 칸에 서고, 사람은 그것을 고칠 수 있으며 칸 안에서 스크롤됩니다. 입력 칸 아래에는 상자 "Mark as the latest release"가 대화 상자의 선택 형태로 서고, prerelease에서는 눌리지 않으며 GitHub가 prerelease를 latest로 표시하지 않는다는 문장 하나가 `--ink-muted`로 놓입니다. 노트를 읽기 전에는 문장과 입력 칸 자리에 "Reading the release…"가 `--ink-muted`로 놓입니다. 거절은 단추들 위에 `--state-failed`로 줄을 바꿔 가며 서고, 사람은 그것을 고를 수 있습니다. 주 단추는 "Publish"이고 그 앞에 "Cancel"이 섭니다. "Publish"는 노트를 읽기 전까지, 그리고 게시의 답을 기다리는 동안 눌리지 않습니다. 게시한 뒤 대화 상자는 닫힙니다. | — | — | — | — | — |
| Settings 대화 상자 | "Settings"라는 머리를 가진 대화 상자의 형태입니다. 단계의 행이 한 줄에 서도록 다른 대화 상자보다 넓습니다. 애플리케이션 메뉴의 "Settings…"나 ⌘,로 열리고, 편집기를 아직 고르지 않았을 때 칸에 찍힌 파일을 ⌘ 클릭해도 열립니다. 입력 칸 "Open files in"은 Owlery의 목록에 있는 편집기 가운데 Mac에 있는 것을 이름으로 보여 주는 메뉴이고, 맨 끝에 "Show in Finder"가 놓입니다. 메뉴는 저장해 둔 선택에 놓이고, 저장한 선택이 없으면 첫 편집기에 놓입니다. 입력 칸 아래에 "A ⌘ click on a file a pane printed opens it here, at the line the pane named. ⇧ ⌘ click shows it in Finder." 문장이 `--ink-muted`로 놓입니다. 그 문장 아래에는 입력 칸 "Open, with one issue picked"가 놓입니다. "Ask each time", 터미널 칸의 종류들의 이름, "Nothing: Owlery builds it"을 차례로 내놓는 메뉴이고, 간직한 선택에 놓이며, 간직한 선택이 없거나 메뉴에 없는 것이면 "Ask each time"에 놓입니다. 그 아래에 "What Create does in the "New work item" form with one issue picked. "Ask each time" forgets a remembered choice." 문장이 `--ink-muted`로 놓입니다. 선택은 앱의 사용자 데이터 폴더에 있는 `create-choice.json`에 간직되고, 그 `create`는 `"hand-over"`이거나 터미널 칸의 한 종류의 이름입니다. 다른 내용과, 데몬이 내놓지 않는 종류의 이름은 선택이 없는 것으로 읽습니다. 그 문장 아래에는 데몬의 단계 순서대로 단계마다 행이 하나씩 놓입니다. 행의 이름은 `src/shared/stage-models.ts#STAGE_WORDS`가 단계마다 정한 말이고, 맨 앞은 "Frames"입니다. 행은 단계의 이름, 모델 "Fable", "Opus", "Sonnet", "Haiku"를 고르는 메뉴, 그 옆의 "Use the default", 그 뒤의 단계 범위 메뉴 "Lowest"와 "Highest"로 이루어집니다. 범위 메뉴는 "No limit"과 네 모델을 차례로 내놓고, 사람이 정한 범위의 끝에 놓이며, 그쪽이 열려 있으면 "No limit"에 놓입니다. 범위를 보내지 않는 데몬, 곧 이전 빌드의 데몬이면 범위 메뉴는 그려지지 않습니다. 메뉴는 그 단계에 지금 쓰이는 모델에 놓입니다. 워크플로가 그 단계에 밝힌 모델이 넷 가운데 하나가 아니면, 메뉴는 그 모델을 맨 앞에 내놓습니다. 이름은 파일이 적은 그대로이고, 파일이 모델을 밝히지 않았으면 "Claude Code's default"입니다. "Use the default"는 주 단추가 아닌 단추이고, 그 단계가 워크플로의 모델을 따르고 다른 것을 고르지 않은 동안에는 꺼져 있습니다. 행들 아래에는 단계의 모델이 어디서 오는지 말하는 문장 하나가 `--ink-muted`로 놓이고, 모든 단계의 모델이 같으면 그 문장은 Owl Chain의 모델을 밝힙니다. 데몬이 범위를 보내면 그 문장은 가장 낮은 모델과 가장 높은 모델이 단계를 그 사이에 두고, orchestrator는 묻지 않고 그 안에서 고르며, 작업의 routing은 여전히 어떤 모델이든 고를 수 있다고 말합니다. 데몬이 단계의 모델을 보내지 않으면 행들과 그 문장은 그려지지 않습니다. 이전 빌드의 데몬이 그렇습니다. 주 단추는 "Save"입니다. "Save"는 편집기를 저장하고, "Open, with one issue picked"를 사람이 바꾸었으면 그 선택을 간직하고, 메뉴를 바꾸었거나 "Use the default"를 누른 단계마다 기본 모델과 범위를 한 요청에 담아 데몬에 보내고, *Settings 대화 상자의 예산*의 칸이 바뀌었으면 예산을 보내며, 데몬이 요청을 하나하나 받아들이면 대화 상자를 닫습니다. 가장 낮은 끝이 가장 높은 끝보다 위에 선 범위와, 행의 기본 모델을 밖에 두는 범위는 무엇을 간직하거나 보내기 전에 거절합니다. 행의 기본 모델은 사람이 정한 것이고, 행이 워크플로를 따르면 워크플로의 것이며, 네 모델 가운데 하나가 아닌 기본 모델은 어떤 범위에도 들지 않습니다. 이 거절과 데몬의 거절은 데몬의 말 그대로 단추 위에 놓이고, 대화 상자는 열린 채로 있습니다. 파일을 클릭해 대화 상자가 열렸을 때 편집기를 골라 저장하면 그 파일이 열립니다. | — | — | — | — | — |
| Settings 대화 상자의 예산 | Settings 대화 상자에서 단계의 행들 아래 문장의 밑에, "Budgets"라는 머리를 가진, 대화 상자의 무리 형태로 된 부분입니다. 단계마다 단계의 행들과 같은 순서와 같은 말로 한 행이 있고, 마지막 행은 "Each work item"입니다. 행은 이름, 구독에서 그 단계를 묶는 예산의 칸 "Tokens", API 키에서 묶는 예산의 칸 "Dollars"(앞에 "$")로 되어 있고, 각 칸은 칸의 형태로 `--font-fact`를 쓰며, 예산이 없으면 "No budget"이라는 자리 표시를 둔 채 비어 있습니다. 토큰 예산은 천 단위마다 쉼표를 찍어 보입니다. 행들 아래에는 `--size-caption` 크기의 `--ink-muted`로 된 한 문장이, 어느 예산이 묶는지는 단계가 도는 계정이 어떻게 청구되는지를 따른다는 것, 제 예산이나 작업에 남은 예산에 이른 단계는 멈추고 작업의 줄이 그렇게 말한다는 것, 칸의 단계는 어떤 예산에도 묶이지 않는다는 것을 말합니다. "Save"는 바뀐 칸이 있으면 모든 예산을 한 요청에 담아 보냅니다. 1 이상의 정수가 아닌 토큰 수와, 0보다 크고 소수 둘째 자리까지인 금액이 아닌 달러는 무엇을 간직하거나 보내기 전에 거절하고, 그 행과 칸을 적은 데몬의 말이 단추 위에 놓입니다. 예산을 보내지 않는 데몬 앞에서는 이 부분을 그리지 않습니다. | — | — | — | 칸마다 고리. | — |
| 삭제 대화 상자 | "Delete"와 작업의 이름을 머리로 가진 대화 상자의 형태입니다. 삭제가 하는 일이나 삭제로 잃을 것을 말하는 첫 문장은 이 대화 상자의 리드이고, `--ink`로 놓입니다. 그 아래에 삭제가 지우거나 잃는 것의 종류마다 절이 하나씩 놓이고, 절의 머리는 그 수를 말합니다. 예를 들면 "39 commits no other branch, no remote and no tag holds"입니다. 브랜치, 폴더, 그리고 폴더를 지운 보관이 파일을 간직한 폴더를 담는 절은 머리에서 그 이름들을 말합니다. 예를 들면 "The branch and the folder removed from disk"나 "The branch and the archive's folder removed from disk"입니다. 항목마다 `--detail-line` 높이의 행이 하나씩 놓이고, 행 사이에는 틈이 없습니다. 커밋의 행에는 짧은 해시가 고정폭 글꼴과 `--ink-muted`로 목록에서 가장 긴 해시만큼 넓은 열에 놓이고, 그 뒤에 제목이 `--ink`로 한 줄에 놓이며 넘치는 부분은 잘립니다. 경로의 행에는 경로가 고정폭 글꼴로 한 줄에 놓이며 넘치는 부분은 잘립니다. 행마다 툴팁이 제목이나 경로 전체를 담습니다. 열 행보다 긴 목록은 열 행 높이로 서서 스크롤되고, 스크롤이 멈추면 온전한 행만 보입니다. 데몬이 센 것보다 적게 나열한 목록 아래에는 "and N more"가 놓입니다. "Nothing on a remote is removed."는 `--ink-muted`로 남습니다. 잃을 것 아래에서 대화 상자는 작업의 세션을 두 절에 나누어 이름으로 보입니다. 하나는 "Running sessions that end"이고, 다른 하나는 아직 시작하지 않은 세션을 담는 "Sessions waiting for the machine that leave the queue"입니다. 절은 세션을 하나라도 담을 때에만 놓입니다. 보관하기 전에 묻는 대화 상자, 저장소를 제거하는 대화 상자, 데몬이 끝나기 전에 묻는 대화 상자도 같은 절로 세션의 이름을 보입니다. 대화 상자가 열려 있는 동안 데몬이 목록을 보내도, 항목이 바뀌지 않은 목록은 그려진 그대로 남습니다. 그래서 목록은 스크롤 위치를 지키고, 포인터 아래의 툴팁도 닫히지 않습니다. 대화 상자를 열 때마다 모든 목록은 맨 위에서 시작합니다. 저장소를 제거하는 대화 상자도 작업마다 잃을 것을 이 형태로 그립니다. | — | — | — | — | — |
| 보관 대화 상자 | "Archive"와 작업의 이름을 머리로 가진 대화 상자의 형태이고, git이 작업의 폴더를 연결된 worktree로 나열하거나, 작업의 세션이 돌거나 기계를 기다리거나, 작업의 체인이 돌 때 작업 메뉴의 "Archive"로 열립니다. 리드는 보관이 하는 일을 말합니다. 그 뒤에 두 선택, 열릴 때 골라져 있는 "Remove the folder"와 "Keep the folder"가 섭니다. 첫 선택 아래에는 "Keeps 3 changed files, 1 untracked file and 2 ignored files"처럼 간직하는 것을 말하는 한 줄, 빠지는 무시된 폴더를 삭제 대화 상자의 경로 행 형태로 하나씩, 각각 `--font-fact`로 쓴 크기와 행 끝의 "Keep" 상자와 함께, 그리고 비우는 크기가 섭니다. 폴더를 지울 수 없으면 첫 선택의 자리에 그 까닭을 `--ink-muted`로 한 문장 쓰고, "Keep the folder"가 골라져 있습니다. 선택들 아래에서 대화 상자는 끝내는 세션과 돌고 있는 체인을 삭제 대화 상자의 절로 보여 줍니다. 보관된 작업 화면에서 보관이 폴더를 지운 작업의 줄은 `--font-fact`와 `--ink-faint`로 쓴 "Folder removed"로 끝납니다. | — | — | — | — | — |
| 복원 대화 상자 | "Restore"와 작업의 이름을 머리로 가진 대화 상자의 형태이고, 보관이 폴더를 지운 작업의 메뉴의 "Restore"와, 그런 작업에 대한 보관된 작업 화면의 주 단추로 열립니다. 리드는 worktree가 돌아올 폴더를 고정폭 글꼴로 보여 줍니다. 한 줄이 되돌리는 것을 보관 대화 상자의 말로 말합니다. 보관 뒤에 브랜치가 움직였으면 한 문장이 두 커밋을 짧은 해시로 보여 주고, 브랜치가 없어졌으면 복원이 보관한 커밋에 브랜치를 다시 만든다고 한 문장으로 말합니다. 메인 체크아웃에 `.worktreeinclude`가 있으면 한 문장이 셋업이 그 파일이 적은 무시된 파일을 메인 체크아웃에서 복사한다고 말하고, 명령이 있으면 그 뒤에 "Then runs:"가 따릅니다. 셋업의 명령은 맨 끝에 "New work item" 양식이 보여 주는 대로 고정폭 글꼴로 섭니다. 복원을 할 수 없으면 리드의 자리에 그 문장이 서고 주 단추는 쓸 수 없습니다. 폴더가 남아 있는 작업의 복원은 대화 상자를 열지 않습니다. | — | — | — | — | — |
| 칸을 닫는 대화 상자 | 대화 상자의 형태이고, 머리 자리에 문장 하나가 놓입니다. 닫으려는 칸 가운데 하나라도 세션이 일하는 중이면 닫기 전에 열립니다. 칸의 "×", ⌘W, 칸 메뉴의 "Close Pane", 터미널 칸의 탭 메뉴의 닫는 항목마다 그렇습니다. 일하는 중인 세션이 없으면 묻지 않고 닫습니다. 문장은 일하는 중인 칸마다 그 탭의 이름표로 이름을 대고, 몇 개의 칸이 닫히는지 말합니다. 칸 하나는 "Claude Code is working. Closing the pane ends its session.", 여럿은 "Claude Code is working. Closing 3 panes ends its session."입니다. 키보드는 "Cancel"에서 시작합니다. "Cancel"과 Escape는 아무것도 닫지 않습니다. 주 단추는 닫으려는 칸을 모두 닫고, 칸 하나면 "Close pane", 여럿이면 "Close 3 panes"라고 적힙니다. 대화 상자가 열려 있는 동안 데몬이 닫으려는 칸 가운데 하나를 더 나열하지 않으면, 대화 상자는 아무 칸도 닫지 않고 닫힙니다. | — | — | — | — | — |
| 터미널 칸의 이름을 바꾸는 대화 상자 | "Rename"과 탭의 이름표를 머리로 가진 대화 상자의 형태이고, 터미널 칸의 탭 메뉴의 "Rename…"으로 열립니다. 입력란 하나에 탭의 이름표가 모두 선택된 채로 들어 있고, 입력란은 60자까지 받습니다. 그 아래에 "An empty name names the pane by its kind again."이라는 문장이 `--ink-muted`로 놓입니다. "Save"가 주 단추입니다. "Save"는 입력란의 이름에서 양 끝의 공백을 뺀 이름을 터미널 칸에 주고, 그 뒤로 창이 탭의 이름표로 터미널 칸을 부르는 곳마다 그 이름으로 부릅니다. 이름을 바꾼 칸도 같은 종류의 칸들 사이에서 제자리를 지키므로, 다른 탭의 번호는 그대로입니다. 빈 이름은 이름을 뗍니다. 칸의 종류가 주는 이름표도 이름을 떼므로, 이름이 없는 칸에서 입력란을 그대로 두고 "Save"를 눌러도 어느 탭의 번호도 바뀌지 않습니다. 데몬은 이름을 터미널 칸이 있는 동안, 창을 다시 불러와도 간직합니다. 데몬이 이름을 간직하면 대화 상자가 닫힙니다. 거절은 입력란 아래에 `--state-failed`로 놓이고, "Save"를 다시 누를 수 있습니다. 대화 상자가 열린 동안 데몬이 그 칸을 더는 나열하지 않으면, 대화 상자는 이름을 주지 않고 닫힙니다. | — | — | — | — | 데몬이 답하기 전의 "Save"입니다. |
| 저장소의 대화 목록 대화 상자 | 기록 자리의 대화 상자와 같은 너비의 대화 상자 형태이고, 머리는 이어 갈 수 있는 칸 종류의 이름표, "conversations of", 저장소의 이름입니다. 작업 항목 화면 머리의 마지막 단추로 열리고, 키보드는 "Words of its title, place, branch or account" 칸에 있습니다. 그 단추는 둘레에 화살표를 두른 시계로 그린 아이콘 단추이고, 화면 낭독기에는 "Conversations…"로 알리며, 도움말이 무엇을 가져오는지 말합니다. 입력 칸 아래에 목록이 섭니다. 줄마다 대화의 제목이 `--ink`와 `--size-second`로 놓이고, 그 아래에 자리, 브랜치, 지난 시간, 계정이 `--ink-muted`와 `--size-caption`으로 놓이며, 표시 "Folder gone", "Branch gone", "Runs in a pane"이 `--ink`로 놓입니다. 표시는 어떤 상태의 색도 쓰지 않습니다. 어느 것도 작업을 실패시키지 않기 때문입니다. 자리는 "This work item", "Main checkout", 또는 다른 작업의 이름입니다. 작업 자신의 폴더의 줄이 먼저, 그다음 나머지가 오고, 저마다 최근 것이 먼저입니다. 입력한 낱말이 있으면 그 낱말을 모두 가진 줄만 남습니다. 목록 아래에는 `--ink-muted`의 문장 하나가, 데몬이 답하기 전에는 "Reading the conversations Claude Code keeps…"를, 에이전트가 저장소의 폴더에 대화를 하나도 갖고 있지 않으면 그렇다는 것을, 낱말을 가진 줄이 없으면 "No conversation holds these words."를 말하고, 다른 문장 하나가 읽지 못한 것을 "1 conversation could not be read, so it is not listed."처럼 셉니다. 거절은 발 위에 `--state-failed`로 놓입니다. 발에는 "Cancel"과 주 단추 "Bring in"이 서고, 줄을 두 번 눌러도 "Bring in"이 눌립니다. 새 칸이 시작되면 대화 상자가 닫힙니다. | 줄이 `--hover`입니다. | 줄이 `--pressed`입니다. | 고른 줄이 `--selected`와 `--line-edge-selected`입니다. | 입력 칸이 고리입니다. | 칸이 돌리는 줄은 고를 수 없고, "Bring in"은 고른 줄이 없는 동안과 데몬이 답하기 전에는 쓸 수 없습니다. |
| 작업의 경로 대화 상자 | "Route"와 작업의 이름을 머리로 가진 대화 상자의 형태이고, 작업 메뉴의 "Route…"로 열립니다. "Route…"는 보관하지 않은 작업의 메뉴에서 "Rename" 다음에 놓입니다. 대화 상자는 "New work item" 양식의 "Route"와 "When it is done"을 그 선택지와 순서, 선택지마다 아래에 놓이는 안내와 함께, 작업의 저장소와 간직된 base에 맞춰 담습니다. 그래서 머지는 사람이 머지하는 브랜치의 어느 패턴에도 맞지 않는 base로만 제안되고, "Review only"에서는 "When it is done"이 "Stop at the branch"만 제안합니다. "Direct, no records"에서는 안내가 "Panes opened before the change carry the Owl Chain until you close them."으로 이어집니다. 입력란은 작업이 가진 경로에서 열립니다. 경로를 orchestrator에게 맡긴 작업이면 판단했든 아니든 "Leave it to the orchestrator"에서, 입력란이 제안하지 않는 경로이면 "Whole Owl Chain"과 "Open the pull request"에서 열립니다. 그 아래에 "Why" 입력란이 놓이고, 그 아래에 "Owlery writes this into routing.md with the change."가 `--ink-muted`로 놓이며, 입력란이 서면 키보드가 "Why"로 갑니다. 입력란은 데몬이 작업 저장소의 계획에 답한 뒤에 섭니다. 계획이 저장소가 Owl Chain에 있지 않다고 말하면, 대화 상자는 입력란 자리에 "This repository is not on the Owl Chain, so its work items have no route."라고 말합니다. "Change"가 주 단추입니다. 데몬이 바뀜을 간직하면 대화 상자가 닫히고, 그 뒤 작업의 미리 보기와 작업 화면이 바뀐 경로를 보이며, 그 커밋이 기다리는 동안에는 무엇을 기다리는지 말합니다. 거절은 입력란 아래에 `--state-failed`로 놓이고, "Change"를 다시 누를 수 있습니다. | — | — | — | — | 입력란이 서지 않은 동안과 데몬이 답하기 전의 "Change"입니다. |
| "New work item" 양식의 경고 | 데몬이 디스크를 보냈을 때, 양식의 이름 아래에서 브랜치, 폴더, 작업 트리 준비 다음에 놓입니다. 한 문장은 디스크가 작업 트리를, 이슈 여럿을 맡기는 만들기라면 그 작업 트리들을 담지 못할 수 있다고 말하고, 남은 디스크, 비워 두는 10 GB, 이 저장소의 작업 트리가 차지하는 크기를 적습니다. 다른 한 문장은 작업 트리가 상한을 넘는다고 말하고, 그 작업 트리가 몇 번째인지, 여럿을 만들 때는 첫째와 마지막 번호와 상한을 적습니다. 두 문장은 한 문단에 이어서 줄을 바꿔 가며 `--size-second`와 `--ink`로 놓이고, 어떤 상태의 색도 쓰지 않습니다. 어느 작업의 상태도 아니고, 원칙 3이 테마의 신호 하나를 사람이 필요한 작업에 남겨 두기 때문입니다. 경고 아래에서도 "Create"와 "Create N work items"를 누를 수 있습니다. | — | — | — | — | — |
| 나란히 놓인 무대 | "Side by side"가 눌려 있고 무대에 터미널 칸이 둘 이상 있으면, 칸들이 타일이 되어 행마다 차례로 놓입니다. 타일이 2개에서 4개면 두 열, 5개에서 9개면 세 열, 10개에서 16개면 네 열입니다. 마지막 타일은 그 행에 남은 자리를 다 차지합니다. 두 타일 사이에는 둘 사이 여백의 가운데에 `--rule`의 1px 괘선이 놓입니다. | — | — | — | — | — |
| 데몬 체인의 줄들 | 작업 화면의 아래쪽, 검수의 자리 위에 놓이는 목록입니다. 제목은 따로 없고, 화면 낭독기에는 "The daemon's chain"이라는 이름으로 읽힙니다. 맨 앞에는 그 작업의 체인이 마지막으로 돌린 전체 검사의 줄이 오고, 그 뒤에 데몬이 아직 목록에 두고 있는 체인 단계의 세션마다 줄이 하나씩, 최근 것부터 옵니다. 줄 하나는 기록 목록의 행입니다. 상태의 표시와 낱말, 그다음에 "Broad gate" 또는 그 실행이 속한 검수자 모듈의 검사 이름과 고정폭 글꼴의 검사 명령, 또는 데몬이 보여 주는 단계의 프롬프트가 옵니다. 검사 명령이나 세션이 도는 동안에는 "Stop"이, 데몬이 검사의 출력을 간직한 곳에는 "Show output"이 함께 놓입니다. 그 아래에는 세션의 답, 또는 실패한 검사나 세션의 오류가 `--ink-muted`로 놓이고, 실패한 세션의 프로세스가 오류 출력에 쓴 것이나 검사 명령이 출력한 것이 고정폭 글꼴, `--size-caption`, `--ink-muted`로 잘리지 않고 줄을 바꿔 가며 놓이며, 사람이 그 글을 선택할 수 있습니다. 데몬이 그 작업의 세션을 하나도 두고 있지 않고 체인에 전체 검사의 실행도 없으면 목록은 그려지지 않고, 아래쪽에는 검수의 자리만 놓입니다. | — | — | — | 단추마다 고리가 생깁니다. | — |
| 사용 한도의 붙잡기 | 작업의 체인이 계정의 사용 한도에 붙잡혀 쉬는 동안, 화면 아래에서 데몬의 체인의 줄들 위에 놓입니다. 계정, 창, 그 비율, 다시 채워지는 시각을 말하는 체인의 문장이 `--ink`와 `--size-second`로 줄을 바꿔 가며 놓이고, 줄 끝에 "Start now" 단추가 놓입니다. 누르면 "Start before the reset?"이라는 머리의 대화 상자가 열립니다. 대화 상자는 같은 값을 말하고, 한도에 이른 단계는 끝나며 체인은 그때 다시 채워지기를 기다렸다가 마지막으로 끝난 단계에서 이어 간다고 말합니다. 그 아래에는, 다른 계정의 가장 찬 창이 붙잡는 비율 아래에 있으면, "Accounts with room"이라는 머리의 부분이 그런 계정마다 창과 그 비율을 나열하고, 줄마다 "Choose" 단추가 있습니다. 그 단추는 대화 상자를 닫고 그 계정을 고른 채 작업의 계정 대화 상자를 열 뿐, 스스로는 아무것도 바꾸지 않습니다. "Start now"가 대화 상자의 주 단추이고 "Cancel"이 다른 단추입니다. 데몬의 거절은 데몬의 말 그대로 단추들 위에 놓이고, 대화 상자는 열린 채로 남습니다. 체인이 더는 한도에 붙잡혀 있지 않으면 이 자리는 그리지 않습니다. | — | — | — | 단추마다 고리. | 대화 상자의 "Start now"는 요청이 가는 동안. |
| "New work item" 양식의 이슈들 | "Name" 위의 "Issue" 입력 칸이고, 입력 칸의 형태를 따르며, 양식이 열릴 때 비어 있습니다. 칸에 초점이 오면 양식 위에 겹쳐 저장소의 열린 이슈 목록이 서고(할당된 것은 "Assigned to you", 나머지는 "Newest open issues" 제목 아래, 칸에 친 낱말이 멈추면 GitHub 검색이 그 낱말로 찾은 그 저장소의 열린 이슈 가운데 위의 행에 없는 것은 "Found on GitHub" 제목 아래, 새것만 있으면 제목 없이), 맨 위에 이슈들의 주소가 가리키는 저장소를 "Open issues of <owner>/<repository>"로 적으며, 이슈마다 기록 목록의 행입니다. 번호는 `--font-fact`로, 제목은 `--ink`로, 그 뒤의 라벨과 담당자 로그인은 `--font-fact`와 `--ink-faint`로 쓰고, 번호로 읽은 닫힌 이슈에는 "closed"를, 다른 작업이 지닌 이슈에는 "Work item <name> carries it"을 `--ink-muted`로 씁니다. 아무것도 치지 않았을 때 잘린 목록은 마지막 행 아래에 "The 100 newest open issues. Type words to search them all, or a number."라고 씁니다. 검색이 도는 동안에는 그 자리에 "Searching GitHub for "<words>"…"라고 쓰고, 검색이 묻는 만큼 다 찾았으면 "The first 100 issues GitHub's search found. Type more words for fewer."라고 씁니다. 낱말에 맞는 행이 하나도 없으면, 칸 아래에 검색이 아무것도 찾지 못했을 때 "No open issue matches "<words>". Type a number for another."라고 쓰고, 검색이 거절되었을 때 그 까닭을 씁니다. 이슈를 검색하지 않는 이전 빌드의 백그라운드 프로세스를 만나면 "No listed issue matches "<words>". Type a number for another."와 그 프로세스가 이슈를 검색하지 않는다는 문장을 씁니다. 읽지 못한 목록은 칸 아래에 까닭을 `--size-second`, `--ink`로, 어떤 상태의 색도 아닌 채 쓰고, "List again" 단추를 둡니다. Return과 누르기는 강조된 이슈를 고른 것 대신 고르고 목록을 닫습니다. ⌘Return과 ⌘를 누른 채 누르기는 그 이슈를 고른 이슈들 뒤에 더하고 목록을 열어 둡니다. 목록에서는 고른 이슈마다 `--ink-muted`로 "Picked"라고 표시하고, 이미 고른 이슈는 한 번만 들어갑니다. 고른 이슈들은 고른 차례대로 칸 아래에 한 행에 하나씩, 번호는 `--font-fact`와 `--ink-muted`로, 제목은 `--ink`로 행이 남기는 자리에서 잘라 쓰고, 그 뒤에 그 이슈를 빼는 조용한 단추 "Remove"가 있으며, 칸은 더 칠 낱말을 위해 빈 채로 남습니다. 칸 뒤의 "Clear"는 고른 이슈를 모두 뺍니다. 이슈를 하나 고르면 "Name"이 그 제목으로 채워집니다. 이슈를 받지 않는 "Direct, no records"가 아닌 경로에서는 "Open"이 터미널 칸의 종류들 뒤에 "Nothing: Owlery builds it"을 내놓고, 그것을 고른 동안에는 "Open" 아래에 "Owlery designs, builds and reviews the work while you are away, and asks its questions once."라는 문장이 `--ink-muted`, `--size-second`로 섭니다. 이슈 하나만 남기는 고르기마다, "Open"이 그것을 내놓는 곳에서 "Open"은 Settings 대화 상자의 "Open, with one issue picked"가 지닌 선택에 놓이고, 그 아래에 "Your remembered choice. Settings changes it."가 같은 잉크와 크기로 섭니다. 그 선택이 맡기기이면 맡기기의 문장 뒤에 섭니다. 그 칸이 "Ask each time"이면 "Open"이 묻습니다. "Open"은 첫 선택지 "Choose what Create does"에 놓이고, 다른 것을 고른 뒤에는 그것을 다시 고를 수 없습니다. 그 아래에 "Choose whether Owlery builds the issue while you are away, or a pane opens for you to work on it."라는 문장이 서고, 그 아래에 "Remember my choice, and don't ask again"이 상자와 그 문구로, 체크되지 않은 채 섭니다. "Open"이 묻는 동안 Create를 누르면 아무것도 만들지 않고 "Choose in "Open" what Create does."라고 말하며, 이 문장은 사람이 "Open"에서 고르면 사라집니다. 상자를 체크하고 Create를 누르면 "Open"이 지닌 선택을 그 칸의 선택으로 간직하므로, 다음 고르기는 묻지 않습니다. 간직한 선택을 보이는 동안 "Open"에서 다른 것을 고르면 그 만들기에만 쓰입니다. 경로를 바꾸면 묻지 않고, 간직한 선택도 쓰지 않습니다. 그것을 고르면 작업이 제 이슈의 제목과 Owlery가 그것으로 만드는 브랜치를 가지고 만들기가 이슈를 맡기며 창을 열지 않으므로 "Name"과 "Branch"가 숨고, "Open"에서 터미널 칸의 종류를 고르면 다시 나옵니다. 이슈를 둘 이상 고르면 "Name", "Branch", "Open"이 숨고, 작업마다 제 이슈의 제목과 Owlery가 그것으로 만드는 브랜치를 가지며 만들기가 창을 열지 않으므로 이름 아래 자리는 브랜치도 폴더도 말하지 않고, 그 경고는 만들기가 만드는 워크트리를 모두 셉니다. 주 단추는 "Create N work items"라고 씁니다. | 행: `--hover` | 행: `--pressed` | ↑와 ↓가 옮겨 간 행: `--selected`와 `--line-edge-selected`. 화면 낭독기는 이것을 지금의 선택지로 읽습니다 | 칸에 고리 | "Register the repository only"를 골랐을 때, 시스템이 아무것도 받지 않는 칸을 그리듯 |
| "New work item" 양식의 경로 | "Open" 아래에 입력 칸의 형태를 따르는 두 칸, "Route"와 "When it is done"이 서고, 칸마다 그 칸이 담은 선택지에 대한 문장이 `--ink-muted`, `--size-second`로 아래에 놓입니다. "Route"는 양식이 열릴 때 골라져 있는 "Whole Owl Chain", 그리고 "Leave it to the orchestrator", "Inspection only", "Review only", "Direct, no records"를 보입니다. "When it is done"은 양식이 열릴 때 골라져 있는 "Open the pull request", "Stop at the branch", 그리고 리모트 이름을 뺀 base가 사람이 머지하는 브랜치의 어느 패턴에도 맞지 않을 때 "Merge into <base>"를 보입니다. "Review only" 아래에서는 "Stop at the branch" 하나만 두고, "Direct, no records" 아래에서는 숨습니다. "Register the repository only"가 체크되어 있거나 저장소가 Owl Chain을 쓰지 않으면 두 칸 다 숨습니다. 문장은 [작업의 경로](aicd.ko.md#작업의-경로)의 것을 창의 말로 쓴 것이고, 머지의 문장은 base와 사람이 머지하는 브랜치를 말하며, "Leave it to the orchestrator" 아래의 문장은 orchestrator가 고르는 네 경로인 체인 전체, 검수만, 리뷰만, 직접을 말하고, 직접은 사람이 보는 일을 단계로 남긴다고 말합니다. Create가 일을 넘기는 곳(이슈를 둘 이상 골랐거나, 하나를 고르고 "Open"에서 "Nothing: Owlery builds it"을 고른 곳)에서 "Whole Owl Chain", "Inspection only", "Review only"를 고르면, 경로 자신의 문장 아래에 같은 잉크로 문장이 하나 더 섭니다. 그 단계들은 Settings의 모델로 돌고, 모델을 작업마다 골라 주는 것은 orchestrator에게 맡긴 경로뿐이라는 문장입니다. "Leave it to the orchestrator" 아래, "Direct, no records" 아래, "Open"이 창의 종류를 담은 곳에는 이 문장이 서지 않습니다. | — | — | — | 고리입니다. | — |
| 저장소 설정의 머지하는 브랜치 | "New work items start from" 다음에 입력 칸의 형태를 따르는 "Branches you merge" 칸이 섭니다. 저장소의 패턴을 쉼표로 이어 담고, 담은 것이 없으면 자리 표시 글로 `~DEFAULT_BRANCH`를 보입니다. 그 아래 `--ink-muted`, `--size-second`의 문장이, Owlery는 작업의 PR을 기본 브랜치에도 패턴에 맞는 브랜치에도 머지하지 않고, 사람이 릴리스의 머지를 Owlery에 맡겼으면 그런 브랜치로 릴리스의 PR과 그 settle의 PR만 머지한다는 것과, 데몬이 읽었으면 기본 브랜치의 이름, 패턴을 쓰는 법, 그리고 ruleset 문법의 다른 부분을 담은 패턴은 Owlery가 거절한다는 것을 말합니다. | — | — | — | 고리입니다. | — |
| 저장소 설정의 준비해 둔 worktree | "Branches you merge" 아래 문장 다음에 대화 상자의 선택지 형태를 따르는 박스 "Keep a worktree ready"가 섭니다. 저장소가 worktree를 준비해 두는 동안 체크되어 있습니다. 그 아래 데몬의 계획이 읽은 `.worktreesetup`의 명령이, "New work item" 양식이 설정 명령을 보이듯 고정폭 글꼴, `--size-caption`, `--ink-muted`로 서고, 명령이 없으면 아무것도 서지 않습니다. 명령 아래, 입력 칸 힌트의 자리와 형태로, 한 문장이 준비가 꺼져 있을 때는 준비가 무엇을 하는지를, 메인 체크아웃이 `.worktreeinclude`도 `.worktreesetup`도 담지 않으면 박스를 체크할 수 없는 까닭을, 준비가 켜져 있을 때는 준비해 둔 worktree의 상태와 그 시작부터 지난 시간을 말합니다. 상태는 기다림, 설정되는 중, 커밋과 함께 준비됨, 실패나 막힘에 대한 데몬의 문장이고, 계획이 설정 파일을 가리킬 때에만, 명령이 바뀌었으면 "Save"가 보인 명령을 지킨다는 것을, 설정이 실패했으면 "Save"가 다시 설정한다는 것을 덧붙입니다. 대화 상자가 열려 있는 동안 문장은 데몬의 목록을 따르고, 박스는 사람이 둔 그대로 남습니다. 데몬이 준비해 둔 worktree를 보내지 않으면, 이전 빌드의 데몬처럼, 이 줄은 그려지지 않습니다. | — | — | — | 고리입니다. | 데몬이 계획에 답하기 전까지, 그리고 준비가 꺼져 있는 동안 메인 체크아웃이 설정을 담지 않을 때입니다. |
| 저장소 설정의 settle | "Keep a worktree ready" 아래 문장 다음에 대화 상자의 선택지 형태를 따르는 박스 "Settle a release once its work has merged"가 섭니다. 저장소의 설정이 켜져 있는 동안 체크되어 있습니다. 그 아래, 입력 칸 힌트의 자리와 형태로, 한 문장이 "Open a release…"로 연 릴리스의 작업이 모두 머지되면 Owlery가 남기지 않는 릴리스된 작업 기록을 따로 만든 브랜치의 커밋으로 지우고 그 PR을 릴리스 브랜치로 연다는 것과, 그 PR은 사람이 머지하거나 사람이 릴리스의 머지를 Owlery에 맡겼으면 Owlery가 머지한다는 것, 릴리스의 기록에 그런 것이 있으면 삭제에 앞서 에이전트의 세션이 릴리스된 규칙 변경을 정책 문서에 쓰고 열린 행을 정하며 그 세션이 사람의 사용량을 쓴다는 것, 그리고 그런 세션이 쓴 PR은 사람이 머지한다는 것을 말합니다. 이전 빌드의 데몬 앞에서는 박스와 그 문장을 그리지 않습니다. | — | — | — | 고리입니다. | — |
| "New work item" 양식의 브랜치 | "Starts from" 아래의 "Branch" 입력 칸이고, 입력 칸의 형태를 따릅니다. 첫 선택지는 "No branch yet"이고, 양식이 열릴 때 골라져 있습니다. 그 아래에 "Local"과 "Remote" 묶음이 서고, 브랜치마다 그 이름으로 놓입니다. 다른 worktree가 체크아웃한 브랜치는 그 사이에 쓸 수 없는 채로 서고, 이름표는 "<branch>, checked out in <folder>"입니다. 같은 이름의 로컬 브랜치를 다른 worktree가 체크아웃한 원격 브랜치도 그렇게 섭니다. 이름 아래의 브랜치 자리는 만들기가 무엇을 하는지 말합니다. "No branch yet. The first commit or a rename makes owlery/<name>.", 이슈를 골랐으면 "Makes owlery/<name> with the issue's record.", "Checks out <branch>." 또는 "Checks out <branch>, tracking <remote>/<branch>."이고, 이름은 `--font-fact`로 씁니다. | — | — | — | 고리입니다. | 다른 worktree가 체크아웃한 브랜치의 선택지는, 시스템이 아무것도 받지 않는 선택지를 그리는 대로입니다. |
| 작업의 브랜치 자리 | 줄의 미리 보기와 작업 화면의 머리에, 브랜치의 이름을 고정폭 글꼴로 씁니다. 브랜치가 없는 작업은 그 자리에 "No branch yet"을 산세리프와 `--ink-muted`로 쓰고, 더 말할 것이 없을 때 줄의 마지막 사실도 같은 말을 하며, 메뉴에는 "Copy branch name"이 없고, 검수의 자리는 비어 있고, 작업 화면에는 pull request 구역이 없습니다. | — | — | — | — | — |
| 작업의 이슈 | 줄의 첫 행에서 제목이 차지하는 자리의 끝, 줄의 표시와 나이 앞에 이슈 번호를 `#50`처럼 `--font-fact`와 `--ink-faint`로 쓰고, 제목이 잘려도 번호는 가려지지 않습니다. 작업 화면의 사실 목록에는 "Issue" 행으로 번호와 제목을 씁니다. 둘 중 어느 것을 눌러도 GitHub의 이슈가 열리고, 줄의 번호를 누르면 어떤 줄도 골라지지 않습니다. 줄의 메뉴에는 "Open issue #50 on GitHub"이 있습니다. 이슈가 없는 작업은 이 중 아무것도 보이지 않습니다. | 번호에 밑줄 | — | 골라진 줄에서는 번호가 `--ink-muted` | 작업 화면의 행에 고리 | — |
| 작업 화면의 포트 | 작업이 포트 묶음을 가질 때 작업 화면 오른쪽 단에 "Worktree" 다음에 서는 "Ports"라는 이름의 사실입니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)). 모양은 그 단의 다른 사실과 같습니다. 묶음의 첫 포트와 마지막 포트를 "to"로 이어 "41000 to 41009"처럼 읽습니다. 묶음이 없는 작업에는 이 사실이 없고, 이전 빌드의 데몬이 포트 없이 보낸 작업에도 없습니다. | — | — | — | — | — |
| 검수 시트의 앞선 검수 | 검수의 기록 위에, 앞서 합격했던 검수마다 블록 하나를 오래된 것부터 기록 목록의 행 형태로 둡니다. 회차 번호를 `--font-fact`로, 합격한 커밋을 시트의 다른 커밋처럼 `--font-mono`의 코드로, 그 효력을 잃게 한 커밋과 그 제목, 그 커밋에 routing trailer가 없으면 그 뒤에 `--ink-muted`로 체인 밖에서 만들어졌다는 말, 그 커밋부터 돈 단계의 비용 합계나 그 단계가 데몬 밖에서 돌았다는 문장을 씁니다. | 기록 목록의 행과 같습니다. | — | — | 기록 목록의 행과 같습니다. | — |
| Files 탭 | 무대의 자리에, 탭 "Files" 뒤에, 창의 바탕 위에 창의 잉크로 서고, 사람이 그 글을 선택할 수 있습니다. 막대 하나가 맨 위에 머뭅니다. 주 단추가 아닌 단추 "Refresh"가 서고, 그다음 `--ink-muted`로 표시를 읽은 기준 커밋을 말하거나 아무것도 표시하지 않은 까닭을 말하는 한 문장이 섭니다. 막대 아래 왼쪽에 트리가 따로 스크롤되며 서고, 오른쪽에 파일이 섭니다. 트리는 `--font-mono`, `--size-caption`의 행 목록이고, 항목마다 한 행이 깊이만큼 들여 서며, 폴더에는 열렸는지를 말하는 표시가 붙습니다. 바뀐 파일의 표시는 이름 뒤에 `--font-fact`로 쓴 글자로, A는 `--added`, M은 `--ink-muted`, D는 `--removed`이고, 화면 읽기 프로그램에는 낱말로 말합니다. 변경을 담은 폴더는 이름이 `--ink-strong`이고, 무시되는 항목은 `--ink-faint`입니다. 파일은 경로를 고정폭 글꼴로 말하고 주 단추가 아닌 단추 "Open in editor"를 둔 머리 아래 서고, 그 줄을 읽은 쪽과 파일이 다르거나, 데몬의 한도를 넘는 파일을 어떤 쪽에서 읽은 줄로 열었으면, 그렇다고 말하는 문장이 그 아래 제 줄에 `--state-waiting`으로 섭니다. 파일은 지적 사항의 파일처럼 숫자 열 하나와 함께 그려지고, 표시된 줄은 `--mark` 위에 섭니다. 그리지 않는 파일은 그 까닭을 `--ink-muted`로 말합니다. 주 단추가 아닌 단추 "Open file"은 Changes 탭의 파일 머리마다, 그리고 지적 사항의 파일 문장 끝에 섭니다. 폴더가 답하기 전까지 그 행은 `--ink-muted`로 "Reading."이라고 말하고, 거절은 그 자리에 `--state-failed`로 섭니다. | 행이 `--hover` 위에 | `--pressed` | 열린 파일의 행이 `--selected` 위에 | 키보드를 가진 행에 고리가 생깁니다. ↑와 ↓로 옮기고, →와 ←로 폴더를 열고 닫으며, Return으로 엽니다. | — |
| 고치는 중인 파일 | Files 탭의 파일 자리에, 읽기 전용 파일처럼 그려지고 캐럿이 있습니다. 머리는 경로를 말하고, 그다음 저장하지 않았다는 표시가 섭니다. 표시는 `--ink-strong`의 점이고 화면 읽기 프로그램에는 "unsaved"로 들리며, 탭 "Files"에도 붙습니다. 저장이 커밋하는 파일이면 파일이 저장되지 않은 동안 머리에 메시지 칸이 입력 칸의 꼴로 서고, 그 뒤에 주 단추가 아닌 단추 "Save"가 섭니다. 저장이 아무것도 커밋하지 않는 파일이면 "Save"만 섭니다. 그 아래 한 문장이 데몬의 답을 말합니다. 커밋과 저장은 `--ink-muted`로, 거절과 git이 찍은 출력은 `--state-failed`로 서고, git의 출력은 git이 찍은 그대로 고정폭 글꼴로 섭니다. 그 뒤에 커밋 막대에서처럼 되돌아가는 길의 자리가 섭니다. 읽기 전용으로 붙들린 파일은 머리에서 `--state-waiting`으로 그 까닭을 말하고 캐럿이 없습니다. 고치는 동안 디스크에서 바뀐 파일은 `--state-waiting`으로 그렇다고 말하고, 주 단추가 아닌 단추 "Discard edit and read again"을 내놓습니다. | — | "Save"가 `--pressed` | — | 그림, 칸, 단추에 고리가 생깁니다. ⌘S는 그림에서 저장하거나 빈 메시지 칸으로 옮기고, ⌘↩는 칸에서 저장하며, Tab은 그림을 떠납니다. | 저장이 가는 중일 때, 작업 항목이 붙들린 동안, 파일이 디스크에서 바뀐 동안 "Save"가 `aria-disabled` |
| 줄의 "More tabs" | 아래를 가리키는 갈매기표로 그린 아이콘 단추로, 줄의 끝에 칸의 탭들 뒤에 섭니다. 칸의 탭들이 줄에서 자기 부분보다 넓을 때 그려지고, 그렇지 않으면 그려지지 않습니다. 화면 낭독기에는 "More tabs"로 알리고, 도움말은 "Show the panes' tabs out of sight"라고 말합니다. 누르면 그 아래에 "More tabs"라는 이름의 메뉴 꼴이 열리고, 누른 때에 온전히 보이지 않는 칸의 탭을 줄의 순서대로 그 이름표로 나열하며, 사람이 색으로 표시한 탭이면 이름표 뒤에 그 색의 낱말을 붙입니다. 항목을 누르면 그 탭을 누를 때처럼 그 칸이 앞으로 오고, 그 탭은 보이는 자리로 온전히 스크롤됩니다. 메뉴는 누른 때에 데몬이 나열하는 칸에 대해 움직이므로, 칸이 이미 닫힌 항목은 아무것도 하지 않습니다. | 갈매기표가 `--ink`로, 그 아래 `--hover` | `--pressed` | — | 고리가 생깁니다. Return이나 Space는 키보드를 첫 항목에 두고 메뉴를 열고, Escape는 메뉴를 닫고 키보드를 단추로 돌려줍니다. | — |
| 작업 항목 화면의 머리 | 작업 항목의 제목과 그 아래의 브랜치가 머리의 왼쪽에 섭니다. 오른쪽에는 제목의 줄에 "Side by side", 칸을 여는 단추들, 대화 목록의 아이콘 단추가 차례로 서며, 모두 주 단추가 아닌 단추입니다. 머리에 제목 옆으로 그것들이 설 자리가 없으면 그것들은 브랜치 아래 자기 줄의 오른쪽에 서고, 머리가 높아집니다. 단추들이 옮겨 가기 전에 제목이 말줄임표로 잘립니다. 머리 아래의 칸 막대에는 탭이 선 줄만 섭니다. | 단추와 같습니다. | 단추와 같습니다. | 무대가 칸들을 나란히 보이는 동안 "Side by side"가 `--pressed` | 고리가 생깁니다. | — |
| 새 릴리스의 알림과 업데이트 대화 상자 | 앱이 더 새로 공개된 릴리스를 찾으면, 사이드바의 상태 줄은 줄이 무엇을 말하든 그 뒤에 따로 한 줄을 두고 그 릴리스를 "Owlery 0.9.0 is available."처럼 말하는 문장으로 끝납니다. 이 문장은 `--ink-strong`으로 쓰고, 실패의 색은 쓰지 않습니다. 문장은 바탕이 없는 단추이고, 누르면 업데이트 대화 상자가 열리며, 포인터에는 "Show the newer release"라고 말합니다. 스스로 업데이트할 수 없는 빌드는 알림을 그리지 않습니다. 사람이 내려받으라고 한 뒤로는 같은 문장이 내려받기가 얼마나 왔는지를 "Owlery 0.9.0 is downloading, 37% so far."처럼 정수 퍼센트로 말하고, 이어서 내려받은 앱의 서명을 확인하는 중임을, 그다음에 내려받아 확인을 마쳤음을, 사람이 다시 시작하라고 한 뒤로는 "Owlery restarts into 0.9.0."처럼 Owlery가 그 버전으로 다시 시작함을, 또는 "The update to Owlery 0.9.0 failed."처럼 업데이트가 실패했음을 말합니다. 이때도 `--ink-strong`으로 씁니다. 업데이트 대화 상자는 대화 상자의 형태입니다. 머리는 새 릴리스를 찾아본 결과나 찾는 중임, 또는 내려받기의 상태를 말하고, 그 아래에 문장이 서고, 그다음에 릴리스 페이지의 주소가 스킴 없이 `--ink-strong`의 바탕 없는 단추로 섭니다. 이 단추를 누르면 페이지가 Owlery 밖에서 열립니다. 알림에서 연 대화 상자는 내려받기의 상태가 바뀔 때마다 그 상태를 말합니다. 아래에는 "Done"이 섭니다. 대화 상자가 새 버전을 받을 수 있다고 말할 때는 "Done" 뒤에 "Download"가 주 단추로 서고, "Done"은 주 단추가 아닌 단추가 됩니다. 업데이트가 실패했다고 말하며 무엇이 실패했는지를 문장에 담을 때는 그 단추가 "Download again"이라고 씁니다. 버전을 내려받아 확인을 마쳤다고 말할 때는 같은 방식으로 "Done" 뒤에 "Restart"가 주 단추로 서고, 문장 아래에는 데몬을 끝내기 전에 묻는 대화 상자가 끝나는 세션을 적듯이, 다시 시작해도 계속 도는 세션을 "Running sessions that keep running"과 "Sessions waiting for the machine that keep waiting"이라는 머리 아래에 적습니다. 누른 뒤에는 다시 시작하는 중임을 말하고, 앱이 계속 돌 때는 그 까닭을 말합니다. 앱 폴더 안에서 띄운 데몬의 돌고 있는 세션 때문이면 나아갈 두 길을 함께 말하고, 그렇지 않으면 무엇이 실패했는지를 말합니다. 그 밖에는 "Done"이 주 단추입니다. | 알림과 주소에 밑줄이 그어집니다. | — | — | 고리가 생깁니다. | — |
| 사용량 계기 | 사이드바 아래, Accounts 입구 앞에 있는 아이콘 단추입니다. 그 안에 `--ground-sunken`에 `--radius-chip`을 쓴 짧은 막대가 있고, 앞에 있는 계정의 가장 찬 창이 쓴 몫만큼 왼쪽부터 `--ink-muted`로 차며, 그 값의 상태가 가까움이면 `--state-waiting`으로, 다다름이면 `--state-failed`로 찹니다. 그 뒤에 몫을 `57%`처럼 `--font-fact`와 `--ink-muted`로 적습니다. 보일 몫이 없으면 막대는 빈 채로 서고 뒤에 숫자를 적지 않습니다. 툴팁과 화면 낭독기에 주는 이름은 계정, 창, 값이 얼마나 오래되었는지를 적거나, 숫자가 없는 까닭을 말합니다. 계정을 간직하지 않는 데몬 앞에서는 숨습니다. | 아이콘 단추와 같습니다. | 아이콘 단추와 같습니다. | 패널이 열려 있는 동안 켜진 아이콘 단추와 같습니다. | 고리. | — |
| 사용량 패널 | 메뉴의 모양으로, 사용량 계기를 누르면 그 위에 열리고, Escape, 바깥 누르기, 계기를 다시 누르기로 닫힙니다. 앞에 있는 계정이 맨 먼저 서고, 이어서 다른 계정이 데몬의 순서대로 섭니다. 계정마다 한 덩어리입니다. 이름은 `--ink`로, 앞에 있는 계정에는 "In front"를 `--font-fact`와 `--ink-faint`로, 값이 얼마나 오래되었는지, 그 계정으로 도는 것을 적고, 작업 하나하나는 그 작업 화면을 여는 단추입니다. 이름 아래에는 창마다 한 줄이 있습니다. 창의 이름(옆의 말이 줄을 바꿀 뿐 이름은 제 너비로 온전히 섭니다), 다시 차기까지 남은 시간, 다시 차기 전이라면 그 값들의 속도로 한도에 닿을 시각과 그 속도를 읽기 시작한 시각, 계기가 그리듯 그린 막대, 몫입니다. 다시 찰 시각이 지난 창은 다시 찼다고 적고 막대를 그리지 않습니다. 값이 없는 계정, API 키로 도는 계정, 값을 넘기지 않는 에이전트는 저마다 `--size-caption` 크기의 `--ink-muted`로 한 문장을 적고 숫자를 적지 않습니다. 새로 받기를 시작할 수 있는 계정의 덩어리에는 주 단추가 아닌 단추 "Refresh usage"가 새로 받기가 무엇을 쓰는지 알리는 문장과 함께 섭니다. 거절된 새로 받기는 패널 안에서 말합니다. 덩어리를 누르면 화면에 떠 있는 작업의 계정 대화 상자를 그 계정을 고른 채로 열고, 작업 화면이 없으면 Accounts 대화 상자를 엽니다. 구분선 뒤의 마지막 항목은 Accounts 대화 상자를 여는 "Accounts…"입니다. | 덩어리와 항목에 `--hover`. | 덩어리와 항목에 `--pressed`. | — | 고리. | — |
| 실패한 검사의 출력 | 작업 화면의 PR 부분에서, PR의 head에서 실패한 검사의 행에 놓입니다. 데몬이 실패의 글을 두고 있으면 행은 주 단추가 아닌 단추 "Show output"으로 끝나고, 누르면 행 아래에 글 전체를 `--size-caption` 크기의 `--ink-muted` 고정폭 글꼴로 줄바꿈해 보이며 사람이 고를 수 있습니다. 데몬이 글의 앞을 잘랐으면 글은 앞이 잘렸다고 말하는 문장으로 시작합니다. 데몬이 아직 글을 읽지 못했으면 행 아래의 `--ink-muted` 문장이 그렇다고 말하고, GitHub가 글을 주지 않았으면 행 끝에 아무것도 없습니다. 데몬의 거절은 데몬의 문장 그대로 행 아래에 섭니다. 글은 그 글을 읽은 실패의 행 아래에, 거절은 그 거절을 받은 누름의 실패의 행 아래에 섭니다. 같은 head에서 검사가 다시 돌아 실패하면, 그 사이에 Owlery가 검사가 도는 것이나 통과한 것을 읽었든 읽지 않았든 뒤 실패는 다른 실패이고, 앞의 실패에서 읽은 것은 그 행 아래에 서지 않습니다. Owlery는 GitHub가 실행마다 주는 주소와 시작 시각으로 두 실행을 가립니다. 그래서 실행이 바뀌어도 주소가 같은 검사도 뒤의 실행은 다른 실패입니다. 커밋 상태의 시작 시각은 서비스가 그 상태를 올린 때이므로, 같은 head에서 실패로 다시 올라온 상태는 두 번 올리는 사이에 서비스가 무엇을 돌렸든 돌리지 않았든 다른 실패입니다. | — | — | — | — | — |
| PR에 달린 댓글 | 작업 화면의 PR 부분에서 검사 행들 아래에, 댓글 사건마다 기록 목록의 행 하나가 섭니다. 사람의 것이 먼저, 그 다음 `--ink-muted`의 "From bots" 표시 아래 봇의 것이 서고, 무리마다 오래된 것이 먼저입니다. 행의 첫 줄은 `--ink`의 쓴 사람 로그인, `--ink-muted`의 그 사건이 무엇인지, 줄에 단 댓글이면 고정폭 글꼴의 경로와 줄을 말하는 단추, `--font-fact`와 `--ink-faint`의 나이입니다. 그 아래 글 전체가 줄바꿈되어 서고 사람이 고를 수 있으며, 그 다음 GitHub에서 사건을 여는 링크가 섭니다. 넘긴 사건은 묶음 번호와 함께 "Handed in batch"를, 치워 둔 사건은 "Set aside"를 각각 `--ink-muted`로 말합니다. 행마다 고르는 체크 상자가 있습니다. 목록 아래에 주 단추가 아닌 단추 "Hand to the crafter"와 "Set aside"가 서고, 고른 사건이 없거나 답을 기다리는 동안에는 꺼집니다. 그 아래 `--ink-muted`의 한 문장이 마지막 넘기기가 한 일을 줄 댓글 보내기처럼 말하고, 데몬의 거절은 `--state-failed`로 말합니다. | 단추로. | 단추로. | 고른 행의 체크 상자. | 링. | 두 단추를 단추처럼. |
| 실패한 검사 고르기 | PR의 head에서 실패했고 어느 묶음에도 들지 않은 검사의 행마다, PR에 달린 댓글의 행처럼 고르는 체크 상자가 있습니다. 그런 검사나 열린 댓글이 있으면 PR 부분의 목록 아래에 넘기는 단추 "Hand to the crafter"가 서고, 누르면 고른 검사와 고른 댓글을 한 묶음으로 넘깁니다. 넘긴 검사의 행은 `--ink-muted`로 묶음 번호와 함께 "Handed in batch"를 말하고, 체크 상자가 없습니다. | 단추로. | 단추로. | 고른 행의 체크 상자. | 링. | 단추를 단추처럼. |

앱은 데몬이 기록에 적힌 것을 보내 주는 작업마다 승인 줄을 그립니다. 다만 사람이 고른 직접 경로, 곧 기록을 만들지 않는 경로의 작업에는 그리지 않습니다. orchestrator가 직접으로 판단한 경로는 기록을 지키고, 그 줄에는 crafter의 자리가 있습니다. 브랜치의 head 커밋에서 검수가 합격했으면 빛이 든 표식을 그리고, 검수 뒤에 들어온 커밋이 검수의 효력을 잃게 했으면 갈라진 표식을 그리며, 둘 다 위의 형태를 따릅니다.
check: apps/desktop/test/view-approval-line.test.ts apps/desktop/test/view-inspection.test.ts apps/desktop/test/approval-line.test.ts

## 창의 문구가 가진 말투

어느 테마도 문구를 바꾸지 않습니다. 창은 서기의 메모처럼 말합니다. 지금 어떠한지와 무슨 일이 일어날지를 말하고, 판단은 읽는 사람에게 둡니다. 창의 문구는 영어이므로 아래 예는 영어 그대로 적습니다.

- **대상을 이름으로 부르는 온전한 문장.** "A delete removes the work item's worktree and its local branch, and takes the work item off Owlery's lists." 부분의 이름표는 명사이고, 단추는 그것이 하는 일입니다. "Open the work item"이라고 쓰고, "OK"나 "Yes"라고 쓰지 않습니다.
- **잃을 것은 잃기 전에 말하고, 잃지 않을 것도 말합니다.** "Nothing on a remote is removed."
- **검수의 사실은 사실로 말합니다.** "An inspection binds to one commit and lapses if another lands after it."
- **키는 문장 안에서 부릅니다.** "J K move through the inbox."
- **상태는 많아야 두 낱말입니다.** 여섯 상태는 차례대로 "Needs you", "Inspection lapsed", "Working", "Cleared", "Finished", "Asleep"이고, 창은 상태를 부르는 모든 곳에서 이 낱말로 부릅니다. 상태마다 작업 수를 세는 문장에서는 낱말이 수에 맞춰 바뀝니다. "1 needs you, 2 working". 사이드바의 상태 줄은 데몬을 알립니다. "Daemon running, 2 agents".
- **첫 글자만 대문자로 씁니다.** 머리, 이름표, 단추는 대문자 하나로 시작합니다. 글자 사이를 벌린 대문자로 쓴 이름표는 없습니다.
- **일인칭이 없고, 인사가 없습니다.** 창은 에이전트가 아니고 에이전트처럼 말하지 않습니다. 에이전트가 한 말은 에이전트의 것으로, 따로 둔 카드에 보입니다.
- **파는 말이 없습니다.** "magic", "supercharge", 속도를 내세우는 말, 느낌표, 이모지를 쓰지 않습니다.

## 피하는 것

아래 가운데 하나를 그리는 변경은 어느 테마로 그렸든 리뷰에서 거절합니다. 아래 제품은 `CLAUDE.md` *Framing and research*의 다른 제품의 이름에 관한 규칙대로 사람이 거기서 하는 일로 적고, 2026-11-22에 그 공개 페이지가 보인 것으로 적습니다. 어느 제품의 앱도 실행하지 않았으므로, 첫 페이지 너머의 앱 모습은 여기에 적지 않습니다.

### 흔한 AI 제품의 표시

1. **보라색, 그리고 보라색에서 파란색이나 분홍색으로 가는 그라데이션.** 판 뒤의 보랏빛 광채, 머리글이나 단추를 가로지르는 그라데이션입니다. 어느 테마도 보라색을 갖지 않고, 머리글, 단추, 판을 가로지르는 그라데이션을 그리지 않습니다.
2. **반짝이.** 모델이 한다는 뜻으로 낱말 옆에 두는 네 꼭지 별입니다. Claude Code의 문서 페이지는 "Ask Assistant" 단추에 하나를 둡니다.
3. **말풍선과 프롬프트 입력 상자.** 둥근 말풍선이 이어진 대화 기록, 그 아래 "Ask anything"이라고 적힌 상자, 그 밑의 칩에 적힌 모델 이름입니다. worktree에서 코딩 에이전트를 돌리는 도구 둘과, 사람이 에이전트를 곁에 두고 코드를 쓰는 편집기의 첫 페이지는 저마다 자기 앱을 그 화면으로 보입니다. 데스크톱에는 채팅 화면이 없습니다. 창의 기다림 표시는 한때 말풍선이었고, 어느 테마도 그것을 다시 그리지 않습니다.
4. **유리.** 뒤의 것을 흐리게 하는 반투명한 판입니다. 흐림은 제품이 재는 그래픽 프로세스의 메모리를 씁니다.
5. **모든 것을 둥글게.** 완전히 둥근 알약 모양의 단추와 입력 칸, 12px이 넘는 모서리의 카드, 사람의 둥근 사진입니다. 이슈 트래커의 "Sign up" 단추와 에이전트 편집기의 내려받기 단추가 알약 모양입니다.
6. **이 창이 한때 가졌던 여덟 가지 표시.** 푸른 슬레이트 바탕에 호박색과 하늘색 강조. Inter, Space Grotesk, JetBrains Mono. 글자 사이를 벌린 대문자 이름표. 68px 줄과 44px 단추 위의 30px 제목. 빈 미리 보는 칸. 모든 것에 8px 모서리 하나와 1px 가장자리 하나, 그리고 검수 자리의 점선 원. 신호등 단추 아래에 따로 둔 로고의 줄. 포인터 반응도, 움직임도, 상태의 아이콘도 없는 것. 2026-11-19의 조사가 이것들을 짚었고, 지금 창에는 하나도 없습니다.
7. **파는 말.** "Magic", "supercharge", "100x", 느낌표, 에이전트가 일인칭으로 건네는 인사, 이름표의 이모지입니다. worktree마다 코딩 에이전트를 나란히 돌리는 도구의 첫 페이지는 "Ship 100x with the agent IDE"로 시작하고, [product.ko.md](product.ko.md)는 처리량을 내세우는 문구를 쓰지 않습니다.

### 가장 가까운 제품들의 방식

| 제품 | 출처 | 그 페이지가 그리는 것 | Owlery가 가져오지 않는 것 |
|---|---|---|---|
| 사람이 코딩 에이전트 여럿을 저마다의 worktree에서 나란히 돌리는 데스크톱 앱 | 그 공개 첫 페이지 | 차가운 검정에 가까운 바탕, 흰 그로테스크 머리글, 알약 모양 탭의 띠입니다. 앱은 줄마다 에이전트의 로고가 붙은 worktree의 나무, 칸마다 프롬프트 입력 상자가 있는 나뉜 채팅 칸, 사용량 계기가 늘어선 상태 막대입니다. | 줄의 아이콘으로 쓰는 에이전트의 상표 로고, 프롬프트 입력 상자, 창마다 계기를 늘어세운 상태 막대, 속도를 내세우는 말입니다. 앞에 있는 계정의 가장 찬 창을 보이는 계기 하나는 사이드바 아래의 조작 하나로 가져옵니다. |
| 사람이 코딩 에이전트에게 저마다의 작업 공간에서 일을 맡기고, 각자 바꾼 것을 검토해 병합하는 Mac 앱 | 그 공개 첫 페이지 | 픽셀 별과 ASCII 그림이 깔린 검은 바탕, 픽셀 로고입니다. 앱은 작업 공간의 사이드바, 가운데의 대화 기록, 그리고 초록 "Merge" 단추 아래에 바뀐 파일과 초록과 빨강의 수가 있는 오른쪽 단입니다. 사이드바에 팀 사람들의 둥근 사진이 있습니다. | 픽셀과 ASCII 장식, 병합의 초록 단추, 사람의 사진입니다. 커밋과 바뀐 파일을 둔 오른쪽 단은 창의 것과 가깝습니다. 그래서 창의 오른쪽 단은 승인 줄과 아래쪽의 검수 표식으로 구분됩니다. |
| 팀이 일을 계획하고 따라가는 이슈 트래커 | 그 공개 첫 페이지 | 검정에 가까운 무채색 바탕, 촘촘한 그로테스크, 첫 문장은 희고 나머지는 회색인 머리글, 글자 사이를 벌린 고정폭 대문자의 설명, 등각 투영의 가는 선으로 그린 그림입니다. | 두 색조의 머리글, 글자 사이를 벌린 대문자, 가는 선의 그림입니다. |
| 사람이 에이전트를 곁에 두고 코드를 쓰는 편집기 | 그 공개 첫 페이지 | 크림색 잉크의 따뜻한 검정에 가까운 바탕, 풍경 유화 위에 떠 있는 앱의 창, 링크의 주황색, 알약 모양 단추입니다. | 창 뒤의 그림, 주황색입니다. 따뜻한 바탕과 크림색 잉크는 Desk의 어두운 모양과 가깝습니다. |
| Claude Code의 데스크톱 앱 | `https://code.claude.com/docs/en/desktop` | 문서 페이지입니다. 따뜻한 어두운 바탕, 세리프로 쓴 페이지 제목, 선택한 항목과 제목 위의 줄에 쓰는 테라코타 주황색, 불꽃 로고, "Ask Assistant"의 반짝이입니다. | 주황색, 불꽃, 반짝이입니다. 따뜻한 바탕 위의 세리프 제목은 Desk의 밝은 모양의 세리프 제목과 가깝고, Desk와 Register에서 에이전트가 한 말에 쓰는 세리프와도 가깝습니다. |

이웃 제품은 두 무리로 갈립니다. 에이전트 앱 둘과 이슈 트래커는 무채색 검정에 그로테스크로 그립니다. Night watch는 그 바탕에 서되, 그 페이지들이 그리지 않는 눈의 노란색과 눈 표시를 갖습니다. 에이전트 편집기와 Claude는 따뜻한 검정에 크림색으로 그리고, Desk가 거기에 섭니다. 열어 본 어느 페이지도 괘선을 친 대장, 승인 줄, 검수 표식을 그리지 않습니다.

## 창을 바꾸는 PR은 스크린샷을 싣습니다

창을 바꾸는 PR은 바꾼 화면마다 스크린샷을 싣습니다. Night watch의 어두운 모양과 밝은 모양으로 싣고, 바뀐 부분을 다르게 그리는 다른 테마로도 싣습니다. 리뷰는 스크린샷을 이 문서에 대어 읽습니다. 형태는 「부분과 그 상태」에, 값은 「토큰」에, 문구는 「창의 문구가 가진 말투」에, 전체는 「원칙」과 「피하는 것」에 대어 읽습니다. 스크린샷은 빌드한 앱에서 만들고, 화면은 요약 화면, 작업함, 이 컴퓨터에서 실패하는 테스트의 묶음과 초안 릴리스 묶음까지 스크롤한 작업함, 질문 화면, 작업 화면, 그 화면의 칸 위에 연 찾기 막대, 질문 때문에 멈춰 둔 작업의 화면, 묶음이 답을 기다리는 작업의 화면, 끝난 작업의 화면, proofer의 자리를 누르고 회차의 기록을 펼친 그 화면, 한국어 줄을 담은 파일이 변경 가운데 있는 그 화면의 브랜치 위 Changes 탭과, 검수 시트에서 발견의 자리를 누른 뒤 발견의 줄에 선 그 탭, 두 줄에 걸쳐 연 줄 코멘트 작성 칸, 막대의 보내기 곁에 놓인 파일 둘에 걸친 보내지 않은 코멘트 셋, 폴더 하나를 열고 바뀐 파일을 그린 그 화면의 Files 탭과, "Open file"을 누른 뒤 발견의 줄에 선 그 탭, 그 작업의 파일을 고치고 아직 저장하지 않은 화면, 일하는 중인 작업의 파일을 읽기 전용으로 붙든 화면, 검수가 효력을 잃은 작업의 화면, 기록이 가리키는 것을 표시한 그 작업의 커밋 목록을 보이는 작업함의 미리 보는 칸, 스테이징 단추와 커밋 막대를 보이는 그 작업의 Changes 탭의 스테이지하지 않은 변경, hunk 하나를 스테이지한 뒤의 스테이지한 변경, 검수가 효력을 잃었다가 다시 합격한 작업의 검수 시트, PR 없이 검수에 합격해 "Open pull request"를 내놓는 작업의 화면, 저장된 PR 없이 PR 단계가 멈춰 그 자리에 "Retry pull request"를 내놓는 작업의 화면, PR이 열린 뒤 PR 단계가 멈춰 "Retry pull request" 아래에 "Merge"가 눌리지 않고 서는 작업의 화면, 감시가 GitHub에 있는 PR의 head에 맞춰 본문을 다시 쓰지 못해 그 까닭을 PR 아래에 말하는 작업의 화면, base가 hotfix 접두사를 정하지 않은 hotfix 브랜치 위 작업의 화면, "Review only", "Inspection only", "Direct, no records"로 만든 작업의 화면, 워크플로의 뼈대가 `inspection-alone`이고 라우팅이 Owl Chain 전체를 밝혀 그 라우팅에서 멈춘 작업의 화면, orchestrator가 직접으로 판단해 사람이 보는 일을 단계로 남긴 작업의 화면, 설계 단계가 실패해 그 까닭을 승인 줄 아래에 보이는 작업의 화면, 한 페이즈의 구현이 실패해 그 까닭을 승인 줄 아래에 보이고 구현이 사람에게 남긴 단계와 결정 맨 앞의 무거운 결정을 보이는 작업의 화면, 브랜치가 머지되지 않은 다른 작업의 커밋을 가져와 그 일을 가져오는 방법을 문장 전체로 말하는 작업의 화면, 셋업까지 내린, 셋업이 실패한 작업의 화면, 체인이 계정의 사용 한도가 다시 채워지기를 기다리고 "Start now"의 대화 상자가 열린 작업의 화면, 메뉴, 작업의 경로 대화 상자, 탭마다 다른 색을 단 작업 화면과 그 탭 하나의 메뉴, 데몬이 끝난 뒤 기록에서 다시 나열된 Claude Code 칸이 이어 가기를 내놓고 그 턴이 끊겼다고 말하는 작업 화면, 줄 하나를 고르고 폴더와 브랜치가 없어진 줄 하나가 있는 저장소의 대화 목록 대화 상자, 터미널 칸의 이름을 바꾸는 대화 상자, 칸들의 탭이 띠에서 제 몫보다 넓은 띠 위에 연 "More tabs", "Review only"를 고른 "New work item" 양식, 저장소의 이슈를 보이는 "New work item" 양식, 낱말을 치고 GitHub 검색이 찾은 이슈를 보이는 "New work item" 양식, 이슈 둘을 고른 "New work item" 양식, 이슈 하나를 고르고 Create가 할 일을 묻는 "New work item" 양식, 이슈 하나를 고르고 "Open"이 간직한 "Nothing: Owlery builds it"에 놓인 "New work item" 양식, worktree를 준비해 두기를 켠 저장소 설정, Accounts 대화 상자, "Add an account"로 더하는 계정의 로그인이 도는 동안의 Accounts 대화 상자, 그 로그인이 이름을 정한 줄이 있는 Accounts 대화 상자, 멈춰 둔 작업의 화면을 앞에 두고 사용량 계기 위에 연 사용량 패널, 준비된 worktree의 셋업이 자리 `ready`에서 기다리는 Machine 대화 상자, "Hold runs at usage" 행까지 내린 Machine 대화 상자, Settings 대화 상자, 커밋이 많은 작업의 삭제 대화 상자, git이 폴더를 나열하는 작업의 보관 대화 상자와 그것이 빼는 무시된 폴더와 도는 칸, 보관이 폴더를 지운 작업의 줄을 표시한 보관된 작업 화면에서 연 그 작업의 복원 대화 상자, 필터와 검색이 저장소를 하나도 남기지 않은 사이드바, 모든 부분을 갖추고 받아들이는 검수자 목록을 밝힌 저장소의 기록 자리 대화 상자, 그런 목록 아래에서 검사를 옮기는 기록 자리의 대화 상자, 새 판이 있는 사본이 있는 저장소의 나눠 쓰는 워크플로 대화 상자, 그 사본을 새 판으로 올리는 계획과 그것이 빼고 더하는 줄, 출처를 나열한 그 대화 상자, GitHub 검색이 찾은 저장소를 보이고 1분 안에 다시 답한 그 대화 상자, GitHub 주소의 출처를 나열해 파일마다 셈과 받아들이는 검수자 목록의 알림을 보이고 1분 안에 다시 답한 그 대화 상자, 표시를 달자고 권하고 다는 일이 무엇을 하는지 보이는 그 대화 상자, GitHub가 PR을 충돌로 읽은 끝난 작업의 화면, 검수에 합격한 커밋 뒤의 커밋이 검수를 실효시킨 그 화면, base가 그 브랜치 이름이 시작하는 hotfix 접두사까지 정해 hotfix 문장과 실행이 저장한 hotfix 머지 하나의 수를 보이는 그 화면, PR이 머지되어 "Archive"를 내놓는 작업의 화면, PR의 검사가 실패해 그 검사의 출력을 행 아래에 보이는 끝난 작업의 화면, 그 작업의 PR에 다른 사람이 쓴 것을 실패한 검사의 선택 옆에 보이는 화면과, PR 구역의 맨 아래로 스크롤해 누르면 넘어서 머지할 변경 요청을 대는 단추의 문장을 보이는 그 화면, 마일스톤의 이슈를 고른 채 릴리스를 여는 대화 상자, 상태 줄이 새 릴리스의 알림으로 끝나는 요약 화면, 스스로 업데이트하지 않는 앱에서 "Check for Updates…"가 연 업데이트 대화 상자, 그 알림이 연 업데이트 대화 상자로 "Download"를 내놓는 것, 상태 줄이 그 내려받기가 얼마나 왔는지로 끝나는 요약 화면, 업데이트가 실패했다는 알림이 연 업데이트 대화 상자로 무엇이 실패했는지 말하고 "Download again"을 내놓는 것, 내려받은 릴리스의 알림이 연 업데이트 대화 상자로 계속 도는 세션을 적고 "Restart"를 내놓는 것, "Restart"를 누른 뒤의 그 대화 상자로 앱 폴더 안에서 띄운 데몬의 돌고 있는 세션이 설치를 붙든다고 말하는 것, 지우는 작업 폴더 하나와 남기는 작업 폴더 하나가 있는 저장소의 settle 대화 상자, 기록이 앞선 형식으로 선 저장소를 등록할 때 열리는 기록 자리의 대화 상자, 그리고 changelog 조각으로 지은 노트를 보이는 초안 릴리스 게시 대화 상자입니다. 이 대화 상자는 기록을 옮기는 계획을 보여 주고, 그 경로는 잘리지 않고 끝까지 보이며 대화 상자보다 긴 경로는 줄을 바꿔 이어집니다. 실행에 화면을 더하는 PR은 원칙 8이 형태의 행을 두고 말하듯 이 문서의 두 언어판에서 이 목록에 그 화면을 직접 더합니다. 이 절의 다른 문장은 화면의 수를 적지 않습니다.

**스크린샷은 `apps/desktop`에서 `pnpm run screenshots`를 실행해 만듭니다.** 이 명령은 앱을 빌드해 백그라운드로 띄우므로, 창은 실행한 사람의 키보드도 포인터도 가져가지 않습니다. 창은 불투명도 0으로 그려져 그 사람의 화면에 보이지 않고, 명령은 화면이 아니라 창 안의 페이지를 찍습니다. 앱은 지어낸 작업 스물여섯 개가 있는 임시 저장소에서 열립니다. 하나는 사람이 필요하고, 하나는 일하는 중이고, 하나는 리뷰 중이고, 하나는 끝났고, 하나는 잠들어 있고, 하나는 질문 두 개 때문에 멈춰 있고, 하나는 검수 뒤에 들어온 커밋 때문에 검수가 효력을 잃어 있고, 하나는 묻지 않고 내린 결정과 그 뒤집기, 실패한 셋업, 사람이 마지막으로 본 뒤의 커밋을 갖고 있고, 하나는 양식에서 "Review only"로 만들어 라우팅과 지적 없이 끝난 회차 하나를 담고 있어 줄이 경로가 검수를 두지 않았다고 말하고, 하나는 양식에서 "Inspection only"로 만들어 라우팅을 담고 있고, 하나는 양식에서 "Direct, no records"로 만들어 커밋 하나를 담고 기록은 없고, 하나는 커밋 하나와, orchestrator가 그 커밋을 읽고 직접으로 판단한 라우팅과, 그 판단이 사람이 볼 일로 남긴 단계를 판단이 커밋하듯 한 커밋에 담고 있고, 하나는 framer를 밝히는 라우팅을 담고 설계 단계가 실패한 곳에서 멈춘 체인으로 저장되어 있고, 하나는 framer와 crafter를 밝히는 라우팅, 설계, 첫 페이즈의 구현과 그 구현이 사람에게 남긴 단계를 담은 그 페이즈의 기록을 담고 둘째 페이즈의 구현이 실패한 곳에서 멈춘 체인으로 저장되어 있으며, 실행은 마지막으로 본 때를 남긴 뒤에 그 구현 중의 판정이 내린 무거운 결정을 그 기록에 커밋하므로 줄이 "1 step for you" 앞에 "1 heavy"를 세고, 하나는 라우팅과 함께 기준이 아직 갖지 않은 다른 작업의 커밋을 머지한 커밋을 담고 있어, 작업함의 그 줄은 사람을 기다리며 브랜치가 가져온 커밋을 말하고, 그 작업의 화면은 승인 줄 다음에 그 일을 가져오는 방법까지 담은 문장 전체를 말하고, 하나는 라우팅의 `Workflow` 행이 밝힌 저장소 자체의 워크플로로 돌고 그 뼈대가 `inspection-alone`이며, Owl Chain 전체의 행을 가진 라우팅을 담고 그 라우팅에서 멈춘 체인으로 저장되어 있어 승인 줄에 crafter와 검수자의 자리가 있고 proofer의 자리는 건너뛴 자리이고, 하나는 머리에 통과한 검수가 있고 풀 리퀘스트는 없고, 하나는 머리에 통과한 검수가 있고 풀 리퀘스트는 없으며 PR 단계가 실패한 곳에서 멈춘 체인으로 저장되어 있어 화면이 "Open pull request" 자리에 "Retry pull request"를 내놓고, 하나는 머리에 통과한 검수와 열린 풀 리퀘스트가 있고 PR 단계가 실패한 곳에서 멈춘 체인으로 저장되어 있어 화면이 "Retry pull request" 아래에 눌리지 않는 "Merge"를 내놓고, 하나는 머리에 통과한 검수와 열린 풀 리퀘스트가 있는데 GitHub에 있는 그 PR의 head가 Owlery가 본문과 함께 보낸 커밋이 아니고 감시가 그 본문을 다시 쓰지 못해 화면이 그 까닭을 PR 아래에 말하고, 하나는 커밋 하나와 라우팅을 담고 첫 단계 뒤에 계정의 사용 한도에 걸려 쉬는 체인으로 저장되어 있어 화면이 "Start now"를 내놓고, 하나는 이름이 hotfix 접두사로 시작하는 브랜치 위에 있고 기록이 없고, 하나는 합격한 검수의 기록을 담고 PR이 머지된 채로 저장되어 있어 화면이 PR의 단추 자리에 "Archive"를 내놓고, 둘은 지어낸 이슈 둘에서 한 요청으로 함께 맡겨져 그 질문이 사람의 답을 기다립니다. "Review only"와 "Inspection only"로 만든 작업의 화면에는 작업의 커밋과 바뀐 파일 위에 승인 줄이 나오고, 그 승인 줄은 경로의 말 뒤에 그 경로가 거치는 자리를 담습니다. 직접 경로의 작업 화면은 커밋을 보이고 승인 줄은 없으며, 아래쪽의 머리는 그 경로가 검수를 두지 않는다고 말합니다. 직접으로 판단한 작업의 화면은 "Direct, left to your look" 뒤에 crafter의 자리를 담은 승인 줄, 사람이 보는 일이 끝났는지를 정한다고 말하는 아래쪽, "Steps for you" 아래에 "Mark taken"과 함께 선 단계를 커밋과 바뀐 파일 위에 보입니다. 설계 단계가 실패한 작업의 화면은 승인 줄을 보이고, framer의 자리는 실패로 표시되며 단계가 실패한 까닭이 자리들 아래에 섭니다. 둘째 페이즈의 구현이 실패한 작업의 화면도 승인 줄을 보이고, crafter의 자리는 실패로 표시되며 단계가 실패한 까닭이 자리들 아래에 섭니다. 그 화면은 "Steps for you" 아래에 그 단계를, "Decided without asking"의 맨 앞에 "Heavy:"와 왜 되돌리기 비싼지를 단 무거운 결정을 보입니다. 작업 화면에 뜨는 작업은 사람이 필요한 작업입니다. 실행은 그 작업을 전체 검사가 실패한 곳에서 멈춘 체인과 함께 저장합니다. 그래서 화면 아래쪽의 그 검사 줄에 실패의 표시와 문구가 나오고, 스크린샷에는 모든 상태의 표시와 문구가 나옵니다. 실행은 작업 화면을 찍기 전에 그 줄의 "Show output"을 눌러, 검사 명령이 출력한 내용이 줄 아래에 고정폭 글꼴로 찍히게 합니다. 그 작업에는 묻지 않고 내린 결정도, 셋업의 문구도 없어서, 줄의 둘째 행은 폭을 모두 그 체인의 문장에 씁니다. 에이전트는 실행하지 않습니다. 칸의 프로세스는 픽스처이고, 상태는 실행이 데몬에 알려 준 값입니다. 실행은 스스로 체인을 시작하지 않고, 시작하는 체인의 단계도 없습니다. 체인은 기록으로만 있습니다. 다만 실행이 질문에 답해 데몬이 다시 잇는 체인 하나는 도는 중이고, 그 첫 단계는 기계를 기다리기만 하고 시작하지 않습니다. 실행은 체인의 단계가 쓰는 기록을 작업의 워크트리에 git으로 커밋하고, 이때 체인의 코드가 부르는 것과 같은 코드로 기록을 씁니다. 그리고 앱을 띄우기 전에, 질문 때문에 멈춘 작업, 끝난 작업, 작업 화면에 뜨는 작업, 단계가 기계를 기다리는 작업의 체인을 데몬의 실행 폴더에 저장합니다. 그 체인을 돌린 데몬이 저장했을 모습 그대로입니다. 리뷰 중인 작업에는 커밋 하나가 있고 기록은 없으며, 터미널 칸이 넷 있습니다. 그 가운데 셋의 탭은 초록, 파랑, 분홍을 달고, 파란 탭은 이름이 바뀌어 있습니다. 작업 화면에 뜨는 작업에는 orchestrator가 Owl Chain 전체로 판단한 routing과 회차 하나의 기록이 있습니다. 그 routing에는 그 판단이 장면의 범위 안에서 적용한 모델 둘이 있습니다. 리뷰 회차는 orchestrator가 고른 대로 Opus이고, 빌드는 orchestrator가 고른 Haiku 대신 범위의 가장 가까운 끝인 Sonnet입니다. 그래서 그 사실 목록에는 경로가 판단의 날짜와 근거와 함께 나오고, 그 뒤에 모델이 각각의 근거와 함께 나오고, Owl Chain 전체에 있는 그 승인 줄에는 건너뛴 framer의 자리, 끝난 crafter와 proofer의 자리, 그리고 전체 검사가 실패했다고 말하는 검수자의 자리가 나옵니다. 이 승인 줄은 작업함의 미리보기에 나오고, 작업 화면의 스크린샷은 오른쪽 단을 승인 줄이 맨 아래에 올 때까지 내려서 찍습니다. 멈춰 둔 작업은 멈춰 둔 체인과 함께 저장합니다. 그 워크트리에는 지적을 남기지 않은 회차의 기록과 전체 검사를 돌린 기록이 있고, 질문 기록에는 실행이 써 넣은 검수자의 질문 둘이 있습니다. 그 작업의 승인 줄은 회차 하나를 세고 질문을 기다리는 검수자의 자리를 표시합니다. 멈춰 둔 화면의 스크린샷은 결정이 맨 아래에 올 때까지 그 열을 내려서 찍으므로, 승인 줄과 커밋되지 않은 말의 문장이 함께 나옵니다. 끝난 작업은 쉬는 체인과 PR을 함께 저장하고, 아래 문단들이 이것을 말합니다. 단계가 일하는 중인 모습은 어느 스크린샷에도 없습니다. 데몬은 시작할 때 실행 중이라고 저장된 체인을 멈춘 체인으로 읽고, 다시 잇는 체인의 단계는 기계를 기다리기 때문입니다. 저장소는 Owl Chain을 쓰므로, 장면의 Claude Code 칸은 묶음을 싣습니다. 명령은 Night watch의 두 모양마다 위 목록의 화면을 창 크기인 1440 x 900의 PNG 파일로 하나씩 씁니다. 파일의 이름은 `<theme>-<appearance>-<view>.png`입니다. `OWLERY_SCREENSHOT_THEMES`로 테마를 더합니다. `all`이면 모든 테마이고, `register,desk`처럼 쉼표로 이름을 이어 적을 수도 있습니다. 파일은 `apps/desktop/screenshots/` 아래, 실행을 시작한 시각을 이름으로 한 폴더에 들어가고, git은 이 폴더를 무시합니다. `OWLERY_SCREENSHOT_DIR`에 폴더를 적으면 그 폴더에 들어갑니다.
check: apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshot-command.test.ts

**장면에는 검수에 합격한 작업 하나와 검수가 효력을 잃은 작업 하나가 있습니다.** 끝난 작업의 브랜치에는 합격한 검수로 끝난 체인의 기록이 있으므로, 그 작업의 줄과 작업 화면은 불이 든 표식을 보이고, 작업 화면 아래쪽은 "Cleared at"과 검수에 합격한 커밋을 말합니다. 실행은 작업 하나의 워크트리에 Owlery의 코드가 쓰는 대로 합격한 검수의 기록을 git으로 커밋하고, 그 뒤에 커밋 하나를 더 합니다. 그 작업에는 PR이 없습니다. 그 작업의 줄은 갈라진 표식을 보이고, 사람을 기다리고, 둘째 행에서 "Inspection lapsed"라고 말합니다. 작업 화면 아래쪽은 갈라진 표식과 그 말, 그 밑의 검수의 문장, 그리고 "New inspection" 단추를 보입니다. `commits` 화면은 그 작업 화면을 연 다음 작업함을 엽니다. 그러면 미리 보는 칸이 그 작업을 보이고, 실행은 커밋 목록이 맨 아래에 올 때까지 그 칸을 내립니다. 그 미리 보는 칸을 보이는 화면은 이것뿐이므로, 작업 화면의 오른쪽 단이 모든 것을 담든 아니든 이 스크린샷은 효력을 잃은 작업의 화면과 다릅니다. 거기서 회차 1이 읽은 커밋은 "Round 1"이라고 말합니다. 전체 검사의 실행과 검수가 가리키는 커밋은 "Gate passed"와 "Cleared"라고 말하고, "Cleared"에는 갈라진 표식이 붙습니다. 그 뒤에 `avatars.ts`를 바꾼 커밋은 "Lapsed it"이라고 말합니다.
check: apps/desktop/test/screenshots.test.ts

**장면에는 풀 리퀘스트 없이 통과한 작업 하나와 hotfix 브랜치 위의 작업 하나가 있습니다.** 실행은 look을 찍기 전에 "Group the history by week"의 워크트리에 파일 하나와 통과한 검수의 기록을 커밋하고, 그 작업에는 풀 리퀘스트를 저장하지 않습니다. 그래서 `pull-request-offered` 화면은 풀 리퀘스트 구역에 "Open pull request"와 통과한 커밋을 말하는 문장을 보여 줍니다. 실행은 "Stop the export dropping the last row"을 저장소의 브랜치 `hotfix/export-last-row` 위에 만듭니다. 이 브랜치는 사람이 브랜치를 고르듯 만들기 전에 `main`에서 만들어 두고, 기준의 `config.json`에는 `Hotfix prefix`가 없습니다. 그래서 `pull-request-hotfix` 화면은 "Open pull request"와 함께 접두사 `hotfix/`를 말하고 그 저장소에서 아직 그렇게 열린 풀 리퀘스트가 없다고 말하는 문장을 보여 줍니다. 검수가 효력을 잃은 작업의 화면도 풀 리퀘스트 구역을 보이는데, 검수를 무효로 만든 커밋을 말하는 문장과 그 옆의 "New inspection"이 섭니다. 이 화면들은 어느 단추도 누르지 않습니다.
check: apps/desktop/test/screenshots.test.ts

**장면의 클론은 두 브랜치에서 실패한 전체 검사의 실행을 남겨 두므로, 작업함은 이 컴퓨터에서 실패하는 테스트를 보입니다.** 앱이 뜨기 전에 실행은 장면의 공유 git 폴더의 `owlery-run-failures` 폴더에, 각기 다른 브랜치에서 한 테스트를 실패시킨 전체 검사 실행의 기록 둘을 테스트 묶음의 실행기가 쓰는 형태로 씁니다. 초안 릴리스 묶음까지 스크롤한 작업함의 화면은 초안 묶음 위에 그 묶음을 보이고, 행과 그 단추 하나를 보이며, 그 단추를 누르지 않습니다.
check: apps/desktop/test/screenshots.test.ts

**파일은 변경과 함께 커밋하고, PR 본문은 파일마다 `![보여 주는 것](../blob/<commit>/<path>?raw=true)`로 보여 줍니다.** PR 본문에는 작업의 `screenshots/` 아래 파일마다 링크가 하나씩 있고, 각 링크에는 head 커밋에 있는 그대로 그 파일이 든 커밋을 적습니다. 그래서 스크린샷을 다시 찍으면 링크마다 새 파일이 든 커밋으로 옮깁니다. Owlery의 데몬은 본문을 짜는 곳마다, 곧 새 PR의 본문, 다시 쓰는 열린 PR의 본문, 체인 명령의 `body`가 쓰는 파일에서 링크를 직접 `<!-- owlery:shots -->`와 `<!-- /owlery:shots -->` 두 줄 사이에 쓰고, 본문의 한도에 맞추려고 하나도 자르지 않습니다. 다른 도구가 짜는 본문에는 그 도구가 두는 곳에 링크가 있습니다. 이 저장소의 본문을 기록으로 짜고 `pr.md`에는 인용만 두는 `agentic pr-body`는 head에서 git이 작업의 `screenshots/` 아래에 담은 파일마다, 그 파일을 마지막으로 바꾼 커밋에서 링크 하나를 쓰고, 링크를 위해 어떤 기록도 읽지 않습니다. 릴리스 0.3.0에서 스크린샷을 커밋한 작업 열여섯 가운데 넷이 링크 없이 PR을 열었고(#412, #423, #511, #518), #537의 검수는 같은 누락으로 보류했습니다. 파일은 기록 뿌리의 `threads/` 아래 그 작업의 디렉터리에서, `agentory/config.json`의 무거운 명령 `screenshots`와 같은 이름의 폴더 `screenshots/`에 커밋합니다. 그래서 crafter의 프롬프트가 그 작업이 커밋한 스크린샷을 짚습니다. `<commit>`은 파일이 든 커밋의 전체 ID이고, `<path>`는 저장소 루트에서 본 파일의 경로입니다. GitHub는 이 링크를 PR의 주소에서부터 읽습니다. GitHub 문서가 PR에서 저장소의 이미지를 보일 때 쓰라고 적은 형식이 이것입니다. `images/inbox.png`처럼 트리의 Markdown 파일이 이미지를 거는 방식으로 적은 경로는 PR 본문에서 그려지지 않습니다. 링크에는 브랜치가 아닌 커밋을 적습니다. 그래야 그 뒤에 브랜치에 무엇이 올라와도 본문이 그 커밋에서 만든 이미지를 보여 줍니다.
check: apps/desktop/test/shot-links-texts.test.ts apps/desktop/test/shot-links.test.ts

PR이 "창을 바꾸는지"를 정하는 게이트는 없습니다. 그것은 뜻을 따지는 판단이고, 리뷰가 맡습니다.

**스크린샷 실행에서 질문 때문에 멈춰 둔 작업은 전체 검사가 통과한 체인을 가집니다.** 실행은 앱을 띄우기 전에 그 체인과 그 전체 검사가 출력한 내용을 데몬의 실행 폴더에 저장합니다. 그 작업의 화면은 아래쪽, 검수의 자리 위에 그 전체 검사의 줄을 올리고, 끝난 상태의 표시, 검사 명령, 명령이 출력한 내용을 보여 주는 단추를 함께 보입니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행에서 끝난 작업은 검사가 통과한 PR을 가집니다.** 실행은 앱을 띄우기 전에 그 PR을 작업과 함께 저장하고, 검수에 합격한 커밋을 PR의 head로 둡니다. 데몬은 저장된 PR을 `gh`로 다시 읽으므로, 실행은 로그인 셸의 `PATH` 맨 앞에 `gh` 대역을 둡니다. 대역은 그 읽기에 답하고 호출을 하나하나 적어 두며, 어떤 호출도 GitHub에 닿지 않습니다. 작업 화면은 검수 자리 아래에 PR의 번호, 상태, 검사 하나하나를 보입니다. 그 작업의 머지는 Owlery에 맡겨져 있습니다. 라우팅은 `Merge`에 `Owlery`라 답하고, 저장된 경로는 머지이며, 장면의 저장소는 머지가 base를 읽을 자기 원격 `mirror`를 가집니다. 장면의 폴더 아래 빈 저장소입니다. 대역은 저장소의 기본 브랜치를 `trunk`로, `main`의 규칙과 head의 실행과 head를 `main`과 견준 결과를 머지를 멈추지 않는 것으로, PR의 리뷰를 변경을 요청한 lee의 리뷰로 읽으므로, 데몬은 그 요청 때문에 머지를 멈추고 그 작업의 줄은 둘째 행에서 lee를 대며 그렇게 말합니다. 대역은 PR을 머지할 수 있고 깨끗하다고 읽으므로, 화면은 GitHub의 문장 없이 "Merge"를 내놓습니다. 화면 `merge-conflict`는 데몬의 실행 폴더에 파일 `sample-gh.conflict`를 두어 대역이 PR을 충돌로 읽게 하고 사이드바의 새로 고침을 누르며, 화면 `merge-lapsed`는 그 작업의 작업 트리에서 검수에 합격한 커밋 뒤에 파일 하나를 커밋해 검수를 실효시키고, 화면 `merge-hotfix`는 그런 파일을 다시 커밋하고 그 작업 브랜치 이름의 첫 빗금까지를 `Hotfix prefix`로 담은 `config.json`을 `main`에 커밋해, 화면이 hotfix 브랜치에서 "Merge"를 내놓고 실행이 앱을 띄우기 전에 저장소와 함께 저장한 그 예외 아래의 머지 하나의 수를 말하게 합니다. 셋 다 스크린샷을 찍은 뒤 바꾼 것을 되돌리고, 화면이 다시 GitHub의 문장 없이 "Merge"를 내놓을 때까지 기다리므로, 다른 화면은 모두 그 작업을 원래 선 대로 그립니다. 어떤 화면도 "Merge"를 누르지 않으므로, 대역의 어떤 호출도 머지하지 않습니다. 화면 `merged`는 실행이 앱을 띄우기 전에 PR을 머지된 것으로 저장한 장면의 작업 화면입니다. 데몬은 머지된 PR을 더는 읽지 않으므로 대역은 그 PR의 어떤 읽기에도 답하지 않고, 화면은 PR이 머지되었다는 문장과 함께 "Archive"를 내놓습니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행의 "New work item" 양식은 지어낸 이슈 둘을 보이고 셋째를 찾으며, 작업 화면의 작업은 그중 하나를 지닙니다.** 실행의 `gh` 대역은 PR 읽기와 함께 `issue list`(사람에게 할당된 이슈의 목록과 검색도)와 `issue view`에도 답하고, 호출을 하나하나 적습니다. 대역의 검색은 어떤 낱말에든, 두 목록 어디에도 없는 지어낸 열린 이슈 하나를 더 찾습니다. 작업 화면의 작업은 기록에 `issue.md`를 두므로, 그 줄은 이슈 번호를, 그 화면은 "Issue" 행을 보입니다. 실행은 `dialog` 화면과 따로 `issues` 화면을 찍습니다. 양식을 열고, "Issue"에 초점을 두고, ↓를 한 번 눌러, 첫 이슈가 골라진 목록이 양식 위에 선 모습입니다. 그 뒤에 실행은 `issues-found` 화면을 찍습니다. 양식을 열고, 목록의 어느 이슈에도 없는 낱말을 "Issue"에 치고, 검색이 찾은 이슈가 "Found on GitHub" 아래 설 때까지 기다린 모습입니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행의 `gh` 대역은 데몬이 저장소의 초안 릴리스와 태그에서 돈 실행을 읽는 호출에 답하고, 실행은 작업함의 그 묶음을 찍습니다.** 대역은 초안을 읽는 호출인 `api graphql`에, 저장소에 대한 사람의 권한 `ADMIN`과 초안 릴리스 셋(둘째는 제목이 없습니다), 묶음이 보이지 않는 게시된 릴리스 하나로 답합니다. 태그를 읽는 호출에는 그 릴리스들의 태그(push 때 돈 실행이 통과했습니다)와, push 때 돈 워크플로 `package`의 실행이 실패했고 어느 릴리스도 이름으로 갖지 않은 태그 하나로 답합니다. 두 호출도 다른 호출과 함께 적습니다. 데몬은 창이 붙을 때 저장소의 초안과 태그의 실행을 읽으므로, `drafts` 화면은 작업함을 열고 묶음이 실패한 태그의 행을 먼저, 그 뒤에 초안 세 행을, 곧 가장 새 초안을 먼저, 둘째 초안을 태그를 이름으로 한 모습으로 세울 때까지 기다립니다. 그런 뒤 상태별 묶음 뒤에 서는 그 묶음까지 작업함의 목록을 스크롤합니다. 화면을 떠날 때 목록을 맨 위로 되돌립니다.
check: apps/desktop/test/screenshots.test.ts

**장면의 클론은 스탠드인이 가진 초안 하나의 태그를, 그 앞의 릴리스 태그 이후 PR 두 개의 changelog 조각과 함께 가지고, 실행은 그 초안을 게시하는 대화 상자를 찍습니다.** `gh`의 스탠드인은 대화 상자가 하는 읽기에 그 읽기가 더하는 필드로 답하고, 게시하는 호출에는 답하지 않습니다. 화면 `publish-draft`는 작업함을 열어 목록을 초안 릴리스 묶음까지 내리고, 그 초안의 행에서 "Publish…"를 누른 뒤, 대화 상자가 두 PR의 블록을 담은 노트를 보일 때까지 기다립니다. 떠날 때는 "Cancel"로 대화 상자를 닫고 목록을 맨 위로 되돌립니다.
check: apps/desktop/test/screenshots.test.ts

**장면에는 질문이 답을 기다리는 작업 둘의 요청이 하나 있고, 실행은 질문 화면을 찍습니다.** 실행은 앱을 띄우기 전에 작업 둘을 한 요청으로 저장합니다. 두 작업의 이름은 `gh` 대역이 보이지 않는 지어낸 이슈의 제목이고, 이슈 여럿을 맡기는 만들기가 칸을 열지 않듯 실행도 두 작업의 칸을 열지 않습니다. 실행은 각 작업의 워크트리에, 단계들이 부르는 것과 같은 코드로 쓴 기록을 git으로 커밋합니다. 라우팅과 `issue.md`는 만들기가 커밋하듯 한 커밋에 담고, 그다음에 묶음을 커밋합니다. 첫 작업은 경로를 orchestrator에게 맡겼고 orchestrator가 Whole Owl Chain으로 판단하면서 리뷰 회차에 Sonnet을 권했으므로, 그 판단의 커밋에 경로 질문과 그 뒤의 모델 질문이 담깁니다. 두 작업의 라우팅은 맡긴 작업의 라우팅처럼 framer와 crafter를 밝힙니다. 둘째 작업의 설계 커밋에는 사람이 답할 행 둘이 있는 `frame/questions.md`와 행마다 묶음의 질문 하나가 담깁니다. 그러면 요청이 준비되므로, 작업함의 스크린샷은 두 줄이 모두 답을 기다린다고 말하고 사이드바의 "Questions"가 그 요청을 세는 모습을 보입니다. 질문 화면의 화면은 사이드바에서 질문 화면을 열고, 질문마다 기본값이 골라져 있습니다. 묶음이 답을 기다리는 작업의 화면은 첫 작업의 화면을 열고, 그 구역은 "Waiting for your answers" 아래에 질문을 늘어놓고 "Answer the questions"를 둡니다. 그 작업의 설계는 아직 시작하지 않았으므로, 승인 줄의 맨 앞에 시작하지 않은 framer의 자리가 있습니다. 이슈 둘을 고른 양식의 화면은 양식을 열고, 목록의 두 이슈를 ↓와 ⌘Return으로 고른 이슈에 더한 뒤 양식의 머리를 누릅니다. 그러면 키보드가 "Issue"를 떠나 목록이 닫히므로, 고른 이슈 둘이 입력 칸 아래에 서고, "Name", "Branch", "Open"은 숨으며, 주 단추는 "Create 2 work items"라고 읽힙니다. 그다음 Cancel이 양식을 닫고, 아무것도 만들어지지 않습니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행은 요약 화면도 찍습니다.** 실행은 장면의 검수가 합격하기 전에 마지막으로 본 때를 남깁니다. 끝난 작업의 검수 커밋을 앱을 띄우기 전에 만들어 두고, 브랜치를 그 앞의 커밋으로 되돌렸다가, 마지막으로 본 때를 남긴 뒤에 검수에 합격한 커밋으로 옮깁니다. 그래서 요약 화면의 맨 앞에는 그 뒤에 검수에 합격한 작업과 그 뒤에 검수가 효력을 잃은 작업이 옵니다.
check: apps/desktop/test/screenshots.test.ts

**끝난 작업의 화면과 검수가 효력을 잃은 작업의 화면은 검수 시트를 보입니다.** 두 작업은 열면 시트가 먼저 보이므로, 두 스크린샷 모두 시트가 앞에 있습니다. 끝난 작업의 기록에는 회차가 둘 있습니다. 첫 회차는 지적 하나를 남기고, 커밋 하나가 그것을 고치고, 지적을 닫는 블록이 그 커밋을 가리키며, 둘째 회차는 지적을 남기지 않습니다. 실행은 그 체인의 단계마다 항목을 데몬의 장부에 덧붙이고, 수정 회차를 뺀 단계의 항목에는 쓴 양을 적으므로, 장부에는 수정 회차를 뺀 단계마다 환산한 비용이 있습니다. 수정 회차를 뺀 에이전트가 돈 단계의 항목은 헤드리스 세션의 항목처럼, 그 단계가 돈 세션, 장면이 System default 곁에 두는 계정, 묶음의 워크플로가 그 단계에 주는 모델, 그 워크플로가 그 단계에 준 에이전트의 정의와 문서, 그리고 단계가 도는 동안 그 계정의 주간 창이 오른 만큼도 적습니다. 한 단계의 창은 1퍼센트 이상 오르고, 다른 한 단계의 창은 1퍼센트보다 덜 오릅니다. 수정 회차의 항목은 칸에서 돈 단계의 항목이라서 모델 Sonnet만 적고, 쓴 양, 세션, 계정, 받은 것은 적지 않습니다. 데몬이 칸에서 돈 단계를 그렇게 적습니다. 전체 검사의 항목은 데몬이 전체 검사의 항목을 적듯 이 가운데 아무것도 적지 않습니다. 그 시트는 파일과 줄, 고친 커밋이 붙은 지적, 아무것도 잡지 못한 회차, 헤드리스 단계별 비용과 그 합계, 수정 회차의 줄에는 "No cost reported", 단계 이름 뒤 열에 에이전트가 돈 단계마다의 모델(전체 검사의 칸은 빈 채로)을, 비용 뒤 열에 헤드리스 단계마다의 쓴 한도(한 줄은 "under 1%", 수정 회차와 전체 검사의 칸은 빈 채로)를 보이고, 헤드리스 세션이 돈 단계의 줄 아래에는 그 계정으로 돈 세션과 받은 것을 보이며, 수정 회차의 줄은 모델을 보이고 세션의 문장은 없습니다. `picked` 화면은 그 화면에서 proofer의 자리를 누른 모습입니다. 그 자리는 골라진 채로 서고, 시트는 두 회차를 표시하고 첫 회차로 내려가며, 화면의 커밋은 "Round 1"과 "Round 2"에 불을 켭니다. 실행은 이어서 회차 1의 줄에서 "Show the record"를 눌러 그 회차의 기록이 그 줄 아래에 고정폭 글꼴로 서게 하고, 승인 줄이 오른쪽 단의 맨 위에 올 때까지 그 단을 내립니다. 검수가 효력을 잃은 작업의 시트는 검수의 효력을 잃게 한 커밋과 아무것도 잡지 못한 회차를 보입니다. 장부에 그 작업의 항목이 없으므로, 시트는 단계 비용을 보이지 않고 단계들이 데몬 밖에서 돌았으며 Owlery가 그 비용을 읽지 않았다고 말합니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행의 장면에는 System default 말고 계정이 하나 있습니다.** 실행은 앱을 띄우기 전에 `accounts.json`을 써 둡니다. 그 계정은 실행이 만든 빈 폴더로 넘긴 것이고, 로그인되어 있다고 적혀 있으며, 사용 한도 값 둘과 5시간 창이 다시 찬 뒤로 받아 둔 값들을 갖습니다. 그래서 사용량 패널의 그 창 줄은 창이 언제 한도에 닿을지 적습니다. 멈춰 둔 작업이 이 계정으로 정해져 있어서, 작업함의 그 줄은 계정의 이름을 적고, 설정에는 계정 칸이 나오고, Accounts 대화 상자는 그 계정의 줄을 그립니다. 멈춰 둔 작업의 셸 칸이 이 계정으로 돌므로, 사용량 패널의 그 계정 덩어리는 새로 받기를 내놓지 않고 그 칸을 셉니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행의 장면은 한 단계를 기본 모델에서 벗어나게 두고, 범위 둘을 정해 둡니다.** 실행은 앱을 띄우기 전에 데몬의 실행 폴더에 `stage-models.json`을 써서 리뷰 회차를 Sonnet으로 정해 두고, 그 옆에 `stage-ranges.json`을 써서 리뷰 회차의 범위를 Sonnet부터 Opus까지, 빌드의 범위를 가장 높은 끝 없이 Sonnet부터로 정해 둡니다. 그래서 Settings 대화 상자의 스크린샷에서 "Review rounds"는 Sonnet에 놓이고 "Use the default"가 켜져 있으며 범위는 Sonnet과 Opus에 놓이고, "Builds"는 Opus에 놓이고 범위는 Sonnet과 "No limit"에 놓이며, 다른 단계는 모두 Opus에 놓이고 "Use the default"가 꺼져 있으며 두 끝이 "No limit"에 놓입니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행의 장면은 예산 둘을 정해 둡니다.** 실행은 앱을 띄우기 전에 데몬의 실행 폴더에 `stage-models.json` 옆으로 `budgets.json`을 써서, 리뷰 회차의 토큰 예산을 400,000으로, 작업마다의 달러 예산을 $20.00으로 정해 둡니다. 그래서 Settings 대화 상자의 스크린샷에서 "Review rounds"의 "Tokens"에는 "400,000"이, "Each work item"의 "Dollars"에는 "20.00"이 있고, 나머지 칸은 "No budget"을 둔 채 비어 있습니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행의 장면에는 다른 브랜치가 갖지 않은 커밋이 많은 작업이 하나 있고, 실행은 그 작업의 삭제 대화 상자를 찍습니다.** 실행은 둘러본 시점을 잡기 전에, 체인의 단계가 컴퓨터를 기다리는 작업의 브랜치에 커밋 39개를 합니다. 그 가운데 몇 커밋의 제목은 대화 상자의 한 행보다 깁니다. 실행은 그 작업의 워크트리에 깊은 경로의 추적하지 않는 파일 하나와 무시되는 `.env`를 씁니다. 삭제 대화 상자의 화면은 사이드바에서 그 작업의 메뉴를 열고 Delete를 누른 뒤, 커밋 절의 머리가 39 이상을 셀 때까지 기다립니다. 그 브랜치에는 기록의 커밋도 있기 때문입니다. 그다음 Cancel이 대화 상자를 닫고, 아무것도 지우지 않습니다. 그래서 이 스크린샷은 대화 상자가 한 번에 보이는 것보다 긴 목록, 잘린 제목, 추적하지 않는 경로 목록과 무시되는 경로 목록을 보입니다.
check: apps/desktop/test/screenshots.test.ts

**삭제 대화 상자의 스크린샷은 실행 중인 세션과 컴퓨터를 기다리는 세션을 따로 보입니다.** 실행이 삭제 대화 상자를 찍는 작업에는 셸 창 하나와, 에이전트 수 한도 아래에서 기다리는 세션 하나가 있습니다. 삭제 대화 상자의 화면은 "Running sessions that end"가 그 창을, "Sessions waiting for the machine that leave the queue"가 기다리는 세션을 나열할 때까지 기다립니다. 그래서 이 스크린샷은 두 절을 각각의 머리와 함께 보입니다.
check: apps/desktop/test/screenshots.test.ts

**장면의 멈춰 둔 작업에는 커밋이 실패한 뒤집기가 하나 있습니다.** 실행은 그 작업의 기록에 묻지 않고 내린 결정 하나와 사람이 그 결정을 뒤집은 말을 적습니다. 실행은 앱을 띄우기 전, 멈춰 둔 워크트리의 커밋을 마친 뒤에, 그 기록을 담은 커밋만 거절하는 `pre-commit` 훅을 씁니다. 그래서 데몬이 그 말을 커밋하려 할 때마다 실패합니다. 작업함의 스크린샷은 커밋되지 않은 말을 알리는 줄의 문구를 보이고, 멈춰 둔 작업 화면의 스크린샷은 결정 위에 놓인 문장을 훅이 낸 줄과 함께 보입니다.
check: apps/desktop/test/screenshots.test.ts

**장면에는 에이전트의 말 옆에 결정의 수, 셋업의 문구, 배지를 함께 다는 줄의 작업이 하나 있고, 실행은 그 작업의 셋업을 찍습니다.** 실행은 앱을 띄우기 전에 그 작업을 실패한 셋업과 함께 저장합니다. 그 셋업은 무시되는 파일을 복사하다가, 메인 체크아웃이 그 복사 동안 읽지 못하게 둔 파일을 만났습니다. 그래서 셋업은 복사하지 못한 경로를 복사가 받은 오류와 함께 적습니다. 그 작업의 기록에는 묻지 않고 내린 결정 하나와 사람이 그 결정을 뒤집은 말이 있고, 이 기록은 앱을 띄우기 전에 커밋되어 있어서 커밋을 기다리는 사람의 말은 없습니다. 실행은 마지막으로 본 때를 남긴 뒤에 그 기록에 결정 둘을 더해 커밋 하나로 커밋합니다. 그래서 그 줄은 사람이 보지 않은 결정 둘과 뒤집기 하나를 세고, 배지는 그 커밋을 셉니다. 그 작업의 에이전트는 줄의 둘째 행보다 긴 문장을 말합니다. 그 작업의 줄은 끝난 작업의 묶음에 있어 작업함의 첫 화면 아래에 서므로, 초안 릴리스 묶음까지 스크롤한 작업함의 스크린샷이 테마마다, 「부분과 그 상태」의 "작업함의 줄" 행이 말하는 대로 둘째 행이 폭을 나누는 모습을 보입니다. 한 줄에 에이전트의 말, 결정의 수, "Setup failed", 배지, 검수의 자리가 함께 섭니다. 작업함의 스크린샷에서는 다른 작업의 줄이 "Likely over budget"을 온전히 말합니다. 셋업이 실패한 작업의 화면은 그 작업을 열고, 오른쪽 단을 "Setup" 절이 맨 아래에 올 때까지 내립니다. 그래서 그 스크린샷은 복사하지 못한 경로와 그 오류, "Run setup again"을 보입니다. 그 작업의 제목과 브랜치에는, 필터와 검색이 저장소를 하나도 남기지 않은 사이드바의 화면에서 검색 칸에 넣는 말이 없습니다. 그래서 그 화면은 여전히 저장소를 하나도 나열하지 않습니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행의 장면은 검수를 통과한 작업의 기록을 가지고 있어서, 한 줄이 지출이 예산을 넘을 것 같다고 말합니다.** 실행은 앱을 띄우기 전에, 장면이 정하는 예산 옆으로 데몬의 실행 폴더에 `ledger.jsonl`과 `model-outcomes.jsonl`을 씁니다. 셋업이 실패한 작업의 저장소에서 검수를 통과한 작업들이 있고, 그 작업들의 리뷰 회차 세션이 쓴 토큰의 중앙값은 리뷰 회차의 예산보다 많습니다. 장면의 계정은 토큰으로 묶이므로, 그 저장소의 줄 가운데 경로와 워크플로의 뼈대로 보아 리뷰 회차를 돌고, 끝나지도 검수를 통과하지도 않은 작업의 줄은 모두 "Likely over budget"이라고 말하고, 두 번째 행에 자리가 있으면 그 문구가 온전히 보입니다. 셋업이 실패한 작업의 줄은 끝났으므로, 예산을 넘을 것으로 예상되는 지출에 대해서는 아무것도 말하지 않습니다. "Inspection only"와 "Direct, no records"로 만든 작업의 줄과, 워크플로의 뼈대가 `inspection-alone`인 작업의 줄도 그에 대해 아무것도 말하지 않습니다. 셋 모두 리뷰 회차를 돌지 않기 때문입니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행은 단추 한 번으로 계정을 더하고, 로그인하는 동안과 로그인한 뒤의 Accounts 대화 상자를 찍습니다.** 실행은 Accounts 대화 상자의 화면 다음에 "Add an account"를 누릅니다. 실행이 쓰는 CLI 대역이 로그인을 붙잡아 두고, 다음 화면은 목록 아래에 새 계정의 로그인 칸을 보입니다. 그다음 실행은 로그인을 끝내고, 그 뒤의 화면은 로그인이 이름을 정한 줄을 보입니다. 그 줄의 이름은 지어낸 이메일이고, 줄은 로그인되어 있다고 적습니다. 실행은 다음 화면으로 가기 전에 그 계정을 지우므로, 모든 모양이 같은 줄들을 그립니다. 사람의 로그인은 읽지 않고, 브라우저도 열리지 않습니다.
check: apps/desktop/test/screenshots.test.ts

**커밋한 스크린샷의 링크를 빠뜨린 본문은 거절합니다. 데몬은 본문을 보내기 전에, 검사 `inspection`은 GitHub에서 거절합니다.** 파일마다 링크가 있는지는 세면 되는 일이므로, 이 절이 적은 누락을 겪은 뒤로는 스크립트가 답하고 읽는 사람이 셀 필요가 없습니다. 판정하는 작업의 head 커밋에서 `screenshots/` 아래 있는 파일을 모두 셉니다. 링크가 위의 형식으로 읽히고, 커밋이 소문자 16진수 마흔 자리이고, 경로를 풀면 그 파일의 경로이고, 그 커밋의 트리에 head 커밋과 같은 그 파일이 있으면 그 파일의 링크로 셉니다. 거절은 파일마다 이름을 짚습니다. 검사는 링크를 찾아 본문의 모든 줄을 읽고, 검사의 다른 부분이 거절하지 않는 준비된 PR은 제목 "The body lacks a screenshot's link"로 거절합니다.
check: apps/desktop/test/shot-links.test.ts apps/desktop/test/shot-links-stage.test.ts apps/desktop/test/pr-check-shots.test.ts apps/desktop/test/shot-links-texts.test.ts

**스크린샷 실행은 작업 항목의 Changes 탭을 브랜치에서, 그리고 지적 사항의 줄에서 찍습니다.** 한 장면은 끝난 작업 항목의 화면을 Changes 탭이 앞에 오게 그 브랜치에서 열고, 바뀐 파일 가운데 하나는 한국어 줄을 담습니다. 다른 장면은 검수 시트에서 첫 회차가 남긴 지적 사항의 자리를 눌러, 그 줄의 파일을 위에, 그것을 고친 커밋의 diff를 그 아래에 보여 줍니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행은 작업 항목의 Changes 탭에 남긴 줄 댓글을 찍습니다.** 한 장면은 두 줄에 걸친 댓글 입력창이 열린 모습을 보여 줍니다. 다른 장면은 막대의 보내기 옆에 대기 중인 목록을 보여 주며, 두 파일에 걸친 댓글 세 개 가운데 하나는 한국어이고, 한 줄 아래에 카드가 있습니다.
check: apps/desktop/test/screenshots.test.ts

**장면에는 검수가 효력을 잃었다가 다시 합격한 작업이 있고, 실행은 그 검수 시트를 찍습니다.** 그 기록에는 합격한 판정 블록이 둘 있습니다. 첫째는 디렉터리 밖의 파일을 바꾼 커밋 앞의 커밋에서, 둘째는 head에서 합격했고, 원장에는 그 커밋에서 시작한 단계가 하나 있습니다. 그 작업 화면은 시트로 열리고, 시트는 새 검수의 기록 위에 앞선 검수를 보입니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행은 작업 항목의 Files 탭을 트리에서, 그리고 지적 사항에서 찍습니다.** 한 장면은 끝난 작업 항목의 Files 탭을, 바뀐 파일을 담은 폴더가 열리고 그 파일이 그려진 채로 엽니다. 다른 장면은 그 작업 항목의 지적 사항 파일에 있는 "Open file"을 눌러, 작업 트리의 파일을 그 지적의 줄에서 보여 주고, 회차의 커밋과 다를 때에는 그렇다고 말하는 문장도 함께 보여 줍니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행은 고치는 중인 파일과 읽기 전용으로 붙들린 파일을 찍습니다.** 한 장면은 끝난 작업 항목의 파일을 Files 탭에서 열고 글을 쳐서, 저장하지 않았다는 표시와 메시지 칸과 "Save"를 보여 줍니다. 다른 장면은 일하는 중인 작업 항목의 파일을 열어, 읽기 전용 파일과 그것을 붙드는 것을 말하는 문장을 보여 줍니다.
check: apps/desktop/test/screenshots.test.ts

**스크린샷 실행은 작업 항목의 탭 줄 위에 열린 "More tabs"를 찍습니다.** 한 장면은 칸의 탭들이 줄의 자기 부분보다 넓은 작업 항목을 그 처음으로 스크롤한 채 열고 "More tabs"를 누릅니다. 그 장면은 움직이지 않는 자리의 탭들, 줄의 가장자리에서 잘린 칸의 탭들, 그리고 보이지 않는 탭을 담은 메뉴를 보여 줍니다.
check: apps/desktop/test/screenshots.test.ts

**장면에는 PR의 검사가 실패한 작업이 있습니다.** 장면은 끝난 작업의 저장된 PR이 head에서 검사 하나가 실패한 것으로 읽히게 하는 파일을 데몬의 실행 폴더에 두고 새로 고친 뒤, 떠날 때 그 파일을 지웁니다. `gh` 대역은 그 실패의 출력을 읽는 호출에 자기 글로 답하므로 어떤 호출도 GitHub에 닿지 않습니다. 화면 `check-failed`는 그 작업의 작업 화면을 열고 실패한 검사의 행 아래에 그 출력을 보입니다.

**장면에는 다른 사람이 PR에 쓴 것을 실은 작업이 있습니다.** 장면은 끝난 작업의 저장된 PR에 대한 댓글 읽기에 `gh` 대역이 변경을 요청하는 리뷰, 파일의 두 줄에 단 댓글, 대화의 댓글, 봇의 댓글로 답하게 하는 파일을 데몬의 실행 폴더에 두고 새로 고친 뒤, 떠날 때 그 파일을 지우므로 어떤 호출도 GitHub에 닿지 않습니다. 화면 `pull-request-comments`는 그 작업의 작업 화면을 열고 댓글의 글을 보입니다. 화면 `pull-request-merges-over`는 같은 화면을 PR 구역의 맨 아래로 스크롤해 단추의 문장이 스크린샷에 서게 하고, 그 문장은 누르면 넘어서 머지할 변경 요청으로 끝납니다.

**장면에는 실패한 검사에서 돌아가는 길에 있는 작업과, 그 뒤 다시 합격한 작업이 있습니다.** 다른 사람이 PR에 쓴 것을 실은 장면의 작업은 실패한 검사도 실으므로, 화면 `pull-request-comments`는 댓글 옆에 검사 고르기를 그립니다. 실행은 두 화면을 하나씩 여는 동안 한 작업의 worktree에, 합격한 검수 뒤에 실패한 검사를 넘긴 묶음을 커밋하고, 이어서 그 묶음이 닫히고 뒤의 검수가 합격한 기록을 커밋합니다. 화면을 닫을 때는 둘 다 되돌립니다. 그래서 작업함에는 돌아가는 길에 있는 줄이 보이고, 다시 합격한 작업의 시트는 앞선 검수 아래에 돌아온 것을 늘어놓습니다.

**스크린샷 실행의 장면은 고정된 폴더 하나, `/tmp/owlery-screenshots` 아래에 서고, 한 번에 한 실행만 그 폴더를 잡습니다. 그래서 스크린샷은 실행마다 같은 경로를 그리고, 어느 기계도 어느 사람도 드러내지 않습니다.** 실행이 만드는 폴더 가운데 화면이 경로를 그릴 수 있는 폴더는 모두 그 폴더 아래, 실행마다 달라지지 않는 이름으로 섭니다. 그래서 macOS에서 화면은 그 경로를 `/private/tmp/owlery-screenshots` 아래로 그립니다. 실행은 루프백 포트 27473을 처음부터 끝까지 묶어 두는 것으로 폴더를 잡고, 실행이 어떻게 끝나든 시스템이 그 포트를 풉니다. 포트가 잡혀 있으면 실행은 풀릴 때까지 기다리며, 다른 스크린샷 실행이 폴더를 잡고 있다고 오류 출력에 적습니다. 포트를 잡은 실행은 장면을 만들기 전에 폴더에 남아 있는 것을 모두 지우고, 끝날 때 폴더를 지웁니다. 실행은 스크린샷마다 찍기 전에 페이지가 그리는 글을 입력 칸의 값까지 읽고, 그 글이 기계의 임시 폴더나 홈 폴더, 또는 장면의 폴더가 아닌 `/tmp` 아래 폴더를 담은 화면에서 실패합니다. 실행기의 실행 둘이 두 worktree에서 동시에 돌므로, 아무 실행도 잡지 않는 고정 폴더라면 한 실행이 다른 실행의 장면을 지울 수 있습니다.
check: apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshots-folder.test.ts apps/desktop/test/screenshots-drawn-paths.test.ts
