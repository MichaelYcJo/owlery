# User flow: a stop ends the daemon while git hangs

```mermaid
flowchart TD
    hangs["Git hangs in something you pressed, such as a push, the making of a work item or the list of what a settle would remove, or in a release that closes"]
    act{"What do you do?"}
    asks["Owlery names the running sessions and asks whether to go on"]
    go{"Do you go on?"}
    stays["No session ends, and the press goes on waiting until git's ten minutes are over, and then fails"]
    window["You close Owlery's window or quit, and the background process later ends by itself"]
    hears{"Does the background process hear Owlery within five seconds?"}
    offer["Owlery says that the background process does not answer, with its process number, and that a disk or a network folder that does not answer can hold it up"]
    force{"Do you end it by force?"}
    kept["Nothing is ended by force, and Owlery stays open"]
    freed["The disk or the network folder answers again, or you eject it, and the background process stops by itself with its sessions"]
    killed["Owlery ends the background process, and with it, where the Mac lists them within two seconds, its sessions and what else it had started, but a git that removes or makes a folder"]
    gone{"Is the process gone within five seconds?"}
    stands["Owlery says that macOS still holds the process, and stays open until you eject the disk or restart the Mac"]
    writes["The commit, the push or the opening of a pull request you just began gets three seconds"]
    removal{"Does git remove a work item's folder?"}
    ends["The background process ends within ten seconds, and what waited for the hung git has failed"]
    long{"Has the removal ended within 15 seconds?"}
    says["Owlery stays open, and its window can go on saying that Owlery is quitting, or after a restart that the background process does not answer. Choosing the same entry again once the process has ended quits or restarts Owlery"]
    later["The background process ends once the removal has ended"]
    which{"Which did you choose?"}
    quit["Owlery quits"]
    restart["Owlery starts a new background process"]
    open["You open Owlery or its window loads again, and it starts a new background process"]
    up{"Does the background process answer within ten seconds?"}
    named["The window says that the background process does not answer, with its process number, to eject the disk or the network folder, and that Quit Owlery Completely… can end it"]
    again["You press the push again, or make the work item again where the list does not hold it"]

    hangs --> act
    act -->|"Quit Owlery Completely… or Restart Daemon…"| asks
    act -->|"A plain quit"| window
    asks --> go
    go -->|"Cancel"| stays
    go -->|"Yes"| hears
    hears -->|"Yes"| writes
    hears -->|"No"| offer
    offer --> force
    force -->|"Cancel"| kept
    force -->|"End It and Quit or End It and Restart"| killed
    kept --> freed
    freed --> open
    killed --> gone
    gone -->|"Yes"| which
    gone -->|"No"| stands
    window --> writes
    writes --> removal
    removal -->|"No"| ends
    removal -->|"Yes"| long
    long -->|"Yes"| ends
    long -->|"No, and you chose it from the menu"| says
    long -->|"No, and it ended by itself"| later
    says --> later
    later --> open
    ends --> which
    which -->|"Quit Owlery Completely…"| quit
    which -->|"Restart Daemon…"| restart
    which -->|"Neither"| open
    quit --> open
    restart --> again
    open --> up
    up -->|"Yes"| again
    up -->|"No"| named
    named -->|"You eject the disk, quit Owlery and open it again"| open
    named -->|"Quit Owlery Completely…"| asks
```
