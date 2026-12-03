# Review round 2: 1796252741-the-orchestrator-reads-any-must-as-the-same-kind

```iadd
target: 34564872 against origin/release/v0.3.3
```

This round reads what changed after round 1's target `7556873a`: the frame's fold (`7b743d15`), the phase 2 build (`3e0ee7fc`, `83ea6f4f`) and its records (`68ca5d5a`, `75c3b945`, `34564872`). It answers round 1's one closed finding and reviews the new units as code: `apps/desktop/src/daemon/chain/earlier-musts.ts`, `mustsShown` and the `musts` input of `routePrompt` in `apps/desktop/src/daemon/chain/judgments.ts`, the call in `apps/desktop/src/daemon/stages-before-build.ts#routeStage`, the two new sentences of the definition and its example, and the cases in the four test files.

Carried from round 1, not established again: where the third condition stands in `apps/desktop/role-bundle/agents/orchestrator.md`, and that `docs/architecture.md` *Code runs the order, the orchestrator judges* and `docs/iadd.md` *A work item's route* leave the weighing to the definition. Each verdict below was reached again at this target.

## Findings

None. No finding stands at this target.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the `route: inspection` example at `apps/desktop/role-bundle/agents/orchestrator.md:87` now names the earlier work item `agentory/threads/1795000000-trim-header` by directory and says its `must` finding names `src/header.ts` and not `src/import.ts`. It no longer calls a work item with no `must` finding "of the same kind". `apps/desktop/test/role-bundle.test.ts` pins the whole line, the tail included. The class is the other statements of "same kind" about work items: `git grep -n -i -e "same kind" -- apps docs README.md ':!agentory'` prints the third condition at `orchestrator.md:227-228`, its pin, and three uses about other things (`role-bundle/skills/implement/SKILL.md:279`, a test name, `docs/testing.md:137`). The fix replaced no mechanism and is not a race. The phase record claims each new clause was mutated red; a deletion of the close-block read, run here, also went red (see *Probes*). Executed and read.

What holds: H1, word for word. `mustsShown` (`apps/desktop/src/daemon/chain/judgments.ts:225-229`) writes the header line, one bullet per work item as a dash, the backticked directory, a colon and backticked paths joined by `, `, and the none sentence exactly as H1 gives it: "No earlier work item holds a `must` finding." `routePrompt` places the list after the cost lines and before the changed paths (`judgments.ts:213-217`), which the full line-by-line case in `apps/desktop/test/chain-orchestrator.test.ts` pins. `earlierMusts` (`apps/desktop/src/daemon/chain/earlier-musts.ts:39-70`) reads each record with `round-record.ts#readRoundRecord`, keeps findings whose `severity` is `must`, takes the paths of the finding's `location:` and of its close block's, without line or span, each once in round order (rounds sorted by number at `:55`), drops paths under the records folder, leaves out the judged work item and any work item left with no path, and sorts by directory. Read.

What holds: phase 2's three readings of H1, weighed as the phase record asks. (1) The dropped folder is `posix.dirname` of the judged directory (`earlier-musts.ts:41`). That is `agentory/threads` in this repository, so it is the same as H1's "a path under `agentory/threads/`", and it also covers a records root with another name. (2) The records are read at `standing.head`. That is the commit `standingOf` reads the judged work item's own rounds at. The daemon's chain refuses a judgment whose head moved after the read, which the case "is refused, with nothing written, where the worktree's head moved" in `apps/desktop/test/chain-judgments-route.test.ts` holds. Reading the same commit keeps the list in step with that check. A record that a sibling work item merged into the base after this branch's last merge of the base is not listed. The prompt has always pointed the agent at the worktree's records folder, which shows that same tree, so this reading drops nothing the agent saw before. (3) The pane's chain command calls the same `routeStage` (`apps/desktop/src/daemon/chain-command-stages.ts:242`) and so gets the list. That matches H1's "read by the orchestrator agent in every judgment of a route" and `role-bundle/README.md:12`, which says the pane's session starts the orchestrator with the prompt the command hands it. Read.

What holds: the reader's edge cases. A finding's span runs from its `### <n>.` heading to the next heading (`round-record.ts#findingSpans`). A close block's `location:` comes back as `close.located` (`round-record.ts#closeOf`). The `location:` shape admits no `#`, no space and no leading `/` (`record-blocks.ts:126`), so a path in the list is a bare path. A record with any refusal is skipped whole (`earlier-musts.ts:59`), as `standingOf` treats its own records. A probe confirmed that a valid `must` in a record whose other finding is refused is dropped with the record. The frame accepted that cost ("a record the reader refuses is skipped, so a list can be shorter than the tree holds", `frame/plan.md` *Alternatives considered*), and the pull request check refuses such a record before it merges. A `must` closed `rejected` is still listed, which H1's "one finding ... has `severity: must`" asks for; the probe showed it. A work item of ten rounds is read in numeric order, which `1700000250-ten` in `apps/desktop/test/earlier-musts.test.ts` holds. Executed and read.

What holds: the null branch. `earlierMusts` returns null only where `git ls-tree` throws on the head (`earlier-musts.ts:43-47`). A head with no records folder gives an empty list and the none sentence, which is true there. In the route stage the head has just been read by `standingOf`, so the null sentence is a guard in practice. The definition's new sentence at `orchestrator.md:238-240` sends the agent to *Where you cannot tell* on it. Read.

What holds: the cost of a large records root at the judgment's start. `earlierMusts` makes one `git ls-tree` per work item and one `git show` per round record, one after another. The probe measured 362 ms for 20 work items of 3 rounds, 1841 ms for 100 and 5400 ms for 300, about 6 ms per git call. This repository's root holds 9 work items and 16 round records at the target, and the settle removes a released work item's records. So the added time is a fraction of a second for a root that is settled each release. It reaches seconds only in a repository with hundreds of unsettled work items, which is small next to an agent's judgment. Executed.

What holds: each new case can fail. The phase record claims a mutant red for each guard of `earlierMusts`, of `mustsShown`, of the `routeStage` call and of each new sentence of the definition. Two mutants survived the first fixture and went red after `83ea6f4f` changed it. This round re-ran one of them in the clone: with the close block's `location:` read removed (`earlier-musts.ts:62`), the case at `apps/desktop/test/earlier-musts.test.ts:66` failed and the other three passed. The other mutants are read as the build's claim. Each failing line the record quotes names the guard it removes. Executed and read.

What holds: *User scenarios* rows 1, 4 and 5. Rows 1 and 4 are the `toContain` pins at `apps/desktop/test/role-bundle.test.ts:681-689` over the definition as shipped. Row 5 is held by `apps/desktop/test/earlier-musts.test.ts`, whose fixture covers a `must`, a `should` only, a `must` naming only records, an unreadable record, no record and the judged work item, read by the daemon's own reader. It is also held by the prompt's text cases in `apps/desktop/test/chain-orchestrator.test.ts`. The four files passed at the target in the clone, 70 cases. Executed.

What matched: the phase record's claim of the list for this repository. At `83ea6f4f` it renders two work items, `1796195986-a-merge-of-the-release-branch-lapses-every-inspection` and `1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round`, which are the two the frame's *Grounding* found by a shell loop. Read.

What matched: placement. The read of records is a module of its own, as *Scope* item 3 and the `chosen` row place it; `judgments.ts` holds only the rendering, and `stages-before-build.ts` only the call. `judgments.ts` stands at 515 lines and the new module at 70. Read.

What matched: file size. The repository's own notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.3`, printed "apps/desktop/test/role-bundle.test.ts: 843 lines, past the guide of 800, and 835 at the merge base with origin/release/v0.3.3." The file was past the guide before this work item, and the work item adds 8 lines of pins to the case that holds the orchestrator's definition. The file holds one subject, the texts the role bundle ships. What the bundle tells the proofer and the inspector, and what the built app ships, are already split into `role-bundle-review.test.ts` and `role-bundle-app.test.ts`. `agentory/config.json` holds no `File length` key, so the round's check printed no such line. Executed and read.

What matched: the records a later step acts on. `changelog.md`, `pr.md`, `gaps.md` `## Not verified`, `frame/questions.md` Q1 and *Phases* state nothing the target contradicts. Both rows of `## Not verified` on the real-login run name the orchestrator. Each tells it to take the run after phase 2, so a reader of either takes the same run. The round's check printed a notice at `frame/design.md` that `## Rule changes` "does not parse ... a line outside an item". The section reads "None." in prose where the template leaves it empty. The settle then reads the section whole and finds no rule change, which is what the frame decided. The notice names no test pin and no copy. Executed and read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Scenarios 2 and 3: whether a real agent reads the prompt's list and applies the third condition with it | `agentory/threads/1796252741-the-orchestrator-reads-any-must-as-the-same-kind/frame/design.md` *User scenarios & acceptance* rows 2 and 3, `gaps.md` `## Not verified` | the orchestrator, by its real-login run after phase 2, on the issue `frame/questions.md` Q1 gives |
| The broad gate at the head | `apps/desktop` | the orchestrator |

With nothing left open in this round, what comes due is the orchestrator's real-login run, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/earlier-musts.test.ts test/chain-orchestrator.test.ts test/chain-judgments-route.test.ts test/role-bundle.test.ts` in `apps/desktop` of a clone at `34564872` | exit 0: 4 files, 70 cases passed |
| The same runner over `test/earlier-musts.test.ts`, with `...(finding.close?.located ?? [])` removed from `earlier-musts.ts:62` | exit 1: the case at `test/earlier-musts.test.ts:66` failed, the other three passed; the line was restored |
| The same runner over `test_tmp_earlier_musts_cost.test.ts`: `earlierMusts` over 20, 100 and 300 work items of 3 rounds, a `must` closed `rejected`, and a record holding a `must` beside a `should` finding with two close blocks | exit 0: 362 ms, 1841 ms and 5400 ms, each listing every work item; the rejected `must` was listed, and the mixed record's `must` was not |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.3` | printed one line, for `apps/desktop/test/role-bundle.test.ts` at 843 lines, 835 at the merge base |
