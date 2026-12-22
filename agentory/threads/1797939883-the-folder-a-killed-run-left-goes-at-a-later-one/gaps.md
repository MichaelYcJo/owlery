# Closing memo: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite, the repository-wide lint and the typecheck over the tree after the build and the rounds, which no agent runs | ran `node scripts/gate.mjs` at `bbf373150`: every test file and the typecheck ran, and the one file that failed, `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, passed when the gate ran it again, as `trail/gate.md` holds |
| closed The run of phase 2's *Verified by* cell over the machine's own `/tmp`. Phase 2 took it with the built chain command, whose `GATE_FOLDER_PARENT` named a scratch folder | ran `chain.js run hold; chain.js run pass; chain.js run pass` at `abff68433`: built by `build.mjs` with `GATE_FOLDER_PARENT` as it ships, `/tmp`, and no daemon answering. The first runner was ended by `SIGKILL` while its command ran. The second run left the folder and the command wrote its temporary file. After the command's end the third printed the line that names the folder and its maker, and the folder was gone. Every other entry `owlery-` of `/tmp` stood as before. |

## Not done

- An interrupt, a `SIGTERM` or a `SIGHUP` that reaches the launcher after its vitest has ended, while it waits for the removal, does not end it, because its handlers of those signals stand from vitest's start on. The launcher ends once the removal has. Taking the handlers away at vitest's end would let such a signal replace vitest's exit code, so they stay.
- The folders that launchers and runners left before this change stay, as `frame/design.md` *Scope* states.
