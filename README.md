# Marvel watch list

A watch tracker for 218 Marvel movies and series. It opens on the next title to watch, one tap marks it, and the one after it takes its place.

- Watch, in three parts: Up next (the next title of your first list on a big card, then the next one of every other list you started), Coming (how many days are left) and Progress (every list with a bar)
- Rate a title right after marking it, or tap the dice: a red glass die is thrown across the screen, turns over and is the cover of a title from your first list. A tap ends the roll at once
- Lists: everything by year, the MCU films from Iron Man to Secret Wars, every series, X-Men, one list for each other world, and one for each hero. Arrows open and close the groups, and a hold marks a whole group
- Quick check: go through a list one cover at a time
- Search, and a diary with dates and ratings
- Covers: use your own pictures, many at a time. A file named after a title goes to that title
- Progress, ratings, dates and pictures stay in the browser. A backup file holds all of it, a line on Up next asks for one once a month, and a link carries what you watched and rated
- Dark, light, or the same as the phone: Me, Appearance. Dark is the normal look
- Opens from its saved copy, with or without a connection, and can be added to the Home Screen

Plain HTML, CSS and JavaScript with no build step. Titles, lists and the cover of each title live in `data.js`. Add new titles at the end of `TITLES` only, because progress links store one bit for each title in that order.

A title is `[name, year, kind, date, how the date reads, first day it can be marked]`. The last one is only for a title without an exact day, where the date is the last day of the announced time: it can be marked during that time, and counts as released after it. A film with an exact day can be marked three days earlier, because cinemas outside the US often open first.

With every release, raise the version in `sw.js` (`V`) and in the four `?v=` addresses in `index.html`. They have to be the same number, because the app opens from the copy of the version it has, and fetches a new one only when that number changes.

`dice.js` draws the die with WebGL and no library: every line of sight is followed into the glass and out again, and the throw is worked out with gravity, bounce and grip. `THROWS` holds 18 starts that end on a corner or an edge before the die falls over. A cover reaches the die as a picture that `art()` in `app.js` paints with the same shapes as the styles, so a change to a shape belongs in both. With reduced motion, or in a browser without WebGL, the title opens at once.

The one short script inside `index.html` keeps a light page from starting dark. The Content-Security-Policy line above it allows that script by its fingerprint (`sha256-...`), so a change in the script needs its new fingerprint there. A browser prints it in the console when they differ.

A backup file (`.mwl`) is the text `MWL1`, the length of the header as a 32-bit little-endian number, a JSON header `{seen, log, pics: [[title id, bytes], ...]}`, then the pictures one after another as JPEG.

## Credits

- Type: Inter by The Inter Project Authors and Archivo by The Archivo Project Authors, both under the SIL Open Font License (`vendor/inter-LICENSE.txt`, `vendor/archivo-LICENSE.txt`). `style.css` holds two small cuts of Archivo with only the letters that the covers use

Personal fan project, not affiliated with or endorsed by Marvel.
