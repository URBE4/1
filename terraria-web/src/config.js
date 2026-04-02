// Game Configuration
const CONFIG = {
    // World settings
    WORLD_WIDTH: 200,  // blocks
    WORLD_HEIGHT: 120, // blocks
    BLOCK_SIZE: 32,    // pixels
    
    // Player settings
    PLAYER_WIDTH: 24,
    PLAYER_HEIGHT: 48,
    PLAYER_SPEED: 200,
    PLAYER_JUMP_FORCE: -500,
    PLAYER_MAX_HEALTH: 100,
    
    // Physics
    GRAVITY: 1200,
    
    // Day/Night cycle (in milliseconds)
    DAY_DURATION: 60000, // 1 minute = 1 day
    
    // Hotbar
    HOTBAR_SLOTS: 9,
    
    // Inventory
    INVENTORY_ROWS: 4,
    INVENTORY_COLS: 10,
    
    // Camera
    CAMERA_LERP: 0.1,
    
    // Rendering
    RENDER_DISTANCE_X: 25,
    RENDER_DISTANCE_Y: 20,
};

// Asset paths (placeholders - replace with actual assets)
const ASSETS = {
    // Block textures
    blocks: {
        dirt: 'assets/blocks/dirt.png',
        grass: 'assets/blocks/grass.png',
        stone: 'assets/blocks/stone.png',
        wood: 'assets/blocks/wood.png',
        leaves: 'assets/blocks/leaves.png',
        sand: 'assets/blocks/sand.png',
        water: 'assets/blocks/water.png',
        bedrock: 'assets/blocks/bedrock.png',
        ore_iron: 'assets/blocks/ore_iron.png',
        ore_gold: 'assets/blocks/ore_gold.png',
    },
    
    // Entity sprites
    entities: {
        player_idle: 'assets/entities/player_idle.png',
        player_walk: 'assets/entities/player_walk.png',
        player_jump: 'assets/entities/player_jump.png',
        slime: 'assets/entities/slime.png',
        demon_eye: 'assets/entities/demon_eye.png',
        npc: 'assets/entities/npc.png',
    },
    
    // Items
    items: {
        pickaxe: 'assets/items/pickaxe.png',
        axe: 'assets/items/axe.png',
        sword: 'assets/items/sword.png',
        torch: 'assets/items/torch.png',
    },
    
    // Background
    background: {
        sky_day: 'assets/bg/sky_day.png',
        sky_night: 'assets/bg/sky_night.png',
        mountains: 'assets/bg/mountains.png',
        trees: 'assets/bg/trees.png',
        clouds: 'assets/bg/clouds.png',
    },
    
    // Effects
    effects: {
        particle: 'assets/effects/particle.png',
        hit: 'assets/effects/hit.png',
    }
};
