# Review round 1: 1798035599-a-field-a-build-does-not-know-survives-a-write

```aicd
target: f9d860729 against origin/release/next
```

The code writes the unknown fields back as the issue asks, and the round found no defect in the three source files. Both findings are of sentences: the rule in `docs/architecture.md` and the changelog promise more than the two stores keep.

## Findings

### 1. The rule and the changelog leave out that a field inside a kept usage value of a window is dropped too

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:343`, `docs/architecture.ko.md:343`, `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/frame/design.md:71`, `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/frame/design.md:76`, `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/changelog.md:6`, `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/changelog.md:8`
evidence: executed `git grep -n -F -e 'usage limit value' -e '사용 한도 값' -- docs/architecture.md docs/architecture.ko.md agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write`, executed the probe of `## Probes` on `accounts.json`
```

Why it matters: `accounts.json` holds usage values in two kinds of list, and `docs/architecture.md:337` names them apart: the last limit values, and for each window the values that arrived since its last reset. It holds both for each account and for System default. `apps/desktop/src/daemon/accounts.ts:66` copies five named fields of each value in all four lists, and nothing keeps the rest. The probe put an unknown field into one value of each list, and a rename dropped all four.

The rule names one exception, "inside an account's usage limit value". For every other inner value it says that a field stays while the daemon holds the value it read, and it tells a later build to put a fact about a value inside that value. A builder who follows it and adds a field to a value of a window's history loses that field at the first write of an earlier build. The docstring of `AccountStore` (`apps/desktop/src/daemon/accounts.ts:150`) and *Out* of `frame/design.md` name both kinds correctly.

The changelog has the same gap in its second bullet. Its last bullet says that a field added by hand to "an entry of these two files" stays, and a usage value can be read as such an entry by a person who has the file open.

The search prints the statement in both editions of the rule, in the two copies under `## Rule changes`, in *Out* of `frame/design.md`, which is right, and in the changelog's second bullet. It is a sample, since it finds these words alone. The changelog's last bullet was found by reading.

```text
docs/architecture.md, and its copy in frame/design.md `## Rule changes`, in place of "A field inside an account's usage limit value is not kept.":
A field inside a usage value of `accounts.json` is not kept, whether the value is the last one of a window or one kept since the window's last reset, System default's among them.

docs/architecture.ko.md, and its copy in frame/design.md `## Rule changes`, in place of "계정의 사용 한도 값 안에 있는 필드는 남기지 않습니다.":
`accounts.json`의 사용량 값 안에 있는 필드는 남기지 않습니다. 한도마다 마지막으로 받은 값이든, 그 한도가 마지막으로 초기화된 뒤에 받아 둔 값이든 같고, System default의 값도 같습니다.

changelog.md, second bullet, in place of "A detail inside an account's usage limit value is not kept.":
A detail inside a usage value of an account is not kept.

changelog.md, last bullet, in place of the whole bullet:
- **A field you add by hand to a repository, a group, a work item or an account in these two files, while Owlery's daemon does not run, stays too** where Owlery does not know its name. Before, Owlery removed it at the next change.
```

```aicd
verdict: fixed 3c273b0a5
answer: Both editions, the design's rule changes and the changelog take the record's wording. The code is as it was.
```

### 2. A new value under a name the build knows is lost, and the rule says nothing of it while the changelog says Owlery keeps what it does not know

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:343`, `docs/architecture.ko.md:343`, `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/frame/design.md:71`, `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/frame/design.md:76`, `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/changelog.md:5`
evidence: executed the probe of `## Probes` on `waits` and on `accounts.json`, read `apps/desktop/src/daemon/chain/store.ts:131`, read `apps/desktop/src/daemon/accounts.ts:182`
```

Why it matters: a later build can add a value to a field and not a field. This repository has done so: `apps/desktop/src/shared/protocol-chain.ts:94` says that an earlier build drops the values `prerequisites` and `usage` of a chain's `waits` at its load. Such a value is still lost. In the probe a chain with `waits: "weather"` was written without `waits` at a pin of its work item. An account's `signedIn`, `loginEndsAt` and `keyed` with values this build does not read became null at a rename.

The same `waits` came back whole where the chain also held an unknown field, because `UnknownFields.keepValue` writes such a value as the file held it. That behaviour is the frame's (H1), and it does no harm, since the chain had not moved. It also agrees with `docs/architecture.md:340`, which says that a word on a login that does not read is left out and does not make the file unread. The behaviour needs no change.

The defect is that no text a later builder reads says it. The rule gives that builder instructions for a field added and for a field renamed, and none for a value added, though the paragraph is where the question is asked. The changelog's bold sentence says without a limit that Owlery "keeps what it does not know" in the two lists. The statements were found by reading both rules and the changelog whole, and no search lists them.

```text
docs/architecture.md, and its copy in frame/design.md `## Rule changes`, after the sentence that ends "such as a repository's `paneChain`.":
This rule is of fields and not of values: a value that the build does not read under a name it knows either makes the file one the daemon cannot read, or is read as none and is gone at the next write, unless it stands beside an unknown field inside a value that the daemon still holds as it read it.

and after the sentence that ends "and a fact about a value inside that value.":
A build that needs a new value of a field that earlier builds know puts it under a new name.

docs/architecture.ko.md, and its copy in frame/design.md `## Rule changes`, after the sentence that ends "더는 쓰지 않는다고 아는 필드도 남기지 않습니다.":
이 규칙은 필드에 대한 것이고 값에 대한 것이 아닙니다. 빌드가 아는 이름에 읽지 못하는 값이 있으면, 데몬은 그 파일을 읽지 못한 것으로 보거나 그 값을 없는 것으로 읽고 다음에 쓸 때 지웁니다. 데몬이 읽은 그대로 갖고 있는 값 안에서 모르는 필드와 함께 있을 때만 남습니다.

and after the sentence that ends "어떤 값에 대한 사실은 그 값 안에 둡니다.":
이전 빌드가 아는 필드에 새 값이 필요한 빌드는 그 값을 새 이름의 필드에 둡니다.

changelog.md, first bullet, in place of its bold sentence:
**Owlery now keeps the fields it does not know in your lists of repositories and accounts.**
```

```aicd
verdict: fixed 3c273b0a5
answer: Both editions, the design's rule changes and the changelog's bold sentence take the record's wording. The behaviour is as it was. The two nits are taken too, in `frame/plan.md` and `routing.md`.
```

## Confirmations

What matched: the change does what the issue asks. An unknown field of the file, a repository, a group, a work item and an account stands after a read, a write, a second start and a second write, read in `apps/desktop/src/daemon/unknown-fields.ts:73`, `apps/desktop/src/daemon/repositories.ts:473` and `apps/desktop/src/daemon/accounts.ts:197`, and run in the probe.

What matched: what worked before still works. Both stores build their own objects as they did, the module lays the kept fields over the text alone, and a file with no unknown field gives the text it gave.

What matched: the tests protect the change. The phase record claims a break of each seam of the two stores, and the round ran two of them again, the test of a setup's state and the keep of `hotfixMerges`. Cases failed on each.

What matched: an unknown field does not come back at a wrong place. The module holds it by the store's own object and by no id, so a removed entry takes its fields along, and an entry made later starts with none. The load pairs each object with the file's entry at the same place in the list, so ids swapped by hand move with the object they stand in, and two entries of one id do not mix. An archive and a restore change the same object, so an entry's fields stay, and the block of ports the archive frees takes its own fields along. An equal value put in place of the one read is another object and carries none, which is what the rule says of a value the daemon puts there. A file that is unread at the start gives the store nothing, and is read whole at the start after a person puts it back.

What matched: names of `Object.prototype` and names like a number come back as they stood, at the top of the file and inside a chain. A name like a number moves to the front of its object, and no reader stands on the order.

What matched: no message to a client, no manifest of an archive and no other file carries an unknown field. The stores' objects hold none, since `chainOf`, `pullRequestOf` and `setupOf` copy named fields at each depth, and nothing but `UnknownFields.text` reads what the module keeps.

What matched: the fields known as no longer used are `paneChain` and a chain's `reviewedAt`. A script read the fields of each interface the two files hold at every commit that changed its file, and found no other that left.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints two lines, and each pair stands. `apps/desktop/test/accounts.test.ts:276` and `apps/desktop/test/repositories-file.test.ts:489` have like titles and hold the two stores' own readings of an unread file, and a break of one store's reading leaves the other's case green. `apps/desktop/test/daemon-accounts.test.ts:213` and `apps/desktop/test/daemon-repositories.test.ts:154` hold the real path of two files, each through its own message of a client.

Two limits were met that no finding stands on, since only an edit by hand reaches them. An unknown number that a double does not hold loses its last digits, as `JSON.parse` reads it. An unknown value nested some thousands of lists deep makes each write of the file throw, where a depth of 1,000 is written.

## Nits

| What differs | Location |
|---|---|
| "An edit by hand that adds a key to one of the two files now stays there" holds of a repository, a group, a work item, an account and the top of a file. A key added inside a usage value goes, and one inside a chain goes with the chain | `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/frame/plan.md` *Operational impact* |
| The work is said to cover nine files, and the frame chose two of the daemon's files | `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/routing.md` *Why this way* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the work stays with the two files or narrows to `repositories.json` | `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/frame/questions.md` Q1 | the person |
| Whether the whole suite, the lint and the typecheck hold over the change, on which the lists of known fields rest: a field missing from one fails the typecheck alone | `agentory/threads/1798035599-a-field-a-build-does-not-know-survives-a-write/gaps.md` | the orchestrator, at the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_283.test.ts` in `apps/desktop` of the round's clone: a store on a chain with `waits: "weather"`, alone and beside an unknown field, then a pin | alone, the chain is written with no `waits`; beside the unknown field, with `waits: "weather"` and that field |
| the same file: an account store on an unknown field in the account, at the top, and in one value of each of `limits`, `history`, `systemLimits` and `systemHistory`, with `signedIn`, `loginEndsAt` and `keyed` that do not read, then a rename | the field stands in the account and at the top, and in none of the four lists; the three known fields are null |
| the same file: `__proto__`, `toJSON` and `7` at the top, and `__proto__`, `constructor` and `3` in a chain, then a pin | each stands with its value |
| the same file: the number 12345678901234567890, and lists nested 1,000, 3,000 and 10,000 deep | the number is written as 12345678901234567000; the depth 1,000 is written, and the other two throw `RangeError` at the write |
| the same file: an unknown value of 7 MB, and a store of 300 work items with 50 stages each and no unknown field, 2.8 MB | the first is written in 59 ms, and the second in 11 to 12 ms, of which a plain `JSON.stringify` of it takes 2 to 3 ms |
| `agentic mutate apps/desktop/src/daemon/repositories.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/repositories-file.test.ts test/repositories.test.ts --bail 1"`, with the test of a setup's state taken out, and with the keep of `hotfixMerges` taken out | 2 mutants, 2 red, 0 survived |
