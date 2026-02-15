# AI Assistant - Headless TypeScript Service

A headless AI assistant with RAG memory, dynamic personality, function calling, and multimodal support. Built with TypeScript and powered by Bun for blazing-fast performance.

⚡ **3x faster startup** | 📦 **Standalone executables** | 🤖 **23 AI functions** | 🧠 **Smart memory**

---

## Quick Start

```bash
# Install Bun
curl -fsSL https://bun.sh/install | bash

# Clone and setup
git clone <repository-url>
cd ai-assistant
bun install

# Configure
cp .env.example .env
nano .env  # Add your LM Studio URL and Telegram token

# Run
bun run cli        # CLI interface
bun run telegram   # Telegram bot
bun run api        # REST API
```

**Prerequisites:** [LM Studio](https://lmstudio.ai/) running with GLM-4.6V-Flash model

---

## Features

### 🧠 Core AI
- **Enhanced Memory (RAG)** - SQLite with semantic search
- **Dynamic Personality** - 13 emotional states that evolve
- **Proactive Behavior** - Event detection and suggestions
- **Learning System** - Adapts to your patterns

### 🔧 Function Calling (23 Tools)
- **Productivity** - Tasks, habits, notes
- **Automation** - Git, shell commands, OS control
- **Screen Awareness** - Capture and analyze your screen
- **Code Review** - Automated analysis
- **Voice** - Text-to-speech output

### 💬 Interfaces
- **CLI** - Command-line chat
- **Telegram Bot** - Mobile/desktop messaging
- **REST API** - HTTP endpoints for custom clients

---

## Usage

### Development Mode
```bash
bun run cli        # All features enabled
bun run telegram   # Telegram bot
bun run api        # REST API (port 3000)
```

### Standalone Executables
```bash
# Build
bun run build:exe:all

# Run (no dependencies needed!)
./builds/ai-assistant    # CLI (58 MB)
./builds/ai-telegram     # Telegram (58 MB)
./builds/ai-api          # API (59 MB)

# Install globally
sudo cp builds/ai-assistant /usr/local/bin/
ai-assistant  # Use from anywhere!
```

---

## Documentation

- **[Setup Guide](SETUP.md)** - Detailed installation
- **[Telegram Setup](docs/guides/telegram.md)** - Set up Telegram bot
- **[Bun Guide](docs/guides/bun.md)** - Standalone builds
- **[Deployment](docs/deployment.md)** - Deployment options
- **[More docs →](docs/)**

---

## Example Usage

### CLI
```bash
$ bun run cli

You: Hello! How are you?
AI: Hello! I'm feeling energetic and focused! 😊 How can I help?

You: Create a task to finish the report
AI: ✅ Task created: "Finish the report" (ID: task_abc123)

You: What's on my screen?
AI: [Captures and analyzes screenshot using native screencapture]
    I can see a code editor with TypeScript...
```

### Telegram Bot
```
You: /start
Bot: Hello! I'm your AI assistant. How can I help?

You: Create a habit to exercise daily
Bot: ✅ Habit created: "Exercise daily" (Frequency: daily)

You: [Send photo of code]
    What does this do?
Bot: This code implements a REST API endpoint...
```

---

## Architecture

```
┌─────────────────────────────────────────┐
│         Interfaces (Choose One)         │
│  CLI  │  Telegram Bot  │  REST API      │
└─────────────┬───────────────────────────┘
              │
┌─────────────▼───────────────────────────┐
│        AI Coordinator                   │
│  • Memory (RAG) • Personality           │
│  • Function Registry • Learning         │
└─────────────┬───────────────────────────┘
              │
┌─────────────▼───────────────────────────┐
│        LLM (LM Studio)                  │
│  GLM-4.6V-Flash (Vision + Functions)    │
└─────────────────────────────────────────┘
```

---

## Tech Stack

- **Runtime:** Bun (or Node.js)
- **Language:** TypeScript
- **Database:** SQLite (bun:sqlite)
- **LLM:** LM Studio (local) / OpenAI API compatible
- **Bot Framework:** Telegraf (Telegram)
- **API:** Express

---

## Performance

| Metric | Node.js | Bun |
|--------|---------|-----|
| Startup | 500ms | 150ms ⚡ |
| Install | 30s | 1s 🚀 |
| Executable | N/A | 58 MB 📦 |
| Dependencies | node_modules | None (standalone) |

---

## Contributing

This is a personal project, but suggestions are welcome! Open an issue or PR.

---

## License

MIT License - See LICENSE file

---

## Quick Links

- 📖 [Full Documentation](docs/)
- 🚀 [Setup Guide](SETUP.md)
- 🤖 [Telegram Setup](docs/guides/telegram.md)
- ⚡ [Bun Guide](docs/guides/bun.md)
- 📋 [Changelog](CHANGELOG.md)

---

**Built with ❤️ using Bun, TypeScript, and GLM-4.6V-Flash**
