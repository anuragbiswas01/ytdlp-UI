import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { logEmitter, getLogHistory, logMessage } from '../services/logService.js';

const router = express.Router();

// SSE stream endpoint for live logs
router.get('/stream', authenticateToken, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send historical logs first
  const history = getLogHistory();
  res.write(`data: ${JSON.stringify({ type: 'history', logs: history })}\n\n`);

  // Stream live updates
  const onLog = (logEntry) => {
    res.write(`data: ${JSON.stringify({ type: 'log', log: logEntry })}\n\n`);
  };

  logEmitter.on('log', onLog);

  req.on('close', () => {
    logEmitter.removeListener('log', onLog);
  });
});

export default router;
