# AI Assistant - Setup Guide

## Prerequisites

1. **Node.js** v18 or higher
   ```bash
   node --version  # Should be v18+
   ```

2. **LM Studio** running locally with GLM-4.6V-Flash model
   - Download from: https://lmstudio.ai/
   - Load the GLM-4.6V-Flash model
   - Start the local server (default: http://localhost:1234)

3. **Telegram Bot Token** (optional, for Telegram interface)
   - Create a bot via @BotFather on Telegram
   - Get your bot token

## Installation

### Step 1: Install Dependencies

```bash
cd /Users/dorantes/Desktop/ai-assistant
npm install
```

### Step 2: Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```bash
# LM Studio Configuration
LM_STUDIO_BASE_URL=http://localhost:1234/v1
LM_STUDIO_MODEL=local-model
LM_STUDIO_MAX_TOKENS=500
LM_STUDIO_TEMPERATURE=0.8

# Telegram Bot (optional)
TELEGRAM_BOT_TOKEN=your-bot-token-here

# Language
DEFAULT_LANGUAGE=es-MX
```

### Step 3: Build the Project

```bash
npm run build
```

## Running the AI Assistant

### Option 1: CLI Interface (Fastest)

```bash
# Development mode (with hot reload)
npm run cli

# Or use tsx directly
npx tsx src/interfaces/cli.ts
```

**Usage:**
```
You: Hello!
AI: Hello! How can I help you today?

You: Create a task to finish the report
AI: ✅ Task created: "Finish the report" (ID: task_abc123)

Commands:
/help       Show help
/status     Show AI status
/clear      Clear screen
/reset      Reset session
/exit       Exit CLI
```

### Option 2: Telegram Bot

1. Make sure you've set `TELEGRAM_BOT_TOKEN` in `.env`

2. Start the bot:
   ```bash
   npm run telegram
   ```

3. Open Telegram and find your bot

4. Send `/start` to begin

**Available Commands:**
- `/start` - Initialize the bot
- `/status` - View AI status (mood, memory, etc.)
- `/reset` - Reset current session
- `/help` - Show help

### Option 3: REST API

```bash
npm run api
# Server starts on http://localhost:3000
```

**Example API calls:**

```bash
# Chat
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "message": "Hello!"
  }'

# Get status
curl http://localhost:3000/status/user123

# Health check
curl http://localhost:3000/health
```

## Features

### ✅ Enhanced Memory (RAG)
- SQLite-based persistent storage
- Semantic search through conversation history
- Per-user databases

### ✅ Dynamic Personality
- 13 emotional states (happy, focused, curious, etc.)
- Adapts based on context and user interactions
- Energy and mood tracking

### ✅ Function Calling
Functions available:
- `create_task` - Create tasks
- `complete_task` - Mark tasks complete
- `create_habit` - Create habits
- `log_habit` - Log habit completions
- `create_note` - Create notes
- `git_status` - Get git status
- `git_log` - View git history
- `run_command` - Execute shell commands

### ✅ Proactive Behavior
- Detects errors and successes
- Offers suggestions at appropriate times
- Cooldown system to avoid being annoying

### ✅ Learning System
- Learns coding style preferences
- Tracks project context
- Adapts to user patterns

### ✅ Multimodal Support
- Vision: GLM-4.6V-Flash native vision (base64 images)
- Voice: Placeholder for Google Speech API (coming soon)

## Project Structure

```
ai-assistant/
├── src/
│   ├── core/               # Core systems
│   │   ├── AICoordinator.ts    # Central orchestrator ⭐
│   │   ├── LLMClient.ts        # LM Studio integration
│   │   └── Config.ts           # Configuration
│   ├── ai/                 # AI subsystems
│   │   ├── Memory.ts           # SQLite + RAG ⭐
│   │   ├── Personality.ts      # Emotional states
│   │   ├── ProactiveBehavior.ts
│   │   ├── FunctionRegistry.ts
│   │   ├── LearningSystem.ts
│   │   ├── TaskPlanner.ts
│   │   └── CodeReviewer.ts
│   ├── functions/          # Function implementations
│   │   ├── productivity.ts     # Tasks, habits, notes
│   │   └── automation.ts       # Git, shell commands
│   ├── interfaces/         # User interfaces
│   │   ├── cli.ts          # CLI interface ⭐
│   │   ├── telegram.ts     # Telegram bot ⭐
│   │   └── api.ts          # REST API
│   ├── utils/              # Utilities
│   │   ├── logger.ts
│   │   ├── vision.ts
│   │   └── voice.ts
│   └── types/              # TypeScript types
├── data/memory/            # SQLite databases (created at runtime)
└── dist/                   # Compiled output
```

## Troubleshooting

### LM Studio Connection Issues

1. **Check if LM Studio is running:**
   ```bash
   curl http://localhost:1234/v1/models
   ```

2. **Verify model is loaded:**
   - Open LM Studio
   - Go to Local Server tab
   - Make sure a model is loaded and server is started

3. **Check base URL:**
   - Default is `http://localhost:1234/v1`
   - Update `.env` if using different port

### Memory Database Issues

Databases are created automatically in `data/memory/`:
- `cli-user_memory.db` - CLI sessions
- `telegram_123456_memory.db` - Telegram users
- `api_user123_memory.db` - API users

If you encounter database errors:
```bash
# Delete database and restart
rm -rf data/memory/*.db
```

### TypeScript Compilation Errors

```bash
# Clean build
rm -rf dist/
npm run build
```

## Next Steps

1. **Try the CLI:**
   ```bash
   npm run cli
   ```

2. **Create your first task:**
   ```
   You: Create a task to set up the project
   ```

3. **Check AI status:**
   ```
   /status
   ```

4. **Explore functions:**
   The AI can automatically call functions to help you with tasks, git, and more!

## Development

### Run in development mode

```bash
# CLI with hot reload
npx tsx watch src/interfaces/cli.ts

# Telegram bot with hot reload
npx tsx watch src/interfaces/telegram.ts

# API with hot reload
npx tsx watch src/interfaces/api.ts
```

### Run tests (when implemented)

```bash
npm test
```

## Migration from Python

All Python AI capabilities have been ported:

| Python Module | TypeScript Module | Status |
|--------------|------------------|--------|
| `ai_coordinator.py` | `AICoordinator.ts` | ✅ Complete |
| `enhanced_memory.py` | `Memory.ts` | ✅ Complete |
| `dynamic_personality.py` | `Personality.ts` | ✅ Complete |
| `proactive_behavior.py` | `ProactiveBehavior.ts` | ✅ Complete |
| `function_calling.py` | `FunctionRegistry.ts` | ✅ Complete |
| `learning_system.py` | `LearningSystem.ts` | ✅ Complete |
| `task_planner.py` | `TaskPlanner.ts` | ✅ Complete |
| `code_reviewer.py` | `CodeReviewer.ts` | ✅ Complete |
| `pokemon_brain.py` | `LLMClient.ts` | ✅ Complete |
| `productivity_functions.py` | `productivity.ts` | ✅ Complete |
| `automation_functions.py` | `automation.ts` | ✅ Complete |

## Support

For issues or questions:
1. Check this SETUP.md guide
2. Review README.md
3. Check the logs in `logs/` directory
4. Enable debug logging: `LOG_LEVEL=debug` in `.env`
