// Main Menu Scene

class MainMenuScene extends Phaser.Scene {
    constructor() {
        super('MainMenuScene');
    }
    
    create() {
        // Background gradient
        const bg = this.add.graphics();
        const gradient = bg.generateTexture('gradient', 1, 1);
        
        // Sky background
        const skyBg = this.add.rectangle(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            this.cameras.main.width,
            this.cameras.main.height,
            0x87CEEB
        );
        
        // Ground
        const ground = this.add.rectangle(
            this.cameras.main.centerX,
            this.cameras.main.height - 50,
            this.cameras.main.width,
            100,
            0x228B22
        ).setOrigin(0.5, 1);
        
        // Title
        const title = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY - 100,
            'TERRARIA WEB',
            {
                fontSize: '64px',
                fontFamily: 'Courier New',
                color: '#ffd700',
                stroke: '#000000',
                strokeThickness: 6,
            }
        ).setOrigin(0.5);
        
        // Subtitle
        const subtitle = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY - 40,
            '2D Sandbox Survival',
            {
                fontSize: '24px',
                fontFamily: 'Courier New',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4,
            }
        ).setOrigin(0.5);
        
        // Start button
        const startButton = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY + 50,
            '▶ NEW WORLD',
            {
                fontSize: '32px',
                fontFamily: 'Courier New',
                color: '#ffffff',
                backgroundColor: '#4a4a6a',
                padding: { x: 20, y: 10 },
                borderRadius: 5,
            }
        )
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => startButton.setStyle({ backgroundColor: '#6a6a8a' }))
        .on('pointerout', () => startButton.setStyle({ backgroundColor: '#4a4a6a' }))
        .on('pointerdown', () => this.startGame());
        
        // Controls info
        const controlsText = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY + 150,
            [
                'Controls:',
                'WASD - Move & Jump',
                'Mouse - Aim & Interact',
                'Left Click - Break/Attack',
                'Right Click - Place Block',
                '1-9 - Select Hotbar Slot',
                'E - Inventory',
                'ESC - Pause',
            ].join('\n'),
            {
                fontSize: '16px',
                fontFamily: 'Courier New',
                color: '#cccccc',
                align: 'center',
            }
        ).setOrigin(0.5);
        
        // Animate title
        this.tweens.add({
            targets: title,
            y: title.y + 10,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });
        
        // Store reference to start button for click handler
        this.startButton = startButton;
    }
    
    startGame() {
        // Transition effect
        this.cameras.main.fadeOut(500, 0, 0, 0);
        
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('GameScene');
        });
    }
}
