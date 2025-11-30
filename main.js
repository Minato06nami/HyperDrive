import { Renderer } from './src/engine/Renderer.js';
import { GameLoop } from './src/engine/GameLoop.js';
import { Input } from './src/engine/Input.js';
import { AudioController } from './src/engine/Audio.js';
import { Director } from './src/game/Director.js';
import { Wallet } from './src/chain/Wallet.js';
import { UIManager } from './src/ui/UIManager.js';

// Bootstrap
window.addEventListener('load', async () => {
    // 1. Systems
    const renderer = new Renderer('game-canvas', 480, 800);
    const input = new Input();
    const audio = new AudioController();
    const wallet = new Wallet();
    
    // 2. Chain Init
    try {
        wallet.init();
        await wallet.refresh();
    } catch(e) {
        console.error("Wallet Init Failed:", e);
    }

    // 3. UI
    const ui = new UIManager(wallet);
    ui.updateWalletUI();

    // 4. Game Director
    const director = new Director(renderer, input, audio);

    // Hook Game Over
    window.onGameOver = (score) => {
        ui.setGameOver(score);
    };

    // 5. Loop
    const loop = new GameLoop(
        (dt) => {
            director.update(dt);
            // Sync HUD during play
            if (director.gameState === 'playing') {
                ui.updateHUD(director.score, director.speed, director.coins);
            }
        },
        () => director.draw()
    );

    loop.start();

    // 6. Start Interactions
    // Start button in DOM calls director.reset() via global or event?
    // Let's hook DOM buttons in main to Director
    document.getElementById('btn-start').onclick = () => {
        // Audio Context needs user gesture
        if (audio.ctx.state === 'suspended') audio.ctx.resume();
        
        ui.show('hud');
        director.reset();
    };

    document.getElementById('btn-restart').onclick = () => {
        ui.show('hud');
        director.reset();
    };
});
