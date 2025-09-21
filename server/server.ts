import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { spawn, ChildProcess } from 'child_process';
import os from 'os';
import { SERVICES_CONFIG } from '../src/constants.js';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = 4000;

const runningProcesses = new Map<string, ChildProcess>();

wss.on('connection', (ws) => {
  console.log('Client connected for real-time logs');
  ws.on('close', () => {
    console.log('Client disconnected');
  });
});

const broadcastLog = (serviceName: string, log: string, type: 'stdout' | 'stderr' = 'stdout') => {
  const message = JSON.stringify({
    serviceName,
    log: `[${new Date().toLocaleTimeString()}] ${type === 'stderr' ? '[ERR]' : ''} ${log}`,
  });
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
};

// FIX: The original app.use(express.json()) had a TypeScript type error, likely from a conflict
// between Express's `Request` type and the global `Request` type from DOM typings.
// This wrapper middleware explicitly types `req`, `res`, and `next` to resolve the ambiguity.
app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
  express.json()(req, res, next);
});

app.get('/api/services', (req, res) => {
  res.json(SERVICES_CONFIG);
});

app.post('/api/services/:name/start', (req, res) => {
  const serviceName = req.params.name;
  const serviceConfig = SERVICES_CONFIG.find((s) => s.name === serviceName);

  if (!serviceConfig || !serviceConfig.start) {
    return res.status(404).json({ error: 'Service configuration or start command not found.' });
  }

  if (runningProcesses.has(serviceName)) {
    return res.status(400).json({ error: 'Service is already running.' });
  }

  const { command, args, cwd } = serviceConfig.start;
  broadcastLog(serviceName, `Executing: ${command} ${args.join(' ')}`);

  const options = {
    cwd,
    shell: os.platform() === 'win32' ? 'powershell.exe' : '/bin/bash',
    detached: true,
  };

  try {
    const process = spawn(command, args, options);
    runningProcesses.set(serviceName, process);

    process.stdout?.on('data', (data) => {
      broadcastLog(serviceName, data.toString().trim());
    });

    process.stderr?.on('data', (data) => {
      broadcastLog(serviceName, data.toString().trim(), 'stderr');
    });

    process.on('close', (code) => {
      broadcastLog(serviceName, `Process exited with code ${code}`);
      runningProcesses.delete(serviceName);
    });
    
    process.on('error', (err) => {
        broadcastLog(serviceName, `Failed to start process: ${err.message}`, 'stderr');
        runningProcesses.delete(serviceName);
    });

    res.status(200).json({ message: 'Service starting...' });
  } catch(e) {
    const error = e as Error;
    broadcastLog(serviceName, `Error spawning process: ${error.message}`, 'stderr');
    res.status(500).json({ error: `Failed to start service: ${error.message}` });
  }
});

app.post('/api/services/:name/stop', (req, res) => {
  const serviceName = req.params.name;
  const process = runningProcesses.get(serviceName);

  if (!process || !process.pid) {
    return res.status(404).json({ error: 'Service not found or not running.' });
  }

  broadcastLog(serviceName, `Stopping process with PID: ${process.pid}`);
  
  if (os.platform() === 'win32') {
    spawn('taskkill', ['/pid', process.pid.toString(), '/f', '/t']);
  } else {
    process.kill('SIGINT');
  }

  runningProcesses.delete(serviceName);
  res.status(200).json({ message: 'Service stopped.' });
});

server.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
});
