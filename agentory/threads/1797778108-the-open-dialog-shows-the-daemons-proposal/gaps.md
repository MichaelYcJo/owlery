# Closing memo: the dialog "Open a release" shows the daemon's proposal (#1677)

## Not verified

| Item | Who must answer |
|---|---|
| The desktop suite beyond the files phases 1 to 3 ran: each test file that `node apps/desktop/scripts/tests-reading.mjs` did not print for phase 1's change, each file it printed for phase 2's change of `apps/desktop/package.json` alone, which is every file of the suite, beyond the readers `trail/phases/phase-2.md` names, each file it printed for phase 3's change beyond the ones `trail/phases/phase-3.md` names, and the repository-wide checks of the broad gate | the broad run: the orchestrator's `node scripts/gate.mjs`, after the rounds |
| closed A16, *Done when* items 1 and 2: on the person's login the dialog asks for a proposal of a milestone's open issues and shows it in its fields, with the seconds from the press to the answer; for a milestone of more than 40 open issues it shows the daemon's refusal and starts no session. No case of phase 2 runs an answer the window takes, and no run of phase 2 started a session | ran `OWLERY_PROPOSAL_MILESTONE="release: 0.16.0" pnpm run role:run:proposal-dialog` at `e5d1e12a6`: on 2026-12-21, exit 0, the dialog said "The orchestrator proposes 0.14.1, and the last release was tagged v0.14.0: ..." with the fields version 0.14.1, the version's move #615, the order "Track 1: #615, #602, #603, #1303. Track 2: #1620.", 30.4 s from the press to the answer, $0.46; and `OWLERY_PROPOSAL_MILESTONE="owner: by hand" pnpm run role:run:proposal-dialog` at `e5d1e12a6`: exit 0, refused at once with "The ask names 48 issues, and one proposal takes 40 at most.", the fields as they stood, no session started. Both ended inside the 30-minute bound (16:38:35Z to 16:40:00Z UTC) |
| A17: a release opened from the built app against GitHub with a proposal shown leaves the milestone's description holding the paragraph of A12, and GitHub takes a description that long (G13). The cases of A11 and A12 hold what the daemon gives `gh`, and no run of phase 1 reached GitHub | a person, Q1: the owner, in the run of an opening that issue #1239 holds |

## Not done

nothing
