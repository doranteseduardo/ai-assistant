<div align="center">

# AI Assistant

**A headless TypeScript AI assistant with RAG memory and multi-interface support**

[![Bun](https://img.shields.io/badge/Bun-runtime-fbf0df?style=flat-square&logo=bun)](https://bun.sh/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-memory-003B57?style=flat-square&logo=sqlite)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](LICENSE)

Headless AI assistant with RAG memory, 23 function-calling tools, and three interfaces: CLI, Telegram bot, and REST API. Runs entirely locally via LM Studio with GLM-4.6V-Flash. Compiles to standalone executables (~58 MB) with no runtime dependencies.

</div>

---

## What it does

| Interface | Description |
|---|---|
| **CLI** | Interactive terminal chat with all features enabled |
| **Telegram bot** | Mobile/desktop messaging via Telegraf; supports photo analysis |
| **REST API** | HTTP endpoints for custom clients (port 3000) |

| AI capability | Description |
|---|---|
| **RAG memory** | SQLite with semantic search — conversation history persists across sessions |
| **23 functions** | Tasks, habits, notes, Git, shell, OS control, screen capture, code review, TTS |
| **Dynamic personality** | 13 emotional states that evolve with context |
| **Learning system** | Adapts to user patterns, project context, and recurring errors |

---

## Stack

| Layer | Technology |
|---|---|
| Runtime | Bun (or Node.js) |
| Language | TypeScript |
| Database | SQLite (`bun:sqlite`) |
| LLM | LM Studio local server (OpenAI-compatible) — GLM-4.6V-Flash |
| Bot framework | Telegraf (Telegram) |
| API | Express |

---

## Getting started

### Prerequisites

- [Bun](https://bun.sh/) (`curl -fsSL https://bun.sh/install | bash`)
- [LM Studio](https://lmstudio.ai/) running on `localhost:1234` with GLM-4.6V-Flash loaded

```bash
bun install
cp .env.example .env   # Set LM Studio URL and Telegram bot token

bun run cli        # CLI interface
bun run telegram   # Telegram bot
bun run api        # REST API (port 3000)
```

### Standalone executables

```bash
bun run build:exe:all

./builds/ai-assistant    # CLI (58 MB, no dependencies)
./builds/ai-telegram     # Telegram bot
./builds/ai-api          # REST API

# Install globally
sudo cp builds/ai-assistant /usr/local/bin/
```

---

## Architecture

```
ai-assistant/
├── src/
│   ├── interfaces/
│   │   ├── cli.ts               # Terminal chat
│   │   ├── telegram.ts          # Telegraf bot
│   │   └── api.ts               # Express REST API
│   ├── ai/
│   │   ├── coordinator.ts       # Central AI orchestrator
│   │   ├── memory.ts            # RAG — SQLite + semantic search
│   │   ├── personality.ts       # 13 emotional states
│   │   ├── functions.ts         # 23 tool definitions
│   │   └── learning.ts          # Pattern learning system
│   └── utils/
│       ├── screen.ts            # Screen capture (macOS screencapture)
│       └── tts.ts               # Text-to-speech
├── builds/                      # Compiled standalone executables
└── .env.example
```

---

## Performance

| Metric | Node.js | Bun |
|---|---|---|
| Startup | ~500 ms | ~150 ms |
| Install | ~30 s | ~1 s |
| Executable | N/A | 58 MB |

---

## Roadmap

```
[x] CLI interface
[x] Telegram bot with photo support
[x] REST API
[x] RAG memory (SQLite + semantic search)
[x] 23 function-calling tools
[x] Dynamic personality (13 states)
[x] Standalone executables via bun build --compile
[x] Learning system (user patterns, error patterns)
[ ] Web UI
[ ] Voice input
[ ] Plugin system for custom tools
```

---

<div align="center">
  <sub>MIT License · Personal project</sub>
</div>
