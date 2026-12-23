# Changelog: one Owlery and one background process at a time

Issues #1084 and #1271: a second Owlery could open beside the first and show the same work in a second window. Owlery could also start a second background process beside the first when the first stood still for more than a second. When either process then ended, the other lost the files its sessions talk through.

## What changes

- **Opening Owlery again shows the window you have.** The running Owlery brings its window to the front, also where you had closed or minimized it. The Owlery you opened second closes by itself and starts nothing. This holds for a second copy of the app too, whichever of the two is newer, as long as both hold this change.
- **One background process runs your sessions.** Where one already runs, a second one stops before it changes any of the first one's files, and the window attaches to the first once it answers. Where the first was just ending, Owlery starts a new one after it.
- **Owlery says so where the background process does not answer.** It waits about ten seconds. The window then says that the background process does not answer, and gives its process number where it is known. It asks you to quit Owlery and open it again. If that does not help, end the process with that number with "Force Quit" in Activity Monitor, or restart the Mac where no number is given. Either act cuts the sessions that process runs. Owlery ends nothing by itself here.
- **A crash or a forced quit does not lock you out.** The next Owlery you open starts as usual, and so does the next background process.

## What to know

- **To open another version, quit the running Owlery first.** Otherwise you see the running one's window.
- **An Owlery you open while another is quitting starts as usual, but not during "Quit Owlery Completely…".** That choice first stops the background process, which takes up to 5 seconds, and Owlery quits after it. An Owlery you open before then closes by itself, and none is left once the first has quit. Open it again then.
- **An Owlery that is frozen is replaced.** Where the running app answers nothing for 20 seconds, the second one ends it, starts itself again and opens in its place. The background process and its sessions keep running.
- **An Owlery without this change can still run beside this one.** Neither it nor its background process knows of the other. Quit it before you open this version.
- **Owlery needs a folder it can write into, on a disk that takes file locks, as the Mac's own does.** Where Owlery cannot take its own lock in the folder and no running Owlery answers, no window opens, and a dialog names the folder and says what to check. Where the background process cannot take its lock, it does not start, and the window says why.
- **An Owlery opened in the very moment another lets go can open no window.** It has to be opened within the few milliseconds in which the other quits or ends. End it with "Force Quit" and open Owlery again.
- **Two Owlerys opened within about a thousandth of a second of each other can both open.** Where both hold this change, they share one background process.
- **From a checkout, `pnpm start` shows the app that another `pnpm start` already runs, from whichever checkout.** Pass `--user-data-dir` with another folder to start one beside it. An installed Owlery keeps its data in a folder of its own, so it and the app of a checkout run beside each other as before.
- **A copy of Owlery's folder made while Owlery runs on it leads back to that Owlery for as long as it runs.** The copy's `run/daemon.json` leads to that Owlery's background process too, and other files of `run` name the sessions that process runs. To open a second Owlery with a background process of its own on the copy, first remove `SingletonLock`, `SingletonCookie`, `SingletonSocket` and the folder `run` from the copy. It then starts with empty lists.
