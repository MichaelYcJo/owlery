# Phase 3: 1798111412-a-shared-history-is-read-as-the-branchs-own

## What this phase found

**Gaps of the frame this phase filled**, for the round and the inspector.

- *Out* says the daemon reads the lapse at once, and S9 has it lapse before the branch merges the base. The daemon read a work item's inspection again only where the branch's head moved, so a base that gained the work alone left the old reading in place. `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject` now reads the inspection again, with the marks and what came back, where the head stayed, an inspection stands and the count of commits ahead of the base changed. That count falls whenever the base gains a commit the branch holds. The end-to-end case of `apps/desktop/test/daemon-shared-commit.test.ts` holds it.
- The Changes tab said "A commit after the cleared commit `<commit>` lapsed the inspection." for any lapsed inspection. After this phase the base can lapse one with no commit after it, so the sentence is now "The inspection that cleared `<commit>` lapsed." `docs/design.md` *The commit bar*'s row and its Korean twin quote the sentence and changed with it, though no item of `## Rule changes` names them. It was judged against `skills/implement/SKILL.md` *A statement HEAD contradicts is fixed where the builder writes it*. The change is one the window draws, so the screenshots of the lapsed work item's Changes tab change.
- Two texts of the inspector's own beside the ones R3 names said that a later commit lapsed the inspection its prompt follows: *A run that follows a lapsed inspection is handed the part that changed* in `apps/desktop/role-bundle/agents/inspector.md`, and *The inspection* in `apps/desktop/role-bundle/docs/forms/the-inspection.md`. They now cover the base, and the first says how the paths and their diff are read.

**A statement that stays, and is not true of the new case.** The check's title of a lapsed inspection reads "a commit landed after" and the inspected commit. Where the base alone gained the work, no commit landed on the branch. Owlery reads these titles, and `README.md` quotes them, so the build left the title and added to the row's description that an inspection also lapses with no commit after it. The line the check prints below the title names the path. Whether the title changes is the round's to say.

**How the build reads H2 where its words leave a choice.**

- Content and mode are judged apart. A path lapses where the head's content is what the first state holds and the second holds another, or where its mode is. So a binary file, a link and a submodule whose content the branch took back lapse too.
- An absent side has a mode of its own. A file X deleted and the branch restored with an edit lapses by its mode.
- A `git merge-file` that fails counts as another content than the head's, so the path lapses.
- A path in conflict is read only where the head differs from the state it shares with the base now, as H2 words it.
- Where git makes no merge of the shared commits, every path of X can be named, and not only the ones taken back, since the head differs there from the shared commit that does not hold X. The case of S14 lists them.

**Choices the frame left to the build.**

- The two modules are named as the frame names them, and the daemon's prompt lines stand in `apps/desktop/src/daemon/chain/base-gained-lines.ts`, as the lines on conflicts have theirs.
- The prompt of S15 names every path at which the inspection lapsed with the base, the ones a merge dropped among them, since the reader has to look at both the same way. It then says that the inspection lapsed with the base, in place of "a commit after it lapsed that inspection", which stays where no such path stands.
- No reading of the shared state is kept for a stage.
- The check's `since_cleared` became two functions. `moved_since` holds today's rule unchanged, and `since_cleared` asks `lib/base_gained.py` after it.

**The runs on the real path.** `apps/desktop/test/pr-check-base-gained.test.ts` holds the histories of S9 to S14. Each is read by the check's script as its own process, by the daemon's reading and, where no gate is owed first, by the chain command's `owed`, and the case fails where they differ. `apps/desktop/test/chain-command-base-gained.test.ts` holds S11 and S15 through the chain command, and the prompt of a session that goes on. `apps/desktop/test/daemon-shared-commit.test.ts` holds one daemon over a real repository and remote whose base gains X. None starts an agent.

**Mutants.** Each new case holds a unit this phase adds or a call it changes, so each was shown able to fail by a mutant. Below stands the file of each run and the last line `agentic mutate` printed of the verdict. They broke each condition of H2 in both languages, the recorded commit's reading, the re-read at a moved base, the prompt's paths, diff and conflicts, and the check's call:

```
agentic mutate apps/desktop/src/daemon/base-gained.ts: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (497.6s)
agentic mutate apps/desktop/src/daemon/commit-reads.ts: red: the cases failed against the mutation (exit 1) (72.1s)
agentic mutate apps/desktop/src/daemon/commit-reads.ts: mutant 1: red (exit 1, 34.4s)
agentic mutate apps/desktop/src/daemon/stage-records.ts: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (125.5s)
agentic mutate apps/desktop/src/daemon/daemon-reads.ts: red: the cases failed against the mutation (exit 1) (74.7s)
agentic mutate apps/desktop/src/daemon/chain/base-gained-lines.ts: red: the cases failed against the mutation (exit 1) (19.5s)
agentic mutate pr-check/skills/code-review/scripts/chain_check.py: red: the cases failed against the mutation (exit 1) (67.4s)
agentic mutate pr-check/lib/base_gained.py: 11 mutants, 8 red, 3 SURVIVED, 0 with no verdict (1481.0s)
agentic mutate pr-check/lib/base_gained.py: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (145.9s)
```

The last line is the three that survived the line above it, on the cases as they then stood: an id that a branch's name resolves to, a link and a submodule read as text, and the filter where git makes no merge. Earlier runs left three more alive: the early return and the conflicts of the recorded base's state in `apps/desktop/src/daemon/base-gained.ts`, and a path both readings name in `apps/desktop/src/daemon/commit-reads.ts`. The cases gained a history for each. They also fail now where the check ends in an exception, which a case could read before as an inspection that holds.

**The search for the old fact.** The fact changed is what can lapse a cleared inspection, and that a commit always did:

```
git grep -nE 'forked (from|at)|resolution git made|갈라진 (커밋|뒤)|해결을 git이 만든' -- apps/desktop/src/daemon pr-check docs README.md README.ko.md apps/desktop/role-bundle
git grep -nE 'commit (after|landed after)|later commit lapsed|lapsed (it|the inspection|that inspection)' -- README.md README.ko.md docs apps/desktop/src apps/desktop/role-bundle pr-check
```

What the second prints and the build leaves standing:

- `README.md` and `README.ko.md`, the opening paragraph: a commit after the inspection does show as a lapsed one, and the sentence claims no other cause away.
- `docs/product.md` *The inspection on the PR.*: the same, and it links to the rule for a merge of the base.
- `pr-check/skills/code-review/scripts/chain_check.py`, the two titles: named above.
- `apps/desktop/src/daemon/build-stages.ts` and `apps/desktop/src/daemon/chain/prompts.ts`, on a round's prompt: it names a lapse by the commits after the cleared one, and none stands where the base alone lapsed it.
- `apps/desktop/src/renderer/view/facts.ts`, `apps/desktop/src/shared/merge-offer.ts`, `apps/desktop/src/shared/inspection-sheet.ts`, `apps/desktop/src/renderer/sheet.ts` and `apps/desktop/src/daemon/inspection-sheet-records.ts`: they speak of the commit that lapsed it where the records name one, and say nothing of it otherwise.
- The others speak of a commit after a round, a gate's run or a base, which did not change.

**Runs.** The files the plan names and others that read the change ran in one command at fed140a78 and passed, 62 files and 812 cases. `pnpm --dir apps/desktop typecheck` and `node scripts/documents-check.mjs` exited with 0 there. An earlier run failed in three existing cases. Two hold sentences of the inspector's texts, of which one sentence changed with its case and one was put back with the new one beside it. The third counts the git processes before a stage, and `pathsSinceCleared` now takes the base's commit the standing had already read.
