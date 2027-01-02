# Review round 11: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: d0666870a66d264ee626ec861d08600b7b303fc1, fixes 59c34659e91e14ac5feaea36b68a3c9bfd6e5bab..d0666870a66d264ee626ec861d08600b7b303fc1
```

The round reads the words that round 10 asked for. Outside the records the range changes seven lines, each a comment or a sentence of a document, and no code. Nothing was run, since no line of it runs.

## Findings

### 1. Three more comments say that a `gh` or a `git` of Owlery's starts in a worktree

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-method.ts:7-8`, `apps/desktop/src/daemon/base-again.ts:5-7`, `apps/desktop/src/daemon/git-programs.ts:1-2`
evidence: read the three heads against `worktree-starts.ts` and `github.ts#GitHubCli`
```

Why it matters: it is the sentence of round 10's finding at three places its search did not list, since a line break or a comma stands inside the words. Both programs start in the main checkout since phase 1. Nothing a person meets is wrong, and words alone change:

- `merge-method.ts`, for "through the person's `gh` in a work item's worktree": "through the person's `gh` for a work item's worktree".
- `base-again.ts`, for "through the person's `gh`, in a work item's worktree for a work item's merge, and in the repository's folder for a release": "through the person's `gh`, for a work item's worktree at a work item's merge, and in the repository's folder for a release". The rest of the sentence, "'s merge", stays.
- `git-programs.ts`, for "at a git Owlery starts in a linked worktree": "at a git Owlery starts for a linked worktree", as the same rule reads in `docs/architecture.md`.

The search joined the lines of each comment first, and then read every sentence that names `gh` with a worktree, and every one that says a `git` starts, runs or is started in one. It took the tracked documents, the code, the tests, the scripts and the role texts, in both languages, and not the records of work items. What states the fact in words of another kind would escape it.

```aicd
verdict: fixed 13bc0a910
answer: The three comments take the round's words. No line that runs changed, and no case holds a comment. Cases that drive another program: none, since the fix changes no test file.
```

## Confirmations

```aicd
confirms: round-10#1
```
What holds: the four places read as the round gave them, and both editions of `docs/architecture.md` say the same: that `gh` starts in the main checkout, also where the worktree is gone. The three comments of the nit say "for" a worktree.

What matched, the sentences that stay: "runs git in the worktree" in the heads of `file-reads.ts`, `merge-take-back.ts`, `shared-state.ts`, `small-change.ts` and `worktree-git.ts` says where git works, which `-C` gives it, and not where it starts. In the documents no sentence of either language still has `gh` or a `git` of Owlery's start in a work item's worktree.

Cases that drive another program: none, since the range changes no test file.

The range adds no line to a file past the guide, so the `One subject:` lines of round 10 stand.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at this tree is `unverified`, as `gaps.md` labels it | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |

## Probes

None.
