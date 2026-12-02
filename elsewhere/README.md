# The Republic of Elsewhere

An interactive paper town for Xiangxuan Ren’s research. The harbour ferry sails by itself. Porch unfolds a spare room, and the neighbors carry it to a cloud. Visitors can choose its address at the doorstep. The room opens like a book and keeps the chosen ending on screen. Select any of the seventeen residents to read its paper.

## Local preview

Run `python3 -m http.server 8000 --bind 127.0.0.1` in this folder and open `http://127.0.0.1:8000/`. The interactive edition and its music also work from the bundled single HTML file. The original drawings, geometry, textures, recording and a local copy of Three.js ship with the source.

The controls by the harbour name orbit the island in quarter turns. On small screens, Town register opens the complete list over the island. The star replays the sky concert. Selecting a resident opens a working miniature and its paper summary together. The portrait plays its job, and the reading panel links to the full paper. The optional idea demonstration plays once and accepts manual input. Reduced-motion mode opens the daylight scene and allows visitors to play the concert themselves.

## Edit the town

- `src/panorama-land.js` surveys the island, hills, planted terraces and river. Bridges, roads and residents share the same ground heights. `src/island-gardens.js` plants the poppies, salvia, flax and reeds on the surveyed slopes. `src/panorama-air.js` draws the surrounding sea, distant hills, drifting folded clouds, cloud quays and spring cascade.
- `src/island-craft.js` and `src/island-shore.js` build architecture, trees, flowers, coastal rock and foam. `src/island-village.js` places them in world space and batches the static geometry.
- `src/solid-residents.js` builds Isle. `src/porch-sculpture.js` models Porch from stations measured on the original illustration. Its shell pigment can be regenerated with `tools/paint_porch.py`. `src/resident-workshop.js` contains the other fifteen residents and their joints.
- `src/town-craft.js` builds the residents’ tools around town. `src/portrait-work.js` animates each resident’s tools in close-up. `src/solid-props.js` builds the guest room, bench, petal, ferry and three wish endings. `src/solid-world.js` runs the scene, two inspection cameras, moving lights and accessible hit areas. `vendor/THREE-LICENSE.txt` contains the engine license.

- `index.html` and `src/world.css` contain the page layout, welcome banner, resident register, and reading panels.
- `src/residents.js` contains the paper titles, short names, authors, external links, character profiles, and relative artwork paths. Keep a resident’s key stable when changing its name or picture.
- `src/air-and-water.js` moves the painted clouds, foliage, waterfall, and river. The pennants and airborne residents respond to the same wind. A pre-lit version of the same relief serves browsers without WebGL.
- `src/paper-stage.js` gives the set a small perspective shift and projects resident silhouettes onto the ledges. This illustrated set is the fallback for devices without WebGL. The original illustrations and the finished relief textures are in `art/`. To rebuild the cut edges, height maps and shaded residents, run `python3 tools/paper_relief.py` with NumPy, OpenCV and Pillow installed.
- `src/riverbank.js` follows Hmm’s rain cloud, Bloom’s poppy boat, Comma and Echo’s shore light. The blue bench lets a visitor stay for the ending. With animation paused the same story can be read one still at a time.
- `src/moving-day.js` schedules ferry departures and room deliveries. It also defines the three address wishes and their timing. A visitor’s chosen address takes priority over the automatic deliveries. `src/wish-scenes.js` paints the wish tickets and the three pop-up endings.
- `src/stage.js` places the residents and draws their work. `src/puppets.js` articulates the paintings. `src/sketchbook.js` draws the shared garden and interactive paper illustrations.
- `src/ui.js` connects the register, dialogues, address picker and motion controls. The pause button supports stepping through the story one moment at a time.
- `art/` contains the bundled illustrations. All runtime resources ship with the site.

To make one self-contained HTML file after editing, run `python3 tools/standalone.py elsewhere-offline.html`.

## Music

Music starts on arrival when the browser allows it, or on the first interaction in town. The recording loops continuously while you explore or read. Select the note to mute or resume.

Wolfgang Amadeus Mozart, *Violin Concerto No. 5 in A major, K. 219*, first movement. Ben Goldstein plays violin and Bendik Eide plays piano. The Al Goldstein collection at ibiblio supplied the recording. This edition excerpts 0:46.02–1:35.82, overlaps the final 1.35 seconds of the room decay with the opening for a continuous loop, and encodes the result as MP3. The fireworks cue sheet follows the accents in this performance using its playback clock. The excerpt is distributed under the same license. [Source recording](https://commons.wikimedia.org/wiki/File:Mozart_-_5th_Concerto,_1st_movement_(Allegro_aperto).ogg) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
