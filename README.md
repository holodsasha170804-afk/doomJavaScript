[![WEB DOOM — JavaScript browser FPS](<preview/DOOM-Banner.png>)](https://doomjavascript.holodsasha170804.workers.dev/)

<p align="center"><strong><a href="https://doomjavascript.holodsasha170804.workers.dev/">Play in browser</a></strong> · <a href="#gameplay">Watch gameplay</a> · <a href="game.js">View source</a></p>

## Inside the game

You start with 50 rounds. Clear both rooms to win. Watch the minimap at each turn, strafe past incoming fireballs, and grab a health pack when you take a hit.

- **Rendering.** A custom JavaScript raycaster draws the corridors on an HTML canvas.
- **Enemy movement.** Enemies use breadth-first search to find a route to your last known position.
- **In-game options.** Use the globe to switch between English, German and Russian, or the speaker to toggle the soundtrack.

## Controls

| Action | Input |
| --- | --- |
| Move forward / backward | <kbd>W</kbd> / <kbd>S</kbd> or <kbd>↑</kbd> / <kbd>↓</kbd> |
| Strafe left / right | <kbd>A</kbd> / <kbd>D</kbd> |
| Aim / turn | Mouse, <kbd>Q</kbd> / <kbd>E</kbd>, or <kbd>←</kbd> / <kbd>→</kbd> |
| Shoot | Left mouse button or <kbd>Space</kbd> |
| Pause / resume | <kbd>Esc</kbd> |

## Gameplay

<p align="center">
  <img src="preview/gameplay.gif" width="640" alt="First-person combat in WEB DOOM with the weapon, health bar and minimap visible">
</p>

## Feedback and support

If players are interested, I'll build more levels. If you'd like to play another level or have ideas for what it should include, [leave feedback on GitHub](https://github.com/holodsasha170804-afk/doomJavaScript/issues). A quick comment is enough.

<a href="https://www.buymeacoffee.com/alex1754"><img src="https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20pizza&amp;emoji=%F0%9F%8D%95&amp;slug=alex1754&amp;button_colour=FFDD00&amp;font_colour=000000&amp;font_family=Cookie&amp;outline_colour=000000&amp;coffee_colour=ffffff" alt="Buy me a pizza" /></a>

## Run locally

Open `index.html` in a desktop browser and click **Start Game** to capture the mouse. You can also serve the game from the repository root with Python 3.

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000) to play.

## License

The game code is licensed under the [MIT License](LICENSE). Copyright © 2026 Oleksandr Kholod.
