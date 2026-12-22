# Review round 1: 1797934797-a-sentence-about-the-code-is-read-before-the-inspection

```aicd
target: 06032e3a1 against origin/release/next
```

## Findings

### 1. The changelog's opening says no crafter and no round was asked for the read, and both were asked for part of it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/changelog.md:3`
evidence: executed `git show origin/release/next:apps/desktop/role-bundle/agents/crafter.md | sed -n '/^\*\*Before a fix pass hands back/,/^context/p'`, `sed -n 150,204p apps/desktop/role-bundle/agents/proofer.md`, `git grep -n -i -E 'no text ask|leave the read|was told to' -- agentory/threads/1797934797*`
```

Why it matters: the pull request's body carries this sentence, and the inspector withholds on a sentence of `changelog.md` that the code contradicts, which is the case this work exists to prevent. The sentence reads "The crafter that wrote the sentence was told to leave the read to a review round, and no text asked the round for it." The base contradicts both halves:

- Only a phase's build was told so. The base's `apps/desktop/role-bundle/agents/crafter.md` has a fix pass "read every hunk of your range's diff with the paragraph or unit around it, a case's name, docstring and comments among them", and read `changelog.md` whole. A fix pass wrote one of the six sentences the paragraph counts, the comment of #1777.
- `apps/desktop/role-bundle/agents/proofer.md` lists `changelog.md` among the records a round reads to the end, and makes a sentence of it that the target contradicts a finding. What no text asks of a round is the read of each added sentence of a document, a comment or a message.

The search printed one more statement of the fact, `frame/design.md:7`. It limits the first half to "the crafter at a phase's build" and the second to "each such sentence", so it needs no change. The search is a sample: a statement in other words escapes it.

```markdown
The crafter that wrote such a sentence in a phase's build was told to leave the read of its changes to a review round, and no text asked the round to read each sentence a change adds to a document, a comment or a message against the code.
```

```aicd
verdict: fixed 25cf1d5e6
answer: The changelog's opening takes the round's sentence, read against the base's `agents/crafter.md` and `agents/proofer.md`. The finding's `git grep`, run again at `15a6be530`, still prints `frame/design.md:7`, which limits both halves itself, `frame/plan.md`, whose row is about a phase's range and says what no text asks of the sentences, and this record. The search is a sample.
```

### 2. The changelog and the rule of the architecture document say every pass of a crafter makes the read, and the pass on a merge does not

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/changelog.md:12`, `docs/architecture.md:508`, `docs/architecture.ko.md:508`, `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/frame/design.md:64`
evidence: executed `git grep -n -E 'commits of this pass|its own commits add|at each pass' -- docs apps/desktop agentory/threads/1797934797*`, `git grep -n 'addedSentencesLine' -- apps/desktop/src`; read `apps/desktop/src/daemon/merge-pass-stages.ts:88`, `apps/desktop/role-bundle/agents/crafter.md:17`, `apps/desktop/role-bundle/agents/crafter.md:396`
```

Why it matters: a crafter also runs a pass on a merge of the base that stopped in conflict. It commits the resolution and new cases, which can hold sentences in documents and comments. `mergePrompt` names no such read, and the rule of the definition binds four stages and leaves this one out. The frame leaves it out on purpose (`frame/design.md`, the *Out* item on the merge of the base), so the code is as decided and the sentences are wrong:

- `changelog.md:12` says "at a build and at each pass". Its own first bullet names the four stages correctly.
- The bold opening of the rule in both editions of the architecture document says that a crafter reads each sentence its own commits add. The body then names four prompts and says nothing of the fifth, so a reader takes the opening as covering it.

The operations of `## Rule changes` in `frame/design.md` hold the same opening for both editions and follow the documents. The list is a sample, since a statement in other words escapes the search.

```markdown
changelog.md, the row of Process changes:
A crafter reads each sentence its commits add about the code against that code before it hands back, at a phase's build, a fix pass, a pass on line comments and a pass on a failed check, and a phase leaves the rest of its range to the round.

docs/architecture.md, after the sentence that ends "and for a pass its own.":
The pass on a merge of the base that stopped in conflict is not among them: a round reads its resolution against its account.

docs/architecture.ko.md, after the sentence that ends "패스에서는 그 패스의 커밋입니다.":
충돌로 멈춘 베이스 머지를 푸는 패스는 여기에 들지 않습니다. 그 패스가 충돌을 푼 결과는 리뷰 회차가 패스의 설명과 대조합니다.

frame/design.md, both `to:` texts of Rule changes: the same sentences at the same places.
```

```aicd
verdict: fixed 15a6be530
answer: The changelog's row names the four stages. Both editions of the architecture document, and both `to:` texts of the frame's *Rule changes* with them, say that the pass on a merge of the base gets no such prompt and that a round reads its resolution against its account. The round's sentence stood before one that opened with "It lists no sentence", whose "It" would then have named the account, so that sentence now names the prompt. A case's title that said "each pass" names the passes whose prompts cite the rule. The finding's `git grep`, run again at `15a6be530`, still prints the bold opening of the rule in `docs/architecture.md` and in `frame/design.md`, which the body bounds, the row of `frame/plan.md` on the chosen approach, the words finding 3 corrected, this record, and two comments on other passes. The search is a sample.
location: `apps/desktop/test/added-sentences.test.ts:66`
```

### 3. A pass that goes on after a cut one is not told to read the sentences the cut one committed

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/chain/added-sentences.ts:22`, `apps/desktop/role-bundle/agents/crafter.md:400`
evidence: read `apps/desktop/src/daemon/chain/added-sentences.ts:22`, `apps/desktop/src/daemon/chain/prompts.ts:277`, `apps/desktop/src/daemon/build-stages.ts:492`, `apps/desktop/src/daemon/chain/answers.ts:363`, `apps/desktop/role-bundle/agents/crafter.md:400`, `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/frame/design.md:35`
```

Why it matters: a crafter commits its fixes itself, before it hands back. Where the session of a fix pass, a pass on line comments or a pass on a failed check ends after a commit and before its hand-back, those commits stay on the branch, the record stays open, and a new session gets the same pass. `recordFixPass` allows for this: it takes a `fixed` commit that any session made after the round's target. The new session's prompt says "the commits of this pass". It names the paths left uncommitted and no commit of the earlier session, and the definition says whose commits count for a build alone. A session that reads "this pass" as its own work leaves the earlier session's sentences unread, and that session ended before its own read. The inspector then reads them first.

The frame answers this for a phase (S4: "the read covers the commits of the phase that the earlier stage made too") and says nothing of a pass. S3 and H1 say "the commits the pass makes", which fits either reading. The prompt does not contradict the rule. It leaves open what the rule covers.

```text
The choice left open: whether the read of a pass covers the commits that an earlier, cut session of the same pass made on the same record.

What the build took: "the commits of this pass", with no word on an earlier session's.
Who breaks: the crafter's session that takes the pass up again, which cannot tell from its prompt or its definition whether those commits are its to read.

Where the answer is yes, the words of `addedSentencesLine` for a pass and the rule in `agents/crafter.md` can say so as they do for a build, with no new input: the earlier session's commits are those after the commit that recorded the round, the batch or the failure. The docstring of `addedSentencesLine`, the cases that pin the paragraph in `apps/desktop/test/added-sentences.test.ts`, and the words "for a pass its own" in both editions of `docs/architecture.md` state the same fact and follow.
Where the answer is no, the definition says that a pass reads the commits of its own session alone.
```

```aicd
verdict: fixed 25cf1d5e6
answer: As S3 and H1 of `frame/design.md` now have it, `addedSentencesLine` for a pass says "the commits of this pass, whichever session of the pass made them", with no new input. Its docstring, the rule in `agents/crafter.md`, which counts from the commit that recorded the round, the batch or the failure, both editions of the architecture document with the frame's `to:` texts, and the changelog's first bullet say the same. The case over the three passes' prompts and the case that reads the definition were seen red: `agentic red --from 896201046 --timeout 1500 --tests "sh <script>" apps/desktop/src/daemon/chain/added-sentences.ts apps/desktop/role-bundle/agents/crafter.md`, `<script>` running `test/added-sentences.test.ts`, ended on `agentic red: red (exit 1 with the paths as 896201046 holds them, exit 0 at HEAD 25cf1d5e6; 0 of 2 paths did not stand at 896201046, and 0 files of HEAD's were taken out; 664.2s)`. The run of S1 on a real crafter, taken at `06032e3a1`, stands: it built phases, and the fix changes no word of a build's prompt and adds to the definition one sentence on a pass.
location: `apps/desktop/test/added-sentences.test.ts:28`, `docs/architecture.md:508`, `docs/architecture.ko.md:508`, `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/changelog.md:5`
```

## Confirmations

What matched: whether the change does what the issue asks. Both items of *Narrowed on 2026-12-22* are met in the text. The four prompts carry the paragraph above the heavy runs with the commits and the places (`apps/desktop/src/daemon/chain/prompts.ts:304`, `apps/desktop/src/daemon/chain/prompts.ts:807`, `apps/desktop/src/daemon/chain/comments-prompt.ts:168`, `apps/desktop/src/daemon/gate-failure-stages.ts:168`). `inspect` prints the reason whole in `says` and the bound in `repair` (`apps/desktop/src/daemon/chain-command-stages.ts:678`). A real crafter's session is the open row of `gaps.md`.

What matched: whether what worked before still works. The paragraph is added between two blocks no program parses, `repair` is a new key for one verdict, and a fix pass keeps the read it owed.

What matched: whether the tests protect the change. The seams are the four calls of `addedSentencesLine` and the key `repair`. `trail/phases/phase-1.md` claims a break of each with a failing case, and each replaced text it names is the seam, so this round broke none again. The cases that read the definition and the skill's row pin the words a prompt cites.

The two sentences in which the build left the frame's rule text are right. `repair` holds more than one sentence, and a build's prompt names the phase's commits and not the stage's alone. The frame's rows now hold the corrected words.

A build that goes on after a stop gets a prompt that agrees with the rule: `phaseCommits` lists the earlier stage's commits, and the paragraph covers them. A merge of the base inside a phase brings the base's commits into the range after the named commit. The paragraph asks for "the commits of this phase", which leaves the base's out.

The counts of `withheld` verdicts hold: seven at `daec1d5c5`, six of them on a sentence, and two at `ac8d619ef`, one of them on sentences in part.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case is owed a judgment here.

One subject: `apps/desktop/src/daemon/chain/prompts.ts` holds the text of the stages' prompts and the lines they share, and the words this change adds stand in a module of their own, so the growth is two calls and their docstrings.

One subject: `apps/desktop/test/chain-prompts.test.ts` holds the cases on the text of those prompts, and grew by the lines two of them now expect.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real crafter's session makes the read after its last commit and before its hand-back | `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/gaps.md`, the second row | the orchestrator, whose run is under way |
| The whole suite, unverified in this round | `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/gaps.md`, the first row | the broad run |
| The count of 19 to 1,232 sentences with 231 at the middle, which the script of `frame/grounding.md` gave and no commit holds | `docs/architecture.md:508` | the orchestrator, from the framer's script |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; named `prompts.ts` (812 lines, 803 at the merge base) and `chain-prompts.test.ts` (855, 850 at the merge base) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
| `git show <commit>:<path>` with `grep '^Verdict:'`, over each `inspection.md` at `daec1d5c5` and `ac8d619ef` | seven and two `withheld` verdicts |
