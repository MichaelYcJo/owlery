# Closing memo: no other product is named (#888)

## Not verified

| Item | Who must answer |
|---|---|
| The desktop app's whole suite, the repository-wide lint and the typecheck at this work item's head. Phase 1 ran the test files that read its changed paths (`trail/phases/phase-1.md`), and contract rule 2 gives the rest to the broad gate | the orchestrator, at the broad gate (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| The screenshot run. `docs/design.md` is a path the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, so `CLAUDE.md` *Work items across sessions and machines* owes the run. The change touches only the section *What to avoid*, and no token, part or view | the orchestrator (`CLAUDE.md` *Work items across sessions and machines*, the rule that a heavy check runs where its input changed) |

## Not done

**Names that the frame's scope does not reach are left, and the rule's text may reach them.** The frame takes out each product Owlery is compared with, and each product whose page or app a document describes as a neighbour's (`frame/plan.md` *Technical context*). The rule now in `CLAUDE.md` opens with "No other product is named in this repository or its tracker". Three kinds of names stand outside the frame's scope, and phase 1 left them:

- `docs/name.md`, `docs/name.ko.md`, `docs/iadd.md` and `docs/iadd.ko.md` name W3C's OWL, Odoo's OWL and Owl Carousel as names that collide with "owl". `docs/name.md` and `docs/name.ko.md` also name Harry Potter and Hogwarts as what a reader first thinks of. These texts record the search for Owlery's own name, and a name collision cannot be stated without the name.
- `apps/desktop/measurements/suite-times.md` names Docker, Chrome and HelloTalk as apps that were off or closed on the machine before a measurement.
- Products Owlery runs on or weighed as a part of its own build: Gemini as an agent its adapter reaches, tmux and zellij as an option for a pane's process, CodeMirror and Monaco as an editor component, Firebase Cloud Messaging, UnifiedPush, F-Droid and TestFlight for the phone apps, Tailscale, Cloudflare and Fly.io for the relay, and the fonts the themes draw with. The rule names these under "A product Owlery runs or works with".

Whether the rule reaches the first two kinds is a question for the owner. The orchestrator writes it as a row of `frame/questions.md`.
