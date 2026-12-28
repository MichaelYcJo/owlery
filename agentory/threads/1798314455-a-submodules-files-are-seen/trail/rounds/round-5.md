# Review round 5: 1798314455-a-submodules-files-are-seen

```aicd
target: 702dd9bd7792564eae1e0cbe79c225ece109630c, fixes c256f0034..702dd9bd7
```

A verifying round. `scratch` below is the round's scratch directory. Its probe drives the chain command, bundled from a clone at the target, over real git.

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```

What matched: `chainCommand` prints every refusal and every stop at one place, through `chain/says.ts#passOverAsked`. Run: `start`, `round`, a gate that wrote the file and a gate that did not run for it each end with the line once. A start over the worktree's own file with a submodule's file after it, a start over a tracked file of a submodule, an unknown subcommand and a call with a missing option hold no command and no line. `fix-pass`, `comments` and `inspect` leave by the same place (read). `ask` and `run` end in their own way and read no such path. A gate's printed output goes through the same cut, and a megabyte of it costs a few milliseconds.

What matched: the bundle's `inspection` skill. "Do what it names, but for what it says is the person's to decide" uses the words the line itself ends the command with, and "mend what the sentence leaves to you" holds where an answer's steps follow the refusal. No other text of the bundle sends a session to do what a refusal names.

```aicd
confirms: round-4#2
```

What matched: the pattern is the one round 4 ran over the record's names. The cases of `taken-back.test.ts` hold those names, a quoted one and one with a line break, over the sentence of a file and of a folder.

What matched: each sentence written since `c256f0034`, read beside its neighbouring states.

- Both editions of `docs/architecture.md` say one thing: the sentence names the command, a role of the daemon's chain gets it without, and the chain command tells a pane's session to wait for the person's word.
- `changelog.md`, the node `commit` of `user-flow.md` and C1 of the frame say the same. None says that Owlery keeps the session from running it, and `gaps.md` says that nothing does.
- The mended sentence of `gaps.md` on several paths holds the text of round 4's nit.

What matched: the merge `702dd9bd7` of `3f2c72f98` (#2127) has no text of its own. Its rule is that a stopped chain's reason stands on the work item's line until its pull request merges, and that no chain starts on merged work. This work says what a stop names and what ends it, and nowhere how long the line shows it or that a merged work item can start again. Both hold in both editions of `docs/architecture.md` and `docs/design.md`.

What matched: the two commands of `CLAUDE.md` *Review*. `case-candidates.mjs --new` prints two lines, and both stand: `submodule-look.test.ts:146` needs macOS's own file names, and `VIEWS` of `screenshots.ts:13` stands at the base.

Cases that drive another program: none in `apps/desktop/test/submodule-changes.test.ts`: the chain command in the case's own process, awaited to its end; `apps/desktop/test/taken-back.test.ts`: units over sentences the case gives; `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: the bundle's texts

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite, the lint and the typecheck pass at the merged tree | `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scratch/test_tmp_11.cjs`: ten calls of the chain command, over a new, a tracked and an own file and none | the line once after each of the four refusals that hold the command, and after no other |
| the same, `passOverAsked` over texts of 100,000 and 1,000,000 characters, plain, with 20 openings of the command and with the whole sentence | at most 33 ms, and the line after the whole sentence alone |
