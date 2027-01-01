# Review round 14: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: d6e6bc2645232fbddfeca7d1d86db88ac2f5bb8f, fixes eaf258aa38921519beb75712d181a6eaf7f7c0c2..d6e6bc2645232fbddfeca7d1d86db88ac2f5bb8f
```

The round reads the fix 55fd5dc33 of round 13's finding, which changes one comment, one sentence in both editions of `docs/architecture.md` and one row of `gaps.md`. It read nothing else and ran no test.

## Findings

None.

## Confirmations

```aicd
confirms: round-13#1
```

Line 92 says in both editions that a delete and an archive that removes the folder first wait for the turn and then read git, and the comment of `wordCommits` says "before their first read of git". Both acts read git only after that wait (`daemon-work-items.ts#deleteAsked`, `daemon-archive.ts#asked`). The row of `gaps.md` speaks of a session that started since the press, which both acts read as they begin to end the sessions, after that wait.

What matched: "what a cut stage left (`cut-stage-files.ts`)" in the list of what takes the worktree's turn. That module writes and commits what such a stage left in `tells` alone, and each of its three calls runs in the turn: before a stage of the chain, before Owlery merges, opens the pull request or rewrites its body, and after the merge.

Carried, not established again: everything else of the work, from rounds 5 to 13.

Cases that drive another program: none, since the range changes no test file.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified`. The range changes documents, a comment and records alone | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |
