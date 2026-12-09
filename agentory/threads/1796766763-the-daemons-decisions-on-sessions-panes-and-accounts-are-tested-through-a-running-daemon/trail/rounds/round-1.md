# Review round 1: 1796766763-the-daemons-decisions-on-sessions-panes-and-accounts-are-tested-through-a-running-daemon

```iadd
target: 348b88ea against origin/release/v0.6.0
```

The round read the branch against `origin/release/v0.6.0` at `044d29ff`, the merge base. It read the five subjects' methods arm by arm against the base, the six decision modules and their `logic` cases, every daemon case the diff changes, the frame, the three phase records, `gaps.md` and `changelog.md`. It ran the changed and pinning test files, a sample of the order mutants at HEAD, one handing mutant at HEAD and at the base, and the settle's draft of `## Rule changes` in a clone. This is the first round, so nothing is carried from an earlier one. Carried rather than re-established: the eight orders G3 finds unpinned at the base (R3, R4, B3, P3, A1, A3, A4, S2), which #1074 holds, and the orders R2, B2, B5, B6, C2 and S1, whose mutants the phase records ran and this round did not.

## Findings

### 1. A resume hands its check the kinds of pane, and no case fails where it hands kinds that all start again; the cut took out the one daemon read of that handing

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/daemon-resume.test.ts:359-376`, `apps/desktop/src/daemon/daemon-resume.ts:203`, `agentory/threads/1796766763-the-daemons-decisions-on-sessions-panes-and-accounts-are-tested-through-a-running-daemon/frame/design.md:53`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-resume.ts --replace 'this.resuming, this.options.paneKinds);' 'this.resuming, this.options.paneKinds.map((k) => ({ ...k, resumes: true })));' --tests "node scripts/test-in-electron.mjs test/daemon-resume.test.ts test/daemon-conversations.test.ts test/daemon-conversations-no-pane.test.ts --bail=1"` at `348b88ea` (SURVIVED); executed the base form at `044d29ff` through a scratch index, `--replace '!this.resumes(info.kind)) throw' '!this.options.paneKinds.map((k) => ({ ...k, resumes: true })).some((offered) => offered.kind === info.kind && offered.resumes === true)) throw'` over the same files (red at `daemon-resume.test.ts:376`); read `apps/desktop/src/daemon/daemon-resume.ts:203`, `apps/desktop/test/daemon-resume.test.ts:359-376`
```

Why it matters: `frame/design.md` *Scope* item 5 promises that "A case that is moved or cut leaves no wiring it read without a daemon case". The work item's method for keeping it was to mutate each handing at the base and at the commit, and to bring a daemon case back wherever the base killed a mutant that the cut let survive.

`ResumeSubject.resume` now hands `conversation-start.ts#resumeAsked` the daemon's kinds of pane (`daemon-resume.ts:203`). The check "A pane of this kind does not start again on its conversation" reads them. At the base, a mutant that gives every kind `resumes` in that check went red. The red line was the shell's resume, request 7 of "refuses a resume of a pane the daemon does not list, one whose process runs, a shell, …". The daemon answered `done`: it resumed a shell pane on the conversation its events named. Phase 1 cut that request (`daemon-resume.test.ts:359-376` at the target). At `348b88ea`, the same mutant of the handing survives over the three files the phase ran its resume mutants over. So the daemon could start a shell again on a conversation, and no case would fail.

Phase 1 claims that "Each handing of the three subjects was mutated, one argument at a time", and names three handings that survived (`trail/phases/phase-1.md:72`). H1's `Wiring` cell for this case names the id, the pane and the set of waits the resume hands `resumeAsked` (`trail/phases/phase-1.md:41`). It does not name the kinds, and the kinds' survivor is not among the four the record names. The G5 row (`frame/design.md:53`) calls the shell's refusal a call, and keeps only the record not written for a shell and the refusal of pane 999. Its last column is the sentence the fix makes untrue.

The kinds `offerOf` and `note` are handed are still read by the case: the shell offers no resume, and `recordsIn(at.runDir)` stays empty. The kinds `changeAccount` hands `changeAsked` were mutated by the phase, and went red.

The fix brings the shell's resume back into the case, as it stood at the base, and names it in the title. The same fix owes the G5 row's last column and H1's row for the case. A search for the case's title (`git grep -n -F "refuses a resume of a pane the daemon does not" -- agentory/threads/1796766763-*`) printed `frame/design.md:53` and `trail/phases/phase-1.md:41`. That search is a sample, since a statement of the same fact in other words escapes it.

```ts
  it("refuses a resume of a pane the daemon does not list and of a shell, offers none on an ended pane whose agent named no conversation or on a shell, and gives a shell pane no record (S9)", async () => {
    // … unchanged down to the shell's end …
    expect((await until(c, shell.id, (session) => !session.alive)).resume).toBeUndefined();
    // The one daemon read of the kinds the resume hands its check (`conversation-start.ts#resumeAsked`).
    c.send({ type: "resume", requestId: 7, id: shell.id });
    expect(await answer(c, 7)).toEqual({ type: "error", requestId: 7, message: "A pane of this kind does not start again on its conversation. Open a new pane." });
    expect(recordsIn(at.runDir)).toEqual([]);
  });
```

```md
| `daemon-resume.test.ts` "refuses a resume of a pane the daemon does not" | 1 | cut | The refusals of a pane not listed, a running one and one that named no conversation, and which panes get a record, are calls. | The record not written for a shell, read from the run folder, the refusal of pane 999 answered with nothing started, and the shell's refusal, which is the one daemon read of the kinds the resume hands `resumeAsked`: the part that stays. |
```

```iadd
verdict: fixed a5c7b51a
answer: `a5c7b51a` brings the shell's resume, request 7, back into "refuses a resume of a pane the daemon does not list and of a shell" as the paste-ready fix gives it, and names it in the title; before the commit, `agentic mutate apps/desktop/src/daemon/daemon-resume.ts --replace 'this.resuming, this.options.paneKinds);' 'this.resuming, this.options.paneKinds.map((k) => ({ ...k, resumes: true })));' --tests "node scripts/test-in-electron.mjs test/daemon-resume.test.ts --bail=1"` went red at `daemon-resume.test.ts:378`, where the daemon answered `{ type: 'done', requestId: 7 }` (executed). The class, every place the resume and the bring-in hand `conversation-start.ts` the kinds of pane (`startsAgain` in `restore`, `recordKept` in `note`, `resumeOffer` in `offerOf`, `resumeAsked` in `resume`, `bringInAsked` in `bringIn`), each given every kind with `resumes`, went red at `a5c7b51a` over `daemon-resume`, `daemon-conversations` and `daemon-conversations-no-pane` with `--bail=1`, 5 of 5, and no mutant survived (executed). The same commit corrects `trail/phases/phase-1.md`'s H1 row for the case and its claim that each handing was mutated, both false of their own commit, and `90bdfa4e` corrects `changelog.md`, which said each phase mutated the handings at its base and named four assertions that came back where the shell's resume makes five. At `a5c7b51a`, whose code `90bdfa4e` leaves as it stands, `daemon-resume.test.ts` alone passed 14 tests, its `OWLERY_TEST_SLOW=1` run passed 14, `pnpm run typecheck` exited 0 and `node apps/desktop/scripts/citations.mjs` exited 0 (executed); the broad gate is the orchestrator's.
```

## Confirmations

What matched: each arm of `ResumeSubject.resume` against the base (read, `apps/desktop/src/daemon/daemon-resume.ts:198-240`). `resumeAsked` throws the base's six refusals in the base's order before `resuming` is taken. After the take come `whyNoRun`, the store, the awaited branch with `gone()` before its throw, `furnish`, `keeps` with `gone()` before its throw, the live pane, the awaited listing, then the four checks of `checkAfterListing`. They stand in the base's order, and each read is a function called only where the check before it passed. `checkNoneRuns` keeps the listing's set of folders, its order, one awaited listing a folder, and the failed listing's sentence. The sentences equal the base's for both acts, since `NAMED` gives the two words the base passed in.

What matched: `ConversationsSubject.bringIn` against the base (read, `apps/desktop/src/daemon/daemon-conversations.ts:174-215`). `bringInAsked` keeps the base's four refusals and their order before `bringing` is taken. The account's choice calls `furnish` and `keeps` for each account until one keeps, as `find` did. The live pane, the listing and the checks after it keep the base's order. The added `account !== null` guard in `checkAfterListing` changes nothing for a bring-in, whose account is a number. `finally` releases the same text it took.

What matched: `PanesSubject.changeAccount`, `setPane`, `runSetup` and `deliverEvent` against the base (read, `apps/desktop/src/daemon/daemon-panes.ts:241-270`, `:301-320`, `:366`, `:409-440`). `changeAsked` reads the store only where the pane names a work item, as the base did. `checkSameConversations` reads the new account's conversations only where the old one names some. `replacing`, the kill, the bounded wait and the three refusals after the exit stand in the base's order, with `standsEnded` before the throw of an account removed. `tabAsked` gives the name `null` for `""`, white space and `null`, and `undefined` where the message names none, as the base's two clauses did. `runSetup` keeps both reads of `worktreeFor` around the copy. `Object.assign` writes the three state fields in the base's order.

What matched: `AccountsSubject.addAccount`, `removeAccount` and `runningUnder`, and `RoleSessionsSubject.startRoleSession`, `writableOf` and `commandsOf`, against the base (read, `apps/desktop/src/daemon/daemon-accounts.ts:203-245`, `:324-340`, `apps/desktop/src/daemon/daemon-role-sessions.ts:242-296`, `:321-332`). The removal now reads `runningUnder` once at each of its two checks, where the base read it a second time only to name what runs. That change does not change what the daemon does. `runningUnder` is synchronous, and it reads the live panes, the headless sessions, the refreshes and `RepositoryStore.workItem`, which finds in memory (`apps/desktop/src/daemon/repositories.ts:467`). Nothing runs between the base's two reads, so they gave the same list. `commandsOf` now reads the grant after its awaited read of git, where the base read it before. `grantOf` is a function of the role alone, so no answer changes. The scratch folder is still made only past the `nowhere` grant, and kept on the session.

What matched: each order whose pin a phase record claims, in a sample at `348b88ea` (executed, see *Probes*). R1, R5, R6 and the take into `resuming`, B1, B4 and the take into `bringing`, C1, C3, P1, P2 and A2 each went red. The feature handing of a role session's start went red at `daemon-role-sessions-grants.test.ts:117`. The take mutants removed the take, which is wider than R7's and B7's move past the listing. This is a probe of the claims and no proof.

What matched: the kept cases are not loosened (read, the diff of each test file against `044d29ff`). The diff changes no assertion of `daemon-conversations-no-pane.test.ts`, `daemon-panes-claude.test.ts`, `daemon-role-sessions-grants.test.ts`, `daemon-role-sessions-ledger.test.ts` or `daemon-made-accounts.test.ts` "refuses every request that names a folder whose first". It changes only the header comment of `daemon-panes-agent-state.test.ts`, and none of the five kept cases of `daemon-resume.test.ts`. In the cut bring-in case, requests 4 and 5 now read only that an error came back (`apps/desktop/test/daemon-conversations.test.ts:194-199`). The order pin `asked` equal to 0 stays. Request 10 still reads the live pane's sentence before the listing, and `conversation-start.test.ts` holds both sentences.

What matched: where each fact that left a daemon case stands (read). The running pane's, no conversation's and the shell's refusals of a resume stand in `apps/desktop/test/conversation-start.test.ts:114`, the shell's daemon read aside (finding 1). The moved change of a kind that declares no `resumes` stands in the `changeAsked` cases from `conversation-start.test.ts:334` and in `daemon-panes-claude.test.ts` "refuses with its reason, and ends nothing, a change of a shell". The bring-in's text that is no id, no kept folder and the live pane stand in the `bringInAsked`, `bringInAccount` and `checkNoLivePane` cases of the same file. The tab's four refusals stand in `apps/desktop/test/pane-tab.test.ts:39-57`. The run again's work item not listed and archived work item are `whyNothingStarts`'s, cased at `apps/desktop/test/work-item-start.test.ts:37-43`. The add's shapes stand in `apps/desktop/test/account-requests.test.ts:113`, and the removal's System default and id not kept at `:83-90`. The role start's sentences of each grant stand in `role-grants.test.ts`. Its account not kept stays a daemon read at `apps/desktop/test/daemon-accounts.test.ts:118`. Its gone folder is `whyNothingStarts`'s (`work-item-start.test.ts:50`), and the start's second read of `whyNoRun` refuses it with the same sentence where the first is taken out.

What matched: `## Rule changes` places after the merged items' operations (executed). `agentic settle --draft --released-at HEAD` in a clone at `348b88ea` printed `placed 236 of 236 operations in docs/`. The draft wrote each of the twelve `to` lines into `docs/architecture.md`, `docs/product.md` and their `.ko.md` editions, after #1020's, #1044's, #1052's, #1053's and #1043's operations in merge order.

What matched: `changelog.md`'s count of the sort, 1 moved, 8 cut and 11 kept of 20, against the three H1 tables (read).

The changed files stayed under the guide. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0." (executed), so no file takes a one-subject line.

A gap outside the findings, no defect: the comment at `apps/desktop/test/daemon-role-sessions.test.ts:495` cites `daemon-accounts.ts#AccountsSubject.accountSetting` as the call that holds an account not kept. The daemon read that holds it for a role session's start is `daemon-accounts.test.ts:118`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck at the target. This round's run of `pnpm run typecheck` was refused by the session's permission classifier, and the phase records' exit 0 is a claim. | `apps/desktop` | the orchestrator, at its broad gate |
| The 44 built-app files the listing names, and the whole suite | `gaps.md` *Not verified* | the orchestrator, at its broad gate |
| `node apps/desktop/scripts/citations.mjs` at the target. The same refused command held it, and the phase records' exit 0 is a claim. | the citations of moved units | the orchestrator, at its broad gate |
| The orders R2, B2, B5, B6, C2 and S1 at the target, whose mutants this round did not run | `frame/design.md` G3 | carried from the phase records; the next round where its diff touches them |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` over the six `logic` files and the 13 daemon files the diff changes or the orders read, in `apps/desktop` at `348b88ea` | exit 0, 19 files, 259 tests passed, at a 1-minute load of 6.01 |
| `agentic mutate src/daemon/daemon-resume.ts` with 5 pairs over `daemon-resume`, `daemon-conversations`, `daemon-conversations-no-pane`, `--bail=1` | `5 mutants, 4 red, 1 SURVIVED`: the kinds handed to `resumeAsked` all resuming survived. The take into `resuming` removed, R1, R5 and R6 went red. |
| `agentic mutate src/daemon/daemon-conversations.ts` with 3 pairs over the same files, `--bail=1` | `3 mutants, 3 red`: B1, the take into `bringing` removed, and B4 |
| `agentic mutate src/daemon/daemon-panes.ts` with 3 pairs over `daemon-panes-claude`, `daemon-inbox`, `daemon-panes-setup`, `--bail=1` | `3 mutants, 3 red`: C1, P1 as the name written before `tabAsked`, and P2 |
| `agentic mutate src/daemon/conversation-start.ts`, C3, over `daemon-panes-claude`, `--bail=1` | red at `daemon-panes-claude.test.ts:504` |
| `agentic mutate src/daemon/daemon-accounts.ts`, A2, over `daemon-made-accounts`, `daemon-accounts-panes`, `--bail=1` | red at `daemon-accounts-panes.test.ts:146` |
| `agentic mutate src/daemon/daemon-role-sessions.ts`, the adapter handed to `checkRoleStart` as one that declares `ROLE_FEATURES`, over `daemon-role-sessions-grants`, `daemon-role-sessions`, `--bail=1` | red at `daemon-role-sessions-grants.test.ts:117` |
| The kinds mutant's base form at `044d29ff`, run through a scratch index as contract rule 22 states, over `daemon-resume`, `daemon-conversations`, `daemon-conversations-no-pane`, `--bail=1` | red at `daemon-resume.test.ts:376`: the daemon answered `done` to a resume of a shell. `git status --porcelain` printed nothing before and after. |
| `agentic settle --draft --released-at HEAD` in a `git clone --no-local` at `348b88ea` under the round's scratch folder | `placed 236 of 236 operations in docs/` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | no file named |
