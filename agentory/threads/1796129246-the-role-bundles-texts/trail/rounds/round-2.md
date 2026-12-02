# Review round 2: 1796129246-the-role-bundles-texts

```iadd
target: e65d05c3, fixes a9121462..e65d05c3
```

This is a verifying round. The code it reviews is the fix diff `a9121462..e65d05c3`: the fix pass's commit `c7059c1a`, which changes `apps/desktop/test/role-bundle.test.ts` and adds `agentory/threads/1796129246-the-role-bundles-texts/changelog.md`, and `e65d05c3`, which appends the close blocks to `trail/rounds/round-1.md` and changes nothing else of that record. Beside that bound, the round read every record a later step acts on at `e65d05c3`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and the phase record, and the issues #529 and #541 (no comments on either on 2026-12-01). The range holds no merge of the base: `git merge-base HEAD origin/release/v0.3.2` prints `5e71528b`, which is the tip of `origin/release/v0.3.2` after a fetch on 2026-12-01.

Facts carried from round 1 and not re-derived: its confirmations of S1 and S2 at `apps/desktop/role-bundle/skills/implement/fix-pass.md:9-10` and `apps/desktop/role-bundle/templates/records/sdd-gaps.md:5`, whose files the fix diff does not change; G1, G5 and G7 of `frame/design.md`, as round 1 carried them; and that `pr.md` quotes its two cells word for word, with no `pr.<lang>.md` owed since `Commit and pull request language` is English. Re-established this round: the census search of phase 1's *Verified by* cell, the narrow runs, and the size notice.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the close claimed a pin of the verify skill's two statements of the broad gate's owner and a name of the `it` that lists S1 to S3. `apps/desktop/test/role-bundle.test.ts:296` holds both sentences of `apps/desktop/role-bundle/skills/verify/SKILL.md:17-19` and `:215-216` word for word against `verify`, the whitespace-flattened text the case reads at line 277, and the name at line 246 now ends with S1 of #529 and S2 and S3 of #541. So S3 is held in each of its three files: rule 2's heading at line 295, the verify skill at line 296, and the proofer's sentence at line 297. The class the close names is the texts that state the owner. `git grep -n "Owlery's to run\|Owlery's: it runs" -- apps/desktop/role-bundle` printed only `skills/verify/SKILL.md:18` and `:215`, the two the pin holds, and `grep -rn` for those sentences over `apps/desktop/test` printed only line 296, so the pin repeats no other case. The close's `seen red` claim is read and not repeated: `toContain` on the exact sentence fails once the verify skill names another party in it. The fix replaces no mechanism and is no race, so the close owes no list beyond the class. Executed and read.

```iadd
confirms: round-1#2
```
What holds: `changelog.md` stands at `e65d05c3`, in the form of the release's earlier fragments (a `# Changelog:` heading, a paragraph naming the issues, then bold-led bullets), as the fragment of `1796100364-the-daemon-holds-every-subject-in-one-class` at `0a7ff062^` shows. Each bullet was read against the tree. Bullet 1 matches `fix-pass.md:9-10` and `apps/desktop/role-bundle/agents/crafter.md` step 4, whose exception for a command whose runs make files the work item commits is the one the bullet states. Bullet 2 matches `sdd-gaps.md:5`. Bullet 3 matches rule 2's heading at `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:29` and `apps/desktop/role-bundle/agents/proofer.md:174-175`. It has no `### Process changes` table, as round 1's finding said it owes none. Read.

What matched: the census search of phase 1's *Verified by* cell, `git grep --no-color --no-line-number -P -e 'second-rung' -e '\brung\b' -e "orchestrator's broad" -e "broad gate is the orchestrator's" -- apps/desktop/role-bundle apps/desktop/src/daemon/chain/prompts.ts ':!agentory/threads/1796129246-the-role-bundles-texts'`, exited 1 with no line at `e65d05c3`. Executed.

What matched: the narrow runs of the fix's one changed code path. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/role-bundle.test.ts` lists `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/role-bundle.test.ts`. `node scripts/test-in-electron.mjs test/role-bundle.test.ts` in `apps/desktop` passed 28 of 28, and `node scripts/test-in-electron.mjs test/file-sizes.test.ts` passed 9 of 9. Executed.

What matched: the size notice the prompt asked for. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, run from the worktree's top at `e65d05c3`, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." and exited 0. `wc -l` gives 800 lines for `apps/desktop/test/role-bundle.test.ts`, at the guide and not past it, so no file owes a line on its subjects. `agentory/config.json` holds no `File length` key. Executed.

What matched: the fix pass owes no run of `test:app`. `Check inputs` of `agentory/config.json` selects `apps/desktop/role-bundle/` and other paths for `test:app` and no path under `apps/desktop/test/`, and the fix diff changes no path under `apps/desktop/role-bundle/`. So `gaps.md` `## Not verified`, which says each promise ran on its real path, stays true after the pass. Read.

What matched: `frame/plan.md` *Phases*, *Overlap with the release* and *Judgments of the run*, `frame/questions.md`, `routing.md` and `pr.md` hold no sentence the fix diff made false. The base has not moved since the branch was cut at `5e71528b`, so #564, which the overlap row says merges first, has not merged into the base, and no merge of it is owed yet. Read.

Two sentences of `changelog.md` that change nothing its reader does, with no finding. Its opening paragraph says "Three texts of the role bundle read apart from the rest of it", then names the fix pass's document, the gaps template and "two texts", which is four texts (`changelog.md:3`). Bullet 3 says the case "holds that no text of the bundle names a rung or the orchestrator as the gate's owner", where the absence loop at `role-bundle.test.ts:298-302` reads the `.md` files of the bundle for four phrases and the word `rung`, which round 1 found leaves nothing out today (`changelog.md:7`).

The round leaves nothing open. What comes due is the orchestrator's runs on the real path and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the typecheck that phase 1's *Verified by* cell names ran over the fix pass's change to a `.ts` test file; the close names no run of it. By reading, the new line uses only `verify`, `said` and `expect`, as line 287 of the same case does | `apps/desktop/test/role-bundle.test.ts:296` | the orchestrator, at the broad gate |
| Whether `test:app` ran and passed in phase 1, which round 1 left to the orchestrator; the fix pass touched none of its input | `agentory/threads/1796129246-the-role-bundles-texts/gaps.md:5-6` | the orchestrator, from the crafter's hand-back or its own run of `test:app` |
| Whether the fix pass's hand-back labelled the suite `unverified`; the round sees no hand-back | the crafter's hand-back of the fix pass | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/role-bundle.test.ts`, in `apps/desktop` | 28 of 28 passed, exit 0 |
| `node scripts/test-in-electron.mjs test/file-sizes.test.ts`, in `apps/desktop` | 9 of 9 passed, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, from the top | no file named, exit 0 |
| the census search of phase 1's *Verified by* cell, from the top | no line, exit 1 |
