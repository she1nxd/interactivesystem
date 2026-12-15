# Interactive Classroom Availability

Displays timetable-based availability for rooms U11-U14, KOM1, and KOM2 on the first floor and U21-U25 on the second floor.

## Import timetable data

On Windows, start the local web server from PowerShell in the project directory:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\serve-local.ps1
```

Open `http://127.0.0.1:8765/`, then click **Import Bakalari data** to run the importer from the page. The importer reads the public Bakaláři timetable for the current week, saves the eleven selected rooms and their lessons to `data/classrooms.db`, and exports a browser-readable `bakalari-data.js`. Teacher names and IDs are not saved or exported. The database and generated browser file stay local and are ignored by Git.

The map shows today's schedule, updates the clock every second, counts 5-, 10-, and 15-minute breaks between consecutive lessons as occupied, and has a toggle that shows the free lesson periods for each room. Use the English/Čeština buttons to change the interface language; known Czech lesson names are translated in English mode. If no timetable data has been imported, rooms are shown as unknown rather than incorrectly marked free.

Run the importer again to refresh the current week's data.
