// Enemy Entity - Hostile mobs that chase the player

class Enemy extends Phaser.GameObjects.Container {
    constructor(scene, x, y, type = 'slime') {
        super(scene, x, y);
        
        this.type = type;
        this.facing = 1;
        this.active = true;
        this.isGrounded = false;
        
        // Enemy stats based on type
        const stats = this.getEnemyStats(type);
        this.maxHealth = stats.health;
        this.health = stats.health;
        this.damage = stats.damage;
        this.speed = stats.speed;
        this.points = stats.points;
        
        // Combat states
        this.invincible = false;
        this.knockbackX = 0;
        this.knockbackY = 0;
        
        // Create enemy graphics
        this.createGraphics();
        
        // Physics
        scene.physics.add.existing(this);
        this.body.setSize(32, 32);
        this.body.setGravityY(CONFIG.GRAVITY);
        this.body.setBounce(0.3);
        
        // Aggro range
        this.aggroRange = 400;
        
        scene.add.existing(this);
    }
    
    getEnemyStats(type) {
        const stats = {
            slime: {
                health: 20,
                damage: 10,
                speed: 80,
                points: 5,
                color: 0x32CD32,
            },
            demon_eye: {
                health: 30,
                damage: 15,
                speed: 120,
                points: 10,
                color: 0x8B008B,
            },
            zombie: {
                health: 40,
                damage: 20,
                speed: 60,
                points: 15,
                color: 0x556B2F,
            },
        };
        return stats[type] || stats.slime;
    }
    
    createGraphics() {
        const color = this.getEnemyStats(this.type).color;
        
        // Body
        const body = this.scene.add.graphics();
        body.fillStyle(color, 1);
        
        if (this.type === 'slime') {
            // Slime shape
            body.fillRoundedRect(-16, -8, 32, 24, 8);
            
            // Eyes
            body.fillStyle(0xFFFFFF, 1);
            body.fillRect(-8, -4, 6, 6);
            body.fillRect(2, -4, 6, 6);
            body.fillStyle(0x000000, 1);
            body.fillRect(-6, -2, 3, 3);
            body.fillRect(4, -2, 3, 3);
        } else if (this.type === 'demon_eye') {
            // Eye shape
            body.fillEllipse(0, 0, 40, 30);
            
            // Pupil
            body.fillStyle(0xFFFF00, 1);
            body.fillCircle(0, 0, 8);
            body.fillStyle(0x000000, 1);
            body.fillCircle(0, 0, 4);
        } else {
            // Generic enemy (zombie-like)
            body.fillRect(-12, -24, 24, 48);
            
            // Head
            body.fillStyle(0xFFDAB9, 1);
            body.fillRect(-10, -32, 20, 16);
            
            // Eyes
            body.fillStyle(0xFF0000, 1);
            body.fillRect(-6, -28, 4, 4);
            body.fillRect(2, -28, 4, 4);
        }
        
        this.add(body);
        this.bodyGraphic = body;
        
        // Health bar
        this.healthBar = this.scene.add.graphics();
        this.add(this.healthBar);
        
        this.updateHealthBar();
    }
    
    update(delta, player, world) {
        if (!this.active) return;
        
        // Apply knockback
        if (this.knockbackX !== 0 || this.knockbackY !== 0) {
            this.body.setVelocity(this.knockbackX, this.knockbackY);
            this.knockbackX *= 0.9;
            this.knockbackY *= 0.9;
            
            if (Math.abs(this.knockbackX) < 10 && Math.abs(this.knockbackY) < 10) {
                this.knockbackX = 0;
                this.knockbackY = 0;
            }
            return;
        }
        
        // Check distance to player
        const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
        
        if (distance < this.aggroRange) {
            // Chase player
            this.facing = player.x > this.x ? 1 : -1;
            
            if (this.type === 'demon_eye') {
                // Flying enemy
                const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
                this.body.setVelocityX(Math.cos(angle) * this.speed);
                this.body.setVelocityY(Math.sin(angle) * this.speed);
            } else {
                // Ground enemy
                this.body.setVelocityX(this.facing * this.speed);
                
                // Jump if needed
                if (this.isGrounded && distance < 50 && player.y < this.y - 50) {
                    this.body.setVelocityY(-300);
                }
            }
        } else {
            // Idle movement
            this.body.setVelocityX(0);
        }
        
        // Update invincibility
        if (this.invincible) {
            this.invincibleTimer -= delta;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
                this.setAlpha(1);
            } else {
                this.setAlpha(Math.sin(this.invincibleTimer * 0.03) > 0 ? 1 : 0.4);
            }
        }
        
        // Keep within world bounds
        this.constrainToWorld(world);
    }
    
    takeDamage(amount, knockbackDirection) {
        if (this.invincible || !this.active) return;
        
        this.health -= amount;
        this.invincible = true;
        this.invincibleTimer = 300;
        
        // Knockback
        this.knockbackX = knockbackDirection * 200;
        this.knockbackY = -150;
        
        // Update health bar
        this.updateHealthBar();
        
        // Check death
        if (this.health <= 0) {
            this.die();
        }
    }
    
    updateHealthBar() {
        if (!this.healthBar) return;
        
        this.healthBar.clear();
        
        if (this.health < this.maxHealth) {
            // Background
            this.healthBar.fillStyle(0x000000, 0.7);
            this.healthBar.fillRect(-16, -40, 32, 6);
            
            // Health
            const healthPercent = this.health / this.maxHealth;
            this.healthBar.fillStyle(0xff0000, 1);
            this.healthBar.fillRect(-15, -39, 30 * healthPercent, 4);
        }
    }
    
    die() {
        this.active = false;
        
        // Emit death event for loot drop
        this.scene.events.emit('enemyKilled', {
            type: this.type,
            x: this.x,
            y: this.y,
            points: this.points,
        });
        
        // Death animation
        this.scene.tweens.add({
            targets: this,
            alpha: 0,
            y: this.y + 20,
            duration: 300,
            onComplete: () => {
                this.destroy();
            }
        });
        
        // Spawn particles
        this.spawnDeathParticles();
    }
    
    spawnDeathParticles() {
        const particleCount = 12;
        const color = this.getEnemyStats(this.type).color;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.scene.add.circle(
                this.x,
                this.y,
                Phaser.Math.Between(3, 6),
                color
            );
            
            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const speed = Phaser.Math.FloatBetween(80, 200);
            
            this.scene.tweens.add({
                targets: particle,
                x: this.x + Math.cos(angle) * 80,
                y: this.y + Math.sin(angle) * 80 + 50,
                alpha: 0,
                duration: 600,
                onComplete: () => particle.destroy()
            });
        }
    }
    
    constrainToWorld(world) {
        const worldWidth = world.width * CONFIG.BLOCK_SIZE;
        const worldHeight = world.height * CONFIG.BLOCK_SIZE;
        
        if (this.x < 0) this.x = 0;
        if (this.x > worldWidth) this.x = worldWidth;
        
        if (this.y > worldHeight + 100) {
            // Remove enemy if falls out of world
            this.die();
        }
    }
}
