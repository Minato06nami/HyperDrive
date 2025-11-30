import { BCS } from './BCS.js';
import { FastSetClient } from './FastSetClient.js';

/**
 * FastSet Wallet & Transaction Manager
 * Handles Key Management, Balance, and Score Submission
 */
export class Wallet {
    constructor() {
        this.client = new FastSetClient();
        this.keyPair = null;
        this.address = null;
        this.addressHex = null;
        this.nonce = 0;
        this.balance = 0;
        this.connected = false;
    }

    /**
     * Initialize wallet (load from localstorage or create new)
     */
    init() {
        // Check localstorage
        const storedKey = localStorage.getItem('pi2_priv_key');
        
        if (storedKey) {
            const secretKey = this.fromHex(storedKey);
            this.keyPair = nacl.sign.keyPair.fromSecretKey(secretKey);
        } else {
            this.keyPair = nacl.sign.keyPair();
            localStorage.setItem('pi2_priv_key', this.toHex(this.keyPair.secretKey));
        }

        this.address = this.keyPair.publicKey;
        this.addressHex = this.toHex(this.address);
        this.connected = true;
        
        console.log("Wallet Ready:", this.addressHex);
        return this.addressHex;
    }

    /**
     * Sync Balance and Nonce from Chain
     */
    async refresh() {
        if (!this.connected) return;
        try {
            const info = await this.client.getAccountInfo(this.address);
            if (info) {
                this.nonce = info.next_nonce || 0;
                this.balance = parseInt(info.balance, 16);
                if (isNaN(this.balance)) this.balance = 0;
            }
        } catch (e) {
            console.warn("Wallet sync failed (account might be new):", e.message);
        }
    }

    async requestFaucet() {
        return await this.client.faucetDrip(this.address, 100);
    }

    /**
     * Build and Submit Score Transaction
     * @param {number} score 
     */
    async submitScore(score) {
        // 1. Refresh Nonce
        await this.refresh();

        // 2. Prepare Payload
        const sender = this.address;
        const recipient = this.address; // Self-transfer
        const timestamp = BigInt(Date.now()) * 1000000n; // nanoseconds
        
        // TokenId (Native = 32 bytes of zeros)
        const tokenId = new Uint8Array(32);
        const amount = 0;

        // UserData: "SCORE:" + score
        // Encoded into 32 bytes (padded)
        const userDataPayload = new Uint8Array(32);
        const prefix = "SCORE:";
        for(let i=0; i<prefix.length; i++) userDataPayload[i] = prefix.charCodeAt(i);
        const scoreStr = score.toString();
        for(let i=0; i<scoreStr.length; i++) userDataPayload[prefix.length + i] = scoreStr.charCodeAt(i);

        // 3. Serialize for Signing (BCS)
        // Structure: sender(32) | recipient(32) | nonce(8) | timestamp(16) | claim_variant(4) | token_id(32) | amount(32) | option_tag(1) | user_data(32)
        
        const parts = [
            sender,
            recipient,
            BCS.u64(this.nonce),
            BCS.u128(timestamp),
            BCS.u64(0).slice(0, 4), // TokenTransfer Variant = 0 (u32 LE)
            tokenId,
            BCS.u256(amount),
            new Uint8Array([1]), // Option::Some
            userDataPayload
        ];

        const txBytes = BCS.concat(parts);

        // 4. Sign
        const signature = nacl.sign.detached(txBytes, this.keyPair.secretKey);

        // 5. Construct JSON for RPC
        // Note: RPC expects arrays of numbers for byte arrays
        const txJson = {
            sender: Array.from(sender),
            recipient: Array.from(recipient),
            nonce: this.nonce,
            timestamp_nanos: timestamp.toString(), // Changed to string to preserve u128 precision for JSON-RPC
            claim: {
                TokenTransfer: {
                    token_id: Array.from(tokenId),
                    amount: "0", // Hex string
                    user_data: Array.from(userDataPayload)
                }
            }
        };

        const sigJson = {
            Signature: Array.from(signature)
        };

        // 6. Submit
        return await this.client.submitTransaction(txJson, sigJson);
    }

    // Helpers
    toHex(bytes) {
        return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
    }

    fromHex(hexString) {
        if (!hexString) return new Uint8Array();
        const bytes = new Uint8Array(Math.floor(hexString.length / 2));
        for (let i = 0; i < bytes.length; i++) {
            bytes[i] = parseInt(hexString.substr(i * 2, 2), 16);
        }
        return bytes;
    }
}