export class Entity {
    constructor(road, lane, type) {
        this.road = road;
        this.lane = lane;
        this.type = type; // 'enemy' or 'coin'
        
        this.x = road.getLaneCenter(lane);
        this.y = -100; // Start above screen
        
        if (type === 'enemy') {
            this.width = 50;
            this.height = 80;
            this.color = Math.random() > 0.5 ? '#00ffcc' : '#ffff00'; // Cyan or Yellow cars
        } else {
            this.width = 40;
            this.height = 40;
            this.color = '#ffd700';
        }
    }

    update(dt, scrollSpeed) {
        this.y += scrollSpeed * dt;
    }

    draw(ctx) {
        const x = this.x - this.width / 2;
        
        if (this.type === 'enemy') {
            // Enemy Car
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.fillRect(x, this.y, this.width, this.height);
            
            // Detail
            ctx.fillStyle = '#000';
            ctx.fillRect(x + 5, this.y + 10, this.width - 10, 15); // Windshield

            ctx.shadowBlur = 0;
        } else {
            // Pi Coin
            const cx = this.x;
            const cy = this.y + this.height/2;
            
            ctx.beginPath();
            ctx.arc(cx, cy, 18, 0, Math.PI*2);
            ctx.fillStyle = 'gold';
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.stroke();
            
            ctx.fillStyle = '#000';
            ctx.font = 'bold 24px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('π', cx, cy + 2);
        }
    }

    getRect() {
        return { x: this.x - this.width/2, y: this.y, w: this.width, h: this.height };
    }
}
