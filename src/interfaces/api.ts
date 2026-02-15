#!/usr/bin/env node
/**
 * REST API Interface
 * HTTP API for web/mobile clients
 */

import express, { Request, Response } from 'express';
import { AICoordinator } from '../core/AICoordinator.js';
import logger from '../utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.API_PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session management
const sessions = new Map<string, AICoordinator>();

/**
 * Get or create AI session for user
 */
function getOrCreateSession(userId: string): AICoordinator {
  if (!sessions.has(userId)) {
    const ai = new AICoordinator({
      userId: `api_${userId}`,
      language: 'es-MX',
    });
    sessions.set(userId, ai);
    logger.info(`New API session created for user: ${userId}`);
  }

  return sessions.get(userId)!;
}

// ===== ROUTES =====

/**
 * Health check
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    sessions: sessions.size,
  });
});

/**
 * Chat endpoint
 */
app.post('/chat', async (req: Request, res: Response) => {
  try {
    const { userId, message, image } = req.body;

    if (!userId || !message) {
      return res.status(400).json({
        error: 'Missing required fields: userId, message',
      });
    }

    const ai = getOrCreateSession(userId);
    const response = await ai.processMessage(message, image);

    res.json({
      success: true,
      response,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    logger.error('Chat error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * Get AI status
 */
app.get('/status/:userId', (req: Request, res: Response) => {
  const { userId } = req.params;

  const ai = sessions.get(userId);
  if (!ai) {
    return res.status(404).json({
      error: 'Session not found. Send a message first to create a session.',
    });
  }

  const status = ai.getStatus();
  res.json(status);
});

/**
 * Reset session
 */
app.post('/reset/:userId', (req: Request, res: Response) => {
  const { userId } = req.params;

  const ai = sessions.get(userId);
  if (!ai) {
    return res.status(404).json({
      error: 'Session not found',
    });
  }

  ai.resetSession();
  res.json({
    success: true,
    message: 'Session reset successfully',
  });
});

/**
 * Delete session
 */
app.delete('/session/:userId', (req: Request, res: Response) => {
  const { userId } = req.params;

  const ai = sessions.get(userId);
  if (!ai) {
    return res.status(404).json({
      error: 'Session not found',
    });
  }

  ai.shutdown();
  sessions.delete(userId);

  res.json({
    success: true,
    message: 'Session deleted successfully',
  });
});

// Start server
app.listen(port, () => {
  logger.info(`API server started on port ${port}`);
  console.log(`🌐 AI Assistant API server running on http://localhost:${port}`);
  console.log(`\nEndpoints:`);
  console.log(`  GET  /health              - Health check`);
  console.log(`  POST /chat                - Send message (body: {userId, message, image?})`);
  console.log(`  GET  /status/:userId      - Get AI status`);
  console.log(`  POST /reset/:userId       - Reset session`);
  console.log(`  DELETE /session/:userId   - Delete session`);
  console.log(`\nPress Ctrl+C to stop`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Shutting down API server...');

  for (const [userId, ai] of sessions) {
    ai.shutdown();
    logger.info(`Shut down session for user: ${userId}`);
  }

  process.exit(0);
});
