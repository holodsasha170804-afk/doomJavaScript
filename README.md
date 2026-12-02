[![WEB DOOM — JavaScript browser FPS](<preview/DOOM-Banner.png>)](https://doomjavascript.holodsasha170804.workers.dev/)

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=171717" alt="JavaScript">
  <img src="https://img.shields.io/badge/HTML5-B84724?style=flat-square" alt="HTML5">
  <img src="https://img.shields.io/badge/Canvas_API-375D78?style=flat-square" alt="Canvas API">
  <img src="https://img.shields.io/badge/No_build_step-425D42?style=flat-square" alt="No build step">
</p>

<p align="center">A DOOM-inspired browser FPS with a custom raycasting engine.<br>Two rooms, 50 rounds, and a swarm of enemies. Clear both rooms to win.</p>

<p align="center"><a href="https://doomjavascript.holodsasha170804.workers.dev/"><img src="https://img.shields.io/badge/▶_Play_in_browser-A63826?style=for-the-badge" alt="Play in browser"></a> <a href="game.js"><img src="https://img.shields.io/badge/Source_code-303030?style=for-the-badge" alt="Source code"></a></p>

## Gameplay

[![WEB DOOM gameplay showing the first-person view, weapon and minimap](preview/gameplay.gif)](https://doomjavascript.holodsasha170804.workers.dev/)

## Features

| | |
| --- | --- |
| **Custom engine**<br>JavaScript casts rays to draw the corridors on an HTML canvas. | **Enemy AI**<br>Enemies use breadth-first search to find a route to your last known position. |
| **Retro combat**<br>Dodge fireballs and collect health packs between fights. | **Minimap**<br>Check the map in the corner to get your bearings. |
| **Three languages**<br>Use the globe to switch between English, German and Russian. | **Soundtrack**<br>Toggle the music with the speaker button. |

## Controls

| Action | Input |
| --- | --- |
| Move forward / backward | <kbd>W</kbd> / <kbd>S</kbd> or <kbd>↑</kbd> / <kbd>↓</kbd> |
| Strafe left / right | <kbd>A</kbd> / <kbd>D</kbd> |
| Aim / turn | Mouse, <kbd>Q</kbd> / <kbd>E</kbd>, or <kbd>←</kbd> / <kbd>→</kbd> |
| Shoot | Left mouse button or <kbd>Space</kbd> |
| Pause / resume | <kbd>Esc</kbd> |

## Run locally

Open `index.html` in a desktop browser and click **Start Game** to capture the mouse. You can also serve the game from the repository root with Python 3.

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000) to play.

## License

The game code is licensed under the [MIT License](LICENSE). Copyright © 2026 Oleksandr Kholod.
