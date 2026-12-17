# Questions for the planner: an operation of Rule changes whose from matches only the start of a longer line places (#1146)

The tree and the probes answered these judgments the issue left open, and nobody reopens them here:

- Whether any code of Owlery applies the operations, in merge order or otherwise: none does (`frame/design.md` G1, G9).
- Whether the settle that dropped the file in release 0.6.0 still drops it in this repository's runs: the plugin's settle names such pairs and keeps each addition (G4), and this repository's builds write their own operations (G3).
- Where the rule that drops the file still stands in Owlery: the role bundle's *Document layout* sentence (G5), which `frame/plan.md` *Alternatives considered* changes over fixing the symptom alone.
- Whether a script can tell a build's loss from a rewrite: it cannot (G7, and the row of *Alternatives considered* on the words a build takes out).
- Whether the Owl Chain takes AgenticSeal#1973 now: no, issue #1469 weighs it (the row of *Alternatives considered* that replaces the structure).

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Which operations the first *Done when* item names | The issue's first *Done when* item names "an operation whose `from` matches part of a line, and not the whole line". Read so, it names 255 of the 273 operations found in this repository's designs since release 0.8.0 (`frame/design.md` G6), since a `from` quotes one sentence of a paragraph that is one line. The frame names only a later operation that, with the other unsettled designs' operations placed first in merge order as H1 places them, places nowhere, writes again what one of their `to`s added, or removes only part of a line one of their `to`s wrote, and the proofer names it at a round. The tree measured what each reading names, and the probe cannot say which one the issue meant. | a person | **narrowed**: the frame as written. The proofer names a later operation that places nowhere, writes an earlier addition twice, or removes only part of a line an earlier `to` wrote, and nothing else is named, as the plugin's own fix of the same defect named only pairs (G4). **literal**: a reader built in the daemon or the pull request check applies the operations in merge order and names every operation whose `from` is not a whole line, about nine in ten of them, which adds a capability to a patch release and wants a frame of its own. | **narrowed** | open |
