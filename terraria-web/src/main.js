// Main entry point - Initialize Phaser game

const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: CONFIG.GRAVITY },
            debug: false,
        },
    },
    scene: [
        BootScene,
        MainMenuScene,
        GameScene,
    ],
    render: {
        pixelArt: true,
        antialias: false,
    },
};

// Create game instance
const game = new Phaser.Game(config);

// Handle window resize
window.addEventListener('resize', () => {
    game.scale.resize(window.innerWidth, window.innerHeight);
});

// Setup pause menu buttons
document.getElementById('resume-btn').addEventListener('click', () => {
    const pauseMenu = document.getElementById('pause-menu');
    pauseMenu.classList.add('hidden');
    
    if (game.scene.getScene('GameScene')) {
        game.scene.getScene('GameScene').isPaused = false;
        game.scene.getScene('GameScene').scene.resume();
    }
});

document.getElementById('quit-btn').addEventListener('click', () => {
    // Show main menu
    document.getElementById('pause-menu').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');
    
    // Restart to main menu
    if (game.scene.getScene('GameScene')) {
        game.scene.getScene('GameScene').scene.stop();
    }
    game.scene.start('MainMenuScene');
});

document.getElementById('start-btn').addEventListener('click', () => {
    document.getElementById('main-menu').classList.add('hidden');
    game.scene.start('GameScene');
});

console.log('Terraria Web initialized!');
console.log('Use WASD to move, mouse to interact, left click to break/attack, right click to place blocks.');
