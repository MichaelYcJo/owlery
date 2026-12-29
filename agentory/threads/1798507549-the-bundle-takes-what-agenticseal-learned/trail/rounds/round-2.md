# Review round 2: 1798507549-the-bundle-takes-what-agenticseal-learned

```aicd
target: 4ac3cde84559910cc0882c3383b89aed09f2102a, fixes 3eb15fb5b..89b7a0b73
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/role-bundle/agents/framer.md:264`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:114` and `apps/desktop/role-bundle/agents/inspector.md:137` give the same three reasons in the same words, so a case the framer may list is no longer one the round raises for an unmet item. Both editions of `docs/architecture.md` at line 603, S13, S17, the row of *Rule changes*, the plan's row and the changelog say the same. The search for the harm, run again over the bundle, the architecture document and the work item's directory, prints one line that still gives the narrower reason, and it is the nit below. `apps/desktop/test/cases-left-out.test.ts:88` went red when the inspector's text lost one of the three.

```aicd
confirms: round-1#2
```
What holds: the head of `apps/desktop/role-bundle/skills/code-review/when-a-case-acts.md` names the pass on a merge of the base that stopped in conflict. That pass writes its statement as a comment above the case, which is in a file it may write, so its rule on the work item's directory at `apps/desktop/role-bundle/agents/crafter.md` stands beside it with no contradiction. The next round reads the comment at its target, in the commit that holds the case. `apps/desktop/test/role-bundle-review.test.ts:437` went red with the sentence taken out.

```aicd
confirms: round-1#3
```
What holds: the *Never* lists of `apps/desktop/role-bundle/agents/crafter.md` and `apps/desktop/role-bundle/agents/framer.md` forbid such a path, name a command quoted as typed and a written search as no exception, and say what stands in its place. The crafter's item covers the part of its answer that Owlery writes into a record, and so leaves the changed files its answer names by absolute path as they are. `frame/grounding.md:99` now gives a ground that holds, and the changelog says that no program checks for such a path. `apps/desktop/test/role-bundle-review.test.ts:410` went red when the framer's item lost one placeholder.

What matched: whether the change does what the issue asks. The fix diff changes texts of the bundle, two test files, the architecture document and the work item's records, and moves no release in `taken.json`. The case of a taken text whose rule another text states was read: the three texts agree, as above.

What matched: whether what worked before still works. A phase and a fix pass write a case's statement where they wrote it at the last target, and no code of `apps/desktop/src` changed.

What matched: whether the tests protect the change. Three of the new pins were broken, each in a text of its own, and each failed its own case (*Probes*).

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line at this target.

Cases that drive another program: none in `apps/desktop/test/cases-left-out.test.ts`, `apps/desktop/test/role-bundle-review.test.ts`: their changed cases read files of the bundle.

## Nits

| What differs | Location |
|---|---|
| The row on a question for every left-out case says "Only a case with the harm is worth one, and it is handled by default". The rule now names three reasons, of which the harm is one | `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/frame/grounding.md:116` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a session follows the corrected texts as written. No agent ran in this round | `agentory/threads/1798507549-the-bundle-takes-what-agenticseal-learned/gaps.md` rows 2, 4 and 6 | the orchestrator, in the run on the real path |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/cases-left-out.test.ts test/role-bundle-review.test.ts`, with the unmet item taken out of the inspector's sentence, the merge pass's sentence taken out of `when-a-case-acts.md`, and the scratch folder's placeholder taken out of the framer's item | 3 failed, 44 passed: `cases-left-out.test.ts:88`, `role-bundle-review.test.ts:437` and `role-bundle-review.test.ts:410` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
