export class Renderer {
    constructor(canvasId, width, height) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d', { alpha: false }); // Optimize
        this.width = width;
        this.height = height;
        
        // Logical Resolution
        this.canvas.width = width;
        this.canvas.height = height;

        // Responsive Scaling
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        // Keep aspect ratio but fit window
        const aspect = this.width / this.height;
        const windowAspect = window.innerWidth / window.innerHeight;
        
        let finalW, finalH;

        if (windowAspect < aspect) {
            finalW = window.innerWidth;
            finalH = finalW / aspect;
        } else {
            finalH = window.innerHeight;
            finalW = finalH * aspect;
        }

        this.canvas.style.width = `${finalW}px`;
        this.canvas.style.height = `${finalH}px`;
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '50%';
        this.canvas.style.left = '50%';
        this.canvas.style.transform = 'translate(-50%, -50%)';
        
        // Sharp pixels
        this.canvas.style.imageRendering = 'pixelated';
    }

    clear() {
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    // Helper for simple sprite drawing (colored rects for now)
    drawRect(x, y, w, h, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, w, h);
    }

    drawText(text, x, y, color, size = 20, align = 'center') {
        this.ctx.fillStyle = color;
        this.ctx.font = `bold ${size}px 'Courier New', monospace`;
        this.ctx.textAlign = align;
        this.ctx.fillText(text, x, y);
    }
}
