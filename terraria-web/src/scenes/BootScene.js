// Boot Scene - Loads assets and initializes the game

class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }
    
    preload() {
        // Loading text
        const loadingText = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            'Loading...',
            {
                fontSize: '32px',
                fontFamily: 'Courier New',
                color: '#ffffff',
            }
        ).setOrigin(0.5);
        
        // Progress bar
        const progressBar = this.add.graphics();
        const progressBox = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(
            this.cameras.main.centerX - 160,
            this.cameras.main.centerY + 50,
            320,
            50
        );
        
        // Load events
        this.load.on('progress', (value) => {
            progressBar.clear();
            progressBar.fillStyle(0xffffff, 1);
            progressBar.fillRect(
                this.cameras.main.centerX - 150,
                this.cameras.main.centerY + 60,
                300 * value,
                30
            );
        });
        
        // Generate placeholder textures programmatically
        this.generatePlaceholderTextures();
    }
    
    generatePlaceholderTextures() {
        // Block textures
        this.createBlockTexture('blocks/dirt', '#8B4513');
        this.createBlockTexture('blocks/grass', '#228B22', '#8B4513');
        this.createBlockTexture('blocks/stone', '#808080');
        this.createBlockTexture('blocks/wood', '#A0522D');
        this.createBlockTexture('blocks/leaves', '#32CD32');
        this.createBlockTexture('blocks/sand', '#F4D03F');
        this.createBlockTexture('blocks/water', '#4169E1', null, 0.7);
        this.createBlockTexture('blocks/bedrock', '#2C2C2C');
        this.createBlockTexture('blocks/ore_iron', '#808080', '#D2691E');
        this.createBlockTexture('blocks/ore_gold', '#808080', '#FFD700');
        this.createBlockTexture('blocks/coal_ore', '#808080', '#1a1a1a');
        this.createBlockTexture('blocks/planks', '#DEB887');
    }
    
    createBlockTexture(key, color1, color2 = null, alpha = 1) {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // Base color
        graphics.fillStyle(Phaser.Display.Color.HexStringToColor(color1).color, alpha);
        graphics.fillRect(0, 0, CONFIG.BLOCK_SIZE, CONFIG.BLOCK_SIZE);
        
        // Add some texture variation
        if (color2) {
            graphics.fillStyle(Phaser.Display.Color.HexStringToColor(color2).color, alpha);
            
            // Random pixels for ore or detail
            for (let i = 0; i < 8; i++) {
                const x = Phaser.Math.Between(4, 24);
                const y = Phaser.Math.Between(4, 24);
                graphics.fillRect(x, y, 4, 4);
            }
        }
        
        // Border
        graphics.lineStyle(1, 0x000000, 0.2);
        graphics.strokeRect(0, 0, CONFIG.BLOCK_SIZE, CONFIG.BLOCK_SIZE);
        
        graphics.generateTexture(key, CONFIG.BLOCK_SIZE, CONFIG.BLOCK_SIZE);
    }
    
    createEntityTexture(key, color, width = 32, height = 32) {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        graphics.fillStyle(Phaser.Display.Color.HexStringToColor(color).color, 1);
        graphics.fillCircle(width / 2, height / 2, Math.min(width, height) / 2);
        graphics.generateTexture(key, width, height);
    }
    
    create() {
        this.scene.start('MainMenuScene');
    }
}
