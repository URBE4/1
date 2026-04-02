# Terraria Web - 2D Sandbox Survival Game

A browser-based 2D sandbox survival game inspired by Terraria, built with Phaser 3.

## Features

### Implemented
- **Procedural World Generation**
  - Terrain with hills, valleys, and caves
  - Multiple block types (dirt, grass, stone, wood, ores)
  - Trees and water bodies
  - Bedrock layer at bottom

- **Player System**
  - Movement (WASD/Arrow keys)
  - Jumping and gravity
  - Attack system with melee combat
  - Health system with invincibility frames
  - Death and respawn

- **Block System**
  - Break blocks with left click
  - Place blocks with right click
  - Collision detection
  - Cannot place blocks inside player

- **Inventory & Hotbar**
  - 9-slot hotbar (select with 1-9 keys)
  - Main inventory (E to open)
  - Item stacking
  - Starting items (pickaxe, torches)

- **Entities**
  - Friendly NPCs that wander around
  - Hostile enemies (slimes, demon eyes, zombies)
  - Enemy AI with aggro range
  - Knockback system
  - Death animations and particles

- **Visual Effects**
  - Day/night cycle with sky color changes
  - Parallax background (mountains, clouds)
  - Particle effects for block breaking
  - Particle effects for enemy death
  - Health bar UI
  - Animated player walking

- **UI**
  - Main menu
  - Pause menu
  - Health display
  - Hotbar with item icons
  - Inventory panel

## Project Structure

```
terraria-web/
├── index.html          # Main HTML file
├── style.css           # Game styles and UI
├── README.md           # This file
├── assets/             # Game assets (placeholders)
└── src/
    ├── main.js         # Entry point
    ├── config.js       # Game configuration
    ├── world/
    │   ├── BlockTypes.js    # Block definitions
    │   └── WorldGenerator.js # Procedural generation
    ├── entities/
    │   ├── Player.js   # Player entity
    │   ├── NPC.js      # Friendly NPCs
    │   └── Enemy.js    # Hostile enemies
    ├── systems/
    │   ├── Inventory.js     # Inventory management
    │   └── InputHandler.js  # Input management
    └── scenes/
        ├── BootScene.js     # Asset loading
        ├── MainMenuScene.js # Main menu
        └── GameScene.js     # Main gameplay
```

## How to Run

### Option 1: Simple HTTP Server (Recommended)

```bash
# Using Python 3
cd terraria-web
python -m http.server 8000

# Then open http://localhost:8000 in your browser
```

### Option 2: VS Code Live Server

1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

### Option 3: Node.js http-server

```bash
npm install -g http-server
cd terraria-web
http-server -p 8000
```

## Controls

| Key/Action | Function |
|------------|----------|
| W / Up | Jump |
| A / Left | Move Left |
| S / Down | Move Down (falling) |
| D / Right | Move Right |
| Mouse | Aim |
| Left Click | Break Block / Attack |
| Right Click | Place Block |
| 1-9 | Select Hotbar Slot |
| E | Open/Close Inventory |
| ESC | Pause Game |

## Asset Replacement

The game uses procedurally generated placeholder graphics. To replace with custom assets:

1. Add your image files to the `assets/` folder
2. Update the `ASSETS` object in `src/config.js` with new paths
3. Modify the entity classes to use sprite sheets instead of graphics

### Recommended Asset Sources
- [OpenGameArt.org](https://opengameart.org/) - Free game assets
- [Itch.io Game Assets](https://itch.io/game-assets) - Paid and free assets
- [Kenney.nl](https://kenney.nl/) - Free public domain assets

## Future Improvements (v2)

1. **Crafting System**
   - Workbench crafting
   - Furnace smelting
   - Recipes for tools and weapons

2. **More Content**
   - Additional biomes (desert, snow, jungle)
   - Boss fights
   - More enemy types
   - Armor and equipment system

3. **Building**
   - Doors and furniture
   - Background walls
   - Lighting system (torches, etc.)

4. **Technical**
   - Save/Load system (localStorage)
   - Better performance with chunk rendering
   - Multiplayer support
   - Sound effects and music

5. **Polish**
   - Better animations with sprite sheets
   - Screen shake effects
   - Weather system (rain, snow)
   - Achievement system

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

Requires WebGL support.

## License

This project is for educational purposes. Terraria is a trademark of Re-Logic.
This is a fan project and is not affiliated with or endorsed by Re-Logic.
