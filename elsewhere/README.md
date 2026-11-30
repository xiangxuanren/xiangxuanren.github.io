# The Republic of Elsewhere

An interactive paper town for Xiangxuan Ren’s research. On Moving Day a small house chooses a new address. Pick a wish, follow the move, or select any of the seventeen residents to read its paper.

## Publish on GitHub Pages

Place the contents of this folder at the root of a repository, including `.nojekyll`. In **Settings → Pages**, select **Deploy from a branch**, choose the branch containing these files, and select **/(root)**. For an existing homepage, copy this folder into the published directory as `elsewhere/` and link to `./elsewhere/`. The same files run at a domain root or a repository subpath.

[GitHub Pages publishing source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Run locally

From this folder run `python3 -m http.server 8000` and visit `http://localhost:8000/`. The browser loads local HTML, CSS, classic JavaScript, and WebP artwork. Reading a paper follows its public external link. The common garden saves contributions in browser local storage.

## Edit the town

- `index.html` and `src/world.css` contain the page layout, welcome banner, resident register, and reading panels.
- `src/residents.js` contains the paper titles, short names, authors, external links, character profiles, and relative artwork paths. Keep a resident’s key stable when changing its name or picture.
- `src/air-and-water.js` moves the painted clouds, foliage, waterfall, and river. The pennants and airborne residents respond to the same wind. The original painting also serves browsers without WebGL.
- `src/moving-day.js` defines the three address wishes, destinations, timing, and animated guest room.
- `src/stage.js` places the residents and draws their work. `src/puppets.js` articulates the paintings. `src/sketchbook.js` draws the shared garden and interactive paper illustrations.
- `src/ui.js` connects the register, dialogues, address picker and motion controls. The pause button supports stepping through the story one moment at a time.
- `art/` contains the bundled illustrations. All runtime resources ship with the site.

To make one self-contained HTML file after editing, run `python3 tools/standalone.py elsewhere-offline.html`.
