# Changelog: a chain its request refused starts after the answers

Issue #1987: work items handed over in one request wait for each other's questions. Where Owlery tried to start one again too early, while another of the request was still being framed or still had a question of the batch open, the work item was left stopped. The answers then started the others and not that one.

- **A work item that waits for its request goes on by itself once the answers are given.** This holds where Owlery tried to start it again after you answered its own question, after Owlery itself was restarted, after a change of its route, after the usage limit reset, or after the work it is built after merged. It is not listed as stopped meanwhile.
- **A question of the work item's own keeps it waiting for you, and does not stop it.** Once you answer, it goes on.
- **Anything else that keeps a work item from starting stops it with the reason, as before.**

A work item that an earlier version left stopped this way stays stopped.
