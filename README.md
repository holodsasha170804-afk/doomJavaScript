# WEB DOOM

WEB DOOM is a retro first-person shooter built with JavaScript and the HTML Canvas API. Explore two rooms, dodge enemy fireballs, and defeat every enemy to win. You start with 100 health and 50 rounds. Pick up health packs when you’re injured, and use the minimap to orient yourself.

[Play WEB DOOM in your browser](https://doomjavascript.holodsasha170804.workers.dev/)

## Gameplay preview

![Animated gameplay preview of WEB DOOM](preview/gameplay.gif)

## Run locally

Open `index.html` in a desktop browser and click **Start Game**. The game uses pointer lock for mouse aiming.

You can also serve the repository with Python 3. Run this command from the repository root, then open [localhost:8000](http://localhost:8000).

```sh
python3 -m http.server 8000
```

The game requires no package installation or build step.

## Controls

| Action | Input |
| --- | --- |
| Move forward or backward | W / S or ↑ / ↓ |
| Strafe left or right | A / D |
| Turn left or right | Mouse, Q / E, or ← / → |
| Fire | Left mouse button or Space |
| Pause or resume | Esc |

The game view fills the browser window and adjusts when you resize it. English is the default language. Use the globe button to switch to German or Russian, and the speaker button to toggle the music.
