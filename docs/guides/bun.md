# Bun Guide - Fast Runtime & Standalone Executables

Complete guide for using Bun with the AI assistant.

---

## Why Bun?

- ⚡ **3x faster startup** - 150ms vs 500ms with Node.js
- 🚀 **30x faster installation** - 1s vs 30s
- 📦 **Standalone executables** - Single file, no dependencies
- 🔧 **Built-in SQLite** - Faster than better-sqlite3
- 🖥️ **Native screen capture** - Works in executables

---

## Installation

```bash
# Install Bun
curl -fsSL https://bun.sh/install | bash

# Or with Homebrew
brew install bun

# Verify
bun --version  # Should show v1.3.9 or higher
```

---

## Usage

### Development Mode (Recommended)

```bash
# Install dependencies (1 second!)
bun install

# Run CLI
bun run cli

# Run Telegram bot
bun run telegram

# Run API server
bun run api
```

**Benefits:**
- Fast hot reload
- All features (Sharp, screen capture)
- Easy debugging

### Build Standalone Executables

```bash
# Build all three executables
bun run build:exe:all

# Output:
builds/
├── ai-assistant    (58 MB) - CLI
├── ai-telegram     (58 MB) - Telegram bot
└── ai-api          (59 MB) - REST API
```

**Benefits:**
- Single file distribution
- No dependencies needed
- Works without Bun/Node.js installed
- Easy to share

### Run Executables

```bash
# Run directly
./builds/ai-assistant
./builds/ai-telegram
./builds/ai-api

# Or install globally
sudo cp builds/ai-assistant /usr/local/bin/
ai-assistant  # Use from anywhere!
```

---

## What Works in Executables

| Feature | Development | Standalone |
|---------|-------------|------------|
| AI conversations | ✅ | ✅ |
| Memory (SQLite) | ✅ | ✅ |
| All 23 functions | ✅ | ✅ |
| **Screen capture** | ✅ | ✅ |
| Image optimization | ✅ | ❌ |

**Note:** Image optimization (Sharp) only works in development mode. Standalone uses basic base64 (larger files but fully functional).

---

## Screen Capture in Standalone

Screen capture works using **native OS commands**:

| Platform | Tool | Installation |
|----------|------|--------------|
| macOS | `screencapture` | Built-in ✅ |
| Linux | `scrot` | `sudo apt install scrot` |
| Windows | PowerShell | Built-in ✅ |

**Performance:**
- Development: 258ms (with Sharp optimization → ~29 KB)
- Standalone: 147ms (no optimization → ~1.5 MB)

Both work perfectly for AI vision!

---

## Build Commands

```bash
# Build individual executables
bun run build:exe:cli        # CLI only
bun run build:exe:telegram   # Telegram only
bun run build:exe:api        # API only

# Build all at once
bun run build:exe:all
```

**Build time:** ~200ms for all three

---

## Migration from Node.js

If you're coming from Node.js:

```bash
# 1. Install Bun
curl -fsSL https://bun.sh/install | bash

# 2. Install dependencies
bun install  # Instead of npm install

# 3. Run
bun run cli  # Instead of npm run cli
```

**Data migration:**
- Database moves: `./data/memory/` → `~/.ai-assistant/memory/`
- Logs move: `./logs/` → `~/.ai-assistant/logs/`
- Old data can be deleted

---

## Distribution

### Share Executable

```bash
# Compress
tar -czf ai-assistant-macos.tar.gz builds/ai-assistant

# Share via GitHub releases, email, etc.
```

### User Installation (No Bun Required!)

```bash
# Extract
tar -xzf ai-assistant-macos.tar.gz

# Run
./ai-assistant

# That's it! No installation needed.
```

---

## Cross-Platform Builds (Experimental)

```bash
# Build for Linux (from macOS)
bun build --target=linux-x64 --compile --outfile ai-assistant-linux

# Build for Windows (experimental)
bun build --target=windows-x64 --compile --outfile ai-assistant.exe
```

---

## Performance Comparison

| Metric | Node.js | Bun Dev | Bun Standalone |
|--------|---------|---------|----------------|
| Startup | 500ms | 150ms | 150ms |
| Install | 30s | 1s | 0s (none) |
| Screenshot | N/A | 258ms | 147ms |
| File size | 200MB+ | - | 58MB |

---

## Troubleshooting

### "Command not found: bun"

**Solution:**
```bash
# Reload shell config
source ~/.bashrc  # or ~/.zshrc

# Or reinstall
curl -fsSL https://bun.sh/install | bash
```

### Screenshot fails in standalone

**macOS:**
```bash
# Grant screen recording permission
System Settings → Privacy & Security → Screen Recording
```

**Linux:**
```bash
# Install screenshot tool
sudo apt install scrot
```

### Executable size too large

**Current:** 58-59 MB per executable

**Why:** Includes Bun runtime + all code bundled

**Can't reduce:** This is expected size for standalone executables

---

## Advanced: Data Locations

### Development Mode
```
./data/memory/      # SQLite databases
./logs/             # Application logs
```

### Standalone Mode
```
~/.ai-assistant/memory/  # SQLite databases
~/.ai-assistant/logs/    # Application logs
```

---

## FAQ

**Q: Can I use npm packages with Bun?**
A: Yes! Bun is compatible with most npm packages.

**Q: Do I need Node.js installed?**
A: No. Bun is a complete replacement for Node.js.

**Q: Will my Node.js code work?**
A: Most code works out of the box. Native modules may need adjustment.

**Q: Is Bun production-ready?**
A: Yes! Version 1.0+ is stable and production-ready.

**Q: Can I switch back to Node.js?**
A: Yes. Just use `npm install` and `npm run` instead.

---

## Quick Reference

```bash
# Install
curl -fsSL https://bun.sh/install | bash

# Development
bun install
bun run cli

# Build
bun run build:exe:all

# Run
./builds/ai-assistant

# Install globally
sudo cp builds/ai-assistant /usr/local/bin/
```

---

## Summary

✅ **3x faster** startup
✅ **30x faster** installation
✅ **Single file** distribution
✅ **No dependencies** needed
✅ **Screen capture** works in standalone
✅ **Production ready**

**Get started:** `bun install && bun run cli`
