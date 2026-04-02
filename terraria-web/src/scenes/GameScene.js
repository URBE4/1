// Game Scene - Main gameplay scene with world, player, and entities

class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }
    
    init() {
        this.world = null;
        this.player = null;
        this.enemies = [];
        this.npcs = [];
        this.inventory = null;
        this.inputHandler = null;
        this.isPaused = false;
        this.dayTime = 0; // 0-1, 0 = dawn, 0.5 = noon, 1 = next dawn
        this.spawnTimer = 0;
    }
    
    create() {
        // Hide main menu
        document.getElementById('main-menu').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');
        
        // Generate world
        const generator = new WorldGenerator(CONFIG.WORLD_WIDTH, CONFIG.WORLD_HEIGHT);
        const worldData = generator.generate();
        const spawnPoint = generator.findSpawnPoint(worldData);
        
        // Create world object
        this.world = new World(this, worldData);
        
        // Create player
        this.player = new Player(this, spawnPoint.x, spawnPoint.y);
        
        // Create inventory
        this.inventory = new Inventory(this);
        this.inventory.updateHotbarUI();
        
        // Create input handler
        this.inputHandler = new InputHandler(this);
        
        // Setup camera
        this.cameras.main.setBounds(0, 0, CONFIG.WORLD_WIDTH * CONFIG.BLOCK_SIZE, CONFIG.WORLD_HEIGHT * CONFIG.BLOCK_SIZE);
        this.cameras.main.startFollow(this.player, true, CONFIG.CAMERA_LERP, CONFIG.CAMERA_LERP);
        this.cameras.main.setZoom(1);
        
        // Physics collision
        this.physics.world.bounds.width = CONFIG.WORLD_WIDTH * CONFIG.BLOCK_SIZE;
        this.physics.world.bounds.height = CONFIG.WORLD_HEIGHT * CONFIG.BLOCK_SIZE;
        
        // Spawn initial NPCs
        this.spawnNPCs(2);
        
        // Setup event listeners
        this.setupEvents();
        
        // Create background layers
        this.createBackground();
        
        // Initial health update
        this.events.emit('healthChanged', this.player.health, this.player.maxHealth);
    }
    
    createBackground() {
        // Parallax background layers
        this.bgLayers = {
            sky: this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, 0x87CEEB).setOrigin(0),
            mountains: this.add.graphics(),
            clouds: this.add.graphics(),
        };
        
        // Draw mountains
        this.bgLayers.mountains.fillStyle(0x6a5acd, 0.5);
        for (let i = 0; i < 10; i++) {
            const x = i * 200;
            const height = Phaser.Math.Between(100, 250);
            this.bgLayers.mountains.fillTriangle(x, this.cameras.main.height, x + 100, this.cameras.main.height - height, x + 200, this.cameras.main.height);
        }
        
        // Draw clouds
        this.bgLayers.clouds.fillStyle(0xffffff, 0.8);
        for (let i = 0; i < 15; i++) {
            const x = Phaser.Math.Between(0, this.cameras.main.width);
            const y = Phaser.Math.Between(50, 200);
            const width = Phaser.Math.Between(80, 150);
            this.bgLayers.clouds.fillEllipse(x, y, width, width * 0.6);
        }
        
        // Set parallax scroll factors
        this.bgLayers.sky.setScrollFactor(0);
        this.bgLayers.mountains.setScrollFactor(0.2);
        this.bgLayers.clouds.setScrollFactor(0.1);
    }
    
    setupEvents() {
        // Health changed
        this.events.on('healthChanged', (health, maxHealth) => {
            this.updateHealthUI(health, maxHealth);
        });
        
        // Item picked up
        this.events.on('itemPickedUp', (itemName) => {
            if (this.inventory) {
                this.inventory.addItem(itemName, 1);
            }
        });
        
        // Enemy killed
        this.events.on('enemyKilled', (data) => {
            this.spawnLoot(data.x, data.y);
        });
        
        // Player died
        this.events.on('playerDied', () => {
            this.showDeathMessage();
        });
    }
    
    updateHealthUI(health, maxHealth) {
        const healthFill = document.getElementById('health-fill');
        const healthText = document.getElementById('health-text');
        
        if (healthFill && healthText) {
            const percent = (health / maxHealth) * 100;
            healthFill.style.width = `${percent}%`;
            healthText.textContent = `${Math.ceil(health)}/${maxHealth}`;
        }
    }
    
    spawnNPCs(count) {
        for (let i = 0; i < count; i++) {
            const x = Phaser.Math.Between(50, 150) * CONFIG.BLOCK_SIZE;
            const y = Phaser.Math.Between(30, 60) * CONFIG.BLOCK_SIZE;
            const types = ['generic', 'merchant', 'guide'];
            const type = types[Phaser.Math.Between(0, types.length - 1)];
            
            const npc = new NPC(this, x, y, type);
            this.npcs.push(npc);
        }
    }
    
    spawnLoot(x, y) {
        // Simple loot drop - could be expanded
        const lootChance = Math.random();
        if (lootChance < 0.3) {
            this.events.emit('itemPickedUp', 'coin');
        }
    }
    
    showDeathMessage() {
        const deathText = this.add.text(
            this.cameras.main.scrollX + this.cameras.main.width / 2,
            this.cameras.main.scrollY + this.cameras.main.height / 2,
            'YOU DIED',
            {
                fontSize: '64px',
                fontFamily: 'Courier New',
                color: '#ff0000',
                stroke: '#000000',
                strokeThickness: 6,
            }
        ).setOrigin(0.5);
        
        this.tweens.add({
            targets: deathText,
            alpha: 0,
            duration: 2000,
            delay: 1000,
            onComplete: () => deathText.destroy(),
        });
    }
    
    update(time, delta) {
        if (this.isPaused) return;
        
        // Update input
        const inputAction = this.inputHandler.update();
        
        if (inputAction === 'toggle_inventory') {
            this.toggleInventory();
        } else if (inputAction === 'toggle_pause') {
            this.togglePause();
        }
        
        // Update day/night cycle
        this.updateDayNightCycle(delta);
        
        // Update player
        this.player.update(delta, this.inputHandler, this.world);
        
        // Update world (block collisions)
        this.world.update(delta, this.player);
        
        // Update NPCs
        this.npcs.forEach(npc => {
            if (npc.active) {
                npc.update(delta, this.world);
            }
        });
        
        // Update enemies
        this.updateEnemies(delta);
        
        // Spawn enemies periodically
        this.spawnTimer += delta;
        if (this.spawnTimer > 5000 && !this.isNight()) {
            this.spawnEnemy();
            this.spawnTimer = 0;
        }
        
        // Update camera follow
        this.cameras.main.followOffset.set(0, -50);
        
        // Handle block placement/breaking with mouse
        this.handleMouseInteraction();
    }
    
    updateEnemies(delta) {
        // Filter out dead enemies
        this.enemies = this.enemies.filter(enemy => enemy.active);
        
        // Update each enemy
        this.enemies.forEach(enemy => {
            enemy.update(delta, this.player, this.world);
            
            // Check collision with player
            if (enemy.active && this.checkPlayerEnemyCollision(enemy)) {
                this.player.takeDamage(enemy.damage);
            }
        });
    }
    
    checkPlayerEnemyCollision(enemy) {
        const playerBounds = this.player.getBounds();
        const enemyBounds = enemy.getBounds();
        
        return Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, enemyBounds);
    }
    
    spawnEnemy() {
        // Don't spawn too many enemies
        if (this.enemies.length > 10) return;
        
        // Spawn enemy near player but off-screen
        const spawnDistance = 400;
        const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        const spawnX = this.player.x + Math.cos(angle) * spawnDistance;
        const spawnY = this.player.y - 100; // Above player
        
        // Clamp to world bounds
        const clampedX = Phaser.Math.Clamp(spawnX, 50, (CONFIG.WORLD_WIDTH - 1) * CONFIG.BLOCK_SIZE);
        const clampedY = Phaser.Math.Clamp(spawnY, 50, (CONFIG.WORLD_HEIGHT - 10) * CONFIG.BLOCK_SIZE);
        
        // Random enemy type
        const types = ['slime', 'demon_eye', 'zombie'];
        const type = types[Phaser.Math.Between(0, types.length - 1)];
        
        const enemy = new Enemy(this, clampedX, clampedY, type);
        this.enemies.push(enemy);
    }
    
    handleMouseInteraction() {
        const mousePos = this.inputHandler.getWorldMousePosition(this.cameras.main);
        const gridX = Math.floor(mousePos.x / CONFIG.BLOCK_SIZE);
        const gridY = Math.floor(mousePos.y / CONFIG.BLOCK_SIZE);
        
        // Check if in range
        const distance = Phaser.Math.Distance.Between(
            this.player.x,
            this.player.y,
            mousePos.x,
            mousePos.y
        );
        
        if (distance > 250) return; // Out of reach
        
        // Left click - break block or attack
        if (this.inputHandler.mouse.leftDown) {
            // Attack is handled by player
        }
        
        // Right click - place block
        if (this.inputHandler.mouse.rightDown) {
            this.placeBlock(gridX, gridY);
        }
    }
    
    placeBlock(x, y) {
        if (x < 0 || x >= CONFIG.WORLD_WIDTH || y < 0 || y >= CONFIG.WORLD_HEIGHT) {
            return;
        }
        
        // Get selected item
        const selectedItem = this.inventory.getSelectedItem();
        if (!selectedItem) return;
        
        // Check if block can be placed
        const currentBlock = getBlockById(this.world.data[y][x]);
        if (currentBlock.solid) return; // Already solid
        
        // Check if not inside player
        const playerBounds = this.player.getBounds();
        const blockRect = new Phaser.Geom.Rectangle(
            x * CONFIG.BLOCK_SIZE,
            y * CONFIG.BLOCK_SIZE,
            CONFIG.BLOCK_SIZE,
            CONFIG.BLOCK_SIZE
        );
        
        if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, blockRect)) {
            return; // Can't place inside player
        }
        
        // Map item to block type
        const blockMap = {
            'dirt': BlockTypes.DIRT.id,
            'stone': BlockTypes.STONE.id,
            'wood': BlockTypes.WOOD.id,
            'sand': BlockTypes.SAND.id,
            'planks': BlockTypes.PLANKS.id,
        };
        
        const blockId = blockMap[selectedItem.name];
        if (blockId !== undefined) {
            this.world.setBlock(x, y, blockId);
            this.inventory.removeItem(selectedItem.name, 1);
        }
    }
    
    updateDayNightCycle(delta) {
        this.dayTime += delta / CONFIG.DAY_DURATION;
        
        if (this.dayTime >= 1) {
            this.dayTime = 0;
        }
        
        // Calculate sky color based on time
        const skyColor = this.getSkyColor();
        this.bgLayers.sky.setFillStyle(skyColor);
        
        // Update cloud visibility
        this.bgLayers.clouds.setAlpha(this.isNight() ? 0.3 : 0.8);
    }
    
    getSkyColor() {
        // Simple day/night color interpolation
        if (this.dayTime < 0.25) {
            // Dawn
            return Phaser.Display.Color.Interpolate.ColorWithColor(
                Phaser.Display.Color.HexStringToColor('#0a0a2e'),
                Phaser.Display.Color.HexStringToColor('#87CEEB'),
                100,
                this.dayTime * 400
            ).color;
        } else if (this.dayTime < 0.75) {
            // Day
            return 0x87CEEB;
        } else if (this.dayTime < 0.85) {
            // Dusk
            return Phaser.Display.Color.Interpolate.ColorWithColor(
                Phaser.Display.Color.HexStringToColor('#87CEEB'),
                Phaser.Display.Color.HexStringToColor('#ff6b35'),
                100,
                (this.dayTime - 0.75) * 1000
            ).color;
        } else {
            // Night
            return 0x0a0a2e;
        }
    }
    
    isNight() {
        return this.dayTime > 0.75 || this.dayTime < 0.1;
    }
    
    toggleInventory() {
        if (this.inventory) {
            if (document.getElementById('inventory-panel').classList.contains('hidden')) {
                this.inventory.showInventory();
            } else {
                this.inventory.hideInventory();
            }
        }
    }
    
    togglePause() {
        this.isPaused = !this.isPaused;
        
        const pauseMenu = document.getElementById('pause-menu');
        
        if (this.isPaused) {
            pauseMenu.classList.remove('hidden');
            this.scene.pause();
        } else {
            pauseMenu.classList.add('hidden');
            this.scene.resume();
        }
    }
}

// World class for managing block data and collisions
class World {
    constructor(scene, data) {
        this.scene = scene;
        this.data = data;
        this.width = data.length;
        this.height = data[0].length;
        
        // Create tilemap graphics
        this.tileGraphics = scene.add.graphics();
        this.renderVisibleTiles();
    }
    
    renderVisibleTiles() {
        this.tileGraphics.clear();
        
        const camera = this.scene.cameras.main;
        const startX = Math.max(0, Math.floor(camera.scrollX / CONFIG.BLOCK_SIZE) - 2);
        const endX = Math.min(this.width, Math.floor((camera.scrollX + camera.width) / CONFIG.BLOCK_SIZE) + 2);
        const startY = Math.max(0, Math.floor(camera.scrollY / CONFIG.BLOCK_SIZE) - 2);
        const endY = Math.min(this.height, Math.floor((camera.scrollY + camera.height) / CONFIG.BLOCK_SIZE) + 2);
        
        for (let x = startX; x < endX; x++) {
            for (let y = startY; y < endY; y++) {
                const blockId = this.data[y][x];
                const blockType = getBlockById(blockId);
                
                if (blockType.color && blockType.solid) {
                    this.tileGraphics.fillStyle(Phaser.Display.Color.HexStringToColor(blockType.color).color, 1);
                    this.tileGraphics.fillRect(
                        x * CONFIG.BLOCK_SIZE,
                        y * CONFIG.BLOCK_SIZE,
                        CONFIG.BLOCK_SIZE,
                        CONFIG.BLOCK_SIZE
                    );
                    
                    // Add border for definition
                    this.tileGraphics.lineStyle(1, 0x000000, 0.2);
                    this.tileGraphics.strokeRect(
                        x * CONFIG.BLOCK_SIZE,
                        y * CONFIG.BLOCK_SIZE,
                        CONFIG.BLOCK_SIZE,
                        CONFIG.BLOCK_SIZE
                    );
                }
            }
        }
    }
    
    update(delta, player) {
        // Re-render tiles when camera moves significantly
        const camera = this.scene.cameras.main;
        
        if (!this.lastCameraX || Math.abs(camera.scrollX - this.lastCameraX) > CONFIG.BLOCK_SIZE ||
            !this.lastCameraY || Math.abs(camera.scrollY - this.lastCameraY) > CONFIG.BLOCK_SIZE) {
            this.renderVisibleTiles();
            this.lastCameraX = camera.scrollX;
            this.lastCameraY = camera.scrollY;
        }
        
        // Handle player collision with blocks
        this.handlePlayerCollision(player);
    }
    
    handlePlayerCollision(player) {
        const playerBounds = player.getBounds();
        const playerVel = player.body.velocity;
        
        // Get blocks around player
        const startX = Math.floor(playerBounds.x / CONFIG.BLOCK_SIZE);
        const endX = Math.floor((playerBounds.x + playerBounds.width) / CONFIG.BLOCK_SIZE);
        const startY = Math.floor(playerBounds.y / CONFIG.BLOCK_SIZE);
        const endY = Math.floor((playerBounds.y + playerBounds.height) / CONFIG.BLOCK_SIZE);
        
        player.isGrounded = false;
        
        for (let x = startX; x <= endX; x++) {
            for (let y = startY; y <= endY; y++) {
                if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
                    const blockId = this.data[y][x];
                    const blockType = getBlockById(blockId);
                    
                    if (blockType.solid) {
                        const blockRect = new Phaser.Geom.Rectangle(
                            x * CONFIG.BLOCK_SIZE,
                            y * CONFIG.BLOCK_SIZE,
                            CONFIG.BLOCK_SIZE,
                            CONFIG.BLOCK_SIZE
                        );
                        
                        if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, blockRect)) {
                            this.resolveCollision(player, playerBounds, blockRect, playerVel);
                        }
                    }
                }
            }
        }
    }
    
    resolveCollision(player, playerBounds, blockRect, velocity) {
        // Calculate overlap
        const overlapX = Math.min(playerBounds.right, blockRect.right) - Math.max(playerBounds.left, blockRect.left);
        const overlapY = Math.min(playerBounds.bottom, blockRect.bottom) - Math.max(playerBounds.top, blockRect.top);
        
        if (overlapX < overlapY) {
            // Horizontal collision
            if (velocity.x > 0) {
                player.x = blockRect.left - playerBounds.width;
            } else if (velocity.x < 0) {
                player.x = blockRect.right;
            }
            player.body.setVelocityX(0);
        } else {
            // Vertical collision
            if (velocity.y > 0) {
                player.y = blockRect.top - playerBounds.height;
                player.body.setVelocityY(0);
                player.isGrounded = true;
            } else if (velocity.y < 0) {
                player.y = blockRect.bottom;
                player.body.setVelocityY(0);
            }
        }
        
        // Update player position
        player.setPosition(player.x, player.y);
    }
    
    setBlock(x, y, blockId) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.data[y][x] = blockId;
            this.renderVisibleTiles();
        }
    }
    
    getBlock(x, y) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            return this.data[y][x];
        }
        return BlockTypes.AIR.id;
    }
}
