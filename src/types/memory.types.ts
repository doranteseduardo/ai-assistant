/**
 * Memory system types
 */

export interface Conversation {
  id: number;
  sessionId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: string; // JSON string
  tokens?: number;
}

export interface ConversationSummary {
  id: number;
  sessionId: string;
  summary: string;
  messageCount: number;
  startTime: Date;
  endTime: Date;
  topics?: string; // JSON array
}

export interface ProjectEvent {
  id: number;
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: Date;
  metadata?: string; // JSON string
  resolved: boolean;
}

export interface UserPreference {
  id: number;
  key: string;
  value: string;
  category?: string;
  lastUpdated: Date;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  createdAt: Date;
  completedAt?: Date;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  streak: number;
  lastCompleted?: Date;
  createdAt: Date;
  active: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MemorySearchResult {
  conversation: Conversation;
  relevanceScore: number;
}

export interface MemoryStats {
  totalConversations: number;
  totalSummaries: number;
  totalEvents: number;
  databaseSize: number;
  oldestConversation?: Date;
  newestConversation?: Date;
}
