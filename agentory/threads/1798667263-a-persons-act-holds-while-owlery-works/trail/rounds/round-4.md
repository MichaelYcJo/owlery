# Review round 4: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 17f28e0b0807518340755acd6f3bb93d50bd93c0, fixes eef53e8ce0a03507ac37090542a7dfc2b8e88be1..17f28e0b0807518340755acd6f3bb93d50bd93c0
```

A verifying round over the fix of round 3, 2bd8e6f97, which changes line 700 of both editions and one paragraph of the frame, and no code.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `docs/architecture.md:700` and `docs/architecture.ko.md:700` now name a merge, and the making and push of the tag, as the exception to "awaits nothing between the look and the start", with what each waits for: git's configuration before a merge's `gh`, and the signature of the tag. That is what `tagRelease`, `delegatedMerge` and `runProcess` do, and what the comments in `release-merge.ts` and `release-removal.ts` say. The two editions say one thing.

```aicd
confirms: round-2#1
```
What holds: `docs/architecture.md:697` still cites the rule on a removal by the words that rule opens with, and the fix changed neither.

What matched: whether the sentence added to `frame/design.md` *Scope* is true. A merge and the tag can wait after the look, and *Scope* 2 refuses a removal meanwhile, so the nit of round 3 is answered.

Cases that drive another program: none

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

None.
