# Changelog: what a role meets outside its work reaches you, ready to file

Issue #2015: while a role of the chain works on one issue, it sometimes meets a problem that belongs to no part of that work. It wrote that into its answer, and Owlery kept the answer for no one to read. You found such a problem only by opening the session.

- **A role hands over what it met outside its work, and Owlery keeps it with the work item.** Owlery now tells the framer, the crafter, the proofer, the inspector and the orchestrator to say what happens, how you come to it, where in the code it stands, whether the role ran it or read it, and what it costs you. Owlery writes each finding into the work item's `decisions.md` in the commit of that stage.
- **Owlery sorts each finding by what the role says it costs you.** One that loses work, stops a run, shows something that is not so, or exposes a secret or passes by a permission becomes a step for you that says to file an issue. So does one whose cost the role could not tell, and one whose block Owlery knew for a finding and could not read whole. One that costs time or effort alone is kept in a list.
- **The work item's view lists the kept findings under "Kept findings", after the decisions.** The list opens closed and shows how many there are. No line of the inbox counts them. The ones to file stand under "Steps for you", and the line counts them until you mark them taken, after the merge too.
- **"Copy issue" puts an issue for a finding on the clipboard.** It holds what happens, how you come to it, its places, whether it was run or read, and the branch of the work item. Owlery files nothing: you paste it where you file issues, and press "Mark taken". A path inside the work item's worktree or its repository is written from the repository's top, your home folder as `~`, and a path of a temporary folder or a mounted disk is left out.
- **No finding holds a merge you gave Owlery.** A heavy decision you have not read, a step of another kind and a line Owlery cannot read hold it as before.
- **A release's settle keeps the directory of a work item with a finding you have not filed,** and its plan names the step. A kept finding keeps no directory.

**After the update, more directories stay at a settle.** The first settle after it also keeps a directory whose record holds a step an earlier build left for follow-up issues and nobody took. A step you mark taken after the merge is marked in the work item's worktree alone, so remove its directory from the release in a commit of your own.

**A finding goes no further than the role that met it says.** Owlery does not check the cost a role gives, so a loss a role calls a convenience is in the list. A stage that fails, and a session that the end of Owlery's background part cuts, leave no step for what they met. Nor does a finding a role wrote as prose, or in a form that shows none of the keys Owlery asks for.

**Read an issue before you post it.** Owlery takes out the paths named above and nothing else, so a name, an address or a path of another kind the role wrote stands in what you paste.

**The body of a new pull request lists nothing a role met outside its work, and the branch still shows it.** "Steps left for you" there lists the actions left for you, and leaves out each step that files an issue, the one for a review's follow-up issues among them, and each kept finding. The committed `decisions.md` holds every one in the role's own words, with each path as the role wrote it. So on a public repository, whatever a role met is public once the branch is pushed, a hole that exposes a secret or passes by a permission among it.

**In a pane, the session shows you each finding and Owlery records none.** A `should` finding that a round of the review puts off is still filed in one step for each round, as before.

**Until the running Owlery has restarted on this build, its older background part tells no role of this.** A window of an earlier build beside this one draws a kept finding among the steps for you and counts it. An earlier background part holds a merge you gave it until you mark such a finding taken.
