# Phase 1: 1798182935-what-happens-with-no-window-is-notified

## What this phase found

**What phase 2 needs of `apps/desktop/src/shared/notices.ts`.**

- `noticesBetween` is the comparison. It takes one object: `before` and `now` (`NoticeLists`: the sessions, the work items, the archived ones and the repositories), `paneKinds`, `inFront`, which is null where no window is focused, and `endsTold`. Handover H1 does not name `paneKinds`. The comparison reads it for the title of a session without a work item and for the rule of a line's state.
- `endsTold` is the map H1 calls the ends of ways back told so far. The comparison writes each end it finds into it, a muted work item's among them, so the caller keeps one map across the lists. `ready.wayBacksTold` of H6 fills this map in the window, `held.wayBacksTold`.
- The comparison tells what changed and knows no first list. The caller compares nothing with its first lists, as the window does at `ready`.
- `opensText` writes the text of H2 and `readOpens` reads it, any other text as the window. The view of a target as the window's lists stand is `apps/desktop/src/renderer/view/notice-opens.ts#noticeOpens`, which phase 3 can call for a click that macOS hands over.
- A new subject is one entry of `KINDS`, and its place in the list is its place among the notices.

**Choices taken from the row of `frame/plan.md` *Alternatives considered* on the modules the words and small reads stand in.** `came-back.ts` and `inspection-apart.ts` moved whole to `apps/desktop/src/shared/`, since their other names are the same subject. The words a notice shares with a line, and a pane's label, stand in `apps/desktop/src/shared/words.ts`, and the ready requests in `apps/desktop/src/shared/ready-requests.ts`. The latter are no part of `batch.ts`, because `work-item-reads.ts`, which they read, imports `batch.ts`.

**A departure from *Verified by*.** The cases that stood keep their expectations, and only their imports changed. Two built-app files gained a case each, `apps/desktop/test/notification-click.test.ts` and `apps/desktop/test/decisions-and-questions.test.ts`. The window now reads what is in front of it in one place for the comparison, and a search of the test files for what gives or takes the window's focus found no case that asserts it.

**The functions of each kind keep their names and their results**, such as `parkNotifications`, so that the cases that hold each kind stand as they were. `KINDS` adds what a click opens.

**The breaks.** Each entry of `KINDS` in `apps/desktop/src/shared/notices.ts`, what the comparison reads of the lists before and of what is in front, and the text of a target, each seen red in `apps/desktop/test/notices.test.ts`:

```
agentic mutate apps/desktop/src/shared/notices.ts --replace '/^request\/(\d+)$/' '/^request\/(\d+)/' --replace 'pane === undefined ? null : Number(pane)' 'null' --replace 'new Map(before.sessions.map' 'new Map(now.sessions.map' --replace 'inFront?.panes.has(session.id) ?? false' 'false' --replace 'paneKinds, now.archived)' 'paneKinds)' --replace 'session.workItemId === null ?' 'session.workItemId === 0 ?' --replace '=> parkNotifications(held, now.workItems, looking)' '=> parkNotifications(held, [], looking)' --replace '=> chainNotifications(held, now.workItems, looking)' '=> chainNotifications(held, [], looking)' --replace '=> lapseNotifications(held, now.workItems, looking)' '=> lapseNotifications(held, [], looking)' --replace 'looking, endsTold).map' 'looking).map' --replace 'opensText({ at: "request", request })' 'opensText({ at: "window" })' --replace 'publishNotifications(before.repositories' 'publishNotifications(now.repositories' --replace ', ...compared.before.archived]' ']' --replace 'compared.inFront?.workItem' 'undefined' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notices.test.ts"
agentic mutate: 14 mutants, 14 red, 0 SURVIVED, 0 with no verdict (75.7s)
```

The three seams of `apps/desktop/src/renderer/renderer.ts#takeLists`, which are the click, the work item in front and the panes on the stage, each seen red. `<scratch>` is the builder's scratch directory. The first and the third break fail `apps/desktop/test/notification-click.test.ts`, at "raises nothing of the system's in the background" and at "raises nothing for a turn that ends in the pane in front", and the second fails `apps/desktop/test/decisions-and-questions.test.ts`, at "raises nothing for a work item parked while its view is in front":

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace 'onclick = () => onNoticeClick(opens)' 'onclick = () => undefined' --replace 'front === "view" ? held.viewing : undefined, panes' 'undefined, panes' --replace 'filter((id) => onStage(id))' 'filter(() => false)' --timeout 1800 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/notification-click.test.ts test/decisions-and-questions.test.ts" --out <scratch>/mut-app
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (1262.2s)
```

What a click opens as the lists stand, `apps/desktop/src/renderer/view/notice-opens.ts#noticeOpens`, seen red in `apps/desktop/test/view-notifications.test.ts`:

```
agentic mutate apps/desktop/src/renderer/view/notice-opens.ts --replace 'if (target.at === "window") return null;' 'if (target.at === "window") return { request: 0 };' --replace "return notificationOpens({ id: pane, workItemId }, workItems, sessions)" "return { workItemId, pane }" --replace "workItems.some((workItem) => workItem.id === workItemId) ? { workItemId, pane: null } : null" "{ workItemId, pane: null }" --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs --bail 1 test/view-notifications.test.ts" --out <scratch>/mut-opens
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.9s)
```

**The census of R2.** The frame's search for the module's old path prints nothing, and so does the one for the two modules that moved whole:

```
git grep -n -E 'view/notifications|\./notifications"' -- apps docs scripts .github
git grep -n -E 'view/came-back|view/inspection-apart' -- apps docs scripts .github
```
