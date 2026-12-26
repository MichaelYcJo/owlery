# Inspection: 1798183522-a-role-session-commits-where-commits-are-signed

`<run F>` is `node scripts/test-in-electron.mjs test/F.test.ts` in `apps/desktop` of the inspector's own clone at ff282c535, with a home of the clone's own. There `role-signing` passes 19 cases, `chain-role-signing` 6, and `claude-role-launch`, `claude-adapter` and `claude-roles` together 72. Each break below is one replacement in the clone, taken back after its run, and the clone's `git status --porcelain` was empty before the first run and after the last.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Each setting of `signingOff`, and the value `false`, is held by a case | `trail/phases/phase-1.md` *What this phase found* | `<run role-signing>` with `commit.gpgsign` out, `tag.gpgsign` out, `tag.forceSignAnnotated` out, and the values `true` | holds: red four times, and each tag setting turned its own S3 case red alone |
| The S4 case is red where the launch names another signing program | `trail/phases/phase-1.md` *What this phase found* | `<run role-signing>` with `gpg.program` in place of the two tag settings | holds: S4 red, "expected false to be true" on whether the program was started |
| The launch's seam: no names given, and the names given to a refresh too | `trail/phases/phase-1.md` *What this phase found* | `<run claude-role-launch, claude-adapter, claude-roles>` with each of the two breaks in `apps/desktop/src/daemon/adapters/claude.ts` | holds: red each, the S1 case of the role launch alone and "launches the CLI the shell found" alone |
| The head's sentence is held | `trail/phases/phase-1.md` *What this phase found* | the same run with `COMMANDS_SIGN` out of the head | holds: red, the case on the head |
| The documents' rules are held | `trail/phases/phase-1.md` and `trail/phases/phase-2.md` *What was seen red* | `<run role-signing>` with `tag.gpgsign` out of the Korean edition, and with "once for the work item" out of the English one | holds: red each, one case |
| `--first-parent`, the SHA-256 header, the read of the setting and the caught failure are each red | `trail/rounds/round-1.md` finding 1, `answer:` | `<run role-signing>` with each break of `apps/desktop/src/daemon/role-signing.ts` | holds: red four times, on the cases named for them |
| `--no-show-signature` taken out is red | `trail/rounds/round-2.md` finding 1, `answer:` | `<run role-signing>` with it out | holds: red, both planted-repository cases, whose signing program was then started |
| The range and the decision's own words as the mark are held | `trail/phases/phase-2.md` *What was seen red* | `<run role-signing>` with `HEAD~1..HEAD`, and with any `local` decision taken for this one | holds: red each |
| The seam in the chain's stage: the decision left out, the start of a cut stage left out, the kept read let go early, the record not read | `trail/phases/phase-2.md` *What was seen red* | `<run chain-role-signing>` with each break of `apps/desktop/src/daemon/daemon-chain-stage.ts` | holds: red four times: 5, 1, 1 and 2 of the 6 cases |
| The case of the person's own commit after a stop can fail | `trail/rounds/round-2.md` finding 1, `answer:` | `<run chain-role-signing>` with the kept read never let go | holds: red, that case alone, with the decision told |
| No case the change adds acts before its state, ends by a deadline of its own, or leaves a path in the tree | `trail/rounds/round-3.md` *Confirmations* | read of `apps/desktop/test/chain-role-signing.test.ts` with `cut-stages.ts` and `chain-run.ts`; the clone's status | holds: each wait takes the suite's `STATE_MS`, each git act or read follows a chain read as stopped or rested, or the session's own word that it committed, and no path was left |
| `round-3#1`: where the chain stopped before Owlery could commit what the stage recorded, the decision comes when the person continues the chain, and without that it does not come and no merge waits for it | `changelog.md:6`; `trail/rounds/round-3.md` finding 1, `answer:` | a probe on the harness of `apps/desktop/test/chain-role-signing.test.ts`: a fix pass commits unsigned, and the key is out of reach when Owlery commits the stage's record; the chain is read once stopped, then the key is put back and the chain continued | does not hold: at the stop, before anything was continued, no commit of the pass stood, `decisions.md` stood written in the worktree and the work item listed the heavy decision. Continued, the pass's one commit told once. This row is of `ff282c535` |
| `round-3#1` at `d04ca44f1`: over a repository the stage left, the decision comes when the person continues the chain, and without that it does not come; where git refused Owlery's own commit, it is on the work item already | `changelog.md:6`; `trail/rounds/round-3.md` finding 1, `answer:` | the same probe at `d04ca44f1`, and one whose stage commits a planted repository, which the person then takes out and commits after, with no start of the chain for 4 s | holds: with the key out of reach the stopped chain's work item listed the heavy decision 2 s after the stop, with no commit of the pass; over the repository it listed none and no `decisions.md` stood. Each told once when continued |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: a chain in a repository whose commits are signed with an SSH key builds, reviews and commits with no change of the repository's configuration, and a case holds it with a planted key | `apps/desktop/src/daemon/role-signing.ts#signingOff`, given at each role's launch in `apps/desktop/src/daemon/adapters/claude.ts`; the first and fifth cases of `apps/desktop/test/chain-role-signing.test.ts`; the S1 case of `apps/desktop/test/role-signing.test.ts`; the crafter's legs of `apps/desktop/test/role-session.test.ts` | holds; the legs on the real CLI were not run by this audit |
| *Done when* 2: no role session gains a read of a private key or a use of the agent | the diff of `apps/desktop/src`: it changes no refused place, no place given back and no socket; `apps/desktop/test/role-session-credentials.ts` has the read of the planted key refused | holds |
| *Done when* 3: the documents say whether a role's commits are signed and by whom, and the person can see it | `docs/architecture.md` *Agent adapters* and *Code runs the order, the orchestrator judges*, both editions; the decision of `unsignedDecision`, which the first chain case reads from the work item a client is sent | holds |
| *Done when* 4: what a GPG signature does there is run and written down | the S2, S3 and S4 cases with a stand-in program; `docs/architecture.md` and `changelog.md`, which say `gpg` itself was not run | holds as the owner narrowed it on 2026-12-25 to the stand-in's run (`frame/questions.md` Q2) |
| The documents no longer name `commit.gpgsign false` as the way out | `git grep -c 'commit.gpgsign false' -- docs apps/desktop/src apps/desktop/role-bundle README.md` | holds: nothing found |
| The release note | `changelog.md`, sentence by sentence, against HEAD and the issue | does not hold for the last two sentences of its second bullet, as the row of *Claims re-run* on `ff282c535` gives; the others hold |
| The release note at `d04ca44f1` | the sentences of `changelog.md` changed since, against the row of *Claims re-run* on `d04ca44f1` and `apps/desktop/src/daemon/stage-commit.ts#commitRecords` | holds |

## Notes

No note.

```aicd
target: ff282c535a411f7be387203ebaa853d8b259c52d against fc2890d8a1d418f678ae67f723b1e73880e5a4b0
Verdict: withheld reason: the close of round-3#1 does not hold: `changelog.md:6` says that where the chain stopped before Owlery could commit what the stage recorded, the decision comes only when the person continues the chain, and that otherwise it does not come and no merge waits for it. HEAD does so where a repository was left in the worktree. Where git refuses Owlery's own commit, as while the person's key is out of reach, `apps/desktop/src/daemon/stage-commit.ts#commitRecords` has written the record already, and the work item lists the heavy decision at the stop, which a merge given to Owlery counts
```

```aicd
target: d04ca44f16ac66965370d13d8760529c677541a9 against fc2890d8a1d418f678ae67f723b1e73880e5a4b0
confirms: round-3#1
Verdict: cleared
```
