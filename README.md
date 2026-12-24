# Marvel watch list

A watch tracker for 216 Marvel movies and series. It opens on the next title to watch, one tap marks it, and the one after it takes its place.

- Watch, in three parts: Up next (the next title of your first list on a big card, then the next one of every other list you started), Coming (how many days are left) and Progress (every list with a bar)
- Rate a title right after marking it, or let the dice pick one
- Lists: everything by year, the MCU films from Iron Man to Secret Wars, every series, X-Men, one list for each other world, and one for each hero. Arrows open and close the groups, and a hold marks a whole group
- Quick check: go through a list one cover at a time
- Search, and a diary with dates and ratings
- Covers: use your own pictures, many at a time. A file named after a title goes to that title
- Progress, ratings, dates and pictures stay in the browser. A backup file holds all of it, and a link carries what you watched and rated
- Works offline and can be added to the Home Screen

Plain HTML, CSS and JavaScript with no build step. Titles, lists and the cover of each title live in `data.js`. Add new titles at the end of `TITLES` only, because progress links store one bit for each title in that order.

With every release, raise the version in `sw.js` (`V`) and in the three `?v=` addresses in `index.html`. They have to be the same number.

A backup file (`.mwl`) is the text `MWL1`, the length of the header as a 32-bit little-endian number, a JSON header `{seen, log, pics: [[title id, bytes], ...]}`, then the pictures one after another as JPEG.

## Credits

- Type: Inter by The Inter Project Authors and Archivo by The Archivo Project Authors, both under the SIL Open Font License (`vendor/inter-LICENSE.txt`, `vendor/archivo-LICENSE.txt`). `style.css` holds two small cuts of Archivo with only the letters that the covers use

Personal fan project, not affiliated with or endorsed by Marvel.
