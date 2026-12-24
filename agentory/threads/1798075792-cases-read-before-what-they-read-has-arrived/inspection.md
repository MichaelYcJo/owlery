# Inspection: 1798075792-cases-read-before-what-they-read-has-arrived

Each command ran in `apps/desktop` of a clone at `00a13cf99`, and the clone is deleted. "Before" is the file as `52b3ac93b` holds it.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of #1788 and #1008's watch fail with the daemon as it stood | `trail/phases/phase-1.md` *What this phase found* | `node scripts/test-in-electron.mjs test/daemon-resume.test.ts test/daemon-pull-request-chain-run.test.ts test/conversation-start.test.ts`, at HEAD, and with `-t "1788\|1008"` and `src` as before | holds: passed at HEAD, and the three cases failed with the old source, each on the behaviour it names |
| A8, unchanged, is repaired by the condition on the watch's wait | `trail/phases/phase-1.md` *What this phase found*, S3 | `node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts -t "takes back, at the next"`, with the cut chain's start held 1.5 s, each run's start held 4 s, and the first read after the client's hello held until the chain ran | holds: passed, and with `!this.chains.has(item.id)` taken out timed out after 30000 ms waiting for the push |
| The seven cases of the read of git fail before the change and pass after it | `trail/phases/phase-2.md`, the rows F1 | the seven files, with `readyWaitMs` 0 and each read of the branches held 700 ms, a pause of 2 s after the count of `daemon-unsaved-edits.test.ts` and one of 1.5 s after the clear of `daemon-work-items-archive-panes.test.ts` | holds: the seven failed before and passed after. One other case, "carries only the fields the protocol names", failed in both runs, since the hold slows every later read of git too |
| H4's three rows and the case of one gate at a time fail before and pass after | `trail/phases/phase-2.md`, the row F4 | `node scripts/test-in-electron.mjs test/chain-gate-closed.test.ts test/chain-gate.test.ts`, with each message to a client sent 400 ms late | holds: 4 failed before, 29 of 29 passed after |
| K4 fails before and passes after | `trail/phases/phase-2.md`, the row F5 | `node scripts/test-in-electron.mjs test/keyboard-place.test.ts`, with the read of the drafts held 1 s | holds: `expected 3 to be 2` before, 14 of 14 passed after |
| Owlery refuses a press of the resume while the work item's repository is removed | `changelog.md:10` | a probe with two panes, the shell's ending 2 s after its signal: `removeRepository` that keeps the work items, then `resume` of the ended pane that the lists offered | does not hold: the resume was answered `done` and the agent started again with `--resume`. The removal was then refused with "A session did not end in time, so nothing was removed. Try again." |
| A read at a run's end calls `gh` once | `changelog.md:8` | the case "scenario 9" of `chain-pull-request.test.ts`, with a pull request that lists no check and whose merge the person gave to Owlery, and the calls of the stand-in for `gh` printed | does not hold there: each read of the watch made two calls, `pr view` and `repo view` |
| The units of `## Removes` are gone | `frame/design.md` *Removes* | `git grep -n "STORED_READ\|HANDED_READ\|before it answers its first hello" -- . ':!agentory'` | holds: it printed nothing |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1788: the cause is named, and the case waits for the state the archive reaches, or the daemon offers no resume before it lists the archive | `apps/desktop/src/daemon/conversation-start.ts:86`, `apps/desktop/src/daemon/daemon-archive.ts:295` | holds: the offer reads an archive under way as archived, and a refused archive sends the lists again |
| #1788: the case passes on the hosted runner in the run of `unit` that holds it | `gaps.md` *Not verified* | open until the hosted job runs, which the orchestrator reads |
| #1847: a probe shows what the null came from, and the case waits for the lists that carry the count | `apps/desktop/test/daemon-work-items.test.ts:159`, `apps/desktop/test/daemon-run.ts#listsRead` | holds |
| #1008: each clear is named as safe with its reason, or as fixed | `frame/grounding.md` *The clears*, against `git grep -c 'messages.length = 0' -- apps/desktop/test` | holds: the sort's count for each file is the command's |
| #1008: each fixed case is shown red with `readyWaitMs` 0 before the fix and passes after it | the row of the seven cases above | holds |
| #1008, its comments: A8, H4 and K4 | `apps/desktop/src/daemon/daemon-pull-request.ts:535`, `apps/desktop/test/chain-gate-closed.test.ts:72`, `apps/desktop/test/keyboard-place.test.ts:326` | holds, by the rows above |
| The watch reads in no loop | `apps/desktop/src/daemon/daemon-pull-request.ts#scheduleWatch`, `apps/desktop/src/daemon/daemon-bring-up.ts#onTip` | holds: no turn reads a work item whose chain runs, the read at a run's end sets a wait, and the bring-up starts no second chain at the same head and commit of the base |
| The changed sentences of `docs/`, both editions | `apps/desktop/src/daemon/daemon-chain-run.ts:483`, `apps/desktop/src/daemon/daemon-clients.ts#greet`, `apps/desktop/src/daemon/conversation-start.ts:86` | holds |
| The comments the change adds or rewrites | the diff of `apps/desktop` | does not hold in one: `apps/desktop/test/daemon-run.ts:455` says the ids of `listsRead` stand above the ids the cases give, and `apps/desktop/test/carry-dialog.test.ts` gives 1_000_000 and 1_000_001 |
| `changelog.md` against HEAD | `apps/desktop/src/daemon/daemon-repositories.ts:196`, `apps/desktop/src/daemon/daemon-pull-request.ts:527`, `apps/desktop/src/daemon/daemon-pull-request.ts:696` | does not hold in lines 6, 8 and 10 |
| The broad gate | `trail/gate.md` | holds: a passed run at `00a13cf99`, which names no file as failing |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` *Scope*, Out, item 1: "The daemon refuses that resume too" | It refuses one during a delete. During a removal that keeps the work items it can carry one out, as the probe above shows. #1952 states the same, so its text wants this too |
| `pr.md`: "it calls the person's `gh` once more than before" | The same as line 8 of `changelog.md`: a read of a pull request whose merge Owlery owes is more than one call |

```aicd
target: 00a13cf997c62a9cd5a9573a007fb320f1a0c022 against 52b3ac93bcef85448395be922e2c0d52cb6a0801
Verdict: withheld reason: three sentences of changelog.md and one comment do not hold at HEAD. (1) changelog.md:10 says Owlery refuses the press of a resume while a repository is removed; `daemon-repositories.ts:196` ends the panes of a removal that keeps the work items without holding them as deleting, and a probe had the resume carried out and the removal refused. A sentence that holds ends at "for a moment", with "and Owlery refuses the press" left out. (2) changelog.md:8 says `gh` is called once more; a read of a pull request whose merge Owlery owes makes at least two calls, `daemon-pull-request.ts:696`. A sentence that holds: "Where Owlery reads the pull request again as a run ends, it makes one more read through the person's `gh` than before." (3) changelog.md:6 gives 30 seconds "while the checks run or GitHub does not hold the pushed commit yet, and five minutes otherwise"; `daemon-pull-request.ts:527` waits 30 seconds wherever GitHub's head is another commit than the one Owlery pushed, a person's later push among them. Words that hold: "30 seconds while the checks run or GitHub's head is not the commit Owlery pushed". (4) `apps/desktop/test/daemon-run.ts:455` says "above the ids the cases give their own requests"; `carry-dialog.test.ts` gives 1_000_000. Words that hold: "above the ids given by the cases of the files that use it"
```

## The second audit, at `1ee463634`

It reads the four reasons above, the commits since `00a13cf99`, the whole of `changelog.md` and the gate's record. No case changed and no file under `apps/desktop/src` or `docs/`, so no case was run again.

| Reason or claim | Read against | Result |
|---|---|---|
| (1) The press of a resume during a removal | `changelog.md:10`, `apps/desktop/src/daemon/daemon-repositories.ts:196` | holds: the sentence claims the offer alone. The title no longer says that Owlery offers no resume it would refuse |
| (2) The read at a run's end | `changelog.md:8`, `apps/desktop/src/daemon/daemon-pull-request.ts:696` | holds: it counts a read and not a call |
| (3) The wait of 30 seconds | `changelog.md:6`, `apps/desktop/src/daemon/daemon-pull-request.ts:527` | holds |
| (4) The ids of `listsRead` | `apps/desktop/test/daemon-run.ts:455`; `git grep -c "listsRead\|withStoredWorkItems\|handedOver" -- apps/desktop/test/carry-dialog.test.ts` | holds: the file that gives the higher ids uses none of them |
| Every other sentence of `changelog.md` | `apps/desktop/src/daemon/conversation-start.ts:86`, `apps/desktop/src/daemon/daemon-archive.ts#archiveWorkItem`, `apps/desktop/src/daemon/daemon-pull-request.ts#readPullRequest`, `apps/desktop/src/daemon/daemon-chain-run.ts:483` | holds |
| The commit outside the records, which no round read | `git diff 00a13cf99..1ee463634 -- apps docs` | holds: it changes one comment, and `chain_check.py --inspecting` names no close to confirm |
| The broad gate | `trail/gate.md` | holds: a passed run at `1ee463634`, which names no file as failing |

Both rows of *Notes* above are answered in `frame/design.md` and `pr.md`. One note is new:

| Record | What HEAD or the issue gives |
|---|---|
| `pr.md`: "A probe that delays one read or one message at a time showed what produces each failure" | The probe of A8 delayed the start of a chain's run (`frame/grounding.md` F3), which is neither. Words that hold: "Probes that delay one step at a time showed what produces each failure" |

```aicd
target: 1ee463634ee5d8fa57c023980dd0cdb51f875875 against 52b3ac93bcef85448395be922e2c0d52cb6a0801
Verdict: cleared
```
