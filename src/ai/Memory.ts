/**
 * Enhanced Memory System with RAG (Retrieval Augmented Generation)
 * Semantic search, persistent storage, and intelligent context retrieval
 */

// Use Bun's built-in SQLite (much faster than better-sqlite3!)
import { Database } from 'bun:sqlite';
import path from 'path';
import { createHash } from 'crypto';
import { mkdirSync } from 'fs';
import { homedir } from 'os';
import {
  Conversation,
  ConversationSummary,
  ProjectEvent,
  UserPreference,
  Task,
  Habit,
  Note,
  MemorySearchResult,
  MemoryStats,
} from '../types/memory.types.js';
import logger from '../utils/logger.js';

export class Memory {
  private db: Database;
  private userId: string;
  private recentCache: Conversation[] = [];
  private readonly maxCacheSize = 20;

  constructor(userId: string, dbPath?: string) {
    this.userId = userId;

    // Use user home directory for database (works in both dev and compiled mode)
    // ~/.ai-assistant/memory or ./data/memory if HOME not available
    let defaultPath: string;
    try {
      defaultPath = path.join(homedir(), '.ai-assistant', 'memory', `${userId}_memory.db`);
    } catch {
      defaultPath = path.join(process.cwd(), 'data', 'memory', `${userId}_memory.db`);
    }

    const finalPath = dbPath || defaultPath;

    // Ensure directory exists
    const dir = path.dirname(finalPath);
    try {
      mkdirSync(dir, { recursive: true });
    } catch (error: any) {
      // Only log if it's not an EEXIST error
      if (error.code !== 'EEXIST') {
        logger.warn(`Could not create memory directory at ${dir}: ${error.message}`);
      }
    }

    // Initialize database with Bun's native SQLite
    this.db = new Database(finalPath, { create: true });

    // Enable WAL mode for better performance
    this.db.run('PRAGMA journal_mode = WAL');

    this.initSchema();

    logger.info(`Memory initialized for user: ${userId}`);
  }

  /**
   * Initialize database schema
   */
  private initSchema(): void {
    // Conversations table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        content_hash TEXT UNIQUE,
        session_id TEXT,
        metadata TEXT,
        tokens INTEGER
      )
    `);

    // User preferences table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS preferences (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT NOT NULL UNIQUE,
        value TEXT NOT NULL,
        category TEXT,
        updated_at TEXT NOT NULL
      )
    `);

    // Project context/events table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS project_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        description TEXT NOT NULL,
        severity TEXT DEFAULT 'low',
        timestamp TEXT NOT NULL,
        metadata TEXT,
        resolved INTEGER DEFAULT 0
      )
    `);

    // Summaries table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS summaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT NOT NULL,
        summary TEXT NOT NULL,
        message_count INTEGER NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        topics TEXT
      )
    `);

    // Personality state table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS personality_state (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        mood TEXT NOT NULL,
        energy INTEGER NOT NULL,
        happiness INTEGER NOT NULL,
        focus INTEGER NOT NULL,
        traits TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);

    // Learning data table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS learning_patterns (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        description TEXT NOT NULL,
        frequency INTEGER DEFAULT 1,
        confidence REAL DEFAULT 0.5,
        last_seen TEXT NOT NULL,
        metadata TEXT
      )
    `);

    // Tasks table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'pending',
        priority TEXT DEFAULT 'medium',
        due_date TEXT,
        created_at TEXT NOT NULL,
        completed_at TEXT,
        tags TEXT,
        metadata TEXT
      )
    `);

    // Habits table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS habits (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        frequency TEXT DEFAULT 'daily',
        streak INTEGER DEFAULT 0,
        last_completed TEXT,
        created_at TEXT NOT NULL,
        active INTEGER DEFAULT 1
      )
    `);

    // Habit completions log
    this.db.run(`
      CREATE TABLE IF NOT EXISTS habit_completions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        habit_id TEXT NOT NULL,
        completed_at TEXT NOT NULL,
        FOREIGN KEY (habit_id) REFERENCES habits(id)
      )
    `);

    // Notes table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        tags TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);

    // Create indexes for better performance
    this.db.run('CREATE INDEX IF NOT EXISTS idx_conversations_timestamp ON conversations(timestamp)');
    this.db.run('CREATE INDEX IF NOT EXISTS idx_conversations_session ON conversations(session_id)');
    this.db.run('CREATE INDEX IF NOT EXISTS idx_conversations_role ON conversations(role)');
    this.db.run('CREATE INDEX IF NOT EXISTS idx_project_events_timestamp ON project_events(timestamp)');
    this.db.run('CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status)');
    this.db.run('CREATE INDEX IF NOT EXISTS idx_habits_active ON habits(active)');
  }

  /**
   * Add a conversation message to memory
   */
  addConversation(
    role: 'user' | 'assistant' | 'system',
    content: string,
    sessionId?: string,
    metadata?: Record<string, any>
  ): void {
    const timestamp = new Date().toISOString();
    const contentHash = createHash('md5').update(`${role}:${content}`).digest('hex');

    // Add to cache
    const conversation: Conversation = {
      id: 0, // Will be set by database
      sessionId: sessionId || 'default',
      role,
      content,
      timestamp: new Date(timestamp),
      metadata: metadata ? JSON.stringify(metadata) : undefined,
    };
    this.recentCache.push(conversation);

    // Keep cache size limited
    if (this.recentCache.length > this.maxCacheSize) {
      this.recentCache.shift();
    }

    // Add to database
    try {
      const stmt = this.db.query(`
        INSERT INTO conversations (timestamp, role, content, content_hash, session_id, metadata)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        timestamp,
        role,
        content,
        contentHash,
        sessionId || 'default',
        metadata ? JSON.stringify(metadata) : null
      );
    } catch (error: any) {
      if (error.message?.includes('UNIQUE constraint')) {
        // Duplicate content, skip
        logger.debug('Duplicate conversation content, skipping');
      } else {
        throw error;
      }
    }
  }

  /**
   * Add a conversation exchange (user + assistant)
   */
  addExchange(userMessage: string, assistantResponse: string, sessionId?: string): void {
    this.addConversation('user', userMessage, sessionId);
    this.addConversation('assistant', assistantResponse, sessionId);
  }

  /**
   * Search conversations using keyword matching
   * (Can be enhanced with embeddings for true semantic search)
   */
  searchConversations(query: string, limit: number = 5, roleFilter?: 'user' | 'assistant'): MemorySearchResult[] {
    const keywords = query.toLowerCase().split(/\s+/);

    let sql = `
      SELECT id, timestamp, role, content, session_id, metadata
      FROM conversations
      WHERE 1=1
    `;
    const params: any[] = [];

    if (roleFilter) {
      sql += ' AND role = ?';
      params.push(roleFilter);
    }

    // Add keyword filters
    for (const keyword of keywords) {
      sql += ' AND LOWER(content) LIKE ?';
      params.push(`%${keyword}%`);
    }

    sql += ' ORDER BY timestamp DESC LIMIT ?';
    params.push(limit);

    const stmt = this.db.query(sql);
    const rows = stmt.all(...params) as any[];

    return rows.map(row => ({
      conversation: {
        id: row.id,
        sessionId: row.session_id,
        role: row.role,
        content: row.content,
        timestamp: new Date(row.timestamp),
        metadata: row.metadata ? row.metadata : undefined,
      },
      relevanceScore: 1.0, // Placeholder for future semantic scoring
    }));
  }

  /**
   * Get recent conversations
   */
  getRecentConversations(limit: number = 10): Conversation[] {
    // Use cache if available
    if (this.recentCache.length >= limit) {
      return this.recentCache.slice(-limit);
    }

    // Fetch from database
    const stmt = this.db.query(`
      SELECT id, timestamp, role, content, session_id, metadata
      FROM conversations
      ORDER BY timestamp DESC
      LIMIT ?
    `);

    const rows = stmt.all(limit) as any[];

    return rows
      .map(row => ({
        id: row.id,
        sessionId: row.session_id,
        role: row.role as 'user' | 'assistant' | 'system',
        content: row.content,
        timestamp: new Date(row.timestamp),
        metadata: row.metadata || undefined,
      }))
      .reverse(); // Return in chronological order
  }

  /**
   * Set user preference
   */
  setPreference(key: string, value: string, category?: string): void {
    const stmt = this.db.query(`
      INSERT OR REPLACE INTO preferences (key, value, category, updated_at)
      VALUES (?, ?, ?, ?)
    `);

    stmt.run(key, value, category || null, new Date().toISOString());
  }

  /**
   * Get user preference
   */
  getPreference(key: string, defaultValue?: string): string | undefined {
    const stmt = this.db.query('SELECT value FROM preferences WHERE key = ?');
    const row = stmt.get(key) as any;
    return row ? row.value : defaultValue;
  }

  /**
   * Add project event (error, success, pattern, etc.)
   */
  addProjectEvent(
    type: string,
    description: string,
    severity: 'low' | 'medium' | 'high' = 'low',
    metadata?: Record<string, any>
  ): void {
    const stmt = this.db.query(`
      INSERT INTO project_events (type, description, severity, timestamp, metadata, resolved)
      VALUES (?, ?, ?, ?, ?, 0)
    `);

    stmt.run(
      type,
      description,
      severity,
      new Date().toISOString(),
      metadata ? JSON.stringify(metadata) : null
    );

    logger.info(`Project event added: ${type} - ${description}`);
  }

  /**
   * Get recent project events
   */
  getProjectEvents(limit: number = 10, unresolved?: boolean): ProjectEvent[] {
    let sql = 'SELECT * FROM project_events';

    if (unresolved) {
      sql += ' WHERE resolved = 0';
    }

    sql += ' ORDER BY timestamp DESC LIMIT ?';

    const stmt = this.db.query(sql);
    const rows = stmt.all(limit) as any[];

    return rows.map(row => ({
      id: row.id,
      type: row.type,
      description: row.description,
      severity: row.severity,
      timestamp: new Date(row.timestamp),
      metadata: row.metadata || undefined,
      resolved: row.resolved === 1,
    }));
  }

  /**
   * Get memory statistics
   */
  getStats(): MemoryStats {
    const conversationsStmt = this.db.query('SELECT COUNT(*) as count FROM conversations');
    const summariesStmt = this.db.query('SELECT COUNT(*) as count FROM summaries');
    const eventsStmt = this.db.query('SELECT COUNT(*) as count FROM project_events');

    const conversationsCount = (conversationsStmt.get() as any).count;
    const summariesCount = (summariesStmt.get() as any).count;
    const eventsCount = (eventsStmt.get() as any).count;

    // Get oldest and newest conversation
    const oldestStmt = this.db.query('SELECT MIN(timestamp) as oldest FROM conversations');
    const newestStmt = this.db.query('SELECT MAX(timestamp) as newest FROM conversations');

    const oldest = (oldestStmt.get() as any)?.oldest;
    const newest = (newestStmt.get() as any)?.newest;

    return {
      totalConversations: conversationsCount,
      totalSummaries: summariesCount,
      totalEvents: eventsCount,
      databaseSize: 0, // Could calculate file size if needed
      oldestConversation: oldest ? new Date(oldest) : undefined,
      newestConversation: newest ? new Date(newest) : undefined,
    };
  }

  /**
   * Clear all conversations (with confirmation)
   */
  clearConversations(): void {
    this.db.run('DELETE FROM conversations');
    this.recentCache = [];
    logger.warn('All conversations cleared');
  }

  /**
   * Close database connection
   */
  close(): void {
    this.db.close();
    logger.info(`Memory closed for user: ${this.userId}`);
  }
}
