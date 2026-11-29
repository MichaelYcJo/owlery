# Closing memo: 1795922973-the-questions-of-a-work-item-have-a-screen

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 1 names because the phase changes the daemon the built app runs; the phase's spawn excluded the run | the orchestrator, at the broad gate |
| Phase 1's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `chain.ts`, `shared/protocol.ts` or `repositories.ts` and is not among those `trail/phases/phase-1.md` *The phase boundary* lists, and each file the merge of `release/v0.3.0` at `9d83af3f` changed | the orchestrator, at the broad gate |
| Phase 2's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 2 names; the phase's spawn excluded the run. `test/work-item-form.test.ts` creates a work item from an issue in the built app, and its creation's commit now holds `decisions.md` | the orchestrator, at the broad gate |
| Phase 2's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `chain.ts` or `stage-records.ts` and is not among those `trail/phases/phase-2.md` *The phase boundary* lists | the orchestrator, at the broad gate |
| Phase 3's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 3 names; the phase's spawn excluded the run. Every built-app file loads the window this phase changed, and `trail/phases/phase-3.md` *The phase boundary* names the three the phase ran alone | the orchestrator, at the broad gate |
| Phase 3's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `chain.ts`, `stage-records.ts`, `chain-command.ts` or a file of `src/renderer/` and is not among those `trail/phases/phase-3.md` *The phase boundary* lists | the orchestrator, at the broad gate |
| Phase 4's built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which `frame/plan.md` row 4 names; the phase's spawn excluded the run. Every built-app file loads the form this phase changed, and `trail/phases/phase-4.md` *The phase boundary* names the one the phase ran alone | the orchestrator, at the broad gate |
| Phase 4's whole suite and the typecheck of the whole tree: each test file that reads `daemon.ts`, `shared/protocol.ts`, `shared/machine.ts`, `renderer/view.ts`, `renderer/renderer.ts` or `renderer/issue-field.ts` and is not among those `trail/phases/phase-4.md` *The phase boundary* lists, `test/machine-dialog.test.ts` among them, which reads the warning `planWarning` writes | the orchestrator, at the broad gate |
| Phase 5's screenshots, committed in `2ba419d9`, read against `docs/design.md` *Components and their states*, *Tokens*, *The voice of the window's words* and *Principles*, as `frame/plan.md` row 5 asks of the review. The builder looked at `night-watch-dark-inbox.png`, `night-watch-dark-questions.png`, `night-watch-dark-batch.png` and `night-watch-light-issues-picked.png` of a run in Night watch alone, and at `register-light-batch.png` and `desk-dark-questions.png` of the committed run, for what they draw, and judged none against the document | the proofer, at review |
| Phase 5's typecheck of the whole tree: the phase typechecked `test/screenshots.test.ts` and `test/screenshots.ts` alone | the orchestrator, at the broad gate |

## Not done

- **`answerBatch`'s checks and its writes are not one act across the worktrees.** It checks every answer and every worktree before it writes any, and each write checks its record again in the worktree's turn. A word another client writes into one of the worktrees between the two can refuse a later work item's write after an earlier one's was written. Holding every worktree of a request across its writes would make `personWrote` take several worktrees' turns at once, and no message asks for that yet.
- **A request's second "Send answers" before the daemon has answered is held by no case.** `renderer/question-screen.ts#sendAnswers` sends nothing for a request whose `answerBatch` is on its way, as the park's form does, and the daemon refuses a question it no longer holds open. No case presses twice within the daemon's answer, which takes a few milliseconds in the built app, so a case would race the daemon and pass or fail by its timing.
- **A creation of several issues is not refused where its worktrees would pass their cap.** `docs/architecture.md` *Creating a work item warns where the disk would not hold its worktree or the worktrees are at their cap, and creates it on the person's word* says a creation refuses nothing at the cap, and no operation of the design's *Rule changes* changes that section. The form warns instead, counting every worktree the creation makes, which `frame/design.md` *Scope* item 8 and *User scenarios* row 11 ask for since the fold after phases 3 and 4 (`frame/plan.md` *Judgments of the run*, its last row). A refusal needs a rule change of that section, which is the owner's to make (`trail/phases/phase-4.md` *The frame against the tree*).
- The screenshots this work commits, six of each view `frame/design.md` *User scenarios* row 12 names:
  ![Night watch dark, inbox](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/night-watch-dark-inbox.png?raw=true)
  ![Night watch dark, questions](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/night-watch-dark-questions.png?raw=true)
  ![Night watch dark, batch](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/night-watch-dark-batch.png?raw=true)
  ![Night watch dark, issues-picked](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/night-watch-dark-issues-picked.png?raw=true)
  ![Night watch light, inbox](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/night-watch-light-inbox.png?raw=true)
  ![Night watch light, questions](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/night-watch-light-questions.png?raw=true)
  ![Night watch light, batch](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/night-watch-light-batch.png?raw=true)
  ![Night watch light, issues-picked](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/night-watch-light-issues-picked.png?raw=true)
  ![Register dark, inbox](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/register-dark-inbox.png?raw=true)
  ![Register dark, questions](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/register-dark-questions.png?raw=true)
  ![Register dark, batch](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/register-dark-batch.png?raw=true)
  ![Register dark, issues-picked](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/register-dark-issues-picked.png?raw=true)
  ![Register light, inbox](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/register-light-inbox.png?raw=true)
  ![Register light, questions](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/register-light-questions.png?raw=true)
  ![Register light, batch](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/register-light-batch.png?raw=true)
  ![Register light, issues-picked](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/register-light-issues-picked.png?raw=true)
  ![Desk dark, inbox](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/desk-dark-inbox.png?raw=true)
  ![Desk dark, questions](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/desk-dark-questions.png?raw=true)
  ![Desk dark, batch](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/desk-dark-batch.png?raw=true)
  ![Desk dark, issues-picked](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/desk-dark-issues-picked.png?raw=true)
  ![Desk light, inbox](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/desk-light-inbox.png?raw=true)
  ![Desk light, questions](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/desk-light-questions.png?raw=true)
  ![Desk light, batch](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/desk-light-batch.png?raw=true)
  ![Desk light, issues-picked](../blob/2ba419d9/agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/desk-light-issues-picked.png?raw=true)
