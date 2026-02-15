# Changelog

All notable changes to this project will be documented in this file.

---

## [1.1.0] - 2026-02-15

### 🎉 Major Improvements

#### Native Screen Capture for Standalone Executables
- **Replaced** `screenshot-desktop` npm module with native OS commands
- **Added** support for macOS `screencapture`, Linux `scrot/imagemagick`, Windows PowerShell
- **Result**: Screen capture now works in standalone executables! 🎉
- **Performance**: 147ms capture time (faster than before!)
- **File sizes**: Larger without Sharp (~1.5MB vs ~30KB) but fully functional

#### Benefits
- ✅ No external npm dependencies for screenshots
- ✅ Works in compiled Bun executables
- ✅ Cross-platform support (macOS/Linux/Windows)
- ✅ Faster capture (no Sharp overhead in standalone)
- ✅ Smaller executable size (297 vs 315 modules)

### Documentation
- Added `SCREEN_CAPTURE_NATIVE.md` - Comprehensive native screenshot guide
- Updated `BUN_MIGRATION_COMPLETE.md` - Reflect screen capture support
- Updated `USAGE.md` - Updated feature matrix and troubleshooting

---

## [1.0.0] - 2026-02-15

### 🚀 Bun Migration Complete

#### Core Migration
- **Migrated** from Node.js to Bun runtime (3x faster startup)
- **Replaced** `better-sqlite3` with `bun:sqlite` (Bun's native SQLite)
- **Updated** 23 database operations: `db.exec()` → `db.run()`, `db.prepare()` → `db.query()`

#### Standalone Executables
- **Created** 3 standalone executables (58-59 MB each):
  - `ai-assistant` (CLI interface)
  - `ai-telegram` (Telegram bot)
  - `ai-api` (REST API server)
- **Total size**: 176 MB for all three
- **No dependencies** required to run

#### Path Fixes for Compiled Executables
- **Logger**: Changed from `__dirname/../../logs` to `~/.ai-assistant/logs`
- **Database**: Changed from `__dirname/../../data/memory` to `~/.ai-assistant/memory`
- **Graceful error handling** for read-only filesystems

#### Optional Native Modules
- **Made Sharp optional** with dynamic imports and graceful fallbacks
- **Made screenshot-desktop optional** (later replaced with native commands)
- **Fallback behavior**: Basic base64 encoding when Sharp unavailable

### Performance Improvements
- **Startup time**: 3x faster (150ms vs 500ms)
- **Installation time**: 30x faster (1s vs 30s with Bun)
- **SQLite**: Faster with Bun's native implementation

### Documentation
- Added `BUN_MIGRATION_COMPLETE.md` - Full migration details
- Added `USAGE.md` - Quick usage guide
- Added `BUN_BUILD_GUIDE.md` - Detailed Bun guide
- Updated `README.md` - Bun instructions and examples

---

## [0.9.0] - 2026-02-14

### Initial TypeScript Rewrite
- **Migrated** from Python Pokemon AI to TypeScript headless service
- **Implemented** all AI features: Memory (RAG), Personality, Function Calling, Learning
- **Created** 3 interfaces: CLI, Telegram Bot, REST API
- **Total**: ~3,200 lines of TypeScript code across 35+ files

### Features Implemented
- ✅ Enhanced Memory with SQLite and semantic search
- ✅ Dynamic Personality (13 emotional states)
- ✅ Proactive Behavior (event detection)
- ✅ Function Registry (23 functions)
- ✅ Learning System (pattern recognition)
- ✅ Task Planner (multi-step planning)
- ✅ Code Reviewer (automated analysis)
- ✅ Multimodal Support (vision + voice)
- ✅ Digital Life Functions (OS automation)
- ✅ Screen Capture (screenshot for AI vision)
- ✅ Text-to-Speech (voice output)

### Documentation Created
- `README.md` - Main documentation
- `SETUP.md` - Complete setup guide
- `QUICK_START.md` - Quick reference
- `PROJECT_PLAN_AND_PROGRESS.md` - Implementation plan
- `FEATURE_COMPARISON.md` - Python vs TypeScript comparison
- `DEPLOYMENT_OPTIONS.md` - Deployment comparison

---

## Version History

| Version | Date | Key Changes |
|---------|------|-------------|
| 1.1.0 | 2026-02-15 | Native screen capture, works in standalone |
| 1.0.0 | 2026-02-15 | Bun migration, standalone executables |
| 0.9.0 | 2026-02-14 | Initial TypeScript rewrite from Python |

---

## Breaking Changes

### 1.1.0
- None (backwards compatible)

### 1.0.0
- **Database location changed**: `./data/memory` → `~/.ai-assistant/memory`
- **Logs location changed**: `./logs` → `~/.ai-assistant/logs`
- **Bun runtime required** for development mode (or use Node.js as fallback)

### 0.9.0
- Complete rewrite from Python to TypeScript
- New interfaces (CLI, Telegram, API instead of desktop UI)
- Database schema compatible but different file format (Python's SQLite → TypeScript's SQLite)

---

## Upgrade Guide

### From 1.0.0 to 1.1.0
No action needed - fully backwards compatible!

### From 0.9.0 to 1.0.0
```bash
# 1. Install Bun
curl -fsSL https://bun.sh/install | bash

# 2. Reinstall dependencies
bun install

# 3. Database and logs will migrate automatically to ~/.ai-assistant/
# Old data in ./data/ and ./logs/ can be deleted
```

---

## Roadmap

### Planned Features
- [ ] Vector embeddings for better semantic search
- [ ] Web UI (optional alternative to CLI)
- [ ] macOS MenuBar app (see MACOS_MENUBAR_GUIDE.md)
- [ ] Windows/Linux builds for standalone executables
- [ ] Auto-updater for standalone executables
- [ ] Docker image for easy deployment
- [ ] Plugin system for custom functions

### Under Consideration
- [ ] Multiple LLM backend support (Ollama, GPT-4, Claude)
- [ ] Voice input (speech-to-text)
- [ ] Video analysis (multimodal)
- [ ] Web scraping capabilities
- [ ] Calendar integration
- [ ] Email integration

---

## Contributors

- Main development and TypeScript rewrite
- Python to TypeScript migration
- Bun integration and optimization
- Native screen capture implementation

---

## License

MIT License - See LICENSE file for details
