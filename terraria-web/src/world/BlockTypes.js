// Block Types Definition
// Each block has properties for rendering, collision, and mining

const BlockTypes = {
    AIR: {
        id: 0,
        name: 'air',
        solid: false,
        transparent: true,
        color: null,
        minable: false,
        hardness: 0,
        dropItem: null,
    },
    
    DIRT: {
        id: 1,
        name: 'dirt',
        solid: true,
        transparent: false,
        color: '#8B4513',
        minable: true,
        hardness: 1.0,
        dropItem: 'dirt',
        textureKey: 'blocks/dirt',
    },
    
    GRASS: {
        id: 2,
        name: 'grass',
        solid: true,
        transparent: false,
        color: '#228B22',
        minable: true,
        hardness: 1.0,
        dropItem: 'dirt',
        textureKey: 'blocks/grass',
    },
    
    STONE: {
        id: 3,
        name: 'stone',
        solid: true,
        transparent: false,
        color: '#808080',
        minable: true,
        hardness: 2.0,
        dropItem: 'stone',
        textureKey: 'blocks/stone',
    },
    
    WOOD: {
        id: 4,
        name: 'wood',
        solid: true,
        transparent: false,
        color: '#A0522D',
        minable: true,
        hardness: 1.5,
        dropItem: 'wood',
        textureKey: 'blocks/wood',
    },
    
    LEAVES: {
        id: 5,
        name: 'leaves',
        solid: true,
        transparent: true,
        color: '#32CD32',
        minable: true,
        hardness: 0.5,
        dropItem: null, // Sometimes drops sapling
        textureKey: 'blocks/leaves',
    },
    
    SAND: {
        id: 6,
        name: 'sand',
        solid: true,
        transparent: false,
        color: '#F4D03F',
        minable: true,
        hardness: 1.0,
        dropItem: 'sand',
        textureKey: 'blocks/sand',
    },
    
    WATER: {
        id: 7,
        name: 'water',
        solid: false,
        transparent: true,
        color: '#4169E1',
        minable: false,
        hardness: 0,
        dropItem: null,
        liquid: true,
        textureKey: 'blocks/water',
    },
    
    BEDROCK: {
        id: 8,
        name: 'bedrock',
        solid: true,
        transparent: false,
        color: '#2C2C2C',
        minable: false,
        hardness: Infinity,
        dropItem: null,
        textureKey: 'blocks/bedrock',
    },
    
    ORE_IRON: {
        id: 9,
        name: 'ore_iron',
        solid: true,
        transparent: false,
        color: '#D2691E',
        minable: true,
        hardness: 3.0,
        dropItem: 'iron_ore',
        textureKey: 'blocks/ore_iron',
    },
    
    ORE_GOLD: {
        id: 10,
        name: 'ore_gold',
        solid: true,
        transparent: false,
        color: '#FFD700',
        minable: true,
        hardness: 4.0,
        dropItem: 'gold_ore',
        textureKey: 'blocks/ore_gold',
    },
    
    COAL_ORE: {
        id: 11,
        name: 'coal_ore',
        solid: true,
        transparent: false,
        color: '#1a1a1a',
        minable: true,
        hardness: 2.5,
        dropItem: 'coal',
        textureKey: 'blocks/coal_ore',
    },
    
    PLANKS: {
        id: 12,
        name: 'planks',
        solid: true,
        transparent: false,
        color: '#DEB887',
        minable: true,
        hardness: 1.5,
        dropItem: 'planks',
        textureKey: 'blocks/planks',
    },
};

// Helper function to get block by ID
function getBlockById(id) {
    for (const key in BlockTypes) {
        if (BlockTypes[key].id === id) {
            return BlockTypes[key];
        }
    }
    return BlockTypes.AIR;
}

// Helper function to get block by name
function getBlockByName(name) {
    const upperName = name.toUpperCase();
    if (BlockTypes[upperName]) {
        return BlockTypes[upperName];
    }
    return BlockTypes.AIR;
}

// Convert block type to item name
function blockToItem(blockType) {
    if (blockType.dropItem) {
        return blockType.dropItem;
    }
    return blockType.name;
}
