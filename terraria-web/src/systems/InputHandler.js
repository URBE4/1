// Input Handler - Manages keyboard and mouse input

class InputHandler {
    constructor(scene) {
        this.scene = scene;
        
        // Keyboard state
        this.keys = {
            up: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            down: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            left: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            right: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
            jump: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
            inventory: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
            pause: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC),
            
            // Number keys for hotbar
            one: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
            two: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
            three: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
            four: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
            five: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FIVE),
            six: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SIX),
            seven: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SEVEN),
            eight: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.EIGHT),
            nine: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.NINE),
        };
        
        // Mouse state
        this.mouse = {
            x: 0,
            y: 0,
            leftDown: false,
            rightDown: false,
        };
        
        // Setup mouse listeners
        this.setupMouseListeners();
        
        // Hotbar key listeners
        this.setupHotbarKeys();
        
        // Inventory toggle
        this.inventoryPressed = false;
        
        // Pause
        this.pausePressed = false;
    }
    
    setupMouseListeners() {
        const canvas = this.scene.canvas;
        
        // Mouse move
        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });
        
        // Mouse down
        canvas.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                this.mouse.leftDown = true;
            } else if (e.button === 2) {
                this.mouse.rightDown = true;
            }
        });
        
        // Mouse up
        canvas.addEventListener('mouseup', (e) => {
            if (e.button === 0) {
                this.mouse.leftDown = false;
            } else if (e.button === 2) {
                this.mouse.rightDown = false;
            }
        });
        
        // Prevent context menu on right click
        canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    setupHotbarKeys() {
        const hotbarKeys = [
            this.keys.one,
            this.keys.two,
            this.keys.three,
            this.keys.four,
            this.keys.five,
            this.keys.six,
            this.keys.seven,
            this.keys.eight,
            this.keys.nine,
        ];
        
        hotbarKeys.forEach((key, index) => {
            key.on('down', () => {
                if (this.scene.inventory) {
                    this.scene.inventory.selectSlot(index);
                }
            });
        });
    }
    
    update() {
        // Check inventory toggle
        if (this.keys.inventory.isDown && !this.inventoryPressed) {
            this.inventoryPressed = true;
            return 'toggle_inventory';
        } else if (!this.keys.inventory.isDown) {
            this.inventoryPressed = false;
        }
        
        // Check pause toggle
        if (this.keys.pause.isDown && !this.pausePressed) {
            this.pausePressed = true;
            return 'toggle_pause';
        } else if (!this.keys.pause.isDown) {
            this.pausePressed = false;
        }
        
        return null;
    }
    
    getWorldMousePosition(camera) {
        if (!camera) {
            return { x: this.mouse.x, y: this.mouse.y };
        }
        
        return {
            x: this.mouse.x + camera.scrollX,
            y: this.mouse.y + camera.scrollY,
        };
    }
}
