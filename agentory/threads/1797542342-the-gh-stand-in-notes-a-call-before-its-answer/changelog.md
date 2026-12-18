# Changelog: the stand-in for gh in the chain's cases answers a counted call with the answer that stood when it was counted

Issue #1444: the test stand-in for `gh` noted a call and counted it before it read its answer, so a case that waited for the call to be listed and then set the next answer could change what that call answered. The suite's cases that set answers all passed with the order changed, and no file the app ships changes.

- **A call takes its answer and its body when it is counted.** The stand-in reads the kind's answer and copies the file its `--body-file` names under the lock that numbers the call, so an answer a case sets once the call is listed is for the calls after it, and `bodies()` gives the text once the call is listed.
- **A held call still answers as the answer stands at its release.** The cases that hold a call, set its answer, release it and read what it answered stand as they were.
- **A call that the daemon's close ends once it has armed its trap leaves nothing behind for a later call, and removes no lock another call holds.** A call ended before it is counted takes back its body and its held mark. A call ended after it is counted keeps them, lets the lock go once, and then ends. Before this change, a call ended just after it let the lock go could remove the lock a later call held. A call the close ends between its taking of the lock and its trap still leaves the lock, which #1493 holds.
- **A call takes one whole answer.** `answer` makes its parts stand in one step, so a call no longer answers with one answer's output and another's exit code.
