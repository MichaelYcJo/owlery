# Changelog: a small test run starts beside a wide one that waits, and the line of waiting runs leaves the Mac's ports free

Issue #2223. This is for whoever works on Owlery's code, and the app that ships is the same.

Runs of the desktop app's suite that share a machine stand in a line until enough of the machine is free. A run of one file at its back waited for every run before it, also where a part of the machine stood free that none of them could start on yet.

The line also used up the Mac's ports. Each waiting run connected to every other run of the line every 10 seconds, and again each time a run before it left. macOS has 16,384 ports for the connections of all programs, and keeps each one for 30 seconds after its connection closed. By calculation, a line of about 40 runs would have used them all, and then every program on the Mac fails to connect. The longest line seen had about 20 runs.

- **A run of a few test files starts beside a wide run that waits, on a part of the machine the wide run does not need.** The run at the front of the line holds the machine's turn. Where it asks for several of the machine's slots, one for each core, it now names the ones it can do without, and a run behind it that asks no more than those takes them and says so. On a machine of 10, with one run holding 7 slots and a second waiting for 7, eight runs of one file each waited 22 to 42 seconds before. They now start at once, and the wide run starts in both cases as the first one ends.
- **The wide run starts, at the latest, when the runs that held slots as it got the turn have ended**, however many small runs started past it by then.
- **A run that waits connects to the whole line when it joins it and when it comes first. In between, it asks only the run right ahead of it and the run that holds the machine's turn**, each every 10 seconds. With 20 runs behind one that held the whole machine, about 500 connections are counted, where the same scene took 2,372 before.
- **A run no longer starts beside one that holds the whole machine because it had no port left to ask who holds it.** It took each failed connection for a sign that nobody was there. Now only a connection that is refused, is reset or closes with no answer says that. After any other error the run waits, says once that it cannot ask, with the error's code, and tries again every 10 seconds.
- **A run no longer starts beside all others at once where macOS was out of network buffers, memory or open files as it bound a port.** It says so once and tries again every 10 seconds, for 2 minutes in all. After that it goes on without, as before.
- **The turn still goes from run to run in the order they began to wait.** A run that starts on spare slots leaves the line without having had the turn. No run starts before one ahead of it that asks for the whole machine, as a run that measures does, unless that one is suspended.

What to know:

- A wide run can wait longer than before, within its limit. Where only small runs hold the machine, later small runs may take the free slots it would have started on. In one such scene a wide run waited 32.5 seconds in place of 10.5, while three small runs started at once in place of after 14.
- A small run waits as before where the wide run needs every slot, where fewer slots are spare than it asks for, and where a run ahead of it asks for the whole machine.
- A spare slot that frees while a run waits is found within about 10 seconds.
- A run asks about a suspended run ahead of it only once that one is right ahead. So where runs stand suspended at the front of the line, a run behind them can start up to about 2 seconds later for each of them, where the machine is free by then. Before, the runs behind already knew.
- A run that could not ask who holds a port for 2 minutes takes that holder for a suspended run, so an error that stays, such as one a firewall gives, does not hold it up for good. It then goes past that run in the line. Where too few parts of the machine are left without the ones it could not ask about, it starts without its own and says so, and can run beside a run that measures.
- A branch has this once it holds the change. Until then its runs ask the whole line, name no spare slot and take none, and no run starts past one of them that waits ahead of it. So small runs still wait behind wide ones for as long as older branches run tests on the same Mac.
