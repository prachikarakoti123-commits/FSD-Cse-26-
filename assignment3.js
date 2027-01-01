
const http = require('http');

const PORT = 3000;

const server = http.createServer((req, res) => {

    if (req.method === 'GET' && req.url === '/') {
        res.writeHead(200, {
            'Content-Type': 'text/plain',
            'Cache-Control': 'no-cache'
        });

        res.end('Welcome to Node.js Server!');
    }

    else if (req.method === 'GET' && req.url === '/about') {
        res.writeHead(200, {
            'Content-Type': 'text/html',
            'Cache-Control': 'public, max-age=3600'
        });

        res.end(`
            <html>
            <head><title>About</title></head>
            <body>
                <h1>About Us</h1>
                <p>This is a Node.js HTTP server.</p>
            </body>
            </html>
        `);
    }

    else if (req.method === 'GET' && req.url === '/info') {
        res.writeHead(200, {
            'Content-Type': 'application/json'
        });

        res.end(JSON.stringify({
            server: 'Node.js',
            port: PORT,
            method: req.method,
            url: req.url
        }));
    }

    else {
        res.writeHead(404, {
            'Content-Type': 'text/plain'
        });

        res.end('404 - Page Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
