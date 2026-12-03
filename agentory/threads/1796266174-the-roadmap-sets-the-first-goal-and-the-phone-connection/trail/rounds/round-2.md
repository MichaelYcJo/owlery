# Review round 2: 1796266174-the-roadmap-sets-the-first-goal-and-the-phone-connection

```iadd
target: 158b105f against origin/release/v0.3.3
```

This is the verifying round of round 1's fixes, `26a9dd57` to `158b105f`. The work changes policy documents only, through the 74 operations of `frame/design.md` `## Rule changes` (37 English and Korean pairs; `grep -c -E '^- (change|add|remove)$'` on the design prints 74, six more than round 1's 68), and two README rows by direct edit. This round read the fix diff (`17b7854b`, `23ca1964`, `8e5bd7e0`, `1793aebd`, `158b105f`) and round 1's closes. It then ran the settle's dry run and draft on a `git clone --no-local` of the branch at the target and read the drafted sections the fix changed, each in both editions. The sections were milestone 6's row of `docs/roadmap.md`, *The phone: the terminal session as a chat*, *Connecting from outside*, *Measure before building* and *Open decisions* of `docs/architecture.md`, and *The phone: the same session as a chat* of `docs/product.md`. The records were read against the frame: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md`. The owner's rule of 2026-11-30 holds: this round checks the promises the texts make and reads no record line by line for its wording.

## Findings

Nothing is found. Each of round 1's six findings is confirmed below.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the four operations on *The phone* stand in `## Rule changes` for the architecture and product documents in both editions, and the dry run finds each `from` (executed). In the drafted documents `git grep -n -E 'The phone does this for every|모든 에이전트'` over `docs/architecture.md`, `docs/product.md` and their `.ko.md` editions prints nothing. The drafted `docs/architecture.md:500` says "each agent CLI whose hooks Owlery has read, Claude Code's in the first version, and shows any other CLI's session as its terminal", and `docs/product.md:129` says the same of "each agent whose hooks Owlery has read". The Codex bullet of *Open decisions* and *Measure before building* ("for Claude Code, and for Codex before the phone draws its sessions as a chat") say the same thing, and milestone 6's row says "as a chat where its CLI's hooks have been read and as its terminal otherwise". The Korean `docs/architecture.ko.md:500` and `docs/product.ko.md:129` state the same sentences (read).

```iadd
confirms: round-1#2
```
What holds: the drafted `docs/roadmap.md:27` ends milestone 6's row "Each row on the phone in Open decisions of architecture.md is settled at the time the row names, and a row that names none before it is built", and the Korean row says the same. The rows it points at agree with it: *The relay path's server* is settled "when the iOS app's connection code is built", *Who runs and pays for a relay* "before the relay path is opened", and the new row on the embedded node by the first App Store submission, which milestone 6's done-when cell includes. The last bullet of *After the first version* in the roadmap opens the relay path once the pays-for-a-relay row is settled, which is the same time (read, in both editions).

```iadd
confirms: round-1#3
```
What holds: the drafted `docs/architecture.md` *Open decisions* has the row "Whether the iOS app may carry the embedded Tailscale node", and the Korean row stands in the same place. It names App Review's guideline 5.4, the early read from a minimal app sent to TestFlight's external testing before milestone 6 builds on the path (issue #712), the first App Store submission as what settles it, and the relay path as the answer against the choice. Issue #712 exists and is open, and its *Done when* states the same minimal app, the same TestFlight route and the same option (b) (executed `gh issue view 712`). The rule on the login in *Connecting from outside* now states what Owlery keeps to stay within Tailscale's terms and that it asks Tailscale for no permission, in both editions, which is the owner's answer to Q2 on 2026-12-03 as `frame/questions.md` quotes it. The twins' counts of `#` and `|` lines match, since `node scripts/documents-check.mjs` in the clone exits 0 (executed). The row repeats the clause "weighed again if Tailscale writes to Owlery or its terms change" that the login rule holds, as a pointer, and no promise of either differs from the other.

```iadd
confirms: round-1#4
```
What holds: `README.md:79` reads "the milestones of the first version" and `README.ko.md:79` "첫 버전의 마일스톤", and the drafted `docs/roadmap.md:17` opens with "seven milestones", so the row names no count the settle would make false (read). `git grep` over `docs/`, the READMEs, `CLAUDE.md` and `apps` for a written count of the first version's milestones finds only the drafted roadmap's own sentences, which the operations write, and counts of signing variables that are no milestones (executed, a sample of words). `frame/plan.md` *Technical context* and *Scope* item 11 now name the two rows.

```iadd
confirms: round-1#5
```
What holds: the English `to` of *Measure before building*'s direct connection rate reads "with the round-trip time of a message", and the Korean "메시지가 한 번 오가는 시간과 함께" says the same in `docs/architecture.ko.md:589` (read, in the drafted twins).

```iadd
confirms: round-1#6
```
What holds: milestone 6's row says "Its release, as row 2 of Platforms and their order states", and the Korean row points at row 2 in the same way. Row 2 of the platforms table is the one place that states how the second platform ships. `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.3 --root <the branch worktree> --worktree` prints no notice at a line of `frame/design.md` (executed).

What matched: the settle's run at the target, in a `git clone --no-local` of the branch at `158b105f` (executed). `agentic settle --released-at HEAD` exited 0 and listed this design's 74 operations. The six `from not found` lines it printed belong to another work item, `1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round`, which round 1 did not meet because that work item's lines came into the release after it. They are that work item's own and no finding of this one. `agentic settle --draft --released-at HEAD` exited 0 and printed `placed 146 of 146 operations in docs/`, six more than round 1's 140, which are the six operations the fold added. `node scripts/documents-check.mjs` then exited 0 with `The documents' leg passed: 8 documents, each with its Korean twin.`

What matched: no new or changed operation contradicts another section of the drafted documents (read, and a `git grep` for `ask Tailscale`, `permission` beside Tailscale, `first build`, `every agent` and `all five` over the drafted `docs/`). The rule on the login says Owlery asks Tailscale for no permission, and no other sentence has anyone ask Tailscale, which the old `frame/questions.md` default did. The platforms table, milestone 6's row, the done criteria and *After the first version* agree on the order macOS, the iPad and iPhone, Android as an APK, the Play Store, then Windows. The English and Korean texts of every operation the fold changed state the same: the four operations on *The phone*, the login rule, the direct connection rate, the *Open decisions* row, and milestone 6's row (read pair by pair).

What matched: the records agree with the frame. `frame/questions.md` Q1 is `open` with #712 as the early read, and Q2 is `answered 2026-12-03 by the owner` with the owner's words quoted. `gaps.md` keeps Q1 as a row for the owner and closes Q2 with the same answer, and `changelog.md` says one question stays open and Q2 is answered. `frame/design.md` *Grounding* names Q1 as checked early by #712 and Q2 as answered, and `frame/plan.md` *Technical context* names the two README rows. The counts of operations the frame holds agree with the dry run: 74 here, which is the 68 of round 1 and the six the fold added. `changelog.md` and `trail/phases/phase-1.md` still say 68 and 140 of the run they dated at phase 1, which was true then and which no later step acts on as a current count.

What matched: the fix range stays in policy documents, the two README rows and this work item's records. `git diff --stat 26a9dd57 158b105f` lists no code, no test and no file under `docs/`, so no case reads a changed text (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the head. The suite stays `unverified` here, as the phase record labels it | the branch at `158b105f` | the orchestrator |
| Whether App Review accepts the embedded node (`frame/questions.md` Q1), which #712 reads early and the first App Store submission settles | `frame/questions.md:13` | a person: the owner |
| The *Grounding* rows round 1 did not open, as round 1 listed them. The fold added no new source | `frame/design.md:37-50` | the inspector, where it reads the frame's grounds |

Nothing is open. What comes due is the orchestrator's run on the real path and its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `agentic settle --released-at HEAD` in a `git clone --no-local` of the branch at `158b105f` | exit 0; this design's 74 operations listed; the six `from not found` lines are of work item 1796197070 |
| `agentic settle --draft --released-at HEAD` in the same clone | exit 0; `placed 146 of 146 operations in docs/` |
| `node scripts/documents-check.mjs` in the same clone | exit 0; `The documents' leg passed: 8 documents, each with its Korean twin.` |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.3 --root <the branch worktree> --worktree` | no notice at a line of `frame/design.md`; its refusals are the records' own (last round behind HEAD until this record, no gate record, no inspection) |
| `git grep -n -E 'The phone does this for every\|모든 에이전트'` over the four drafted phone documents | no match |
| `gh issue view 712` | open; its *Done when* names the minimal app, TestFlight's external testing and option (b) |
