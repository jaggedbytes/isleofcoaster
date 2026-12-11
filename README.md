# Tiny Tracks

A Devvit Web coaster-builder prototype using Three.js. The expanded game entrypoint is a responsive isometric workbench with a starter route and line-drawing placeholders for track, a station, and a test car.

## Run locally

Requires Node.js 24 or newer.

Install dependencies once:

```sh
npm install
```

### Browser preview (no Reddit login)

```sh
npm run dev:browser
```

Keep that terminal running, then open `http://localhost:5173/src/client/game.html` (or the Network URL Vite prints if your editor forwards ports). This loads the builder directly; the inline splash's **Open the workshop** button uses Devvit's expanded-view API and therefore only works in a Devvit playtest.

### Devvit playtest (Reddit account required)

```sh
npm run login
npm run dev
```

`npm run dev` starts `devvit playtest`. Follow its prompts to choose a test subreddit and open the post in Reddit.

To validate without launching either preview:

```sh
npm run type-check
npm run build
```

## Builder controls

- Choose Straight, Turn, or Station in the tool shed, then click an empty board tile.
- Rotate the selected piece with the rotate button or `R`.
- Turn on **Erase a piece**, then click any occupied tile to remove it. Undo with the Undo button or `Backspace` to restore deleted pieces or undo placements.
- Use the lower-right `−` / `+` controls to zoom and the top-right target button to reset the view.
- Toggle Test car in the coaster panel to send the line-drawn car around the connected route.

Track placement is still freeform: pieces snap to the grid and occupied tiles are blocked. The test car follows connected pieces from the station, loops continuously on a closed route, and reverses at the end of an open route. Disconnected pieces are ignored by the ride. The starter board is a small closed loop; Reset restores it. There is no elevation or gravity simulation yet.
