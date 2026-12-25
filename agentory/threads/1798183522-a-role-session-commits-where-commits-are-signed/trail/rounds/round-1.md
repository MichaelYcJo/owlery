# Review round 1: 1798183522-a-role-session-commits-where-commits-are-signed

```aicd
target: fbf27f08cc0f94f57f0f26b24fcda1981b053eb0 against origin/release/next
```

## Findings

### 1. A daemon is started three times to hold what one function already decides

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/chain-role-signing.test.ts:124`, `apps/desktop/test/role-signing.test.ts:171`
evidence: executed `node scripts/test-in-electron.mjs test/chain-role-signing.test.ts`; executed `agentic mutate apps/desktop/src/daemon/role-signing.ts` over the four breaks of `## Probes`, with the cases below in `apps/desktop/test/role-signing.test.ts`
```

Why it matters: `docs/testing.md` *The layers* says "A case that reaches a function's decision through a daemon is moved to a call". The three S9 cases (no signing, no commit, a setting git cannot read) hold what `apps/desktop/src/daemon/role-signing.ts#unsignedDecision` returns, which is null. They took 5.3 s, 4.5 s and 9.7 s of the 39.8 s the file's cases took in this round's run.

A chain that goes on where that function returns null is already held by the first case of the file, whose second fix pass owes nothing and finishes. The first three cases of the file need the daemon, since they hold the order of the commits, the failed stage and the cut stage, and they stay.

The cases below hold the same three facts by a call, on the world `apps/desktop/test/role-signing.test.ts` already builds. The file's 17 cases ran in 2.7 s with them. With them in place, the two mutants phase 2 could only show red through a daemon are red there: the read of the setting taken out, and a failed read that is thrown.

They also hold two behaviours of the function that no case holds now. With `--first-parent` taken out, or with the SHA-256 header taken out of the pattern, `apps/desktop/test/role-signing.test.ts` passed as the target holds it. The first keeps the commits a signed merge of the base brought from being taken for a role's. The second reads a signature in a repository with SHA-256 objects, without which each signed commit there reads as unsigned.

Add these to the group "what the daemon reads of a role's commits" of `apps/desktop/test/role-signing.test.ts`. Take the `it.each` of S9 and the case "are not told where git cannot read the setting, and the stage finishes (S9)" out of `apps/desktop/test/chain-role-signing.test.ts`, with each import only they use (`mkdirSync` is one; `closesBlock` and `locals` stay). The head comments of both files owe the move too: the one of the chain's file ends its first sentence with "and none where there is nothing to tell".

```ts
  it.each([
    ["the settings do not sign", (at: Signing) => { unsigned(at, "a role's"); passes(at, "config", "commit.gpgsign", "false"); }],
    ["no commit was made since the start", () => undefined],
    ["git cannot read the setting, which it does not throw", (at: Signing) => { unsigned(at, "a role's"); passes(at, "config", "commit.gpgsign", "neither"); }],
    ["a signed merge brought unsigned commits of another branch", (at: Signing) => passes(at, "merge", "--quiet", "--no-ff", "-m", "the base", "side")],
  ] as const)("owes none where %s (S9 of #2008)", async (_why, before) => {
    const at = await signing();
    before(at);
    expect(await under(at, () => unsignedDecision(at.repo, at.from, null, "owlery"))).toBeNull();
  });

  it("reads the signature of a commit in a repository whose objects are SHA-256 (#2008)", async () => {
    const own = await signing();
    const at = { ...own, repo: join(own.base, "sha256") };
    mkdirSync(at.repo);
    passes(at, "init", "--quiet", "--object-format=sha256");
    passes(at, "commit", "--quiet", "--allow-empty", "-m", "first");
    const from = passes(at, "rev-parse", "HEAD").trim();
    const owes = () => under(at, () => unsignedDecision(at.repo, from, null, "owlery"));
    passes(at, "commit", "--quiet", "--allow-empty", "-m", "the person's");
    expect(await owes()).toBeNull();
    unsigned(at, "a role's");
    expect(await owes()).not.toBeNull();
  });
```

```aicd
verdict: fixed 4ee1f5d956fda1899a697c4e9f64023a6f3c0d0d
answer: The three S9 cases are calls in `apps/desktop/test/role-signing.test.ts`, as the round gives them, with the signed merge of an unsigned branch and the SHA-256 repository beside them, and the chain's file holds none of them. The breaks of `--first-parent`, the SHA-256 header, the read of the setting and the caught failure are each red there, and no mutant of the pass survived. `trail/phases/phase-2.md` says that only a case of the chain holds the read of the setting, which was true of its commit and is not of this one.
location: `apps/desktop/test/role-signing.test.ts`, `apps/desktop/test/chain-role-signing.test.ts`
```

### 2. A person who reverses the decision to have the commits signed reads "Applied in" a commit, and nothing is signed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/role-signing.ts:38`, `apps/desktop/test/chain-role-signing.test.ts:77`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/changelog.md:9`
evidence: executed the probe `test_tmp_reversal.test.ts` of `## Probes`; executed `git grep -n -F 'UNSIGNED_HEAVY'`; executed `git grep -n -F 'signature to one'`; read `apps/desktop/src/renderer/view/decisions.ts:140`, `apps/desktop/src/daemon/build-stages.ts:622`
```

Why it matters: the window offers "Reverse" on this decision as on every other. The person most likely to press it is the one whose repository requires signed commits. The probe reversed it with "Sign them with my key.". The chain ran a fix pass that was told to take the reversal in. That session holds no key, so it signed nothing and said so. The record then read `applied` with that message and a commit, which the window draws as "Applied in" that commit, and the chain rested with its pull request open again.

So the person is told their word was carried out, the pass, the broad gate and the inspection are paid for once more, and the decision does not come back, since a record that holds it in any state holds it. The decision's own words give no hint of this. They also name the refusal by a rule and no way on. Q1 of `frame/questions.md` left what is done with such commits to the person, and the person is not told that either.

The rest of the decision is true in each state this round walked. The fix below says what a reversal cannot do and whose the next act is. "Applied in" still follows a person who reverses it all the same, and that word belongs to every decision's reversal and not to this one alone.

`UNSIGNED_DECIDED` can stay. Where the fix pass changes it as well, "a role session" is a word no text of the window uses, and "an agent Owlery runs" would say it to a person. That sentence is also the mark by which a work item counts as told, so a change of it is free before this release and tells each open work item once more after it.

The searches printed the constant, its use in the same file and the case that quotes it whole. The rule of both editions of `docs/architecture.md` and S7 of `frame/design.md` stay true with the longer text. The searches are a sample.

```ts
/** The `heavy:` line of that decision. */
export const UNSIGNED_HEAVY = "No later commit adds a signature to one of these, and a rule that requires signed commits refuses them. No agent holds your key, so reversing this decision signs none of them. Where such a rule stands, signing them yourself, which gives each a new id, or changing the rule is up to you.";
```

In `changelog.md`, after "A rule on GitHub that requires signed commits still refuses them.":

```md
Reversing the decision does not change that, because no agent of Owlery's holds your key: signing the commits yourself, or changing the rule, is up to you.
```

```aicd
verdict: fixed 4ee1f5d956fda1899a697c4e9f64023a6f3c0d0d
answer: The decision says in its `heavy:` line that a reversal signs none of the commits, since no agent holds the person's key, and that signing them or changing the rule is the person's. Its sentence and its grounds speak of the agents and no longer of a role session, and `changelog.md` says the same. The words differ from the round's in order alone, so that the reversal follows the refusal. The two searches of the finding were run again: `UNSIGNED_HEAVY` stands in its unit and the case that quotes it, and `signature to one` in both, in the rule of `docs/architecture.md`, its case and `frame/design.md`, which stay true, and in this record. What the window calls a reversal nobody carried out is left to the orchestrator, as its message has it.
location: `apps/desktop/src/daemon/role-signing.ts`, `apps/desktop/test/chain-role-signing.test.ts`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/changelog.md`, `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/user-flow.md`
```

### 3. The window heads the decision "Changed on the machine", though nothing on the machine changed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/decisions.ts:98`, `apps/desktop/src/daemon/stage-outcome.ts:31`, `apps/desktop/test/view-decisions.test.ts:130`
evidence: read `apps/desktop/src/renderer/view/decisions.ts:98`, `apps/desktop/src/renderer/view/decisions.ts:134`, `apps/desktop/src/daemon/stage-outcome.ts:116`; executed `git grep -n -F 'Changed on the machine'`
```

Why it matters: every heavy decision of the kind `local` is drawn under that head. It was true of an edit of a `.env` file and of a file another program runs. This work adds one that marks no change of the machine: it says what a commit lacks. A person who reads the head first looks for a file that changed and finds none. A failed stage that owes this decision alone also leaves a commit whose subject says "record what a failed stage changed on the machine".

`gaps.md` *Not done* names both and leaves them, since the frame keeps the window out. That is why the finding is a `should` and may be put off. A fix in the renderer owes the screenshot run. A head that is true of all three decisions needs no field of the protocol, and the commit's subject may stay, since `apps/desktop/src/daemon/chain/record-names.ts` reads it in the records of earlier builds.

```ts
// apps/desktop/src/renderer/view/decisions.ts, in DECISION_KIND, with the case at apps/desktop/test/view-decisions.test.ts:130 that quotes it
local: "Found after a stage"
```

```aicd
verdict: deferred #2006
answer: The head of the decision in the window and the subject of a failed stage's commit stay as they are, since the frame leaves the window out. The line stands in #2006, and `gaps.md` names it.
location: `agentory/threads/1798183522-a-role-session-commits-where-commits-are-signed/gaps.md`
```

## Confirmations

What matched: whether the change does what the issue asks. A role's commit is made unsigned under SSH, OpenPGP and X.509 settings, by `apps/desktop/src/daemon/role-signing.ts:28` through `apps/desktop/src/daemon/adapters/claude.ts:670`, and the diff of `apps/desktop/src` changes no place a role's commands may read and no socket they may reach. The documents and the decision say who signs. The owner answered both questions of the frame on 2026-12-25, the one on `gpg` itself among them.

What matched: whether signing is turned off and nothing else. The probe's `git config --list` under the launch's names held every line it held without them, in the same order, and three lines more. A commit, a merge, a revert, a cherry-pick, a rebase and an annotated tag were each made without a signature.

What matched: whether the signature is read for each format. For SSH, OpenPGP and X.509, each with SHA-1 and SHA-256 objects, a signed commit owed no decision and an unsigned one did, with `log.showSignature` and `color.ui` set against the read. An unsigned merge of a signed tag was read as unsigned. A signed merge of a base with unsigned commits owed none.

What matched: whether a work item is told once. A failed stage tells in its own commit. A stage the daemon's end cut is read again from the kept read by the next stage whose role writes. A restart reads the same record. A reversed or applied decision counts as held, which the probe of the reversal ran, and a second stage finds it. A work item begun before the update is told by the first later stage that leaves such a commit. No path of these tells twice. The text a refused commit left written counts as told, and stands for the next commit of the record.

What matched: whether what worked before still works. Owlery's own commits run with the daemon's environment, which the change does not touch, and `apps/desktop/test/chain-role-signing.test.ts:72` reads a signature in the header of two of them.

What matched: whether the tests protect the seams. The phase records claim a break of each seam the diff touches, which are the launch's environment, the head's sentence, the stage's list of decisions, the kept read and the record. Each claim replaces the seam itself and names the files that run both sides, so none was broken again. The unit's two unheld behaviours are in finding 1.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` is still the adapter of one agent, and the change adds an import and one spread to its launch.

One subject: `apps/desktop/test/role-session.test.ts` still holds the refusal runs of a role's session on the real path, and the planted key stands in `apps/desktop/test/role-session-credentials.ts`.

The one line of `case-candidates.mjs --new` is `gated`, the case at `apps/desktop/test/role-session.test.ts:747`. It stands: it is the only case that runs the real CLI in the real sandbox, the scripts `role:refusal` and those beside it run it, and phase 1 shows it red with the settings taken out.

One gap opens no finding. Where a session moved the branch forward to a base that holds unsigned commits, with no commit of its own, the probe read those as a role's. The decision then comes one stage early and still says what is true of a role's commits, and no prompt asks a role for such a move.

The choices the frame left to the build hold: the decision's own sentence as the mark of a work item that was told, where the cases stand, and the versions the real run was made on.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the repository-wide lint and the typecheck over the merged tree | `gaps.md` *Not verified* | the broad run |
| The runs of the person's own CLI in the real sandbox, `role:refusal:crafter:build`, `role:refusal:crafter` and `role:refusal`, which phase 1 ran at its commit and this round read and did not repeat | `trail/phases/phase-1.md` *What this phase found* | the orchestrator |
| What GitHub answers to a squash merge of a branch with unsigned commits under a rule that requires signed ones. The decision says that such a rule refuses the commits, which this round could not run | `apps/desktop/src/daemon/role-signing.ts:38` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_reads.test.ts`, a probe of the round's clone that signs in turn by SSH with a throwaway key and by OpenPGP and X.509 with a stand-in program that succeeds, with each of the two object formats, and calls `unsignedDecision` after each act | 6 passed. In each: a signed commit alone and a signed merge of an unsigned base owe none; a revert and an unsigned merge of a signed tag owe the decision; a move forward to an unsigned base owes it too; the launch's names add three lines to `git config --list` and change none |
| `node scripts/test-in-electron.mjs test/test_tmp_reversal.test.ts`, a probe that lets the chain tell of the commits, sends `reverseDecision` with "Sign them with my key." and starts the chain again with a crafter that signs nothing | The record held the decision as `applied` with that message and a commit, and the chain rested with "Pull request #1 is open." |
| `agentic mutate apps/desktop/src/daemon/role-signing.ts --replace '"--first-parent", ' '' --replace '(?:-sha256)?' '' --replace '"--no-show-signature", ' '' --cwd apps/desktop --timeout 500 --tests "node scripts/test-in-electron.mjs test/role-signing.test.ts --bail 1"` | 3 mutants, 3 SURVIVED. The third changes no result this round could find: git then checks each signature and prints more, and the header is read the same |
| The same command with the cases of finding 1 in the file, for `--first-parent`, `(?:-sha256)?`, `!(await settingsSign(worktree)) \|\| ` taken out, and the caught failure thrown | 4 mutants, 4 red |
| `node scripts/test-in-electron.mjs test/chain-role-signing.test.ts` | 6 passed, 39.8 s in the cases and 48.7 s for the file, under the layer's budget of 60 s. The three S9 cases took 19.4 s |
