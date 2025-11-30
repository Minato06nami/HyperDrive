import { Road } from './Road.js';
import { Player } from './Player.js';
import { Entity } from './Entities.js';

export class Director {
    constructor(renderer, input, audio) {
        this.renderer = renderer;
        this.input = input;
        this.audio = audio;
        
        this.road = new Road(renderer.width, renderer.height);
        this.player = new Player(this.road);
        this.entities = [];
        
        this.gameState = 'start'; // start, playing, gameover
        
        // Stats
        this.speed = 500; // Pixels per second
        this.distance = 0;
        this.score = 0;
        this.coins = 0;
        
        this.spawnTimer = 0;
    }

    reset() {
        this.entities = [];
        this.player = new Player(this.road);
        this.speed = 500;
        this.distance = 0;
        this.score = 0;
        this.coins = 0;
        this.spawnTimer = 0;
        this.gameState = 'playing';
    }

    update(dt) {
        if (this.gameState !== 'playing') {
            if (this.input.consume('confirm')) {
                if (this.gameState === 'start' || this.gameState === 'gameover') {
                    this.reset();
                }
            }
            return;
        }

        // Difficulty Scaling
        // Increase speed every 5000 distance
        const level = Math.floor(this.distance / 5000);
        const targetSpeed = 500 + (level * 100);
        if (this.speed < targetSpeed) this.speed += 10 * dt;

        // Movement
        this.distance += this.speed * dt;
        this.score = Math.floor(this.distance / 100) + (this.coins * 100);
        
        this.road.update(this.speed, dt);
        
        // Input
        if (this.input.consume('left')) {
            if (this.player.moveLeft()) this.audio.playMove();
        }
        if (this.input.consume('right')) {
            if (this.player.moveRight()) this.audio.playMove();
        }
        
        this.player.update(dt);

        // Spawning
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
            this.spawnEntity();
            // Spawn rate increases with speed
            // Base 1.5s, min 0.5s
            const rate = Math.max(0.5, 1.5 - (level * 0.1)); 
            this.spawnTimer = rate;
        }

        // Entities Update & Collision
        const pRect = this.player.getRect();

        for (let i = this.entities.length - 1; i >= 0; i--) {
            const e = this.entities[i];
            e.update(dt, this.speed);

            // Cleanup
            if (e.y > this.renderer.height + 100) {
                this.entities.splice(i, 1);
                continue;
            }

            // Collision
            const eRect = e.getRect();
            if (this.checkCollision(pRect, eRect)) {
                if (e.type === 'coin') {
                    this.coins++;
                    this.audio.playCoin();
                    this.entities.splice(i, 1);
                } else if (e.type === 'enemy') {
                    this.audio.playCrash();
                    this.gameState = 'gameover';
                    if (window.onGameOver) window.onGameOver(this.score); // Hook for UI/Chain
                }
            }
        }
    }

    spawnEntity() {
        const lane = Math.floor(Math.random() * 3);
        // Simple overlap check
        const busy = this.entities.some(e => e.lane === lane && e.y < 100);
        if (busy) return;

        const type = Math.random() > 0.7 ? 'coin' : 'enemy';
        this.entities.push(new Entity(this.road, lane, type));
    }

    checkCollision(r1, r2) {
        return (r1.x < r2.x + r2.w &&
                r1.x + r1.w > r2.x &&
                r1.y < r2.y + r2.h &&
                r1.y + r1.h > r2.y);
    }

    draw() {
        const ctx = this.renderer.ctx;
        this.renderer.clear();

        this.road.draw(ctx);
        this.entities.forEach(e => e.draw(ctx));
        this.player.draw(ctx);

        // UI Overlay via Canvas (or HTML? HTML is cleaner for menus)
        // We'll let Main handle HTML UI updates based on Director state
    }
}
