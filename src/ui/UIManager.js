export class UIManager {
    constructor(wallet) {
        this.wallet = wallet;
        
        // References
        this.screens = {
            start: document.getElementById('screen-start'),
            hud: document.getElementById('screen-hud'),
            gameover: document.getElementById('screen-gameover')
        };

        this.els = {
            score: document.getElementById('hud-score'),
            speed: document.getElementById('hud-speed'),
            coins: document.getElementById('hud-coins'),
            walletAddr: document.getElementById('wallet-addr'),
            walletBal: document.getElementById('wallet-bal'),
            finalScore: document.getElementById('final-score'),
            btnSubmit: document.getElementById('btn-submit'),
            txStatus: document.getElementById('tx-status')
        };

        // Bind Wallet Events
        document.getElementById('btn-faucet').onclick = () => this.handleFaucet();
        this.els.btnSubmit.onclick = () => this.handleSubmit();

        this.lastScore = 0;
    }

    show(screenName) {
        Object.values(this.screens).forEach(s => s.classList.add('hidden'));
        this.screens[screenName].classList.remove('hidden');
    }

    updateHUD(score, speed, coins) {
        this.els.score.innerText = score;
        this.els.speed.innerText = Math.floor(speed / 10); // px/s -> km/h approx
        this.els.coins.innerText = coins;
    }

    updateWalletUI() {
        if (this.wallet.connected) {
            const addr = this.wallet.addressHex;
            this.els.walletAddr.innerText = addr.substr(0, 6) + '...' + addr.substr(-4);
            this.els.walletBal.innerText = this.wallet.balance;
        }
    }

    async handleFaucet() {
        const btn = document.getElementById('btn-faucet');
        btn.disabled = true;
        btn.innerText = "Wait...";
        try {
            await this.wallet.requestFaucet();
            alert("Tokens sent! Updating balance...");
            setTimeout(() => {
                this.wallet.refresh();
                this.updateWalletUI();
                btn.disabled = false;
                btn.innerText = "Faucet";
            }, 2000);
        } catch(e) {
            alert("Faucet Error: " + e.message);
            btn.disabled = false;
        }
    }

    setGameOver(score) {
        this.lastScore = score;
        this.els.finalScore.innerText = score;
        this.els.txStatus.innerText = "";
        this.els.btnSubmit.disabled = false;
        this.show('gameover');
    }

    async handleSubmit() {
        this.els.btnSubmit.disabled = true;
        this.els.txStatus.innerText = "Signing...";
        try {
            const res = await this.wallet.submitScore(this.lastScore);
            console.log("TX Submitted:", res);
            this.els.txStatus.innerText = "Success! Hash: " + this.wallet.toHex(res.transaction_hash).substr(0,8)+"...";
            this.els.txStatus.style.color = "#0f0";
            
            // Refresh balance (nonce update)
            setTimeout(() => {
                this.wallet.refresh();
                this.updateWalletUI();
            }, 1000);

        } catch(e) {
            console.error(e);
            this.els.txStatus.innerText = "Error: " + e.message;
            this.els.txStatus.style.color = "#f00";
            this.els.btnSubmit.disabled = false;
        }
    }
}
