# Review round 3: 1797778106-the-daemons-settle-writes-rule-changes-into-the-documents

```aicd
target: 83b40a0bb, fixes 430748d38..83b40a0bb
```

This verifying round read `430748d38..83b40a0bb` against #1633 and against the code the range cites at the target. The range holds the fix pass over round 2: `409fe8174` (the sentence, its case, `docs/design.md:523`, `docs/design.ko.md:523` and `changelog.md`), `6b0959d9b` (`user-flow.md`), `05868eb14` (the two settings shots) and `913cc7d71` (the constant's comment). It also holds the close commit `c2e7a7bef` and the orchestrator's correction commit `83b40a0bb`. Two more commits touch the work item's records alone: `647f3c035`, which closes the reopened row of phase 4's run on the real path, and `887ff1737`, which records round 2. `<root>` below is the top of the branch's worktree, `<plugin>` the root of the AgenticSeal plugin, and `<scratch>` this round's scratch directory.

Facts carried from earlier records and not re-established: where the settle's reads and decisions stand (`release-settle-judgment.ts`, `release-settle.ts`, `daemon-release-settle.ts`, `settle.ts#readSettledAt`), from rounds 1 and 2. This round opened those coordinates again at the target for the clause the fix added. The outputs of `agentic red` and of the screenshot run quoted in round 2's close are read as claims against the diff and the committed shot.

## Findings

The round has no finding.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the sentence under the box now states when no session runs, and it states it as the code decides it. `startSettle` returns before any session where the release's work has not merged or `judgmentRead` does not hold (`daemon-release-settle.ts:87`, `:98`). Once the release's work has merged, `judgmentRead` fails only where the close waits for no directory and no directory at the tip holds a memo that reads `old form` or `no block` (`release-settle-judgment.ts:61-63`, `release-settle.ts:83-85`, `REWRITTEN` at `release-settle-judgment.ts:47`). The close waits for no directory exactly where each released directory holds a row of `decisions.md` or a reason of `gaps.md` (`settle.ts:406-410`). A directory the reader cannot read holds neither, so the close waits for it and the settle is read, which agrees with the clause, since Owlery does not keep that directory. `no block` is the reading of a memo with no block of the form (`closing-memo.ts:88`), which the clause calls a memo that "lacks its blocks". The added sentence and the earlier clause on when a session runs can both name one release, a release with a single work item whose memo keeps its directory. The added sentence is the narrower case, and it says what happens there, so a person who reads both learns what the code does (read).

Both editions say the same. `SETTLES_SAYS` (`settings.ts:88`), the case's literal (`view-settings.test.ts:88`), `docs/design.md:523` and `docs/design.ko.md:523` each carry the clause, the Korean in the words round 2 proposed. The committed light shot draws the new sentence under the box (read, `screenshots/night-watch-light-settings.png`). The close's `answer:` holds. The unit of the `recurs:` line is a constant with no branch. Its one way in is `repository-dialogs.ts:104`, and `menu-dialogs.test.ts:259-269` holds that wiring as well as the screenshot run the answer names. The way where the box is not drawn is held by `view-settings.test.ts:73-77`. Round 2's three searches, run again at the target, print each statement the answer lists, each now carrying the clause, and the frame's statements the correction row of `83b40a0bb` covers (executed). A search on these words is a sample. `docs/architecture.md:534` states the trigger in other words: "A judgment is owed where the settle is read". It already agreed with the code before this range (read).

What matched: whether the change does what #1633 asks, where the fix diff reaches it. The fix diff changes what a person reads under the box and in `docs/design.md` and its Korean edition. It changes no step of the settle. The box no longer tells the person that the rule changes are written in a release where the daemon writes none (read, `settings.ts:88`).

What matched: whether what worked before still works. The range changes one constant, one case's title and literal, two document rows, two shots and records. It changes no function and no wiring (read, `git diff 430748d38..83b40a0bb -- apps docs`).

What matched: whether the tests protect the change. The fix diff touches no seam between modules, so it owes no break, and none was run. The changed text is pinned by an exact `toBe` at `view-settings.test.ts:88`, which fails wherever the sentence differs (read).

What matched: each `to` of `frame/design.md` *Rule changes* stands word for word in the document its `file:` names. That holds for all eighteen operations, the `to`s on `docs/design.md` and `docs/design.ko.md` that `83b40a0bb` rewrote among them (executed, the probe below).

What matched: the frame as `83b40a0bb` corrects it. The new correction row of `frame/plan.md` *Judgments of the run* opens with the correction row's words. It states that the session runs only where the settle is read and a judgment is owed, which `daemon-release-settle.ts:98` and `:109` bear out. A14, *User flow* and *Operational impact* now state the case where no settle is read, and the `changelog.md` bullets "Before the removal" and "The settings say it." state it too (read). `647f3c035` closes the reopened row of `gaps.md` on a run at `430748d38`. After that commit the range changes neither `settler.md` nor any daemon file, so the run still covers what the row reopened for (read, `git diff --stat 430748d38..83b40a0bb`). The range's diff of `gaps.md` closes that row in place and removes no row (read).

One subject: `apps/desktop/test/role-bundle-texts.test.ts` is named by `node scripts/file-sizes-notice.mjs --grew origin/release/next` at 824 lines. This range does not change it, so round 1's judgment holds: it still holds the cases of the role bundle's texts, one subject (executed).

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at the target are the lines round 2 judged (executed). This range changed one of their cases. `paired bodies 12 tokens` names `view-settings.test.ts:87` among five cases. The case still stands: its title and literal changed, and it still pins its own constant with one `toBe`, so it shares a shape and no fact with the other four. For each other line, `gated role-session-settle.test.ts:69`, `paired titles stage-models.test.ts:68 / stage-ranges.test.ts:102` and the three `unreached export release-settle-world.ts` lines, this range changed neither the case nor the file, and round 1's judgment holds.

## Nits

| What differs | Location |
|---|---|
| Carried from round 2 and outside this range: the `owed` node leads to `working` on "yes", though `settleStep` does nothing before it judges where another pull request is open into the release branch (`release-settle.ts:139`), and the flow draws no such branch | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/user-flow.md:22` |
| `83b40a0bb` now names #1698 for the version move in the row of #1673. The row's order and grounds cells still give #1633 first because #1673 "adds to the commits of a settle". #1673's issue body, read on 2026-12-21, says that its narrowing moved the settle commit's version move to #1698, so the grounds name the wrong issue. Merging #1633 first is still a safe order, so no merge goes wrong on the row | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/frame/plan.md:60` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole desktop suite, the repository-wide lint and the typecheck at the work item's head. The suite stays `unverified` until that run | `agentory/threads/1797778106-the-daemons-settle-writes-rule-changes-into-the-documents/gaps.md` *Not verified* | the orchestrator, by the broad run |
| Whether GitHub takes a pull request body up to `BODY_LIMIT`, the bound `judgedBody` cuts the settler's account to (G11), carried from round 1 | `apps/desktop/src/daemon/release-settle-judgment.ts` `judgedBody` | the orchestrator, at the first settle the daemon opens on GitHub |

## Probes

| Command | Result |
|---|---|
| `python3 -I <scratch>/test_tmp_tos.py <root>`, which reads each operation of `frame/design.md` *Rule changes* and asks whether its `to` stands in the file its `file:` names | 18 operations read, each `to` found in its document, exit 0 |
