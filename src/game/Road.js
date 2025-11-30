export class Road {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.roadWidth = 360;
        this.roadX = (width - this.roadWidth) / 2;
        this.laneCount = 3;
        this.laneWidth = this.roadWidth / this.laneCount;
        
        this.offsetY = 0;
        this.gridSpacing = 40;
    }

    update(speed, dt) {
        // speed is pixels per second
        this.offsetY += speed * dt;
        if (this.offsetY >= this.gridSpacing) {
            this.offsetY = 0;
        }
    }

    draw(ctx) {
        // Background (Dark Purple)
        ctx.fillStyle = '#1a0b2e'; 
        ctx.fillRect(0, 0, this.width, this.height);

        // Road Main
        ctx.fillStyle = '#111';
        ctx.fillRect(this.roadX, 0, this.roadWidth, this.height);

        // Grid Lines (Horizontal) - Synthwave scrolling
        ctx.strokeStyle = '#ff00ff'; // Magenta grid
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.3;
        
        for (let y = this.offsetY; y < this.height; y += this.gridSpacing) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.width, y);
            ctx.stroke();
        }
        
        // Grid Lines (Vertical) - Perspective-ish
        // Center
        const cx = this.width / 2;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, this.height);
        ctx.stroke();

        // Edges
        // ctx.beginPath();
        // ctx.moveTo(0, 0); ctx.lineTo(0, this.height);
        // ctx.moveTo(this.width, 0); ctx.lineTo(this.width, this.height);
        // ctx.stroke();

        ctx.globalAlpha = 1.0;

        // Lane Markers (White)
        ctx.fillStyle = '#fff';
        for (let i = 1; i < this.laneCount; i++) {
            let lx = this.roadX + (i * this.laneWidth);
            for (let ly = -this.gridSpacing; ly < this.height; ly += this.gridSpacing * 2) {
                ctx.fillRect(lx - 2, ly + this.offsetY, 4, this.gridSpacing);
            }
        }

        // Road Borders (Neon Cyan)
        ctx.fillStyle = '#00ffcc';
        ctx.fillRect(this.roadX - 5, 0, 5, this.height);
        ctx.fillRect(this.roadX + this.roadWidth, 0, 5, this.height);
    }

    getLaneCenter(laneIndex) {
        return this.roadX + (laneIndex * this.laneWidth) + (this.laneWidth / 2);
    }
}
