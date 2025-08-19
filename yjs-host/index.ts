import WebSocket, { WebSocketServer } from 'ws';
import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync.js';
import * as awarenessProtocol from 'y-protocols/awareness.js';
import * as encoding from 'lib0/encoding.js';
import * as decoding from 'lib0/decoding.js';
import * as map from 'lib0/map.js';
import http from 'http';

const port = process.env.PORT || 1234;
const host = process.env.HOST || 'localhost';

// Document and connection management
const docs = new Map();
const connections = new Map();

class DocumentManager {
  constructor(docId) {
    this.docId = docId;
    this.doc = new Y.Doc();
    this.awareness = new awarenessProtocol.Awareness(this.doc);
    this.connections = new Set();
    this.lastActivity = Date.now();
    
    // Auto-cleanup inactive documents after 1 hour
    this.cleanupTimer = setTimeout(() => {
      this.cleanup();
    }, 60 * 60 * 1000);

    console.log(`📄 Document created: ${docId}`);
  }

  addConnection(conn) {
    this.connections.add(conn);
    this.lastActivity = Date.now();
    
    // Send current document state to new connection
    if (this.doc.store.clients.size > 0) {
      const encoder = encoding.createEncoder();
      encoding.writeVarUint(encoder, 0); // Message type: sync
      syncProtocol.writeSyncStep1(encoder, this.doc);
      conn.send(encoding.toUint8Array(encoder));
    }

    // Send awareness state
    if (this.awareness.getStates().size > 0) {
      const encoder = encoding.createEncoder();
      encoding.writeVarUint(encoder, 1); // Message type: awareness
      encoding.writeVarUint8Array(
        encoder,
        awarenessProtocol.encodeAwarenessUpdate(this.awareness, Array.from(this.awareness.getStates().keys()))
      );
      conn.send(encoding.toUint8Array(encoder));
    }

    console.log(`👤 Connection added to ${this.docId}. Total: ${this.connections.size}`);
  }

  removeConnection(conn) {
    this.connections.delete(conn);
    console.log(`👤 Connection removed from ${this.docId}. Total: ${this.connections.size}`);

    // Clean up document if no connections remain
    if (this.connections.size === 0) {
      setTimeout(() => {
        if (this.connections.size === 0) {
          this.cleanup();
        }
      }, 30000); // 30 second grace period
    }
  }

  broadcastMessage(message, excludeConn = null) {
    this.lastActivity = Date.now();
    this.connections.forEach(conn => {
      if (conn !== excludeConn && conn.readyState === WebSocket.OPEN) {
        try {
          conn.send(message);
        } catch (error) {
          console.error(`Failed to send message to connection:`, error);
          this.removeConnection(conn);
        }
      }
    });
  }

  handleMessage(message, conn) {
    try {
      const decoder = decoding.createDecoder(message);
      const messageType = decoding.readVarUint(decoder);

      switch (messageType) {
        case 0: // Sync protocol
          const encoder = encoding.createEncoder();
          encoding.writeVarUint(encoder, 0);
          const syncMessageType = syncProtocol.readSyncMessage(decoder, encoder, this.doc, conn);
          
          if (encoding.length(encoder) > 1) {
            conn.send(encoding.toUint8Array(encoder));
          }

          // Broadcast updates to other connections
          if (syncMessageType === syncProtocol.messageYjsUpdate) {
            this.broadcastMessage(message, conn);
          }
          break;

        case 1: // Awareness protocol
          awarenessProtocol.applyAwarenessUpdate(
            this.awareness,
            decoding.readVarUint8Array(decoder),
            conn
          );
          this.broadcastMessage(message, conn);
          break;

        default:
          console.warn(`Unknown message type: ${messageType}`);
      }
    } catch (error) {
      console.error(`Error handling message for ${this.docId}:`, error);
    }
  }

  cleanup() {
    console.log(`🗑️  Cleaning up document: ${this.docId}`);
    clearTimeout(this.cleanupTimer);
    
    // Close all connections
    this.connections.forEach(conn => {
      if (conn.readyState === WebSocket.OPEN) {
        conn.close();
      }
    });

    // Clean up awareness
    this.awareness.destroy();
    
    // Remove from global docs map
    docs.delete(this.docId);
  }

  getStats() {
    return {
      docId: this.docId,
      connections: this.connections.size,
      lastActivity: this.lastActivity,
      docSize: this.doc.store.clients.size,
      awarenessStates: this.awareness.getStates().size
    };
  }
}

// Get or create document manager
function getDocumentManager(docId) {
  if (!docs.has(docId)) {
    docs.set(docId, new DocumentManager(docId));
  }
  return docs.get(docId);
}

// Create HTTP server for health checks and stats
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      documents: docs.size,
      connections: connections.size
    }));
  } else if (req.url === '/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    const stats = Array.from(docs.values()).map(doc => doc.getStats());
    res.end(JSON.stringify({
      server: {
        uptime: process.uptime(),
        totalDocuments: docs.size,
        totalConnections: connections.size,
        memoryUsage: process.memoryUsage()
      },
      documents: stats
    }, null, 2));
  } else if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html>
        <head><title>Y.js WebSocket Server</title></head>
        <body>
          <h1>Y.js Collaboration Server</h1>
          <p>WebSocket URL: ws://${host}:${port}</p>
          <p>Active Documents: ${docs.size}</p>
          <p>Active Connections: ${connections.size}</p>
          <a href="/stats">View Stats</a> | <a href="/health">Health Check</a>
        </body>
      </html>
    `);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

// Create WebSocket server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const docId = url.pathname.slice(1) || 'default'; // Remove leading slash
  
  console.log(`🔗 New connection to document: ${docId}`);
  
  // Store connection info
  const connectionInfo = {
    docId,
    connectedAt: Date.now(),
    ip: req.socket.remoteAddress
  };
  connections.set(ws, connectionInfo);

  // Get or create document manager
  const docManager = getDocumentManager(docId);
  docManager.addConnection(ws);

  // Handle incoming messages
  ws.on('message', (message) => {
    docManager.handleMessage(new Uint8Array(message), ws);
  });

  // Handle connection close
  ws.on('close', () => {
    console.log(`🔌 Connection closed for document: ${docId}`);
    docManager.removeConnection(ws);
    connections.delete(ws);
  });

  // Handle connection errors
  ws.on('error', (error) => {
    console.error(`❌ WebSocket error for ${docId}:`, error);
    docManager.removeConnection(ws);
    connections.delete(ws);
  });

  // Send initial ping
  ws.ping();
});

// Periodic cleanup and stats
setInterval(() => {
  const now = Date.now();
  const inactiveThreshold = 2 * 60 * 60 * 1000; // 2 hours

  docs.forEach((docManager, docId) => {
    if (now - docManager.lastActivity > inactiveThreshold) {
      console.log(`🧹 Cleaning up inactive document: ${docId}`);
      docManager.cleanup();
    }
  });

  // Log stats every 5 minutes
  if (docs.size > 0) {
    console.log(`📊 Server stats: ${docs.size} documents, ${connections.size} connections`);
  }
}, 5 * 60 * 1000);

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  
  docs.forEach(docManager => docManager.cleanup());
  
  wss.close(() => {
    server.close(() => {
      console.log('✅ Server shutdown complete');
      process.exit(0);
    });
  });
});

server.listen(port, host, () => {
  console.log(`🚀 Y.js WebSocket server running at ws://${host}:${port}`);
  console.log(`📊 Stats available at http://${host}:${port}/stats`);
  console.log(`❤️  Health check at http://${host}:${port}/health`);
});

export default server;