# Changelog: a line of waiting test runs leaves the Mac's ports free

Issue #2223. This is for whoever works on Owlery's code, and the app that ships is the same.

Runs of the desktop app's suite that share a machine stand in a line until enough of the machine is free. Each waiting run connected to every other run of the line every 10 seconds, and again each time a run before it left. macOS has 16,384 ports for the connections of all programs, and keeps each one for 30 seconds after its connection closed. By calculation, a line of about 40 runs would have used them all, and then every program on the Mac fails to connect. The longest line seen had about 20 runs.

- **A run that waits connects to the whole line when it joins it and when it comes first. In between, it asks only the run right ahead of it, and the run that held the machine's turn as it joined**, each every 10 seconds. With 20 runs behind one that held the whole machine, 429 connections were counted, where the same scene took 2,372 before.
- **A run no longer starts beside one that holds the whole machine because it had no port left to ask who holds it.** It took each failed connection for a sign that nobody was there. Now only a connection that is refused, is reset or closes with no answer says that. After any other error the run waits, says once that it cannot ask, with the error's code, and tries again every 10 seconds.
- **The order is the same.** A run says what it said before, and that one sentence where it cannot ask.

What to know:

- A run asks about a suspended run ahead of it only once that one is right ahead. So where runs stand suspended at the front of the line, a run behind them can start up to about 2 seconds later for each of them, where the machine is free by then. Before, the runs behind already knew.
- A run that could not ask who holds a port for 2 minutes takes that holder for a suspended run, so an error that stays, such as one a firewall gives, does not hold it up for good. It then goes past that run in the line. Where too few parts of the machine are left without the ones it could not ask about, it starts without its own and says so, and can run beside a run that measures.
- A branch has this once it holds the change. Until then its runs ask the whole line as before, and the two kinds stand in one line without passing each other.
