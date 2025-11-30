export class Input {
    constructor() {
        this.keys = {};
        this.actions = {
            left: false,
            right: false,
            confirm: false
        };
        
        this.touchStartX = 0;
        this.touchStartY = 0;

        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
        
        window.addEventListener('touchstart', (e) => this.onTouchStart(e), {passive: false});
        window.addEventListener('touchend', (e) => this.onTouchEnd(e), {passive: false});
    }

    onKeyDown(e) {
        this.keys[e.code] = true;
        if (e.code === 'ArrowLeft') this.actions.left = true;
        if (e.code === 'ArrowRight') this.actions.right = true;
        if (e.code === 'Space' || e.code === 'Enter') this.actions.confirm = true;
    }

    onKeyUp(e) {
        this.keys[e.code] = false;
        if (e.code === 'ArrowLeft') this.actions.left = false;
        if (e.code === 'ArrowRight') this.actions.right = false;
        if (e.code === 'Space' || e.code === 'Enter') this.actions.confirm = false;
    }

    onTouchStart(e) {
        e.preventDefault();
        this.touchStartX = e.changedTouches[0].screenX;
        this.touchStartY = e.changedTouches[0].screenY;
    }

    onTouchEnd(e) {
        e.preventDefault();
        const touchEndX = e.changedTouches[0].screenX;
        const touchEndY = e.changedTouches[0].screenY;
        
        const dx = touchEndX - this.touchStartX;
        const dy = touchEndY - this.touchStartY;

        // Swipe Threshold
        if (Math.abs(dx) > 50) {
            if (dx > 0) this.actions.right = true; // Trigger one frame
            else this.actions.left = true;
        } else {
            // Tap
            this.actions.confirm = true;
        }
        
        // Reset flags next frame (handled by consumer consuming and resetting? 
        // Or we auto-reset? For discrete inputs like lane change, we want 1 trigger.
        // We will let the Game loop consume and reset 'actions' if needed, 
        // but here we just set them true. A 'consume' method helps.)
    }

    consume(action) {
        if (this.actions[action]) {
            this.actions[action] = false;
            return true;
        }
        return false;
    }
}
