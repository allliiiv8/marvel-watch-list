# Marvel watch list

A watch tracker for 214 Marvel movies and series, laid out as a bookshelf. Every title is a book: slide along the shelf, the book in front turns to show its cover, and its spine takes color once you mark it as watched.

- Shelf: slide, fling or tap the spines, mark and rate the open book, or let the dice pick one
- Lists: one with everything by year, the MCU films from Iron Man to Secret Wars, every series, X-Men, one shelf for each other world, and one for each hero
- Quick check: go through a list one cover at a time
- Search, a diary with dates, ratings and totals
- Covers: use your own pictures, many at a time. A file named after a title goes to that title
- Progress, ratings, dates and pictures stay in the browser. A backup file holds all of it, and a link carries what you watched and rated
- Works offline and can be added to the Home Screen

Plain HTML, CSS and JavaScript with no build step. Titles and lists live in `data.js`. Add new titles at the end of `TITLES` only, because progress links store one bit for each title in that order.

A backup file (`.mwl`) is the text `MWL1`, the length of the header as a 32-bit little-endian number, a JSON header `{seen, log, pics: [[title id, bytes], ...]}`, then the pictures one after another as JPEG.

## Credits

- Type: Mona Sans by GitHub, SIL Open Font License (`vendor/mona-LICENSE.txt`)
- Tab bar: built on liquid-glass by Dimitry Kozlov, MIT (license at the top of `vendor/liquidbar.js`)

Personal fan project, not affiliated with or endorsed by Marvel.
