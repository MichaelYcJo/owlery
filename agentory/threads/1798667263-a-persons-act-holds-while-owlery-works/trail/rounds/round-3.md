# Review round 3: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: eef53e8ce0a03507ac37090542a7dfc2b8e88be1, fixes 2d7143e186aa1deca37175298365ca6e8eb801c0..eef53e8ce0a03507ac37090542a7dfc2b8e88be1
```

A short verifying round over the last commit, which changes two sentences of `docs/architecture.md`, their Korean twins and two comments, and no code. The merge of the base, 6c04aa7a9, and the gate's and the inspection's records were left out, as the orchestrator asked.

## Findings

### 1. The rule still says that nothing is awaited between the look and the start of every write

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:700`, `docs/architecture.ko.md:700`
evidence: read `apps/desktop/src/daemon/release-close-github.ts:237`, `apps/desktop/src/daemon/release-merge.ts:123`, `apps/desktop/src/daemon/github.ts:183`
```

The sentence the inspection withheld on stands unchanged: "The daemon looks right before it starts the git or the `gh` of a write for a release, and awaits nothing between the look and the start." The new sentence follows it with no word that says it is an exception, and "That holds for each write to the remote or to GitHub of ... its settle and of its close" follows both.

Why it matters: a merge and the push of the tag are writes of the close, so the rule says of them that nothing is awaited. `tagRelease` awaits the signature between its look and the push, and `runProcess` awaits the read of git's configuration between a merge's look and its `gh`. The comment this commit wrote in `release-merge.ts` says the second, and the rule's own next sentence says the first, so two sentences of the tree disagree. The rule names the wait of the tag only as an aside and the wait of a merge nowhere. The head of `release-removal.ts` says it rightly: these two "can wait between the look and the start".

```md
<!-- docs/architecture.md:700, in place of the two sentences from "The daemon looks right before" to "may take minutes." -->
The daemon looks right before it starts the git or the `gh` of a write for a release, and awaits nothing between the look and the start, except for a merge, and for the making and push of the tag as one write. Each of those two is looked at once before it begins and noted until it ends, so no removal begins in between, though git's configuration is read before a merge's `gh` starts and a signature of the tag may take minutes.
```

```md
<!-- docs/architecture.ko.md:700, in place of the three sentences from "데몬은 릴리스를 위한 쓰기의" to "제거가 시작되지 않습니다." -->
데몬은 릴리스를 위한 쓰기의 git이나 `gh`를 시작하기 바로 전에 보고, 본 때와 시작하는 때 사이에 아무것도 기다리지 않습니다. 머지와, 한 쓰기로 치는 태그 만들기와 푸시는 예외입니다. 이 둘은 시작하기 전에 한 번 보고 끝날 때까지 적어 둡니다. 그래서 머지의 `gh`를 시작하기 전에 git의 설정을 읽고 태그의 서명에 몇 분이 걸려도, 그 사이에 제거가 시작되지 않습니다.
```

```aicd
verdict: fixed 2bd8e6f97
answer: Both editions name a merge, and the making and push of the tag, as the exception, with what each waits for, in the words the finding gives. The frame says the same of a look.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `docs/architecture.md:697` cites the rule by the words it opens with, and the old words stand nowhere under `docs`, `apps` and `scripts`.

What matched: whether each other changed sentence is true of the code.

- Line 697, "The making and the push of the tag are one write, so it does not look between them": `tagRelease` asks `begins` once, before the making, or before the push where the clone holds the tag already.
- Line 700, "looked at once before they begin and noted until they end": `begins` looks and notes in one step with nothing awaited, and both callers end the note in a `finally`. This holds for the release's merge, the settle's merge and the tag, also where the signature fails or the daemon's close ends the call.
- `release-merge.ts`, "only git's configuration is read": `begins` is followed at once by `mergePullRequest`, whose `runProcess` awaits `hookEnvironment` alone before the start.
- `release-removal.ts`: the head names the exception and its reason.

The two editions say one thing in both changed lines, the fault of finding 1 included. The changelog's "looks right before each step of opening, settling and closing a release" is true, since the tag is one step. The comments of `daemon-release-close.ts`, `daemon-release-settle.ts`, `daemon-releases.ts`, `daemon-repositories.ts`, `release-close-github.ts` and `github.ts` on the look were read, and none says that a merge or the tag awaits nothing.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|
| A "look" is defined as "with nothing awaited between the two", and *Scope* 1 lists the merges and the tag among the writes looked at. *Scope* 2 holds them by the refusal of a removal, so a reader builds the right thing | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -c -F 'Owlery makes no write for a release' -- docs apps scripts` | No line |
