import { exec } from 'child_process';
import { promisify } from 'util';
import http from 'http';

const execAsync = promisify(exec);
const PORT = process.env.WEBHOOK_PORT || 3001;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'dev-secret-change-me';
const PROJECT_ROOT = '/app';

let isRebuilding = false;
const rebuildQueue = [];

const server = http.createServer(async (req, res) => {
  // Only accept POST requests to /webhook/rebuild
  if (req.method !== 'POST' || req.url !== '/webhook/rebuild') {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  // Read request body
  let body = '';
  req.on('data', chunk => body += chunk.toString());

  req.on('end', async () => {
    console.log(`[WEBHOOK] Rebuild request received at ${new Date().toISOString()}`);
    console.log('[WEBHOOK] Body:', body);

    // Verify signature from header
    const signature = req.headers['x-directus-signature'];
    if (!signature) {
      console.warn('[WEBHOOK] No signature header provided');
      res.writeHead(401);
      res.end('Unauthorized: No signature');
      return;
    }

    if (signature !== WEBHOOK_SECRET) {
      console.warn('[WEBHOOK] Invalid signature');
      res.writeHead(401);
      res.end('Unauthorized: Invalid signature');
      return;
    }

    // Queue if already rebuilding
    if (isRebuilding) {
      console.log('[WEBHOOK] Build already in progress. Queuing request.');
      rebuildQueue.push(() => {
        res.writeHead(202);
        res.end('Build queued');
      });
      return;
    }

    res.writeHead(202);
    res.end('Build initiated');

    isRebuilding = true;
    console.log(`[WEBHOOK] Starting rebuild at ${new Date().toISOString()}`);

    try {
      // Build the Astro site
      console.log('[WEBHOOK] Running yarn build...');
      const { stdout, stderr } = await execAsync(
        'cd /app && corepack enable && corepack prepare yarn@stable --activate && yarn build',
        { cwd: PROJECT_ROOT, timeout: 300000 } // 5 minute timeout
      );

      if (stderr && !stderr.includes('warning')) {
        console.error('[WEBHOOK] Build stderr:', stderr);
      }

      console.log('[WEBHOOK] Build completed successfully');
      console.log('[WEBHOOK] New content is now live at http://localhost');

    } catch (error) {
      console.error('[WEBHOOK] Build failed:', error.message);
    } finally {
      isRebuilding = false;

      // Process queued requests
      while (rebuildQueue.length > 0) {
        const callback = rebuildQueue.shift();
        callback();
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`[WEBHOOK] Webhook server listening on port ${PORT}`);
  console.log(`[WEBHOOK] Endpoint: http://localhost:${PORT}/webhook/rebuild`);
  console.log(`[WEBHOOK] Waiting for Directus content changes...`);
});

