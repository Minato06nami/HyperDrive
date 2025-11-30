export class Player {
    constructor(road) {
        this.road = road;
        this.lane = 1;
        this.width = 50;
        this.height = 80;
        this.y = 500;
        this.x = road.getLaneCenter(this.lane);
        this.targetX = this.x;
    }

    moveLeft() {
        if (this.lane > 0) {
            this.lane--;
            this.updateTarget();
            return true;
        }
        return false;
    }

    moveRight() {
        if (this.lane < this.road.laneCount - 1) {
            this.lane++;
            this.updateTarget();
            return true;
        }
        return false;
    }

    updateTarget() {
        this.targetX = this.road.getLaneCenter(this.lane);
    }

    update(dt) {
        // Smooth Slide
        const speed = 1500 * dt; // Slide speed
        if (this.x < this.targetX) {
            this.x = Math.min(this.x + speed, this.targetX);
        } else if (this.x > this.targetX) {
            this.x = Math.max(this.x - speed, this.targetX);
        }
    }

    draw(ctx) {
        const x = this.x - this.width / 2;
        const y = this.y;

        // Glow
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#ff00cc";

        // Body
        ctx.fillStyle = "#ff0055"; // Neon Red/Pink
        ctx.fillRect(x, y, this.width, this.height);

        // Windshield
        ctx.fillStyle = "#00ffff";
        ctx.fillRect(x + 5, y + 15, this.width - 10, 15);

        // Engine/Detail
        ctx.fillStyle = "#330011";
        ctx.fillRect(x + 10, y + 40, this.width - 20, 30);

        // Reset Shadow
        ctx.shadowBlur = 0;
    }
    
    getRect() {
        return { x: this.x - this.width/2 + 5, y: this.y + 5, w: this.width - 10, h: this.height - 10 };
    }
}
