# Design: 1797936493-a-daemon-case-reads-before-what-it-reads-has-settled

The tree as read at `0aeade92a`. The work takes #1755, #1815, #1753 and #1812.

## Scope

Of four cases or hooks of the desktop suite, two fail on a loaded machine while the daemon is right, one fails because the daemon ends a merge's turn while its own reads run, and one passes where the daemon would be wrong. The work has each stand on a state it can read.

In scope:

1. **A delegated merge that throws waits for the reads it began** (#1755). `apps/desktop/src/daemon/release-merge.ts` makes four reads at once in the merge's turn and throws where `gh repo view`, the one of them that can throw, fails, while the others' `gh` processes still run. It then ends the turn with those processes under way, and the case's cleanup removes the folder they write in. The merge throws, and ends its turn, once each read it began has settled. The error thrown is the one it throws today.
2. **The hook that builds a file's world has a limit of its own** (#1815). `world` of `apps/desktop/test/worlds.ts` hands its `beforeAll` a limit, set from the recorded times of these hooks. Vitest's own 10 s stands for it today.
3. **The cases of the settle judgment read a sign that a second session would have begun** (#1753), in `apps/desktop/test/daemon-release-settle-judgment.test.ts`, before they count the adapter's starts.
4. **The case of an unanswered `readLists` waits for the third call of the stand-in** (#1812), in `apps/desktop/test/daemon-pull-request.test.ts`, and still fails where the daemon asks `gh` nothing.

Out of scope:

- **The load itself.** The launcher's slots order the suite's own runs, and other programs of the machine stand outside the repository.
- **The cases of the window** (#1800, #1816), which another work item of the release holds.
- **Any other call of the daemon that makes several reads at once.** The build names in its phase record each one it finds that throws before the others settle, and the orchestrator files it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A failed read in the turn | Given a delegated merge whose `gh repo view` fails while another read of its turn has not answered, when that other read answers, then the merge throws the failure of `gh repo view`, the turn ends, and no process of the merge runs any more. Before that answer it has not thrown. | a case whose stand-in holds one read until the case lets it go |
| S2. Two reads that fail | Given two reads of the turn that fail, then the merge throws the failure of `gh repo view`, the one of the four that can throw, as today. | a case, or a reading of the code where the order is the language's own |
| S3. The daemon's close | Given the daemon's close while the reads run, then each call ends as today, and the merge ends once they have. | a case |
| S4. A slow build of a world | Given a hook that builds a world for longer than 10 s and less than its limit, then the file's cases run. | a case, or the hook's recorded limit |
| S5. A second session begun wrongly | Given the daemon's guard against a second settler's session broken and the adapter's start delayed, then each case that holds the fact fails. | a mutation run beside a delay, for each case named by #1753 |
| S6. A slow stand-in | Given a stand-in `gh` that starts after the limit of `readLists`, then the case passes, and it fails where the daemon asks nothing. | a run with a delay in the stand-in, and a mutation |

## User flow

The work changes no flow a person follows.

## Data & interfaces

The work hands no form to another phase or party.

## What the daemon could do beyond the issue

The daemon holds each check's record, so it could name the cases that fail at a check's first run and pass at its second, run after run, with their counts. No part of it is built here.

## Rule changes

- nothing
  why: The work changes how one call of the daemon ends after a failure and how four cases wait. `docs/testing.md` already asks a case to wait on a state and a limit to stand on recorded times, and no rule of `docs/` says what a merge that throws leaves running.

## Removes

Nothing.

Framed 2026-12-22 by the orchestrator, before the build.
