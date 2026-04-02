// Player Entity - Handles player movement, rendering, and interactions

class Player extends Phaser.GameObjects.Container {
    constructor(scene, x, y) {
        super(scene, x, y);
        
        // Player properties
        this.maxHealth = CONFIG.PLAYER_MAX_HEALTH;
        this.health = this.maxHealth;
        this.speed = CONFIG.PLAYER_SPEED;
        this.isGrounded = false;
        this.facing = 1; // 1 = right, -1 = left
        this.isAttacking = false;
        this.invincible = false;
        this.invincibleTimer = 0;
        
        // Create player graphics (placeholder - replace with sprites)
        this.createGraphics();
        
        // Physics body
        scene.physics.add.existing(this);
        this.body.setSize(CONFIG.PLAYER_WIDTH, CONFIG.PLAYER_HEIGHT);
        this.body.setGravityY(CONFIG.GRAVITY);
        this.body.setCollideWorldBounds(false); // We'll handle world bounds manually
        
        // Animation states
        this.animState = 'idle';
        this.animTimer = 0;
        
        scene.add.existing(this);
    }
    
    createGraphics() {
        // Simple pixel art player using graphics
        // This is a placeholder - replace with actual sprite sheets
        
        // Body
        const body = this.scene.add.graphics();
        body.fillStyle(0x4169E1, 1); // Blue shirt
        body.fillRect(-10, -20, 20, 24);
        this.add(body);
        
        // Head
        const head = this.scene.add.graphics();
        head.fillStyle(0xFFDAB9, 1); // Skin tone
        head.fillRect(-8, -32, 16, 16);
        this.add(head);
        
        // Eyes
        const eyes = this.scene.add.graphics();
        eyes.fillStyle(0x000000, 1);
        eyes.fillRect(2, -28, 3, 3);
        this.add(eyes);
        
        // Legs
        const legs = this.scene.add.graphics();
        legs.fillStyle(0x2C2C2C, 1); // Dark pants
        legs.fillRect(-10, 4, 8, 20);
        legs.fillRect(2, 4, 8, 20);
        this.add(legs);
        
        // Hair
        const hair = this.scene.add.graphics();
        hair.fillStyle(0x8B4513, 1); // Brown hair
        hair.fillRect(-9, -34, 18, 6);
        this.add(hair);
        
        // Store references for animation
        this.legs = legs;
        this.body = body;
    }
    
    update(delta, input, world) {
        // Handle input
        this.handleMovement(input);
        this.handleJump(input);
        this.handleAttack(input, world);
        
        // Update animation
        this.updateAnimation(delta);
        
        // Update invincibility
        if (this.invincible) {
            this.invincibleTimer -= delta;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
                this.setAlpha(1);
            } else {
                // Flicker effect
                this.setAlpha(Math.sin(this.invincibleTimer * 0.02) > 0 ? 1 : 0.3);
            }
        }
        
        // Keep player within world bounds
        this.constrainToWorld(world);
    }
    
    handleMovement(input) {
        if (input.keys.left.isDown) {
            this.body.setVelocityX(-this.speed);
            this.facing = -1;
            this.animState = 'walk';
        } else if (input.keys.right.isDown) {
            this.body.setVelocityX(this.speed);
            this.facing = 1;
            this.animState = 'walk';
        } else {
            this.body.setVelocityX(0);
            this.animState = 'idle';
        }
        
        // Flip sprite based on direction
        this.setScale(this.facing, 1);
    }
    
    handleJump(input) {
        if (input.keys.jump.isDown && this.isGrounded) {
            this.body.setVelocityY(CONFIG.PLAYER_JUMP_FORCE);
            this.isGrounded = false;
            this.animState = 'jump';
        }
        
        if (!this.isGrounded) {
            this.animState = 'jump';
        }
    }
    
    handleAttack(input, world) {
        if (input.mouse.leftDown && !this.isAttacking) {
            this.attack(world);
        }
    }
    
    attack(world) {
        this.isAttacking = true;
        
        // Create hitbox in front of player
        const reach = 80;
        const hitX = this.x + (this.facing * reach);
        const hitY = this.y;
        const hitWidth = 40;
        const hitHeight = 40;
        
        // Check for block hits
        this.checkBlockHit(hitX, hitY, hitWidth, hitHeight, world);
        
        // Check for enemy hits
        this.checkEnemyHit(hitX, hitY, hitWidth, hitHeight);
        
        // Reset attack state after delay
        this.scene.time.delayedCall(300, () => {
            this.isAttacking = false;
        });
    }
    
    checkBlockHit(hitX, hitY, hitWidth, hitHeight, world) {
        const blockSize = CONFIG.BLOCK_SIZE;
        
        // Convert to grid coordinates
        const startX = Math.floor((hitX - hitWidth/2) / blockSize);
        const endX = Math.floor((hitX + hitWidth/2) / blockSize);
        const startY = Math.floor((hitY - hitHeight/2) / blockSize);
        const endY = Math.floor((hitY + hitHeight/2) / blockSize);
        
        for (let x = startX; x <= endX; x++) {
            for (let y = startY; y <= endY; y++) {
                if (x >= 0 && x < world.width && y >= 0 && y < world.height) {
                    const blockId = world.data[y][x];
                    const blockType = getBlockById(blockId);
                    
                    if (blockType.solid && blockType.minable) {
                        // Break the block
                        world.setBlock(x, y, BlockTypes.AIR.id);
                        
                        // Add to inventory
                        if (blockType.dropItem) {
                            this.scene.events.emit('itemPickedUp', blockType.dropItem);
                        }
                        
                        // Spawn particles
                        this.spawnBreakParticles(x * blockSize + blockSize/2, y * blockSize + blockSize/2, blockType.color);
                        
                        return; // Only break one block per swing
                    }
                }
            }
        }
    }
    
    checkEnemyHit(hitX, hitY, hitWidth, hitHeight) {
        const enemies = this.scene.enemies || [];
        const hitRect = new Phaser.Geom.Rectangle(
            hitX - hitWidth/2,
            hitY - hitHeight/2,
            hitWidth,
            hitHeight
        );
        
        enemies.forEach(enemy => {
            if (enemy.active && Phaser.Geom.Intersects.RectangleToRectangle(
                hitRect,
                enemy.getBounds()
            )) {
                enemy.takeDamage(10, this.facing);
            }
        });
    }
    
    spawnBreakParticles(x, y, color) {
        const particleCount = 8;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.scene.add.circle(
                x,
                y,
                Phaser.Math.Between(2, 5),
                Phaser.Display.Color.HexStringToColor(color || '#888888').color
            );
            
            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const speed = Phaser.Math.FloatBetween(50, 150);
            
            this.scene.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * 50,
                y: y + Math.sin(angle) * 50 + 30,
                alpha: 0,
                duration: 500,
                onComplete: () => particle.destroy()
            });
        }
    }
    
    updateAnimation(delta) {
        this.animTimer += delta;
        
        if (this.animState === 'walk') {
            // Animate legs
            const legAngle = Math.sin(this.animTimer * 0.015) * 0.5;
            if (this.legs) {
                this.legs.setRotation(legAngle);
            }
        } else {
            if (this.legs) {
                this.legs.setRotation(0);
            }
        }
    }
    
    constrainToWorld(world) {
        const worldWidth = world.width * CONFIG.BLOCK_SIZE;
        const worldHeight = world.height * CONFIG.BLOCK_SIZE;
        
        // Horizontal bounds
        if (this.x < 0) this.x = 0;
        if (this.x > worldWidth) this.x = worldWidth;
        
        // Death by falling
        if (this.y > worldHeight + 100) {
            this.takeDamage(100);
        }
    }
    
    takeDamage(amount) {
        if (this.invincible) return;
        
        this.health -= amount;
        this.invincible = true;
        this.invincibleTimer = 1000; // 1 second invincibility
        
        // Emit health update
        this.scene.events.emit('healthChanged', this.health, this.maxHealth);
        
        // Check death
        if (this.health <= 0) {
            this.die();
        }
    }
    
    die() {
        // Respawn logic
        this.health = this.maxHealth;
        this.setPosition(100 * CONFIG.BLOCK_SIZE, 50 * CONFIG.BLOCK_SIZE);
        this.body.setVelocity(0, 0);
        
        this.scene.events.emit('healthChanged', this.health, this.maxHealth);
        this.scene.events.emit('playerDied');
    }
    
    heal(amount) {
        this.health = Math.min(this.health + amount, this.maxHealth);
        this.scene.events.emit('healthChanged', this.health, this.maxHealth);
    }
}
