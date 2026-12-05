# Closing memo: 1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the issue's *Done when* 2 and 4 on a real Claude Code login. After "Restart Daemon…" and after a restart of the Mac, the work item's view offers the Claude Code pane from before, its resume opens the pane with the conversation back, and a pane whose folder or branch is gone names it and does not resume. No agent of this release runs a real `claude` login session, so the cases of `apps/desktop/test/daemon-resume.test.ts` stood in for it on stand-in shells. | The owner, as `frame/questions.md` Q1 names. |
| Phase 1: the time to take input and the tokens of a resume, for a conversation stopped within 5 minutes and for an older one (the issue's *Done when* 5). The daemon's log line at a resumed pane's first hook event gives the time half on each real resume. | The owner, as `frame/questions.md` Q2 names. |
| Phase 1: the whole suite, the broad gate. The phase ran the files that read its paths, the built-app files, the screenshots and the typecheck, and no whole run. | The orchestrator, which takes the broad gate and closes this row, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |
| Phase 2: the issue's *Done when* 3 on a real Claude Code login. The pane bar's "Conversations…" lists a repository's real conversations, and "Bring in" opens a new pane on the one picked, with the conversation back and the dialog closed. The daemon's cases ran on the fake adapter's stand-in transcripts, and the reader's case on the transcripts Claude Code 2.1.335 wrote with no login. The built-app case sent a bring-in that the daemon refused, since that app's stand-in shell names no `claude`. No agent of this release runs a real `claude` login session. | The owner, as `frame/questions.md` Q1 names. |
| Phase 2: the whole suite, the broad gate. The phase ran the files that read its paths, the built-app files, the screenshots and the typecheck, and no whole run. | The orchestrator, which takes the broad gate and closes this row, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states. |

## Not done

Nothing within the reach of phases 1 and 2 was left out. *Done when* 5, a resume's time and tokens written into `docs/architecture.md`, is not met by this work, as `frame/design.md` *How the issue's Done when is met* states, and the issue stays open on it.

The screenshots of the views this work changes, at the commit that holds them:

![An ended Claude Code pane offering its resume, dark](../blob/bbd81bfe0156229acf2f1694f1ef4407b96c7f3d/agentory/threads/1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot/screenshots/night-watch-dark-resume.png?raw=true)
![An ended Claude Code pane offering its resume, light](../blob/bbd81bfe0156229acf2f1694f1ef4407b96c7f3d/agentory/threads/1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot/screenshots/night-watch-light-resume.png?raw=true)
![The dialog of a repository's conversations, dark](../blob/bbd81bfe0156229acf2f1694f1ef4407b96c7f3d/agentory/threads/1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot/screenshots/night-watch-dark-conversations.png?raw=true)
![The dialog of a repository's conversations, light](../blob/bbd81bfe0156229acf2f1694f1ef4407b96c7f3d/agentory/threads/1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot/screenshots/night-watch-light-conversations.png?raw=true)
![The pane bar's button of the conversations beside the tabs, dark](../blob/bbd81bfe0156229acf2f1694f1ef4407b96c7f3d/agentory/threads/1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot/screenshots/night-watch-dark-tabs.png?raw=true)
![The pane bar's button of the conversations beside the tabs, light](../blob/bbd81bfe0156229acf2f1694f1ef4407b96c7f3d/agentory/threads/1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot/screenshots/night-watch-light-tabs.png?raw=true)
