# Italy 27

Interactive trip planner for four days in Rome with a day trip to Naples, 21 to 24 January 2027.

Open the site, pick a day, and change the plan: stops, how you get between them, how long you stay. Times, walking and money update as you go. Edits save in your own browser. You can plan straight from the map: right-click a dot (press and hold on a phone) to add or remove it, or press Add from the map to hide the list and see your day along the bottom.

## Around the map

- Walks follow the streets on the map and say how hilly they are. Every 10 m of climbing adds a minute. Where the map has no path, the time is an estimate.
- Drives and taxis are drawn along the roads. One-way streets aren't in the map, so open Route when you're driving.
- Metro rides are worked out line by line, with where to change. Airport buses use the timetables read on 22 December 2026, so check them again before you travel.
- Opening hours were checked in December 2026. "(approx.)" means they come from a listing and not from the place itself, so look again before you go.
- Under Show on map: Open late (by listed hours only), 3D view, photo pins and metro lines. Tapping a metro line lists its stations.
- During the trip the page opens on the right day by itself and says when to leave for the next stop.
- On the Trip page: show prices in pounds or euros, and plan who sleeps where at the Airbnb.

## Planning as a group

Once a database is connected, each day gets a Group tab. Start a group, send the invite link, and everyone sees each other's days and votes on them. The most voted version of each day makes up the group's trip.

Setup, once:

1. At console.firebase.google.com, create a project (Google Analytics off).
2. Build, then Realtime Database, then Create database. Pick the Belgium (europe-west1) location and locked mode.
3. On the Rules tab, replace the text with `database.rules.json` and press Publish.
4. Copy the database address from the Data tab into `FBDB` in `index.html`.

Nobody can list the groups. Only people with the invite link can read or change a group's plans, so treat the link like a password.

Map data © OpenStreetMap contributors. Height data from Open-Meteo. Photos from Wikimedia Commons; credits are listed in the app under "Photo credits".
