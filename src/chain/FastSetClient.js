/**
 * FastSet RPC Client
 * Handles communication with FastSet via:
 * 1. Local Proxy (localhost:3000) for Development
 * 2. Vercel Rewrite (/api/proxy) for Production
 */
export class FastSetClient {
    constructor() {
        // Detect Environment
        const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        
        // Local: Use Node.js Proxy script (node proxy-server.js)
        // Prod: Use Vercel Rewrite (defined in vercel.json)
        this.proxyUrl = isLocal ? 'http://localhost:3000' : '/api/proxy';
        
        console.log(`FastSet Client initialized. Mode: ${isLocal ? 'LOCAL' : 'PROD'}, Endpoint: ${this.proxyUrl}`);
    }

    async rpcCall(method, params) {
        try {
            const response = await fetch(this.proxyUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    jsonrpc: "2.0",
                    id: 1,
                    method,
                    params
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP Error ${response.status}`);
            }

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error.message);
            }

            return data.result;

        } catch (e) {
            console.error(`RPC Error [${method}]:`, e);
            throw e;
        }
    }

    async getAccountInfo(addressBytes) {
        const addrArr = Array.from(addressBytes);
        return await this.rpcCall("set_proxy_getAccountInfo", {
            address: addrArr,
            token_balance_filter: null,
            certificate_by_nonce: null
        });
    }

    async faucetDrip(addressBytes, amount = 100) {
        const addrArr = Array.from(addressBytes);
        return await this.rpcCall("set_proxy_faucetDrip", {
            address: addrArr,
            amount: amount.toString(),
            token_id: null
        });
    }

    async submitTransaction(transactionJson, signatureJson) {
        return await this.rpcCall("set_proxy_submitTransaction", {
            transaction: transactionJson,
            signature: signatureJson
        });
    }
}