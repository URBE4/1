// World Generator - Creates terrain using procedural generation
// Uses simplified Perlin-like noise for natural-looking terrain

class WorldGenerator {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.seed = Math.random() * 10000;
    }

    // Simple pseudo-random number generator with seed
    random(x, y) {
        const n = Math.sin(x * 12.9898 + y * 78.233 + this.seed) * 43758.5453;
        return n - Math.floor(n);
    }

    // Smoothed noise function
    noise(x, y) {
        const X = Math.floor(x);
        const Y = Math.floor(y);
        const fx = x - X;
        const fy = y - Y;

        const v00 = this.random(X, Y);
        const v10 = this.random(X + 1, Y);
        const v01 = this.random(X, Y + 1);
        const v11 = this.random(X + 1, Y + 1);

        // Smooth interpolation
        const sx = fx * fx * (3 - 2 * fx);
        const sy = fy * fy * (3 - 2 * fy);

        const nx00 = v00 * (1 - sx) + v10 * sx;
        const nx01 = v01 * (1 - sx) + v11 * sx;

        return nx00 * (1 - sy) + nx01 * sy;
    }

    // Multi-octave noise for more natural terrain
    octaveNoise(x, y, octaves, persistence) {
        let total = 0;
        let frequency = 1;
        let amplitude = 1;
        let maxValue = 0;

        for (let i = 0; i < octaves; i++) {
            total += this.noise(x * frequency, y * frequency) * amplitude;
            maxValue += amplitude;
            amplitude *= persistence;
            frequency *= 2;
        }

        return total / maxValue;
    }

    // Generate the world data
    generate() {
        const world = [];
        
        // Initialize empty world
        for (let x = 0; x < this.width; x++) {
            world[x] = new Array(this.height).fill(0);
        }

        // Terrain generation parameters
        const seaLevel = Math.floor(this.height * 0.6);
        const mountainHeight = 20;
        const caveThreshold = 0.65;

        // Generate surface terrain
        for (let x = 0; x < this.width; x++) {
            // Height map using octave noise
            const heightValue = this.octaveNoise(x / 50, 0, 4, 0.5);
            const surfaceY = seaLevel - Math.floor(heightValue * mountainHeight);

            for (let y = 0; y < this.height; y++) {
                if (y >= this.height - 2) {
                    // Bedrock layer
                    world[x][y] = BlockTypes.BEDROCK.id;
                } else if (y > surfaceY + 5) {
                    // Deep underground - mostly stone with ores
                    const oreNoise = this.random(x, y);
                    
                    if (oreNoise < 0.02 && y > seaLevel + 20) {
                        world[x][y] = BlockTypes.ORE_GOLD.id;
                    } else if (oreNoise < 0.05 && y > seaLevel + 10) {
                        world[x][y] = BlockTypes.ORE_IRON.id;
                    } else if (oreNoise < 0.08) {
                        world[x][y] = BlockTypes.COAL_ORE.id;
                    } else {
                        world[x][y] = BlockTypes.STONE.id;
                    }

                    // Cave generation
                    const caveNoise = this.octaveNoise(x / 20, y / 20, 3, 0.5);
                    if (caveNoise > caveThreshold && y > surfaceY + 10) {
                        world[x][y] = BlockTypes.AIR.id;
                    }
                } else if (y > surfaceY) {
                    // Underground layer - dirt
                    world[x][y] = BlockTypes.DIRT.id;
                } else if (y === surfaceY) {
                    // Surface - grass
                    world[x][y] = BlockTypes.GRASS.id;
                } else {
                    // Air above ground
                    world[x][y] = BlockTypes.AIR.id;
                }
            }
        }

        // Add trees
        this.generateTrees(world);

        // Add water bodies
        this.generateWater(world, seaLevel);

        // Add surface decorations
        this.generateDecorations(world);

        return world;
    }

    // Generate trees on grass blocks
    generateTrees(world) {
        const treeChance = 0.05; // 5% chance per grass block

        for (let x = 2; x < this.width - 2; x++) {
            // Find surface level
            for (let y = 1; y < this.height - 1; y++) {
                if (world[x][y] === BlockTypes.GRASS.id) {
                    if (this.random(x, y) < treeChance) {
                        this.placeTree(world, x, y);
                    }
                    break;
                }
            }
        }
    }

    // Place a single tree
    placeTree(world, x, y) {
        const treeHeight = 4 + Math.floor(this.random(x, y) * 3);

        // Trunk
        for (let ty = 1; ty <= treeHeight; ty++) {
            if (y - ty >= 0) {
                world[x][y - ty] = BlockTypes.WOOD.id;
            }
        }

        // Leaves
        const leafStart = y - treeHeight;
        for (let lx = x - 2; lx <= x + 2; lx++) {
            for (let ly = leafStart - 2; ly <= leafStart + 1; ly++) {
                if (lx >= 0 && lx < this.width && ly >= 0 && ly < this.height) {
                    // Don't replace trunk
                    if (Math.abs(lx - x) === 2 && Math.abs(ly - leafStart) === 2) {
                        continue; // Skip corners
                    }
                    if (world[lx][ly] === BlockTypes.AIR.id) {
                        world[lx][ly] = BlockTypes.LEAVES.id;
                    }
                }
            }
        }
    }

    // Generate water at sea level
    generateWater(world, seaLevel) {
        for (let x = 0; x < this.width; x++) {
            for (let y = seaLevel; y < this.height; y++) {
                if (world[x][y] === BlockTypes.AIR.id) {
                    world[x][y] = BlockTypes.WATER.id;
                }
            }
        }
    }

    // Generate surface decorations (tall grass, flowers, etc.)
    generateDecorations(world) {
        // Future enhancement: add tall grass, flowers, rocks, etc.
        // For now, we'll keep it simple
    }

    // Find spawn point for player (first safe spot from left)
    findSpawnPoint(world) {
        for (let x = 10; x < this.width - 10; x++) {
            for (let y = 0; y < this.height - 1; y++) {
                if (world[x][y] !== BlockTypes.AIR.id && 
                    world[x][y - 1] === BlockTypes.AIR.id &&
                    world[x][y - 2] === BlockTypes.AIR.id) {
                    return { x: x * CONFIG.BLOCK_SIZE, y: (y - 2) * CONFIG.BLOCK_SIZE };
                }
            }
        }
        return { x: 100 * CONFIG.BLOCK_SIZE, y: 50 * CONFIG.BLOCK_SIZE };
    }
}
