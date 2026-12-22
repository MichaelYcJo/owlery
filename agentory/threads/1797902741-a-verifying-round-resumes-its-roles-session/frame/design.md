# Design: a verifying round and a later inspection resume their role's session

The tree as read at `6ec1da435`.

## Scope

In scope:

1. The ledger's entry of a headless session gains what a later stage needs to judge a resume: how large the session's context came to stand, until when the provider keeps it in its cache, and which rules text it ran under (H1). S1 and S2.
2. The daemon starts a stage on an earlier conversation through the adapter, and the entry of such a start names the conversation and holds that start's usage alone (H2, H3). S3, S4 and S5.
3. One module judges whether a stage resumes, and which conversation: `apps/desktop/src/daemon/session-resume.ts`. It decides from values it is handed, by the conditions of H4 that the ledger, the records and the start answer, and starts nothing. Whether somebody took the conversation up since is read as the session starts. S6 to S12, S16 and S17.
4. A verifying round of the daemon's chain, round 2 or a later one, resumes the session that ran the round before it, where H4 holds. Its prompt says so (H5), and `apps/desktop/role-bundle/agents/proofer.md` and `skills/code-review/SKILL.md` *Two stages, in order* of the bundle say what a resumed round reads (H6). S6 and S13.
5. A later inspection of the daemon's chain resumes the session that ran the newest inspection, where H4 holds. Its prompt says so (H5) and carries the paths and the diff since that inspection's commit in place of the branch's whole diff, and `apps/desktop/role-bundle/agents/inspector.md` says what a resumed inspection reads (H6). S7 and S14.
6. The docstrings of `apps/desktop/src/daemon/daemon-chain-run.ts` that call each round and each inspection a fresh session say what holds after the work.
7. The reading that shows whether the resume saved what it costs, and what each result decides (*The reading that shows the saving*).

Out of scope:

- Round 1 and a first inspection start fresh, so a party's independence from the build holds as the issue's second *Done when* item asks. No stage resumes a session of another role.
- A fix pass, a build and a judgment start fresh as before. The issue names the round and the inspection alone; *What the daemon could do beyond the issue* names the fix pass.
- A round or an inspection that a pane's session starts as a subagent. The daemon does not start that agent, and its ledger entry holds no session.
- A pane's resume, `apps/desktop/src/daemon/daemon-resume.ts`, stays as it is.
- The releases in `apps/desktop/role-bundle/taken.json` stay as they are: each text this work changes still has changes between its release there and AgenticSeal 0.67.0 that no work item of this release weighs (`frame/grounding.md` *Facts*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. An entry says how the session stood | Given a role session whose model calls each reported their tokens / When it ends, by itself or stopped / Then its ledger entry holds `kept` as H1 states | A case over the daemon's ledger with the fake adapter, and a case of the Claude adapter over a recorded role stream of the tree |
| S2. An entry of an older build | Given a ledger line without `kept` and `resumed`, or a pane's stage, or a broad gate / When the daemon reads it / Then the entry reads with both null, no line counts as unread for it, and no stage resumes its session | A case of the ledger |
| S3. A resumed start's cost is its own | Given a conversation whose earlier starts cost C / When a resumed start ends and the agent reports a cumulative cost of C + D / Then the entry's cost is D, its tokens for each model are that start's alone, and the budget, the inspection sheet and the ledger's export count each start once | A case of the adapter over a stream of two starts, and a case that sums the work item's entries |
| S4. A resumed start is stopped | Given a resumed start stopped at its limit, at its budget or with the daemon / When its entry is written / Then it names the conversation in `resumed`, and the next start of that stage is fresh | A case of the decision, and one over the daemon |
| S5. A resume the agent refuses | Given a conversation the agent no longer finds / When the daemon starts the stage on it / Then the stage fails with the agent's own error as any stage does, its entry names the conversation in `resumed`, and the chain's next start of that stage is fresh | A case over the daemon with the fake adapter |
| S6. A verifying round resumes | Given round 1 finished, its record committed and a fix pass made / When the chain starts round 2 and every condition of H4 holds / Then the session of round 1 is resumed under the same id, and the entry of round 2 names it in `resumed` and in `session` | A case over the daemon, and a run by hand of the installed Claude Code against `apps/desktop/test/model-stand-in.ts` |
| S7. A later inspection resumes | Given an inspection whose verdict reads `withheld`, `undecided`, or `cleared` and since lapsed / When the chain starts the next one and every condition of H4 holds / Then the session of that inspection is resumed, and the new verdict block names the same session in `inspected-by:` | As S6 |
| S8. A finding round starts fresh | Given round 1, or a round after the frame was reframed since the round before it / When the chain starts it / Then its session is new | A case of the decision for each |
| S9. A first inspection starts fresh | Given no verdict block / When the chain starts the inspection / Then its session is new | A case of the decision |
| S10. An inspection after a round read the repair starts fresh | Given a verdict, and a round record whose target names a commit after the verdict's / When the next inspection starts / Then its session is new and its prompt is the one of today | A case of the decision |
| S11. A session past the bound | Given an earlier session whose context stands over 200,000 tokens, or whose cache time has passed at the start / When the stage starts / Then its session is new | A case of the decision at the bound and one token over, and at the time and after it |
| S12. A session another start could not go on from | Given an earlier session under another account, another model or another rules text, a start whose adapter was given no version and so names no rules, or a session whose conversation the account's folder no longer keeps / When the stage starts / Then its session is new | A case of the decision for each, one over the daemon, and one of the adapter with no version |
| S13. What a resumed round reads | Given a resumed round / When the proofer works / Then it reads the round before's record, the fix diff with the code it calls and the records the range changed, holds what it read earlier in the other records against the fix diff, and reaches each verdict again at the new target | A case that reads the definition in the tree, and the orchestrator's run of a real round |
| S14. What a resumed inspection reads | Given a resumed inspection / When the inspector works / Then it is handed what changed since the newest verdict's commit, and takes no row of its earlier section as a result at the new commit | A case of the prompt, and a case that reads the definition in the tree |
| S15. The daemon ends between two stages | Given a daemon that ended after round 1 / When a new daemon goes on with the chain / Then it decides on round 2 from the ledger, the committed records and what the account's folder holds, as the daemon before it would have, and from nothing the ended daemon kept | A case over the daemon started again on the same run folder |
| S16. A conversation somebody took up | Given an earlier session whose conversation was written to after its entry ended, or runs in a process now, or whose live listing cannot be read / When the stage starts, a stage that waited for the machine among them / Then its session is new, its prompt names no earlier session, and its entry names none in `resumed` | Cases over the daemon, one of them a stage that waited, and a case of the Claude adapter on a transcript's time |
| S17. A repository's own definition | Given a round whose stage runs an agent definition of the repository's own workflow / When the chain starts round 2 / Then its session is new, since the rule H5 cites stands in the bundle's definition | A case over the daemon |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | A ledger entry's field `kept`: `{ "context": <tokens>, "until": <milliseconds on the daemon's clock>, "rules": <text> }` or null. `context` is the largest, over the session's model calls, of input tokens, tokens read from the cache and tokens written to it, added. `until` is the time of the session's last model call plus the lifetime its cache writes named, the shorter where they named two. `rules` is a digest of the rules text, the agent's definition and Owlery's version the start was given. Null where the agent reported no call or named no cache lifetime, where the adapter was given no version and so names no digest, for a pane's stage, for a broad gate, for a stage a crash cut, and in a line written before entries held it. A value of another shape makes the line one the daemon could not read, as a malformed field does today | Phases 2 and 3, and whoever takes the reading of the saving |
| H2 | A ledger entry's field `resumed`: the id of the conversation the start was asked to go on with, or null for a start on a new conversation and in a line written before entries held it. It is written wherever a resume was asked, also where the start failed before the agent named a session | Phases 2 and 3, and whoever takes the reading of the saving |
| H3 | A role start of the adapter may name a conversation to go on with, and what the conversation's earlier starts used, summed over the ledger's entries whose `session` is that conversation. The adapter reports the start's own usage: what the agent reports less that sum, for the cost and for each model's tokens. A figure that would fall below zero is reported as the agent gave it. The Claude adapter passes `--resume <id>` and no `--fork-session`. An adapter that cannot resume a role session says so, and the daemon starts each stage fresh through it | Phase 3, and a later adapter |
| H4 | A stage resumes a conversation only where each of these holds, and starts fresh otherwise. (a) The stage is round N with N at least 2, and the frame holds no line that it was reframed after round N-1; or it is an inspection after a verdict block, no round record's target names a commit after that block's, and that block's commit is an ancestor of the one now inspected. (b) For a round, the conversation is the `session` of the newest entry of the work item for round N-1, whose `head` is the commit the record of round N-1 names as its target. For an inspection, it is the session `inspected-by:` of the newest verdict block names. (c) The newest entry that names the conversation, in `session` or in `resumed`, is the entry of that round or that inspection, and it is `finished`. (d) Its `kept` stands, with `context` at most 200,000 and `until` after the daemon's clock at the decision. (e) Its account, its model and its `rules` are those the start would be given. (f) The account's folder still keeps the conversation, nothing was written to it later than one second after the entry of (c) ended, and no process runs it. A write that late is somebody else's: Claude Code 2.1.354 wrote its own last line 2 to 19 ms after the result the entry ends at (measured 2026-12-22 against a stand-in model). (g) The stage runs no agent definition of the repository's own. (a) to (e) and (g) are decided as the session begins, and (f) as it starts, past any wait for the machine; what (f) cannot read counts as not holding. (e) compares an account by its id, so it does not see a person's sign-in to another login under the same account: such a start is the CLI's to refuse, and a refusal ends as S5 says | Phase 3 |
| H5 | The line a resumed stage's prompt carries among its first lines: `- This session ran round <N-1> of this work item, and *A resumed round reads what changed* of your definition binds it.` for a round, and `- This session ran the newest inspection of this work item, and *A resumed inspection reads what changed* of your definition binds it.` for an inspection. A fresh start's prompt carries neither | The proofer and the inspector |
| H6 | The two rules H5 names, each opening with those words in bold. **A resumed round reads what changed**: read the record of the round before, then the fix diff with the code it calls, then each record of the work item the range changed, and hold each sentence read earlier in a record a later step acts on against the fix diff too, since the range does not show a record the fix made false. A round on a new session alone reads every such record whole. Work at the new target, and in a new clone where a run needs one, since the scratch folder of the earlier round is gone. Open no document of the bundle again that this conversation holds. Carry no verdict: each close is answered, and each run a verdict rests on is taken again, at the new target. **A resumed inspection reads what changed**: read what the rule on a later run gives, as a fresh session does. No row of the earlier section is a result at the audited commit, so each read and each run that rule gives is taken again there. *Two stages, in order* of `skills/code-review/SKILL.md` says that its order binds a round on a new session, and that a resumed round reads the diff with the frame already in its context | The proofer and the inspector |

### The reading that shows the saving

The reading is of `ledger.jsonl`, over the entries of a repository whose `chain.kind` is `round` with `chain.round` at least 2, and apart from them those whose kind is `inspection` after the work item's first. It compares the median `usage.costUsd` of the finished entries whose `resumed` names a conversation with the median of those whose `resumed` is null. A resumed entry whose tokens written to the cache reach the `kept.context` of the entry before it on that conversation paid for the whole context again, and is counted beside the medians. Beside the medians it counts, for the resumed rounds and for the fresh ones, the `reopens:` lines their records hold and the closes they answered, since a cheaper round that reopens less may only have read less strictly.

The orchestrator of the release that carries the work takes it once five resumed rounds stand, and again for the inspections once five of those stand. Where the median of the resumed entries is not below the median of the fresh ones, the resume of that stage is taken out. Where resumed rounds reopen a smaller share of the closes they answer than fresh ones do, the orchestrator reads those closes again before it keeps the resume. The medians compare unlike rounds, since a small fix gives a cheap round either way, so the reading names the two sets of rounds beside them.

### What the daemon could do beyond the issue

- Resume the crafter's session for a fix pass. The adapter and the ledger's fields serve it as they stand after phase 2, and only the conditions and the crafter's text are new. It is a follow-up issue.
- Hand every later inspection the diff since its last verdict, a fresh one too. A fresh inspector has not read the rest of the branch, so this changes what an inspection covers, and it is a follow-up issue at most.
- Show in the inspection sheet that a stage went on from an earlier session. The entry holds it (H2), and no reader has asked for it.
- Start the next stage before a warm conversation leaves the cache, where two work items wait for the machine. It needs the reading above first.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: | 에이전트에게 주는 것 | 그 역할, 그 단계에 필요한 규칙과 앞 단계의 파일 | 에이전트는 매번 새로 뜨고, 읽는 바이트마다 토큰이 들기 때문입니다 |
  to: | 에이전트에게 주는 것 | 그 역할, 그 단계에 필요한 규칙과 앞 단계의 파일 | 에이전트는 다른 역할의 대화 없이 시작하고, 읽는 바이트마다 토큰이 들기 때문입니다 |
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: **데몬은 비용 장부를 실행 폴더에 두고, 끝난 단계마다 항목을 하나 적으며, 무엇을 지워도 항목은 빠지지 않습니다.** 항목에는 그 작업, 단계가 시작될 때의 저장소 폴더와 브랜치, 역할과 단계, 그 단계를 띄운 모델, 데몬의 시계로 단계가 시작된 때와 끝난 때, 어떻게 끝났는지, 어댑터가 알린 사용량, 단계의 세션이 시작될 때 워크트리의 head가 가리킨 커밋(전체 검사라면 그 명령이 돈 커밋), 에이전트가 알린 세션 자신의 id, 에이전트 정의와 모든 역할이 싣는 두 문서 다음에 워크플로가 그 단계에 준 문서, 그리고 단계가 도는 동안 계정의 사용 창마다 오른 만큼([사용량 읽기](#사용량-읽기))이 담깁니다.
  to: **데몬은 비용 장부를 실행 폴더에 두고, 끝난 단계마다 항목을 하나 적으며, 무엇을 지워도 항목은 빠지지 않습니다.** 항목에는 그 작업, 단계가 시작될 때의 저장소 폴더와 브랜치, 역할과 단계, 그 단계를 띄운 모델, 데몬의 시계로 단계가 시작된 때와 끝난 때, 어떻게 끝났는지, 어댑터가 알린 사용량, 단계의 세션이 시작될 때 워크트리의 head가 가리킨 커밋(전체 검사라면 그 명령이 돈 커밋), 에이전트가 알린 세션 자신의 id, 에이전트 정의와 모든 역할이 싣는 두 문서 다음에 워크플로가 그 단계에 준 문서, 단계가 도는 동안 계정의 사용 창마다 오른 만큼([사용량 읽기](#사용량-읽기)), 세션의 컨텍스트가 가장 컸을 때의 크기, 제공자가 그 컨텍스트를 캐시에 두는 때까지의 시각, 세션이 받은 규칙 글의 다이제스트, 그리고 앞선 대화를 이어 시작했으면 그 대화가 담깁니다. 앞선 대화를 이어 시작한 단계의 사용량은 그 단계가 쓴 것만입니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 회차는 파일만 읽는 새 proofer 세션입니다.
  to: 회차는 파일만 읽는 proofer 세션이고, 1회차는 언제나 새 세션입니다.
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **확인 회차는 새 세션보다 싸게 들 때 앞 회차의 세션을 이어 시작합니다.** 그 세션의 컨텍스트가 200,000 토큰 이하이고, 제공자가 그 컨텍스트를 아직 캐시에 두고 있고, 계정과 모델과 규칙 글이 같고, 그 뒤로 프레임을 다시 짜지 않았고, 그 회차가 끝난 뒤로 아무도 그 대화에 쓰지 않았고, 그 대화를 돌리는 프로세스가 없을 때 데몬이 이어 시작합니다. 그 밖에는 1회차처럼 새 세션으로 시작하므로, 지적을 찾는 쪽이 다른 쪽이 읽은 것에서 출발하는 일은 없습니다. 사람이 그 대화에서 한 말은 그렇게 말해 주는 기록 없이 회차의 판단에 닿게 되므로, 누가 그 대화를 이어 갔는지 데몬이 알 수 없을 때도 회차는 새 세션으로 시작합니다. 저장소가 직접 둔 정의로 도는 회차는 언제나 새 세션으로 시작합니다. 이어 시작한 회차가 무엇을 읽는지 정한 규칙이 Owlery의 정의에 있기 때문입니다. 캐시에서 다시 읽는 대화는 입력 가격의 20분의 1이 들고, 캐시를 떠난 대화는 그 가격의 두 배로 다시 적힙니다. 그래서 캐시의 시간이 지난 뒤에 이어 시작하면 아끼는 것보다 더 듭니다. 이어 시작한 회차는 판정을 넘겨받지 않고, 닫힘 하나하나에 새 target에서 다시 답합니다.
    check: apps/desktop/test/session-resume.test.ts apps/desktop/test/chain-resume.test.ts
- change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: | `--resume <세션 ID>`, `--session-id <uuid>` | `--resume`은 프로세스가 끝난 칸과 사람이 대화를 가져온 칸을 같은 ID의 새 프로세스에서 그 대화로 시작합니다.
  to: | `--resume <세션 ID>`, `--session-id <uuid>` | `--resume`은 프로세스가 끝난 칸과 사람이 대화를 가져온 칸을 같은 ID의 새 프로세스에서 그 대화로 시작하고, 확인 회차를 앞 회차의 세션에서 출력 모드로 이어 시작합니다. 이때 Claude Code 2.1.354는 대화 전체의 비용과 토큰을 알리고, 처음 시작할 때의 시스템 프롬프트를 그대로 씁니다(2026-12-22에 대역 모델로 실험).
- change
  file: docs/architecture.md
  section: State lives in three places
  from: | What is given to the agent | The rules that role and that stage need, and the previous stage's files | An agent starts fresh every time, and every byte it reads costs tokens |
  to: | What is given to the agent | The rules that role and that stage need, and the previous stage's files | An agent starts with no conversation of another role, and every byte it reads costs tokens |
- change
  file: docs/architecture.md
  section: State lives in three places
  from: **The daemon keeps the cost ledger in its run folder, one entry for each stage that ended, and no delete takes an entry out.** An entry holds the work item, its repository's folder and its branch as they stood when the stage started, the role and the stage, the model the stage was launched on, when the stage started and ended on the daemon's clock, how it ended, what the adapter reported it used, the commit the worktree's head named when the stage's session started, or the commit a broad gate's command ran on, the session's own id as its agent named it, the agent's definition and the documents the workflow gave the stage, after the two every role carries, and how far each usage window of its account rose while the stage ran ([Reading usage limits](#reading-usage-limits)).
  to: **The daemon keeps the cost ledger in its run folder, one entry for each stage that ended, and no delete takes an entry out.** An entry holds the work item, its repository's folder and its branch as they stood when the stage started, the role and the stage, the model the stage was launched on, when the stage started and ended on the daemon's clock, how it ended, what the adapter reported it used, the commit the worktree's head named when the stage's session started, or the commit a broad gate's command ran on, the session's own id as its agent named it, the agent's definition and the documents the workflow gave the stage, after the two every role carries, how far each usage window of its account rose while the stage ran ([Reading usage limits](#reading-usage-limits)), how large the session's context came to stand, until when the provider keeps it in its cache, a digest of the rules text it ran under, and the conversation the stage was started on, where it went on with an earlier one. The usage of a stage that went on with an earlier conversation is that stage's alone.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A round is a fresh proofer session that reads files only.
  to: A round is a proofer session that reads files only, and round 1 is always a new one.
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A verifying round resumes the session of the round before it where that costs less than a new one.** The daemon resumes it where the session's context stands at 200,000 tokens or under, the provider still keeps that context in its cache, the account, the model and the rules text are the same, the frame was not reframed since, nobody wrote to the conversation after that round ended, and no process runs it. Otherwise the round starts a new session, as round 1 always does, so no party that looks for findings starts from another's reading. What a person says in the conversation would reach the round's judgment with no record saying so, so where the daemon cannot tell whether somebody took the conversation up, the round starts a new session too. A round that runs a definition of the repository's own always does, since the rule a resumed round reads by stands in Owlery's own definition. A conversation read again from the cache costs a twentieth of its input price, and one that left the cache is written again at twice that price, so a resume past the cache's time costs more than it saves. A resumed round carries no verdict: it answers each close at the new target.
    check: apps/desktop/test/session-resume.test.ts apps/desktop/test/chain-resume.test.ts
- change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: | `--resume <session ID>`, `--session-id <uuid>` | `--resume` starts a pane whose process has ended on its conversation, and a pane a person brings a conversation into, in a new process under the same id; `--fork-session` would give it a new one.
  to: | `--resume <session ID>`, `--session-id <uuid>` | `--resume` starts a pane whose process has ended on its conversation, and a pane a person brings a conversation into, in a new process under the same id, and it starts a verifying round on the session of the round before it in print mode. Claude Code 2.1.354 then reports the cost and the tokens of the whole conversation, and keeps the system prompt of the first start (probed 2026-12-22 against a stand-in model); `--fork-session` would give it a new one.
- change
  file: docs/product.ko.md
  section: 검수는 제품의 것이고, 어디서든 같은 모양으로 나옵니다
  from: 판정하는 세션은 새로 떠서 파일만 읽고 시작하므로, 다른 Claude 세션이 만든 것을 Claude 세션이 판정할 수 있습니다.
  to: 판정하는 세션은 만든 세션의 대화를 하나도 갖지 않고 파일만 읽으므로, 다른 Claude 세션이 만든 것을 Claude 세션이 판정할 수 있습니다.
- change
  file: docs/product.ko.md
  section: 성능에서의 차이
  from: 대화가 길어지며 컨텍스트가 쌓이지 않습니다 |
  to: 확인 회차는 앞 회차의 세션을 이어 시작할 수 있지만 컨텍스트가 한도 안일 때만 그러므로, 대화가 길어지며 컨텍스트가 쌓이지 않습니다 |
- change
  file: docs/product.md
  section: The inspection belongs to the product and looks the same everywhere
  from: The judging session starts fresh and reads only files, so a Claude session can judge what another Claude session built.
  to: The judging session holds nothing of the building session's conversation and reads only files, so a Claude session can judge what another Claude session built.
- change
  file: docs/product.md
  section: Where performance differs
  from: Context does not pile up as a conversation grows |
  to: A verifying round may go on from the session of the round before it, and only under a bound on its context, so context does not pile up as a conversation grows |

## Removes

- nothing
  why: the work adds a second way to start a verifying round, and with phase 3 a later inspection, and the fresh start stays for every case H4 leaves out. The sentences it takes back are the `from` texts of `## Rule changes` and the docstrings of *Scope* item 6. The mechanism it adds has its own way out, *The reading that shows the saving*.

Framed 2026-12-22 by framer, before the build.
