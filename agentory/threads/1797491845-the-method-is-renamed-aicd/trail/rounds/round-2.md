# Review round 2: 1797491845-the-method-is-renamed-aicd

```iadd
target: fb417b6de, fixes 6b978cab4..fb417b6de
```

This is a verifying round. It opened round 1's record first, with its three closes placed in `fb417b6de`, and then read the fix diff `6b978cab4..fb417b6de`. That diff holds the orchestrator's `20b105ed3` (round 1's record, three correction rows, and two rows of `gaps.md` closed), the fix pass's `224a50149`, `3af3e34a5`, `2f9b039c5` and `e4e1df06f`, and `fb417b6de`, which places the closes. The base, `origin/release/v0.10.1`, still stands at `8ef368789`, which the branch holds, so the range holds no merge of the base. The round carried these facts from round 1 and did not establish them again: where each writer and each reader of a spelling stands, and that the readers' lists are #1426's. It re-derived each verdict. The branch's worktree is written `<root>` below.

## Findings

No finding. Each close of round 1 holds, and the fix diff adds no defect the round found.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the readers' sentences that tell a role or a person how a block opens, or which trailer Owlery writes, now name `aicd` and the AICD keys. Where a sentence names what is read, it adds that a record written before the rename holds `iadd` blocks, which are read too. The round ran the finding's evidence line again, `git -C <root> grep -n -w iadd -- apps/desktop/src pr-check`. Outside the citations of `docs/iadd.md`, it printed only the readers' lists (`record-blocks.ts:38`, `:40`, `fields.py:80-81`), the comments that say a reader takes both openers (`record-blocks.ts:11`, `:666`, `fields.py:8`, `:35`), the `root: "iadd"` argument of `records-migration.ts` with its comments, and the parenthesis of `NO_ROUND_BLOCK` (`round-record.ts:10`, `:95`, `chain_check.py:403`). Each of these is correct as it stands. `records-migration.ts:476` now replaces `aicd` with `seal`. `readEarlier` reads a record of the earlier form after `fencesMoved` has rewritten its `seal` openers as `aicd` (`records-migration.ts:200`, `:213-214`), so the refusals it gathers come from `record-blocks.ts#read` and name `aicd`. The new lines of `records-migration.test.ts:239-244` hold that an empty block of the earlier form is refused as "an empty `seal` block".

The orchestrator asked the round to read what the fix pass's sample left. In `scripts/gate-course.mjs:11` and `:201-202`, the reader says it takes `iadd` or `aicd`, which holds. `scripts/gate-record.mjs:31` says the line it writes stands "outside every `iadd` block", where the plugin's reader takes it as prose. That sentence is about this repository's own gate record, which the plugin writes with `iadd`. The correction row at `frame/plan.md:83` leaves this repository's own scripts to the frame's *Out* bullet on what this repository's runs write. So neither script tells a role or a person that Owlery writes `iadd`. In the role bundle, `git -C <root> grep -n -w -E 'iadd|IADD-Routing|IADD-Built-By' -- apps/desktop/role-bundle` prints two lines. `docs/forms/the-round-record.md:15` and `skills/code-review/SKILL.md:311` each say a record is written with `aicd` and that the readers take `iadd` too. `git -C <root> grep -n -i -E 'opener|three backticks' -- apps/desktop/role-bundle` prints the same two places and no other. The search in other words is a sample under contract rule 12, and it reached `docs/`, `README.md`, `README.ko.md`, `CLAUDE.md`, `.github/` and `apps/desktop/scripts/` too. There, only `docs/iadd.md:119`, `:155-156` and their Korean lines name `iadd` or an IADD key, and each says Owlery writes the AICD spelling and reads the IADD one.

The fix pass judged the surviving mutant of `fields.py#OPENER` equivalent, and that judgment holds. `OPENER` is read at `fields.py:532` alone, inside `assemble`. `git -C <root> grep -n -w assemble -- pr-check scripts apps/desktop/test apps/desktop/scripts .github` prints the definition at `fields.py:527` and the mention in its docstring at `:45`, and no call. The daemon's own `assemble` is the TypeScript one of `record-blocks.ts`. A connected repository's workflow runs `chain_check.py`, which writes no block. So no run of this repository or of a connected one can tell `"aicd"` from `"iadd"` there. The value now states the opener Owlery writes, as the comment above it says.

```iadd
confirms: round-1#2
```
What holds: the row at `frame/plan.md:82` opens with `Which frame statement this corrects:`. It names the *Stands on* cells of phases 2 and 3, the *Verified by* cell of phase 1 and the `chosen` row of the three phases. It states the order the build took, and it has phase 1 re-point the paths in both keep files and run the searches of phases 2 and 3. The round ran the finding's evidence line again. `git -C <root> grep -c -F 'docs/iadd' -- <keep-2.txt> <keep-3.txt>` prints 4 for each, where each placeholder is the file of `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/`. The row holds those paths as standing until phase 1.

```iadd
confirms: round-1#3
```
What holds: `gaps.md:8` is closed on the correction row about S7 at `frame/plan.md:84`, which says S7 owes no run of a session. `gaps.md:10` is closed on the orchestrator's read of `origin/release/v0.10.1`. The round ran the finding's evidence line again, `git -C <root> show origin/release/v0.10.1:apps/desktop/package.json`, which printed `"version": "0.10.1"`. The one open row, `gaps.md:9`, gives the role's records on the real path to the orchestrator, as phase 3's cell does.

What matched: whether the fix diff keeps what worked before, read. The fix changes words and the migration's one replace, and no reader's list. `OPENERS_READ`, `INFOS_READ`, `ROUTING_TRAILERS_READ`, `BUILT_BY_TRAILERS_READ`, `fields.py#OPENERS` and `#INFOS` and `chain_check.py#TRAILERS` are as round 1 read them. In the daemon and the check, `NO_ROUND_BLOCK` reads the same words, `round-record.ts:95` and `chain_check.py:402-404`.

What matched: whether the tests protect the fix, read. The seams the fix diff touches are each sentence's text where a reader prints it, and the migration's replace. The fix pass's `agentic red` against `20b105ed3` claims 24 cases red, over the 18 changed test files and the 14 changed paths. Its mutant of the replace claims red after the new case of `records-migration.test.ts`. The round read both as claims. Its own reading matches: `pr-check-records.test.ts:138-150` has the check print `NO_ROUND_BLOCK` and `NO_FINDING_BLOCK` from a fixture written with `iadd` (`pr-check-cases.ts`), `round-record.test.ts:313`, `:340` and `comment-batch.test.ts:149` pin the openings of the daemon's sentences, and `records-migration.test.ts:243-244` pins `seal`. No break is owed past those claims.

What matched: the keep files hold at this target. The searches of phases 2 and 3, each diffed with its keep file, printed nothing. The lines `keep-2.txt` gained are the three trailer comments of `chain_check.py`, which name `IADD-Routing` as a key the check reads. Those lines are of the kind "a reader's literal or statement of the trailer keys it takes".

What matched: the crafter's labels are honest. The close names the runs it took and calls its listing a sample. The broad gate is the orchestrator's.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed one line: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. It names no file to judge.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed the six lines round 1 judged, and no line for a case the fix diff added. Each stands for the reason round 1 gives it. The fix diff touches none of the paired cases and does not touch `chain-roles.ts`.
- `paired` `chain-command-stages.test.ts:822` and `daemon-creation-issues.test.ts:198`: two entry points.
- `paired` `daemon-repositories-records-place.test.ts:209` and `:250`: two causes.
- `paired` `records-place-workflow.test.ts:88` and `:105`: two keys.
- `paired` `chain-command-stages.test.ts:467` and `chain-gate.test.ts:479`: the chain command and the daemon's chain.
- `paired` `inspection-records.test.ts:49` and `:315`: a gate record and an inspection.
- `unreached` `chain-roles.ts:50` `findingSection`: an export that stood at the merge base, read by `roundRecord` in its own file.

## Nits

| What differs | Location |
|---|---|
| The changelog says "The records window and the dialog of the move say it", the check's lack of the AICD spellings. The dialog "Records and check" says it (`renderer/view/records.ts:190`). The repository's row in the sidebar names only the older version and nothing of the spellings. | `agentory/threads/1797491845-the-method-is-renamed-aicd/changelog.md:9` |
| The closed row of `FIRST_AICD_VERSION` names what the orchestrator read and on which day, but not the command as it ran or the commit it read. `skills/implement/SKILL.md` *4. The closing memo holds only what the diff cannot show* asks for both. | `agentory/threads/1797491845-the-method-is-renamed-aicd/gaps.md:10` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Phase 1, the method's name, the move of `docs/iadd.md` and the links, and its runs of the searches of phases 2 and 3 that the correction row adds: not built at this target. | `agentory/threads/1797491845-the-method-is-renamed-aicd/frame/plan.md:82` | the orchestrator, through the round after phase 1 |
| The role's records on the real path. | `agentory/threads/1797491845-the-method-is-renamed-aicd/gaps.md:9` | the orchestrator |
| The broad gate, the suite labelled `unverified`. | `agentory/config.json` `Broad gate` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git -C <root> grep -n -w iadd -- apps/desktop/src pr-check` | round-1#1's evidence line again: the readers' lists, the comments on reading both openers, the migration's `root: "iadd"`, the `NO_ROUND_BLOCK` parenthesis and the citations of `docs/iadd.md` |
| `git -C <root> grep -n -w -E 'iadd\|IADD-Routing\|IADD-Built-By' -- scripts apps/desktop/role-bundle apps/desktop/scripts README.md README.ko.md docs CLAUDE.md .github apps/desktop/README.md` | the places the fix pass's sample did not reach: the two gate scripts, the bundle's two statements of the grammar, and `docs/iadd.md` with its Korean edition |
| `git -C <root> grep -n -w assemble -- pr-check scripts apps/desktop/test apps/desktop/scripts .github` | the definition and its docstring, no call |
| `git -C <root> grep -c -F 'docs/iadd' -- <keep-2.txt> <keep-3.txt>` | 4 and 4 |
| `git -C <root> show origin/release/v0.10.1:apps/desktop/package.json` | `"version": "0.10.1"` |
| The searches of phases 2 and 3, each diffed with its keep file | each `diff` printed nothing |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` | exit 0, one line: no file grew past the guide |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` | exit 0, the six lines round 1 judged |
