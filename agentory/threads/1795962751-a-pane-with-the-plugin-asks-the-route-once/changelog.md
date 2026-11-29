# Changelog: a pane with the AgenticSeal plugin enabled asks the route once

Issue #455. A Claude Code pane of a repository on the Owl Chain whose person enabled the AgenticSeal plugin held two texts that each named the first step: Owlery's head, which runs `choose-route`, and the plugin's, which in its release 0.42.1, as read on 2026-11-29, asked the route and wrote `routing.md`. So the pane could ask the route twice, and a `routing.md` the session wrote before `start` held a route the daemon did not store.

- **The head of a pane that carries the Owl Chain says that the route `choose-route` gives is the work item's route.** On every route but the direct one, the chain command writes the work item's `routing.md` from it, and at the start the session takes no routing step that other text it holds names, a plugin's among them, such as a question of the route or a `routing.md` the session writes.
- **The head of a pane on the direct route says that the person chose the route in Owlery**, and that at the start the session takes no routing step another text names, such as a question of the route.
- The heads name no product, so the sentences are true in a pane where no plugin loads. The plugin stepping aside in Owlery's panes is the plugin's own change, filed as MichaelYcJo/AgenticSeal#1691.
- A pane opened before the daemon of this build started keeps the head it was launched with.

The rewrite of `docs/architecture.md` and `docs/architecture.ko.md`, with the choice of this way over two others and its grounds, is left to the settle, which writes the operations of this work item's `frame/design.md` *Rule changes*.
