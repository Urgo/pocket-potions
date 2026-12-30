# Pocket Potions (fan remake)

A web version of the potion shop game by Breaktime Studios (2011). Plain HTML, CSS and JavaScript, with no build step. The only image files are the app icons.

Run it locally: `python3 -m http.server 8421 --bind 127.0.0.1`, then open http://localhost:8421/

- `js/data.js`: potions, ingredients, shop items, levels, quests. Rows marked `(orig)` use numbers documented from the original; the others are balanced to fit.
- `js/art.js`: every drawing.
- `js/game.js`: saving, simulation, rendering, touch input, sound.
- `js/ui.js`: menus and panels.

Host it on its own address, not inside another site's frame: Safari erases storage used by framed pages when the app closes. `sw.js` fetches from the network first and falls back to its cache, so updates arrive normally and the game still opens offline.

Progress is saved in the browser's localStorage under `pocketpotions-save-v1`. Keep that key and the item ids when changing things, so existing shops still load.

## Things to know when changing it

- When any file changes, raise the version in both places: `?v=` in `index.html` and `V` in `sw.js`. That stops a browser from mixing old and new files.
- New saved fields need a default in `newGame()` and a line in `cleanSave()`, or older saves will not load them safely.
- To tell existing players about an update, raise `NEWS` in `js/game.js` and edit `newsMsg` in `js/ui.js`.
- A spare save from the start of the last day played is kept under the save key plus `-bak`.
