# The Republic of Elsewhere

An interactive paper town for Xiangxuan Ren’s research. Porch has built one spare room. Choose a wish at the doorstep and follow the neighbors as they carry it to its cloud. The room opens like a book and keeps the chosen ending on screen. Select any of the seventeen residents to read its paper.

## Publish on GitHub Pages

Place the contents of this folder at the root of a repository, including `.nojekyll`. In **Settings → Pages**, select **Deploy from a branch**, choose the branch containing these files, and select **/(root)**. For an existing homepage, copy this folder into the published directory as `elsewhere/` and link to `./elsewhere/`. The same files run at a domain root or a repository subpath.

[GitHub Pages publishing source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Run locally

From this folder run `python3 -m http.server 8000` and visit `http://localhost:8000/`. The browser loads local HTML, CSS, classic JavaScript, and WebP artwork. Reading a paper follows its public external link. The common garden saves contributions in browser local storage.

## Edit the town

- `index.html` and `src/world.css` contain the page layout, welcome banner, resident register, and reading panels.
- `src/residents.js` contains the paper titles, short names, authors, external links, character profiles, and relative artwork paths. Keep a resident’s key stable when changing its name or picture.
- `src/air-and-water.js` moves the painted clouds, foliage, waterfall, and river. The pennants and airborne residents respond to the same wind. The original painting also serves browsers without WebGL.
- `src/riverbank.js` follows Hmm’s rain cloud, Bloom’s poppy boat, Comma and Echo’s shore light. The blue bench lets a visitor stay for the ending. With animation paused the same story can be read one still at a time.
- `src/moving-day.js` defines the three address wishes, destinations, timing, and animated guest room. `src/wish-scenes.js` paints the wish tickets and the three pop-up endings.
- `src/stage.js` places the residents and draws their work. `src/puppets.js` articulates the paintings. `src/sketchbook.js` draws the shared garden and interactive paper illustrations.
- `src/ui.js` connects the register, dialogues, address picker and motion controls. The pause button supports stepping through the story one moment at a time.
- `art/` contains the bundled illustrations. All runtime resources ship with the site.

To make one self-contained HTML file after editing, run `python3 tools/standalone.py elsewhere-offline.html`.

## Music

Music starts on arrival when the browser allows it, or on the first interaction in town. The recording loops continuously while you explore or read. Select the note to mute or resume.

Wolfgang Amadeus Mozart, *Violin Concerto No. 5 in A major, K. 219*, first movement. Ben Goldstein plays violin and Bendik Eide plays piano. The Al Goldstein collection at ibiblio supplied the recording. This edition excerpts 0:46.02–1:35.82, overlaps the final 1.35 seconds of the room decay with the opening for a continuous loop, and encodes the result as MP3. The fireworks cue sheet follows the accents in this performance using its playback clock. The excerpt is distributed under the same license. [Source recording](https://commons.wikimedia.org/wiki/File:Mozart_-_5th_Concerto,_1st_movement_(Allegro_aperto).ogg) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
