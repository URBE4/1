// NPC Entity - Friendly NPCs that wander around

class NPC extends Phaser.GameObjects.Container {
    constructor(scene, x, y, type = 'generic') {
        super(scene, x, y);
        
        this.type = type;
        this.facing = Math.random() > 0.5 ? 1 : -1;
        this.moveTimer = 0;
        this.state = 'idle'; // idle, walking
        this.walkSpeed = 50;
        
        // Create NPC graphics
        this.createGraphics();
        
        // Physics
        scene.physics.add.existing(this);
        this.body.setSize(24, 48);
        this.body.setGravityY(CONFIG.GRAVITY);
        this.body.setBounce(0.1);
        
        scene.add.existing(this);
    }
    
    createGraphics() {
        // Simple NPC graphics (placeholder)
        const color = this.getNPCColor();
        
        // Body
        const body = this.scene.add.graphics();
        body.fillStyle(color, 1);
        body.fillRect(-10, -20, 20, 24);
        this.add(body);
        
        // Head
        const head = this.scene.add.graphics();
        head.fillStyle(0xFFDAB9, 1);
        head.fillRect(-8, -32, 16, 16);
        this.add(head);
        
        // Legs
        const legs = this.scene.add.graphics();
        legs.fillStyle(0x2C2C2C, 1);
        legs.fillRect(-10, 4, 8, 20);
        legs.fillRect(2, 4, 8, 20);
        this.add(legs);
        
        this.legs = legs;
        this.animTimer = 0;
    }
    
    getNPCColor() {
        const colors = {
            generic: 0x8B4513,
            merchant: 0x800080,
            nurse: 0xFF69B4,
            guide: 0x228B22,
        };
        return colors[this.type] || colors.generic;
    }
    
    update(delta, world) {
        this.animTimer += delta;
        
        // Simple AI: wander around
        this.moveTimer -= delta;
        
        if (this.moveTimer <= 0) {
            // Choose new action
            const rand = Math.random();
            
            if (rand < 0.3) {
                // Stay idle
                this.state = 'idle';
                this.body.setVelocityX(0);
                this.moveTimer = Phaser.Math.Between(1000, 3000);
            } else if (rand < 0.8) {
                // Walk in random direction
                this.state = 'walking';
                this.facing = Math.random() > 0.5 ? 1 : -1;
                this.body.setVelocityX(this.facing * this.walkSpeed);
                this.moveTimer = Phaser.Math.Between(2000, 5000);
            } else {
                // Change facing only
                this.facing *= -1;
                this.moveTimer = 500;
            }
        }
        
        // Animate legs when walking
        if (this.state === 'walking') {
            const legAngle = Math.sin(this.animTimer * 0.01) * 0.3;
            if (this.legs) {
                this.legs.setRotation(legAngle);
            }
        } else {
            if (this.legs) {
                this.legs.setRotation(0);
            }
        }
        
        // Flip sprite
        this.setScale(this.facing, 1);
        
        // Keep within world bounds
        this.constrainToWorld(world);
    }
    
    constrainToWorld(world) {
        const worldWidth = world.width * CONFIG.BLOCK_SIZE;
        const worldHeight = world.height * CONFIG.BLOCK_SIZE;
        
        if (this.x < 0) {
            this.x = 0;
            this.facing = 1;
        }
        if (this.x > worldWidth) {
            this.x = worldWidth;
            this.facing = -1;
        }
        if (this.y > worldHeight + 100) {
            // Teleport back to surface if falls out of world
            this.y = 50 * CONFIG.BLOCK_SIZE;
            this.body.setVelocity(0, 0);
        }
    }
}
