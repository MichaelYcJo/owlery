Closes #1477. The suite's three stand-ins of `gh`, `issueGh`, `releaseGh` and `githubStandIn`, now take a call's whole answer before they note the call. So a case that waits on a noted call and then sets the next answer no longer changes the answer of the call it waited on. Each answer is published whole, by a link or a rename, so a call reads one answer and never the parts of two.

Each stand-in has a case that holds a noted call, sets another answer and reads the noted call's answer unchanged; each is red with the note moved above the take. The release stand-in's rewrites of its list and of a milestone's description are renamed into place, and two cases hold them.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
