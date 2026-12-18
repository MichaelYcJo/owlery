# Closing memo: 1797602920-an-unsaved-edit-is-lost-at-quit-or-reload

## Not verified

| Item | Who must answer |
|---|---|
| The restart into an update hands each unsaved text to the daemon before the app quits into the release, run with the main process's own restart through Electron's updater, on a build that can update itself. Phase 3's case of the update's word ran the window's press against a stand-in for the main process's handler of the restart, in an app started in the background, which cannot update itself (`apps/desktop/test/unsaved-edit-kept.test.ts`). The window's order before the word is what that case holds; what the main process does after the word is not run. | the person who first updates an installed app holding this release into a later one, through the updater; the orchestrator of the next release reads whether an unsaved edit came back across that update, as `frame/plan.md` *Phases* row 3's cell names the act |
| closed "Quit Owlery Completely…" hands each unsaved text to the daemon before the daemon ends. Run at `00df820d8` as the last case of `apps/desktop/test/unsaved-edit-kept.test.ts`: the case holds a hand-over in the page, chooses the menu's entry and presses the dialog's button, reads the daemon still running after 500 ms, and reads the edit coming back with the text typed last after a new start of the app on the same folder of user data. A break that drops the hand-over on the quit's path alone fails it at that read (`trail/phases/phase-3.md`). | the crafter's run at `00df820d8`, recorded in `trail/phases/phase-3.md` |

## Not done

**The cost of a hand-over of a text near the bound was measured once, and no change was made for it.** `docs/architecture.md` *Memory design* has a feature built first and measured after. `frame/plan.md` *Alternatives considered*, the chosen row on U8 and H2, says that a text near the bound is sent and written again at each hand-over while the person types. A probe measured it on 2026-12-19, at `00df820d8`, in the built app started with `OWLERY_BACKGROUND=1` on the daemon it starts. The probe opened a file of 2,093,040 bytes in the Files tab, 4 KiB under `DIFF_FILE_BYTES` (2,097,152 bytes), in lines of 80 bytes. It then typed 40 characters, one every 150 ms, which took 6.5 s.

| What | Reading |
|---|---|
| Hand-overs | 40, one for each character typed. Each answer came before the next character, so no two characters shared a hand-over. Each was answered `unsavedEditKept`. |
| Time of one hand-over, from the page's send to the daemon's answer | 14.8 ms at least, 19.2 ms median, 21.7 ms at the 90th percentile, 24.3 ms at most |
| Bytes sent for each hand-over | 2,119,360 to 2,119,400, the request's JSON, in which each line break of the text is written as two characters |
| Bytes written for each hand-over | 2,119,307 to 2,119,346, the whole file `unsaved-edits/<work item id>.json` written once through a partial file and renamed (`apps/desktop/src/daemon/whole-file.ts#writeWholeFile`). 40 hand-overs wrote 85 MB in 6.5 s, about 13 MB/s while the person typed. |
| The daemon's resident memory, from `ps -o rss=` every 100 ms | 97 MiB after the file opened and 2 s of rest. It then rose and fell between 106 and 134 MiB while the person typed, with a peak of 147 MiB once at the last hand-overs. It read 141 MiB 1 s after the typing ended. It shows no climb across the 40 hand-overs. |

The machine was an Apple M1 Pro with 10 cores and 16 GiB of memory, on an internal SSD with APFS, running macOS 26.6. The probe ran alone. Each reading is one run, and the times stand within that disk's write speed and that machine's cores. A slower disk or a busy machine lengthens a hand-over. Where a hand-over takes longer than the time between two characters, characters typed meanwhile go in the next hand-over, so fewer files are written.

The time and the memory call for no change. A hand-over takes about a tenth of the time between two characters at a person's rate. The daemon's memory goes back down between hand-overs. The bytes written grow with the text's size times the characters typed: a person who types for an hour in a file near the bound at this rate writes about 47 GB to the disk. That cost is the one a later change could lower, as by handing a large text over at most once in a set time. No such change was made here, as the orchestrator's spawn asked; the orchestrator filed it as issue #1576, in `backlog: later`.
