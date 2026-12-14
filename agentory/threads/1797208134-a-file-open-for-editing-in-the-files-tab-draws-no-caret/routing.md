# Routing: 1797208134-a-file-open-for-editing-in-the-files-tab-draws-no-caret

| Axis | Answer |
|---|---|
| Review | straight to the PR |
| Destination | open the pull request |
| Planning | the session |
| Implementation | the session |
| Automation | yes |
| Merge | the orchestrator |
| Branch | fix/1224-a-file-open-for-editing-in-the-files-tab-draws-no-caret |

Answered 2026-12-14 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work: on 2026-12-14, during the editor's typed run of release 0.7.0, "근데 이거 에디터 커서 깜빡이는걸로 어디위체있는지 볼수있어야할듯 지금 아무 것도없어서 내가 어디있는지를 모르곘네", and to the report that #1224 was filed for 0.7.0 and would be run next, "진행해". The release's opening batch of 2026-12-12 was answered "agentic (Recommended)" for the mode and "오케스트레이터가 함 (Recommended)" for the release's close.

- **The issue:** #1224: a file open for editing in the Files tab draws no caret, because a rule of `apps/desktop/src/renderer/index.html` makes the drawing's caret transparent in the Files tab as in the Changes tab. Its pull request carries `Closes #1224` where every *Done when* item is met.
- **Planning: the session; Implementation: the session**: the issue names the rule and what stands after it, an editable drawing with a caret and a read-only one without, so no design choice is left open.
- **Review: straight to the PR**: the change is one rule of the window's styles, a case of the built app reads the caret's colour on an editable and a read-only drawing and fails with the change taken out, and no format another program reads changes.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**.
- **Branch:** cut from `origin/release/v0.7.0` at `04cfba32` on 2026-12-14.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic* and *A small change*, AgenticSeal 0.58.0.
