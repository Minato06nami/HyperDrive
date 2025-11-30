const http = require('http');
const https = require('https');

const TARGET = 'https://proxy.fastset.xyz';
const PORT = 3000;

const server = http.createServer((req, res) => {
    // CORS Headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.method !== 'POST') {
        res.writeHead(405);
        res.end('Only POST allowed');
        return;
    }

    let body = [];
    req.on('data', (chunk) => {
        body.push(chunk);
    }).on('end', () => {
        body = Buffer.concat(body);

        // Forward Request
        const proxyReq = https.request(TARGET, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': body.length
            }
        }, (proxyRes) => {
            res.writeHead(proxyRes.statusCode, proxyRes.headers);
            proxyRes.pipe(res, { end: true });
        });

        proxyReq.on('error', (e) => {
            console.error(e);
            res.writeHead(500);
            res.end('Proxy Error');
        });

        proxyReq.write(body);
        proxyReq.end();
    });
});

console.log(`🚀 CORS Proxy running at http://localhost:${PORT}`);
console.log(`➡️ Forwarding to ${TARGET}`);
server.listen(PORT);