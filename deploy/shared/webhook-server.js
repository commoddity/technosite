// ========================================
// Webhook Server for Automatic Rebuilds
// ========================================
// Purpose: Listens for Directus Flow webhooks and triggers site rebuilds
// How it works:
//   1. Directus Flow triggers on content changes (create/update/delete)
//   2. Flow sends POST request to /webhook/rebuild with signature header
//   3. Server verifies signature (prevents unauthorized rebuilds)
//   4. Server runs 'yarn build' to rebuild static site
//   5. Built site is served by nginx
//
// Features:
//   - Signature verification (security)
//   - Request queuing (prevents concurrent builds)
//   - Error handling and logging
//
// Environment Variables:
//   - WEBHOOK_PORT: Port to listen on (default: 3001)
//   - WEBHOOK_SECRET: Secret for verifying requests (must match Directus Flow config)

import { exec } from 'child_process';
import { promisify } from 'util';
import http from 'http';

const execAsync = promisify(exec);

// Configuration
const PORT = process.env.WEBHOOK_PORT || 3001;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'dev-secret-change-me';
const PROJECT_ROOT = '/app';

// Build state management
let isRebuilding = false;  // Prevents concurrent builds
const rebuildQueue = [];    // Queues requests while build is in progress

// ========================================
// HTTP Server
// ========================================
const server = http.createServer(async (req, res) => {
  // ========================================
  // Request Validation
  // ========================================
  // Only accept POST requests to /webhook/rebuild endpoint
  if (req.method !== 'POST' || req.url !== '/webhook/rebuild') {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  // Read request body (streaming for large payloads)
  let body = '';
  req.on('data', chunk => body += chunk.toString());

  req.on('end', async () => {
    console.log(`[WEBHOOK] Rebuild request received at ${new Date().toISOString()}`);
    console.log('[WEBHOOK] Body:', body);

    // ========================================
    // Signature Verification
    // ========================================
    // Verify request is from Directus (prevents unauthorized rebuilds)
    // Directus Flow sends signature in X-Directus-Signature header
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

    // ========================================
    // Build Queue Management
    // ========================================
    // If build is already in progress, queue this request
    // Prevents concurrent builds (which could cause conflicts)
    if (isRebuilding) {
      console.log('[WEBHOOK] Build already in progress. Queuing request.');
      rebuildQueue.push(() => {
        res.writeHead(202);
        res.end('Build queued');
      });
      return;
    }

    // Accept request and start build
    res.writeHead(202);  // 202 Accepted (async processing)
    res.end('Build initiated');

    isRebuilding = true;
    console.log(`[WEBHOOK] Starting rebuild at ${new Date().toISOString()}`);

    try {
      // ========================================
      // Build Astro Static Site
      // ========================================
      // Runs: yarn build (downloads assets, builds Astro, indexes search, generates sitemap)
      // Timeout: 5 minutes (300000ms) - should be enough for most sites
      // Uses bundled Yarn via zero-install - .yarnrc.yml specifies yarnPath
      // The yarn command automatically uses the version specified in .yarnrc.yml
      console.log('[WEBHOOK] Running yarn build...');
      const { stdout, stderr } = await execAsync(
        'cd /app && yarn build',
        { cwd: PROJECT_ROOT, timeout: 300000 } // 5 minute timeout
      );

      // Log warnings (but don't fail build)
      if (stderr && !stderr.includes('warning')) {
        console.error('[WEBHOOK] Build stderr:', stderr);
      }

      console.log('[WEBHOOK] Build completed successfully');
      console.log('[WEBHOOK] New content is now live at http://localhost');

    } catch (error) {
      // ========================================
      // Error Handling
      // ========================================
      // Log error but don't crash server (allows future rebuilds)
      console.error('[WEBHOOK] Build failed:', error.message);
    } finally {
      // ========================================
      // Cleanup and Queue Processing
      // ========================================
      // Mark build as complete
      isRebuilding = false;

      // Process queued requests (if any)
      // Each queued request gets 202 Accepted response
      while (rebuildQueue.length > 0) {
        const callback = rebuildQueue.shift();
        callback();
      }
    }
  });
});

// ========================================
// Start Server
// ========================================
server.listen(PORT, () => {
  console.log(`[WEBHOOK] Webhook server listening on port ${PORT}`);
  console.log(`[WEBHOOK] Endpoint: http://localhost:${PORT}/webhook/rebuild`);
  console.log(`[WEBHOOK] Waiting for Directus content changes...`);
});

