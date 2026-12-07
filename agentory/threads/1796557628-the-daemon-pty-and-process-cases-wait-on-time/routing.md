# Routing: 1796557628-the-daemon-pty-and-process-cases-wait-on-time

| Axis | Answer |
|---|---|
| Review | through the review chain |
| Destination | open the pull request |
| Planning | framer |
| Implementation | crafter |
| Automation | yes |
| Merge | the orchestrator |
| Branch | test/977-the-daemon-pty-and-process-cases-wait-on-time |

Answered 2026-12-06 by the orchestrator, before the first edit, under the routing answer `agentic`.

## Why this way

The owner's words that delegate the work. In this session on 2026-12-05, in the one batch of release 0.5.0's request: "일단 적당햔량으로 잘라서 0.5.0으로 진행하는게 좋을듯"; "agentic (Recommended)"; "오케스트레이터가 merge (Recommended)". On 2026-12-06, after asking "우리 테스트코드 전체적으로 리팩토링필요가있는거아니야? 이전에도 여러이유때문에 한번 이프로텍트에서 리펙토링한걸로아는데?" and reading the orchestrator's recommendation to apply #970's way to the daemon, `pty` and `process` layers as one issue: "이렇게 이슈를 등록하고 -> 바로 다음 순서로 하는게 좋을거 같은데. 어차피 이게 해결되지않으면 여기 테스트에서 딜레이되는시간이 너무 많아질거같아"; and, while the issue was being filed: "리팩토링도 있지만 이미 죽거나 쓸모없거나 중복되는테스트에대한 처리도 필요할듯", which adds the dead, useless and duplicated cases of the whole suite to #977.

- **The issue:** #977, filed into the milestone `release: 0.5.0` from the owner's words above, as the next item after #970.
- **Planning: a framer**: the issue spans three layers and about twenty open issues, leaves open which the work closes, where the daemon's answer signs stand and how a loaded run of the changed files stands in the gate, and changes `docs/testing.md` *Waits*.
- **Implementation: a crafter**; **Review: the review chain**: it changes the harness of most of the suite and the gate.
- **Destination: a pull request into the release branch**; **Automation: yes**; **Merge: the orchestrator**, from the owner's answers above.
- **Order:** it stands on #970's helpers (`STATE_MS`, `answered-acts.ts`, the gate's slowed run), so its build waits for #970's squash merge and takes it by merging the base; the frame reads #970's branch with `git show origin/test/970-built-app-cases-keep-failing-on-the-hosted-runner:<path>`. #67 merges after it, as *The scope widened, 2026-12-06* states.
- **Branch:** cut from `origin/release/v0.5.0` at `c4da00e31` on 2026-12-06.

The rows are judged against the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.51.0.

## Models

On 2026-12-06 the owner asked "977 fable로 안해도될 사이즈야?", read the orchestrator's recommendation, and answered "너의 권장대로하자". The recommendation: the framer, the crafters of the wait phases, the proofers and the inspector run on Opus, the default of every role; the crafter of the phase that finds and removes dead, useless and duplicated cases runs on Fable, since that phase judges meaning across the whole suite and a wrong removal drops a case that pins a rule. Both models hold a context of 1M tokens, so the work's size is met by its phases and not by the model; Fable costs twice Opus per token. On 2026-12-07 the owner took that phase out of this work into #986 (*Judgments of the run*), so every role of this work runs on Opus, and the Fable crafter is #986's.

## The scope widened, 2026-12-06

On 2026-12-06, after a hosted `app` job failed a case of #970's class at a head the gate's slowed run had passed, the owner agreed to merge #970 with one hosted run at its final head ("그렇게하자") and then said: "977에서 전체적으로 지금까지발생했던 원격러너와 테스트관련 이슈들을 기반으로 리팩토링하는게 우선일거같아". This work therefore takes every open issue of a hosted-runner or test failure filed so far as its ground, the built-app layer's included, and not only the daemon's, `pty` and `process` cases; and it runs before #67's tail.
