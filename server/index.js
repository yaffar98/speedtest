const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.raw({ limit: '100mb', type: 'application/octet-stream' }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, '../public')));

// Configuración del servidor
const SERVER_CONFIG = {
  name: 'SpeedTest Local Server',
  location: 'Localhost',
  host: 'localhost:' + PORT
};

// Endpoint: Info del servidor
app.get('/api/server', (req, res) => {
  res.json(SERVER_CONFIG);
});

// Endpoint: Ping test
app.get('/api/ping', (req, res) => {
  const start = process.hrtime.bigint();
  
  // Pequeña carga de trabajo para medir latencia
  res.json({ 
    timestamp: Date.now(),
    serverTime: start.toString()
  });
});

// Endpoint: Múltiples pings para calcular jitter
app.get('/api/ping-burst', (req, res) => {
  const count = parseInt(req.query.count) || 10;
  const results = [];
  
  for (let i = 0; i < count; i++) {
    const start = process.hrtime.bigint();
    // Simular procesamiento mínimo
    const end = process.hrtime.bigint();
    const latency = Number(end - start) / 1_000_000; // nanosegundos a milisegundos
    results.push({
      seq: i,
      latency: latency,
      timestamp: Date.now()
    });
  }
  
  res.json(results);
});

// Endpoint: Download test - generar stream de datos
app.get('/api/download', (req, res) => {
  const size = parseInt(req.query.size) || 1; // MB
  const chunkSize = parseInt(req.query.chunk) || 64; // KB
  const chunks = Math.floor((size * 1024 * 1024) / (chunkSize * 1024));
  
  // Headers para streaming
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Length', size * 1024 * 1024);
  res.setHeader('X-Content-Length', size * 1024 * 1024);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('X-Server-Timestamp', Date.now().toString());
  
  // Generar y enviar chunks de datos aleatorios
  for (let i = 0; i < chunks; i++) {
    const chunk = crypto.randomBytes(chunkSize * 1024);
    res.write(chunk);
  }
  
  res.end();
});

// Endpoint: Download test con múltiples requests
app.post('/api/download-burst', async (req, res) => {
  const { totalSize = 10, chunkSize = 256, parallel = 4 } = req.body;
  
  // Calcular tiempo de transferencia
  const startTime = Date.now();
  const totalBytes = totalSize * 1024 * 1024;
  
  res.json({
    startTime,
    totalBytes,
    serverTime: startTime
  });
});

// Endpoint: Upload test - recibir datos
app.post('/api/upload', (req, res) => {
  const startTime = req.headers['x-start-time'] ? parseInt(req.headers['x-start-time']) : Date.now();
  const contentLength = parseInt(req.headers['content-length'] || '0');
  
  let receivedBytes = 0;
  
  req.on('data', (chunk) => {
    receivedBytes += chunk.length;
  });
  
  req.on('end', () => {
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    res.json({
      success: true,
      receivedBytes,
      expectedBytes: contentLength,
      duration: duration,
      startTime,
      endTime
    });
  });
  
  req.on('error', (err) => {
    res.status(500).json({ error: err.message });
  });
});

// Endpoint: Resultados - guardar historial
const testHistory = [];

app.post('/api/results', (req, res) => {
  const result = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    ...req.body
  };
  
  testHistory.push(result);
  
  // Mantener solo los últimos 100 resultados
  if (testHistory.length > 100) {
    testHistory.shift();
  }
  
  res.json({ success: true, id: result.id });
});

// Endpoint: Obtener historial
app.get('/api/history', (req, res) => {
  res.json(testHistory.slice(-50).reverse());
});

// Endpoint: Limpiar historial
app.delete('/api/history', (req, res) => {
  testHistory.length = 0;
  res.json({ success: true });
});

// Servir index.html para rutas no API
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════╗
  ║                                                   ║
  ║   🚀 SpeedTest Server Running                     ║
  ║                                                   ║
  ║   Local:   http://localhost:${PORT}                 ║
  ║   Network: http://<your-ip>:${PORT}                 ║
  ║                                                   ║
  ║   Press Ctrl+C to stop                            ║
  ║                                                   ║
  ╚═══════════════════════════════════════════════════╝
  `);
});