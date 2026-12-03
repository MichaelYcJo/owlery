# Closing memo: the roadmap sets the first goal and the phone connection (#707)

## Not verified

| Item | Who must answer |
|---|---|
| Whether App Review accepts an iPad and iPhone app that carries an embedded Tailscale node for its own traffic (`frame/questions.md` Q1). Only a submission to Apple's review answers it, an act that leaves the machine. The documents state the embedded node as decided, and keep it as the row of `docs/architecture.md` *Open decisions* on whether the iOS app may carry the embedded node | a person: the owner. The early reading is #712, a minimal app that holds the node alone, sent to TestFlight's external testing (Beta App Review) before milestone 6 builds on the path; the first App Store submission settles it |
| closed whether Tailscale accepts an open-source app that embeds `tsnet` and has each user log in to their own account, and how the app may name Tailscale (`frame/questions.md` Q2) | answered 2026-12-03 by the owner, as `frame/questions.md` Q2's `Status` quotes: Owlery asks Tailscale for no permission and stays within its terms (each person's own account, no payment gating the path, Tailscale's name only where the path and its login are named, no ephemeral nodes), keeps the relay path ready to open, and weighs the path again if Tailscale writes or its terms change |
| The settle's own writing of the sections at the release: this phase ran the draft in a clone, and the settling session writes each section as the latest decision of its group and checks it against the code | the settling session of the release, under `skills/settle/SKILL.md` |
| The broad gate at the head | the orchestrator |

## Not done

The Korean edition was not read line by line against the English one; the run checked the headings, the links and the counts of `#` and `|` lines, and read the Korean text where it carries a number, a name or a quotation. The drafted sections that belong to the release's other designs were not read as this work's. No case pins a section this work changes (`node apps/desktop/scripts/tests-reading.mjs` printed none for them), so none was written: the work adds no behaviour.
