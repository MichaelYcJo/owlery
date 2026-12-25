# Review round 4: 1798157577-parallel-work-does-not-fill-the-disk

```aicd
target: ccfedf554, fixes ad3cbab3b..ccfedf554
```

## Findings

### 1. Both editions say that each held session may clone the repository, and the orchestrator's sessions, which the disk holds too, cannot

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:803`, `docs/architecture.ko.md:803`, `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/frame/design.md:110`, `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/frame/design.md:145`
evidence: executed `git grep -n -F -e 'each may clone the repository' -e '세션마다 저장소를 복제할 수 있기'`; read `docs/architecture.md:150`, `apps/desktop/src/daemon/role-grants.ts:53`, `apps/desktop/src/daemon/daemon-role-sessions.ts:673`
regression: round-3
```

The unit is the last sentence of the rule on the hold, which `6da304996` rewrote. The frame holds every headless session, a judgment for a release among them (*Scope* item 4, D1 and D11). The fix gave as the reason for that hold a property that one of those roles lacks, so the defect came from the fix's wording and not from the frame's choice.

Why it matters: `apps/desktop/src/daemon/role-grants.ts#GRANTS` gives "orchestrator at judgment" `commands: "nowhere"`, and `commandPlaces` then makes no scratch folder and refuses the worktree and the git folder. The same document says so in *Agent adapters*: "The orchestrator's commands are given no place and are refused the same two folders". `RoleSessionsSubject.beginHeadless` asks the disk for every role, so the ask for a release's number, the judgment of that number and a ruling are held and clone nothing. A reader of the sentence learns something false of those sessions, and two sentences of one document disagree. The hold itself is as the frame decides, and the fix changes no code.

The search printed the four places in `location:`, and the text below covers each. A statement of the fact in other words would escape that search; none was met in the files this round read.

```text
docs/architecture.md, and the `to:` of the frame's `add` for it:
  It is on sessions because each may clone the repository.
becomes
  It is on sessions because each whose commands have a scratch folder may clone the repository there.

docs/architecture.ko.md, and the `to:` of the frame's `add` for it:
  세션을 붙드는 것은 세션마다 저장소를 복제할 수 있기 때문입니다.
becomes
  세션을 붙드는 것은 명령이 쓸 작업 폴더를 받는 세션이 그 폴더에 저장소를 복제할 수 있기 때문입니다.
```

```aicd
verdict: fixed 151b94f56
answer: Both editions and the frame's two `to:` texts say that sessions are held because each whose commands have a scratch folder may clone the repository there, the words the finding gives.
```

### 2. The comment on the screenshot run's views gives the new view the Claude Code pane of the view after it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots.ts:12`
evidence: executed `git show --word-diff 6da304996 -- apps/desktop/test/screenshots.ts`; read `apps/desktop/test/screenshots.ts:13`, `apps/desktop/test/screenshots-held.ts:37`, `apps/desktop/test/screenshots-views.ts:485`
regression: round-3
```

The unit is the comment over `VIEWS`, which `6da304996` changed to name the view `disk-held`. The frame says nothing of the comment, and the defect came from where the fix put the clause.

Why it matters: before the fix, "the view of the work item whose chain's stage waits for the machine, whose Claude Code pane an earlier daemon ran and whose agent was working when it ended" described the view `resume`. The new clause stands between those two halves. So the comment now says that the view that waits for disk space shows the offer to resume the pane, and that a view with the machine's wait alone comes before it. `VIEWS` draws `disk-held` and then `resume`, the first shows the foot on disk space, and the second brings the Claude Code pane in front. The comment says that it lists the views in the order the run draws them. Whoever opens a shot by it looks for the wrong thing in both.

```text
in the comment over VIEWS:
  the view of the work item whose chain's stage waits for the machine, the view of the work item whose chain's stage waits for disk space, whose Claude Code pane an earlier daemon ran
becomes
  the view of the work item whose chain's stage waits for disk space, the view of the work item whose chain's stage waits for the machine, whose Claude Code pane an earlier daemon ran
```

```aicd
verdict: fixed 151b94f56
answer: The clause of the view `disk-held` stands before the one of the machine's wait, whose words on the Claude Code pane follow it again, as the finding gives it.
```

## Confirmations

Round 3 raised no finding, so no close of it is answered here.

What matched: the reason `inspection.md` withheld on is gone. In both editions the list of the limits proposed from the machine holds the agents, the worktrees, the panes and the heavy commands again, and `apps/desktop/src/shared/machine.ts` works each of those out from the memory, the cores or the free disk. The disk kept free is a sentence of its own after the one on release 0.0.4, so it falls under neither that sentence nor the one on the proposals. Its default is `DISK_KEPT_FREE_DEFAULT`, 10 decimal gigabytes with nothing read of the machine, and the Machine dialog shows and sets it. The two editions say one thing.

What matched: the comment of `apps/desktop/src/daemon/scratch-folders.ts#ScratchFolders.look` names each party that asks for the look: the daemon's start (`daemon.ts`), the end of each headless session (`daemon-role-sessions.ts#dropScratch`) and the timer's read while the disk holds a session back (`daemon-machine.ts#readHeldDisk`).

What matched: the frame's `## Rule changes` parse with the merged check's reader, with no error and nothing named as unread. Each `to:` stands once in its document at the target, and each `from:` once in the merged base.

What matched: the two merges of the range, `ea4a844e7` and `ccfedf554`, equal what git makes of their parents. The merge `ccfedf554` meets this work in `docs/architecture.md`, `docs/architecture.ko.md` and `apps/desktop/test/role-bundle-frame.test.ts`, in other paragraphs and other cases. The role bundle's texts it brought in give no command for a clone, so `git clone --shared` stands alone there. The stricter check it brought in accepts this work's records: the row on the title's prefix stands in `frame/plan.md`, and `gaps.md` reads whole.

What matched: the fix diff touches no seam. It changes two documents, the frame, one comment of a module and one comment of a test's module, so no break is owed.

One subject: `apps/desktop/test/role-session.test.ts` it holds what a role session is given and may do, and the three lines this work adds say what its clone holds.

The lines of `case-candidates.mjs` are those round 3 judged, no case changed since, and each stands:

- `gated`, `apps/desktop/test/role-session.test.ts:744`: the runs of row 2 of `gaps.md` take it.
- `paired`, `apps/desktop/test/machine.test.ts:306` with `:326` and with `:316`: each holds another key of `limits.json`.
- `paired`, `apps/desktop/test/machine.test.ts:186` with `apps/desktop/test/names.test.ts:37`: a sentence and a random draw, alike in length alone.
- `paired`, `apps/desktop/test/machine.test.ts:374` with the cases of the accounts, the budgets, the line comments and the measures: each holds another store without a run folder.
- `paired`, `apps/desktop/test/daemon-release-number.test.ts:107` with `apps/desktop/test/daemon-release-settle-judgment.test.ts:342`: each holds another caller's hand-over of its release.
- `unasserted`, `apps/desktop/test/machine-dialog.test.ts:559`: its waits compare the texts and throw where one does not come.
- `unreached`, `VIEWS` in `apps/desktop/test/screenshots.ts:13`: it is no case, and the same file reads it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the merged tree | `agentory/threads/1798157577-parallel-work-does-not-fill-the-disk/gaps.md` *Not verified*, items 1, 3 and 4 | the broad run |

## Probes

| Command | Result |
|---|---|
| `git merge-tree --write-tree` on the parents of `ccfedf554` and of `ea4a844e7` | the tree of each merge as committed, with no conflict |
| `test_tmp_rules.py`: `rule_changes.parse` of the target's `pr-check/` on `frame/design.md`, then a count of each `to:` at the target and of each `from:` at `21c89107b` | no error, nothing unread, each count 1 |
| `test_tmp_plan.py`: `first_part.prefix_row` on `frame/plan.md` and `first_part.open_rows` on `gaps.md` | the row is found; no open row but the broad run's, and nothing unread |
| `chain_check.py --baseline <the merged base> --root <a clone at the target> --inspecting`, the target's own copy | exit 0; it names the gate, the inspection and this round as owed |
