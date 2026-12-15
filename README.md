# crawler

Web Course Work. 2024

Top-down dungeon crawler built with HTML, CSS and JavaScript. Two levels, animated enemies, collectible items and a local top-10 leaderboard.

**DEMO**: https://raregodb.github.io/crawler/welcomePage.html

## Screenshots

![Game interface with player stats, controls and leaderboard](docs/screenshots/gameplay.png)

| Combat | Exploring the dungeon |
| --- | --- |
| ![Fighting enemies near a doorway](docs/screenshots/combat.png) | ![Exploring the dungeon rooms](docs/screenshots/dungeon.png) |

![Player near a potion and a weapon](docs/screenshots/items.png)

The screenshots show the game using the third-party artwork credited below. They do not grant a separate license to the depicted assets.

## Running locally

Serve the repository root over HTTP, for example:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/welcomePage.html> to enter a name, or <http://localhost:8000/> to play as a guest. Opening HTML files directly may prevent the JSON maps and sprite atlases from loading.

Controls: **W A S D** to move, **Space** to attack, **F** to dodge. Scores are stored in the browser's `localStorage`; the leaderboard is not shared between players.

## Credits and asset licenses

### Minifantasy artwork — Krishna Palacio

Tiles, props, characters and enemies use these packs by **Krishna Palacio**:

- [Minifantasy — Dungeon](https://krishna-palacio.itch.io/minifantasy-dungeon)
- [Minifantasy — Forgotten Plains](https://krishna-palacio.itch.io/minifantasy-forgotten-plains)
- [Minifantasy — Creatures](https://krishna-palacio.itch.io/minifantasy-creatures)

### Item artwork — Ironchest Games

Weapons, potions and other item icons use [Ironchest's RPG items for PICO-8](https://ironchestgames.itch.io/rpg-items-for-pico-8) by **Ironchest Games**, published under **CC0 1.0 Universal**.
