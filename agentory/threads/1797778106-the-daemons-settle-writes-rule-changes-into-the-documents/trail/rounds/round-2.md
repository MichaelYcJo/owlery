# Review round 2: 1797778106-the-daemons-settle-writes-rule-changes-into-the-documents

```aicd
target: 430748d38, fixes 7447630c6..430748d38
```

This verifying round read `7447630c6..430748d38`: the fix pass over round 1 (`0a9ea6fc4`, `423abce95`, `4e5c0301d`, `77f70cb94`, `2f6810403`, `91486217c`, `5561c0080`, and the close commit `72aa20dc1`) and the orchestrator's correction commit `430748d38`. It read them against #1633 and the code they cite, and then against the frame as its correction rows correct it. `<root>` below is the top of the branch's worktree, and `<plugin>` the root of the AgenticSeal plugin. The round ran no break in a clone, because the fix diff changes texts and the cases that pin them and touches no seam between modules. While the round ran, the orchestrator committed `647f3c035` on the branch, which closes the reopened row of `gaps.md` on phase 4's run on the real path. That commit follows the target and touches the work item's records alone, so this round reads it as a claim and does not review it.

Facts carried from earlier records and not re-established: where the settle's reads and decisions stand (`release-settle-judgment.ts`, `daemon-release-settle.ts`, `daemon-release-settle-judgment.ts`, `settle.ts#readSettledAt`), from round 1's coordinates; the outputs of `agentic red`, `agentic mutate` and the screenshot run quoted in round 1's close blocks, read as claims against the diff and the committed shot; and phase 4's runs on the real path, from `gaps.md`.

## Findings

### 1. The sentence under the settle's box says a session runs wherever a released work item holds a design or a memo that keeps it, and no session runs where Owlery keeps every released record

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/settings.ts:87-88`, `apps/desktop/test/view-settings.test.ts:87-88`, `docs/design.md:523`, `docs/design.ko.md:523`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/changelog.md:6`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/changelog.md:9`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/frame/plan.md:79`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/user-flow.md:12`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/screenshots/night-watch-dark-settings.png`, `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/screenshots/night-watch-light-settings.png`
evidence: read `apps/desktop/src/daemon/daemon-release-settle.ts:87-98`, `apps/desktop/src/daemon/release-settle-judgment.ts:61-63`, `apps/desktop/src/daemon/release-settle-judgment.ts:74-76`, `apps/desktop/src/daemon/release-settle.ts:83-85`, `apps/desktop/src/daemon/settle.ts:406-410`, `apps/desktop/src/daemon/daemon-release-close.ts:255-264`; executed `git grep -n -F "holds a design and the repository has policy documents" -- apps docs agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents`, `git grep -n -F "설계를 담고 저장소에 정책 문서가 있거나" -- docs agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents`, `git grep -n -F "hold a design while the policy root stands, or a memo that keeps its directory" -- agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents`
reopens: round-1#1
recurs: round-1#1
```

Why it matters: the close of round 1's finding 1 does not hold for its whole class. That finding said the sentence under the box states when the settler runs otherwise than the code does. The fix at `4e5c0301d` now states the conditions of `judgmentOwed` (`release-settle-judgment.ts:74-76`), but a session runs only where the settle is read first. `startSettle` returns at `daemon-release-settle.ts:98` where `judgmentRead` does not hold. `judgmentRead` (`release-settle-judgment.ts:61-63`) holds only where the tip holds a directory the close waits for (`settleRead`, `release-settle.ts:83-85`) or a memo that reads `old form` or `no block`. A directory the close waits for is one that no row of `decisions.md` and no reason of `gaps.md` keeps (`settle.ts:409`).

So take a release whose every directory Owlery keeps, for example each by an open row of its closing memo, and none of whose memos is in the earlier form or lacks its blocks. In that release no settle is read and no session starts. The close goes on, since it waits for no directory (`daemon-release-close.ts:264`). The released designs' rule changes stay unwritten. *Scope* *Out* of `frame/design.md` names this case: "A release whose every directory an open row keeps. It starts no settle, as before this work". A1 states both conditions as well. The sentence says the opposite to the person who ticks the box: "where a released work item holds a design and the repository has policy documents, or holds a closing memo that keeps its directory, an agent's session first writes the released rule changes into the policy documents and decides the open rows". That person then believes the policy documents carry the release's rule changes, and nothing tells them otherwise. In this repository's practice the case is not rare. A release of one work item whose memo keeps a row of `a later act` open at its merge is such a release.

The correction row of `430748d38` at `frame/plan.md:79` carries the same gap. It states "The session runs where a released work item holds a design and the repository has policy documents, or holds a closing memo that keeps its directory, as `release-settle-judgment.ts#judgmentOwed` reads". A14, the frame's *User flow* paragraph and the `to`s on `docs/design.md` and `docs/design.ko.md` are read through that row. The build followed the row, so these grounds name it, and the orchestrator owes a correction row for it.

The case's callback at `view-settings.test.ts:87-88` is the function this finding and round 1's finding 1 share, hence the `recurs:` line. The searches on `evidence:` printed `settings.ts:87` and `:88`, `view-settings.test.ts:87` and `:88`, `docs/design.md:523`, `docs/design.ko.md:523`, `changelog.md:6` and `:9`, `frame/design.md:80`, `:87`, `:195` and `:200`, `frame/plan.md:79`, `user-flow.md:12`, and round 1's own close block. A search on these words is a sample, since another statement of the same fact in other words escapes it. `frame/plan.md` *Operational impact* states the trigger in other words ("a release whose records hold a design or a memo to decide now starts one agent's session").

The snippet keeps the sentence as it stands and adds the case where nothing runs. It covers `settings.ts:87-88` and the literal at `view-settings.test.ts:88`. The fix pass also owes:

- the same clause in `docs/design.md:523`, and in `docs/design.ko.md:523` as "그리고 Owlery가 릴리스된 작업 기록을 모두 남기고, 이전 형식이거나 블록이 없는 닫는 메모가 없으면 세션도 PR도 열리지 않아 릴리스된 규칙 변경이 쓰이지 않는다는 것";
- the bullets at `changelog.md:6` and `:9`;
- the `box` node at `user-flow.md:12`;
- the two settings shots, through the screenshot run;
- the orchestrator's correction row for the row at `frame/plan.md:79`, which covers A14 (`frame/design.md:80`), the *User flow* paragraph (`:87`), the `to`s at `:195` and `:200`, and *Operational impact*. The fix pass names that row.

```ts
/** What the settings dialog says under the box "Settle a release once its work has merged" (H1 of #239, A14 of #1633): that the person merges the settle's pull request, or Owlery where the person gave Owlery the release's merge in "Open a release…" (#1107, `daemon/daemon-release-settle.ts#mergeSettle`); that where a released work item holds a design and the repository has policy documents, or holds a closing memo that keeps its directory, an agent's session first writes the rule changes and decides the open rows (`daemon/release-settle-judgment.ts#judgmentOwed`), spends the person's usage, and leaves the pull request to the person's merge where it changed a policy document or a memo (`daemon/release-settle.ts#settleStep`, `settleSays.judged`), a session that changed neither leaving the settle to the removal alone (A11 of #1633); and that where Owlery keeps every released work record and no closing memo reads `old form` or `no block`, no settle is read, so no session runs and no pull request opens (`daemon/release-settle-judgment.ts#judgmentRead`, *Scope* *Out* of #1633). */
export const SETTLES_SAYS = 'Once every work item of a release opened in "Open a release…" has merged, Owlery removes the released work records it does not keep in a commit on a branch of its own and opens its pull request into the release branch, which you merge, or Owlery merges where you gave Owlery the release\'s merge; where a released work item holds a design and the repository has policy documents, or holds a closing memo that keeps its directory, an agent\'s session first writes the released rule changes into the policy documents and decides the open rows, which spends your usage, and where that session changed a policy document or a memo, you merge that pull request yourself. Where Owlery keeps every released work record and no closing memo is in an earlier form or lacks its blocks, no session runs and no pull request opens, so the released rule changes stay unwritten.';
```

The case at `view-settings.test.ts:88` takes the same literal, and its title at `:87` adds "and that no session runs where Owlery keeps every released record". The case is shown red against the sentence at `430748d38`.

## Confirmations

```aicd
confirms: round-1#2
```
What holds: step 3 of `apps/desktop/role-bundle/agents/settler.md:106-111` now says that a memo named `old form` or `no block` and left in no form the reader reads as rows or as `none` stops the settle, and that a memo named `unread` that still does not read stops nothing. That is what the code does. `memosLeftUnread` (`release-settle-judgment.ts:147-150`) keeps only directories that `rewrites` holds, and `REWRITTEN` (`:47`) is unchanged. A session that changed nothing reads its memos at the tip again (`daemon-release-settle-judgment.ts:182-184`), so an `old form` memo left as it was stops the settle there too. The new sentence's "where one opens" holds: a judgment that made no commit and whose removal takes out no directory reaches `settleStep`'s `keeps` branch (`release-settle.ts:145`), and no pull request opens. `memoKeeps` gives an `unread` memo one reason for each problem (`closing-memo.ts:104-105`), which is what the pull request names. The class of the fix: the statements of this fact that the answer lists (the definition, `changelog.md`'s bullet "A judgment that does not finish pushes nothing.", and the reopened row of `gaps.md`) each state the two readings. The places the answer leaves standing are `docs/architecture.md:534` and the docstrings at `daemon-release-settle-judgment.ts:155` and `release-settle-judgment.ts:4`, and each cites or names the memo the settler was to rewrite without naming `unread`. `role-bundle-settle.test.ts:46-47` pins both sentences on the whitespace-flattened definition (`flat`, `:22`). The `seen red` claims in the close are read as claims, and the `toContain` on each literal can fail where the sentence is removed (read).

```aicd
confirms: round-1#3
```
What holds: row 11 of `docs/aicd.md:33` and `docs/aicd.ko.md:33` now holds the pointer with the link to *Code runs the order, the orchestrator judges* and its Korean edition. The `to`s at `frame/design.md:175` and `:180` say the same since `430748d38`. `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root> --worktree` no longer prints the notices round 1 quoted at `frame/design.md:144` and `:175`, and prints no notice at any line of `frame/design.md` (executed).

What matched: whether the change does what #1633 asks, where the fix diff reaches it. The fixes change the settler's definition that the settle's session reads, and the words a person reads under the box and in the documents. They change no step of the settle. The settler's definition now agrees with the code on what stops the settle, so a settler acting on it no longer has reason to cut rows to make a memo read (read, `settler.md:98-111`). Finding 1 is the part of the words under the box that still differs from the code.

What matched: whether what worked before still works. The fix diff changes `SETTLES_SAYS` and `settler.md`, and the two cases that pin them, `view-settings.test.ts:87-88` and `role-bundle-settle.test.ts:38-53`. It changes no function and no wiring. The settings shots at `77f70cb94` show the sentence of `settings.ts:88` as it stands at the target (read, `screenshots/night-watch-light-settings.png`).

What matched: whether the tests protect the change. The fix diff touches no seam between modules. It changes a constant the settings dialog already rendered and a text the role bundle already loaded, so it owes no break, and none was run. Each changed text is pinned by a case with the exact literal (`toBe` at `view-settings.test.ts:88`, `toContain` at `role-bundle-settle.test.ts:46-47`) (read).

What matched: `user-flow.md` against the code at the target, apart from the nit below and the `box` node, which finding 1 names. The other nodes were read against code, as follows. The `read` node is `judgmentRead` with `workMerged` (`release-settle-judgment.ts:61-63`, `release-settle.ts:83-91`). The `owed` node is `judgmentOwed` and the `judge` flag (`daemon-release-settle.ts:109`). The `ends` branches are `SettleJudgments.run` (`daemon-release-settle-judgment.ts:163-185`). A session that changed nothing with an `old form` memo left goes to `unread`, as `memosLeftUnread(tip, tip)` gives, and one that changed nothing else goes to the removal alone (A11). `judgedSays` is `openSettle`'s choice between `settleSays.waits` and `settleSays.judged` (`daemon-release-settle.ts:177-178`), and `keeps` is `settleStep`'s branch at `release-settle.ts:145` (read).

One subject: `apps/desktop/test/role-bundle-texts.test.ts` is named by `node scripts/file-sizes-notice.mjs --grew origin/release/next` at 824 lines, and this range does not change it, so round 1's judgment holds: it still holds the cases of the role bundle's texts, one subject (executed, read).

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at `430748d38` are the lines round 1 judged (executed). This range changed one of their cases. `paired bodies 12 tokens` names `view-settings.test.ts:87` among five cases. The case still stands: its title and its literal changed, and it still pins its own constant with one `toBe`, so it shares a shape and no fact with the other four. For each other line, `gated role-session-settle.test.ts:69`, `paired titles stage-models.test.ts:68 / stage-ranges.test.ts:102` and the three `unreached export release-settle-world.ts` lines, this range changed neither the case nor the file, and round 1's judgment holds.

## Nits

| What differs | Location |
|---|---|
| The `owed` node leads to `working` on "yes". Where another pull request is open into the release branch, `settleStep` does nothing before it judges (`release-settle.ts:139`), and A1 names that condition, so no session starts there. The flow draws no such branch | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/user-flow.md:22` |
| The row of #1633 and #1673 still says #1673 has the settle's commit move the version and that #1633 merges first for it. The correction row of `430748d38` gives that move to #1698, which stands in `backlog: later`, and leaves this row as it was | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/frame/plan.md:60` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole desktop suite, the repository-wide lint and the typecheck at the work item's head. The suite stays `unverified` until that run | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/gaps.md` *Not verified* | the orchestrator, by the broad run |
| Whether GitHub takes a pull request body up to `BODY_LIMIT`, the bound `judgedBody` cuts the settler's account to (G11), carried from round 1 | `apps/desktop/src/daemon/release-settle-judgment.ts` `judgedBody` | the orchestrator, at the first settle the daemon opens on GitHub |
| Phase 4's run on the real path again, after the fix pass changed the settler's definition. Its row is open at the target, and `647f3c035`, after the target, closes it on a run at `430748d38`. This round neither ran it nor reviewed that commit | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/gaps.md` | the orchestrator; the inspector reads the close |

## Probes

| Command | Result |
|---|---|
