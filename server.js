const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'recipes.json');
const DIST_DIR = path.join(__dirname, 'dist');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to send JSON
const sendJSON = (res, data, status = 200) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
};

const server = http.createServer((req, res) => {
    // API Routes
    if (req.url.startsWith('/api/logs')) {
        if (req.method === 'GET') {
            if (fs.existsSync(DATA_FILE)) {
                fs.createReadStream(DATA_FILE).pipe(res);
            } else {
                sendJSON(res, []);
            }
            return;
        }

        if (req.method === 'POST') {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', () => {
                try {
                    const newLog = JSON.parse(body);
                    let logs = [];
                    if (fs.existsSync(DATA_FILE)) {
                        const fileContent = fs.readFileSync(DATA_FILE, 'utf8');
                        logs = fileContent ? JSON.parse(fileContent) : [];
                    }

                    // Accept array (bulk sync) or single object
                    if (Array.isArray(newLog)) {
                        // Merge logic: avoid duplicates if possible, or just append?
                        // Simple approach: Concat and maybe dedup by ID if we had IDs.
                        // For now, let's assume valid array replcement or simple push.
                        // Actually, safer to treat POST as "Save this log" or "Save all logs".
                        // Let's assume the frontend sends the NEW log to append.
                        if (Array.isArray(newLog)) {
                            // If sending full array (migration), overwrite or merge
                            logs = newLog;
                        } else {
                            logs.push(newLog);
                        }
                    } else {
                        logs.push(newLog);
                    }

                    fs.writeFileSync(DATA_FILE, JSON.stringify(logs, null, 2));
                    sendJSON(res, { success: true, count: logs.length });
                } catch (e) {
                    sendJSON(res, { error: 'Invalid JSON' }, 400);
                }
            });
            return;
        }
    }

    // Static Asset Serving (Frontend)
    let filePath = path.join(DIST_DIR, req.url === '/' ? 'index.html' : req.url);
    const extname = path.extname(filePath);

    // Default MIME types
    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpg',
        '.svg': 'image/svg+xml'
    };

    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                // SPA fallback: index.html
                fs.readFile(path.join(DIST_DIR, 'index.html'), (err, content) => {
                    if (err) {
                        res.writeHead(500);
                        res.end('Error loading index.html');
                    } else {
                        res.writeHead(200, { 'Content-Type': 'text/html' });
                        res.end(content, 'utf-8');
                    }
                });
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${err.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`Clever Server running on port ${PORT}`);
    console.log(`Serving files from ${DIST_DIR}`);
    console.log(`Saving data to ${DATA_FILE}`);
});
