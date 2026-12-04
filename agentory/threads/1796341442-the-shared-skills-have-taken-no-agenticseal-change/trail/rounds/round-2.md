# Review round 2: 1796341442-the-shared-skills-have-taken-no-agenticseal-change

```iadd
target: 762b0651, fixes b55d1151..762b0651
```

This is a verifying round. It read `git diff 1b4887ed..762b0651` in the branch's worktree, which holds the round 1 record, the orchestrator's fold `458751cf`, the fix pass's commits `04124047` and `8f62a7b9`, and the close commit `762b0651`. The range holds no merge of the base, and `origin/release/v0.4.0` at `78a73c7a` is an ancestor of HEAD. The round read `routing.md`, the three frame files, `gaps.md`, `changelog.md`, both phase records and `trail/rounds/round-1.md` whole at the target. The work item declares no `agentory/parity.json`.

Carried from round 1 and not established again: the coordinates of item 2's frame at `a270db36` (its H4, its *Scope* item 7, its rows `0a235013` and `8452f2ae`), and every confirmation of round 1 outside the fix diff. The round opened item 2's frame again at the tip of the local `origin/fix/508-700-the-frame-and-build-texts-have-taken-no-agenticseal-change`, which is still `a270db36`, to read the folded row against it. It did not fetch. Whether that branch moved after the last fetch is the orchestrator's read of the remote.

## Findings

This round opens no finding.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the two sentences of `apps/desktop/role-bundle/agents/crafter.md:260-263` and `:268-270` now read "by `git grep` on each name and word the rule carries, as contract rule 19 states" and "by `git grep` across the tree on each name and word the fact carries, as contract rule 19 states". They agree with rule 19's first part at `skills/agent-contract/SKILL.md:214-217`. `apps/desktop/test/role-bundle.test.ts:617-618` pins both sentences, and neither pinned string stands in the text at `1b4887ed`, so both pins fail against the old text (`read`, `git diff 1b4887ed..HEAD`). Both cases passed in this round's run (`executed`). The claim of the `answer:` that the fix found the other statements by a search on words and by reading the records holds: `git grep -n -e "been ordered to do" -e "on its words" -- ':!agentory/threads'` and `git grep -n -i -e "search.*word" -e "word.*search" -e "its wording" -- apps/desktop/role-bundle` print no other statement of the crafter's search that runs on one wording. `skills/implement/fix-pass.md:186` already names the search on each name and word. Both commands search words, so they are a sample, and a statement of the search in other words escapes them. The fix replaced no mechanism, fixed no race and carries no `recurs:` line, so the close owes none of the lists of *A close is confirmed only where the fix covered its class*.

The orchestrator asked whether the fix pass's edits of `frame/design.md` fact 15 and `trail/phases/phase-2.md:16,30` stand. Neither is a write `agents/crafter.md` *Job* gives a fix pass. That *Job* lists, of the frame, the Status cell of `frame/plan.md` alone. `skills/implement/fix-pass.md` *The close blocks, last* says a fix pass writes no phase record. A phase record's sentence that a fix makes false of HEAD stays as it reads, and the close block's `answer:` names it. The fold of a frame statement that a crafter names is the orchestrator's (`skills/implement/orchestration.md`, the paragraph after **One fold reaches every statement of the fact it changes** and the one before it).

- **Fact 15 of `frame/design.md` is no finding.** It stands in *Grounding*, which is not among the sections `agents/proofer.md` names as records a later step acts on. Its new text, "which *Scope* item 9 rewrites to cite rule 19", agrees with *Scope* item 9 and with HEAD. The fold the orchestrator owed would rewrite the old parenthetical with the same decision's fact, so no later step needs other text there. The orchestrator answers whether it records the edit as its fold (`## Not judged`).
- **The rewrite of `trail/phases/phase-2.md:16` and `:30` is no finding.** A phase record is a record no later step acts on, so its wording is outside this round's read. Its old sentence was already doubtful when written. It said item 2 rewrites the searches. Item 2's frame at `a270db36`, committed at 21:58, gave rule 19's part to this item before phase 2's commit `89abea80` at 22:13 (`executed`, `git log -1 --format='%h %ci'` on each). The new sentence states an act after the phase's own commit, which the rule above would have kept in the `answer:` instead. `trail/phases/phase-1.md:44` states the same prediction, and the fix pass left it as it reads, as that rule asks. The `answer:` names phase 2's sentence and fact 15 and does not name `phase-1.md:44`. No later step acts on either.

```iadd
confirms: round-1#2
```
What holds: the Grounds cell of item 2's row at `frame/plan.md:61` now says that item 2's frame, read at `a270db36`, keeps the spelling of the headings of `skills/implement/SKILL.md`, and that both items rewrite the paragraph of `agents/crafter.md` holding the two searches, with the later merge resolving it. The round read item 2's frame at `a270db36`. Its H4 (line 116) keeps the headings' spelling. Its *Scope* item 7 (line 67) rewrites the crafter's sentence on a frame statement HEAD contradicts, which stands in the paragraph of the two searches. Its row `0a235013` (line 163) gives "its contract rule 19 part item 4's" (`executed`, `git show` of that frame at the branch's tip). The two predictions round 1 named are gone. The cell states item 2's plan with the commit it was read at, as `templates/records/sdd-plan.md:23` asks. The cells *Where both change* and *Merges first* are unchanged.

```iadd
confirms: round-1#3
```
What holds: `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:238-239` reads "what another work item has branched, framed, merged or been ordered to do". That covers H2's "branched, framed or merged" (`frame/design.md:93`) and the template's "What another item has branched, framed or merged" (`templates/records/sdd-plan.md:23`). The guards at `apps/desktop/test/role-bundle-shared-skills.test.ts:66` and `:75` hold `merged`. Neither string stands in the contract at `1b4887ed`, so both fail against the old text (`read`). The case passed in this round's run (`executed`). `git grep -n -e "been ordered to do"` prints the contract and the guard alone, so no other copy of the examples stands in the tree outside the records. This is a sample on words.

What matched: `changelog.md`. Its first bullet says the search for the other statements of a fact "runs on each name and word the fact carries". After the fix, that bullet holds of the crafter's two searches as well. The fragment names no change to `agents/crafter.md`, and its `### Process changes` table has no row for it. `docs/layout/the-record-layout.md` *A commit after the build brings its changelog fragment along* says a commit that changes nothing a release note states owes the fragment nothing. A reader of the note would act no differently, so this is no finding.

What matched: the comment at `apps/desktop/test/role-bundle.test.ts:615` speaks of a fact that a fix pass corrects, and the new pin at `:618` holds the range's search for a reworded rule. That pin holds a fact *Scope* item 9 states. Only whoever next edits the case reads its comment, so the mismatch is no finding.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` names one file, `apps/desktop/test/role-bundle.test.ts`, at 883 lines against 882 at the merge base. The fix of finding 1 added the line. `agentory/config.json` holds no `File length` key.

One subject: `apps/desktop/test/role-bundle.test.ts` still holds one subject: what the role bundle's texts say, pinned sentence by sentence. The added line is one more pinned sentence of `agents/crafter.md` in a table of such pins.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the orchestrator records the fix pass's edit of design fact 15 as its own fold, for example as a row of *Judgments of the run*, since `agents/crafter.md` *Job* gives a fix pass no line of `frame/design.md` | `frame/design.md:34`, `04124047` | The orchestrator |
| Whether item 2's branch moved after this worktree's last fetch, which would change what `frame/plan.md:61` reads | `origin/fix/508-700-the-frame-and-build-texts-have-taken-no-agenticseal-change` | The orchestrator, at its read of the remote |
| Whether a role session on a real `claude` login acts on rule 19's three parts (S8) | `apps/desktop/test/role-session.test.ts`, `frame/questions.md` Q1 | The owner, on a real login, issue #840 |
| The broad gate. The suite is `unverified` for this round beyond the files listed below | the whole tree | The orchestrator's broad run, after the rounds settle |

This round leaves no finding open. What comes due is the orchestrator's runs on the real path and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/tests-reading.mjs` over the four paths outside the records that `git diff --name-only 1b4887ed..HEAD` prints | exit 0; 41 files, 3 of the layer `app` by their first line |
| `OWLERY_BACKGROUND=1 sh <heavy.sh> node scripts/test-in-electron.mjs <the 38 files of the other layers>` in `apps/desktop` | exit 0; 38 files passed, 546 cases |
| `OWLERY_BACKGROUND=1 sh <heavy.sh> node scripts/test-in-electron.mjs --project app test/role-bundle-app.test.ts test/screenshot-command.test.ts test/screenshots.test.ts` in `apps/desktop` | exit 0; 2 files passed and `screenshots.test.ts` was skipped whole, as it runs only in the screenshot run; 13 cases passed and 1 was skipped |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | exit 0; names `apps/desktop/test/role-bundle.test.ts`, 883 lines, 882 at the merge base |
| `git grep -n -e "been ordered to do" -e "on its words" -- ':!agentory/threads'` | the contract's line 239 and the guard at `role-bundle-shared-skills.test.ts:66` alone |
