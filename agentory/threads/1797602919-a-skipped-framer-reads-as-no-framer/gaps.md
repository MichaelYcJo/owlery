# Closing memo: 1797602919-a-skipped-framer-reads-as-no-framer

## Not verified

| Item | Who must answer |
|---|---|
| closed The screenshot run's case passing with the checks it makes after its last shot, for this work's tree. | Answered by the orchestrator's run on 2026-12-19, bounded at 15 minutes from 02:00:42 and done at 02:05:35: `pnpm run screenshots` in `apps/desktop` at `e3af00413`, with no `OWLERY_SCREENSHOT_THEMES`, which asks for the first theme, Night watch, alone (`apps/desktop/test/screenshots.ts#themesAsked`), and `OWLERY_SCREENSHOT_DIR` naming a folder outside the tree. The case "writes a PNG file of the window's size for each view, in each appearance of each theme it was asked for" passed in 159 s with its checks after the last shot, over Night watch's 176 files, and the run exited 0. |
| closed The size and the bytes of the committed shots of the themes Register and Desk, which the case checks only after a run's last shot, and no run of those themes reached. | Answered by the orchestrator's reading on 2026-12-19 of the 48 files under `screenshots/` at `fd0e48b8e`, 16 for each of Night watch, Register and Desk: `sips -g pixelWidth -g pixelHeight` read each at 1440 by 900, the window's size the case checks, and `shasum -a 256` found no two of the same bytes. A run of every theme ending with exit 0 is no promise of the frame: *Phases* row 2 takes each theme's shots from the run that wrote them, and each run of Register or Desk, which asks for Night watch too, ended at the case's limit of 300 s (`trail/phases/phase-2.md`), which #1209 holds. |

## Not done

nothing
