# Design: 1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition

The tree as read at `b3a992390`.

## Scope

The orchestrator files an idea or a minor defect as an issue only where a stated condition holds, and reports the rest.

1. **The conditions** (S1 to S4) stand once, in `docs/roadmap.md` *Releases and the tracker*, below the list of tests that sort a new issue, and in its Korean edition.
2. **What they reach** (S5, S6): an issue only test 6 or 7 would take. Tests 1 to 5, issues cut from decided work and issues a step of the process must name are outside them.
3. **`CLAUDE.md`** (S7) keeps asking each framer for ideas and points to the conditions for what the work item does not take.

Out of scope: the clean-up of the issues that stand open, which changes no file; and the daemon, which files no issue by these tests.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Met | Given a minor problem that came up in use or in a run and cost time, money or work, when no issue holds it, then the orchestrator files it with when it was met and what it cost | the proofer's reading of the rule |
| S2 Shown by the code | Given a problem nobody met, when the code at a named place shows lost work or money, no way forward, a false state of the work, or an exposed secret, private text or permission check, then it is filed with that place | the proofer's reading |
| S3 Asked for | Given the owner asks, or a person reports a gap, then it is filed whatever the other conditions say | the proofer's reading, with `CLAUDE.md` *Framing and research* on a reported gap |
| S4 None of them | Given an idea that meets none, then it is one line of the orchestrator's report, and is filed once the owner says so | the proofer's reading |
| S5 Already held | Given an open issue that holds it, then it is added there; given a closed one whose problem now meets a condition, then that one is reopened | the proofer's reading |
| S6 Outside the conditions | Given an issue tests 1 to 5 take, one cut from decided work, or one a finding closed `deferred #<issue>` names, then it is filed as before | the proofer's reading, with `CLAUDE.md` *Review* on the follow-up issues of round 3 |
| S7 The framer | Given a framer's spawn, then its prompt still asks for *What the daemon could do beyond the issue*, and the cheap parts inside the issue's scope are still taken | the proofer's reading of `CLAUDE.md` |

## User flow

The work changes no flow a user follows: it changes what a session that runs a work item files on GitHub.

## Data & interfaces

The work has no handover: it is one phase of prose.

## Rule changes

| Rule | Document |
|---|---|
| An issue that only test 6 or 7 would take is filed only where it was met, where the code shows what it would cost a person or a chain, or where the owner asks; anything else is one line of the orchestrator's report | `docs/roadmap.md` and `docs/roadmap.ko.md`, the headings *Releases and the tracker* and its Korean twin |

## Statements of a rewritten fact

### R1 Which ideas and minor defects are filed

*Scope* items 1 and 3 change it.

```
git grep -nE 'beyond the issue|tests? [5-7]|backlog: (ideas|later)' -- CLAUDE.md docs apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `CLAUDE.md` *Framing and research*, "For each other part it first searches the open issues" | rewritten |
| `docs/roadmap.md` *Releases and the tracker*, "An idea filed into a goal's milestone pushes that goal's core back" | rewritten |
| `docs/roadmap.ko.md`, the same paragraph, "목표의 마일스톤에 아이디어가 쌓이면" | rewritten |
| `docs/roadmap.md` *Releases and the tracker*, the rows `backlog: ideas` and `backlog: later` and tests 6 and 7, and their Korean twins | stands: they say which milestone an issue takes once it is filed |
| `docs/roadmap.md` *Releases and the tracker*, the rows of past releases that name either milestone, and their Korean twins | stands: each says where an issue went at that release |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence that has every other part filed, and its copy of tests 5 to 7 | `CLAUDE.md` *Framing and research* | the conditions and the tests of `docs/roadmap.md` *Releases and the tracker*, which the bullet links |

Framed 2026-12-24 by the session, before the build.
