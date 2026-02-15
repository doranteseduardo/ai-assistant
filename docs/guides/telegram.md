# 🤖 Telegram Bot Setup Guide

Complete guide to setting up your AI assistant as a Telegram bot.

---

## 📋 Prerequisites

- Telegram account (mobile or desktop)
- AI assistant installed (Bun or Node.js)
- LM Studio running with GLM-4.6V-Flash model

---

## 🚀 Quick Setup (5 minutes)

### Step 1: Create Your Bot

1. **Open Telegram** and search for `@BotFather`
   - Or click: https://t.me/BotFather

2. **Start a conversation** with BotFather
   - Send: `/start`

3. **Create new bot**
   - Send: `/newbot`
   - BotFather will ask for a name and username

4. **Choose a name** (can be anything)
   ```
   Example: "My AI Assistant"
   ```

5. **Choose a username** (must end in 'bot')
   ```
   Example: "my_ai_assistant_bot"
   Note: Username must be unique globally
   ```

6. **Get your token** 🎉
   - BotFather will send you a token that looks like:
   ```
   1234567890:ABCdefGHIjklMNOpqrsTUVwxyz1234567890
   ```
   - ⚠️ **Keep this token SECRET!** It's like a password.

### Step 2: Configure Environment Variable

1. **Edit your `.env` file**
   ```bash
   cd /Users/dorantes/Desktop/ai-assistant
   nano .env
   ```

2. **Add the bot token**
   ```bash
   # Telegram Bot
   TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz1234567890
   ```
   Replace with your actual token from BotFather

3. **Save and close**
   - Press `Ctrl+O` to save
   - Press `Ctrl+X` to exit

### Step 3: Start the Bot

**Option A: Development Mode** (with all features)
```bash
bun run telegram
```

**Option B: Standalone Executable**
```bash
./builds/ai-telegram
```

You should see:
```
2026-02-15 12:00:00 [ai-assistant] info: Memory initialized for user: telegram_123456
2026-02-15 12:00:00 [ai-assistant] info: Function registered: create_task
... (23 functions registered)
2026-02-15 12:00:00 [ai-assistant] info: AI Coordinator initialized
🤖 Telegram bot started
```

### Step 4: Test Your Bot

1. **Find your bot** in Telegram
   - Search for the username you chose (e.g., `@my_ai_assistant_bot`)

2. **Start conversation**
   - Click "START" or send: `/start`

3. **Test it**
   ```
   You: Hello!
   Bot: Hello! I'm feeling energetic and focused! 😊 How can I help you today?

   You: Create a task to buy groceries
   Bot: ✅ Task created: "Buy groceries" (ID: task_abc123)

   You: /status
   Bot: [Shows AI status with mood, memory stats, etc.]
   ```

---

## 📱 Bot Commands

Your bot supports these commands:

| Command | Description | Example |
|---------|-------------|---------|
| `/start` | Initialize conversation | `/start` |
| `/status` | View AI stats (mood, memory) | `/status` |
| `/reset` | Reset conversation history | `/reset` |
| `/help` | Show available commands | `/help` |

---

## 🎯 Features Your Bot Can Do

### 1. Text Conversations
```
You: What's the weather like?
Bot: I don't have real-time weather data, but I can help you with tasks,
     code, and productivity! What would you like to work on?
```

### 2. Voice Messages 🎤
- Send a voice message
- Bot transcribes it automatically
- Responds as text

**Note**: Voice transcription requires additional setup (Google Cloud Speech API)

### 3. Image Analysis 🖼️
- Send a photo
- Add a caption/question
- Bot analyzes it with GLM vision

```
[Send photo of code]
You: What does this code do?
Bot: This code implements a REST API endpoint that handles user authentication...
```

### 4. Function Calling 🔧
The bot can automatically call functions:

**Productivity**:
```
You: Create a task to finish the report
Bot: ✅ Task created: "Finish the report"

You: What are my tasks?
Bot: You have 3 tasks:
     1. Finish the report (pending)
     2. Review PR #42 (pending)
     3. Update documentation (completed)
```

**Code Review**:
```
You: Review my code in /path/to/file.py
Bot: 📝 Code Review Results:
     - Line too long: line 45 (120 chars)
     - TODO found: line 67
     - Suggestion: Consider extracting function at line 89
```

**Digital Life**:
```
You: Open Chrome
Bot: ✅ Chrome opened successfully

You: Set volume to 50%
Bot: ✅ Volume set to 50%
```

### 5. Screen Capture 🖥️
```
You: What's on my screen?
Bot: [Captures screenshot and analyzes it]
     I can see a code editor with Python code. It looks like you're
     working on a Flask application...
```

**Note**: Screen capture captures the screen where the bot is running (server-side), not the Telegram user's screen.

---

## ⚙️ Advanced Configuration

### Multiple Users

The bot automatically creates separate sessions for each user:
```
~/.ai-assistant/memory/
├── telegram_123456_memory.db  (User 1)
├── telegram_789012_memory.db  (User 2)
└── telegram_345678_memory.db  (User 3)
```

Each user has their own:
- Conversation history
- Tasks and habits
- Personality state
- Learning data

### Custom Settings

Edit `.env` for more options:

```bash
# Telegram
TELEGRAM_BOT_TOKEN=your-token-here

# LM Studio
LM_STUDIO_BASE_URL=http://localhost:1234/v1
LM_STUDIO_API_KEY=not-needed

# Voice (optional)
TTS_ENABLED=true
TTS_VOICE=Daniel

# Logging
LOG_LEVEL=info
```

### Bot Profile (Optional)

Customize your bot's appearance in BotFather:

```
/setdescription - Set bot description
/setabouttext - Set "About" text
/setuserpic - Set bot profile picture
/setcommands - Set command list
```

Example commands to set:
```
start - Initialize conversation
status - View AI stats
reset - Reset conversation
help - Show help
```

---

## 🐛 Troubleshooting

### Bot doesn't respond

**Check 1**: Is the bot running?
```bash
# You should see this:
🤖 Telegram bot started
```

**Check 2**: Is the token correct?
```bash
# Check .env file
cat .env | grep TELEGRAM_BOT_TOKEN
```

**Check 3**: Is LM Studio running?
```bash
# LM Studio should be on localhost:1234
curl http://localhost:1234/v1/models
```

### "Unauthorized" Error

**Cause**: Invalid bot token

**Solution**:
1. Get a new token from BotFather: `/token`
2. Update `.env` file
3. Restart the bot

### Bot is slow to respond

**Cause**: LLM is processing

**Solutions**:
1. Use a smaller model in LM Studio
2. Increase LM Studio's context size
3. Check system resources (CPU/RAM)

### Voice messages not working

**Cause**: Voice transcription requires Google Cloud Speech API

**Solution**:
1. Set up Google Cloud Speech API (optional)
2. Or disable voice: Bot will show "Voice transcription not available"

### Images not analyzed

**Check 1**: Does the image have a caption?
```
❌ [Send image without caption]
✅ [Send image with caption: "What is this?"]
```

**Check 2**: Is GLM vision model loaded?
- Model must support vision (GLM-4.6V-Flash)

---

## 📊 Usage Examples

### Productivity Assistant
```
You: Create a habit to exercise daily
Bot: ✅ Habit created: "Exercise daily" (Frequency: daily)

You: I exercised today
Bot: 🎉 Great job! Habit logged: "Exercise daily"
     Current streak: 1 day

You: Create a note about project ideas
Bot: ✅ Note created: "Project ideas"
     You can add content by sending it to me.
```

### Code Helper
```
You: git status
Bot: 📝 Git Status:
     On branch main
     Changes not staged for commit:
       modified: src/ai/Memory.ts

You: Review the changes
Bot: [Analyzes git diff and provides feedback]
```

### Personal Assistant
```
You: /status
Bot: 📊 AI Status:
     Mood: energetic 🎯
     Energy: 85/100
     Conversations: 45
     Active tasks: 3
     Active habits: 2

You: What did we talk about yesterday?
Bot: [Searches memory and provides relevant conversations]
```

---

## 🔒 Security Best Practices

### 1. Keep Token Secret
- ❌ Don't commit `.env` to git
- ❌ Don't share your token publicly
- ✅ Keep `.env` in `.gitignore`
- ✅ Regenerate token if exposed: `/revoke` in BotFather

### 2. Limit Access (Optional)
Add user whitelist in code:

```typescript
// src/interfaces/telegram.ts
const ALLOWED_USERS = [123456789]; // Your Telegram user ID

if (!ALLOWED_USERS.includes(ctx.from.id)) {
  return ctx.reply('Unauthorized');
}
```

Get your user ID: Send `/start` to `@userinfobot`

### 3. Rate Limiting
The bot has no rate limiting by default. Consider adding for production:

```typescript
// Example: Limit to 10 messages per minute per user
const rateLimiter = new Map();
```

---

## 🚀 Running in Production

### Option 1: Keep Terminal Open
```bash
bun run telegram
# Keep this terminal window open
```

**Cons**: Stops when you close terminal

### Option 2: Background Process
```bash
# Using nohup
nohup bun run telegram > telegram.log 2>&1 &

# Check if running
ps aux | grep telegram

# View logs
tail -f telegram.log

# Stop
pkill -f "bun run telegram"
```

### Option 3: Standalone Executable
```bash
# Run in background
nohup ./builds/ai-telegram > telegram.log 2>&1 &

# Or use screen/tmux
screen -S telegram
./builds/ai-telegram
# Press Ctrl+A, D to detach
```

### Option 4: System Service (macOS)
Create `~/Library/LaunchAgents/com.ai-telegram.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.ai-telegram</string>
    <key>ProgramArguments</key>
    <array>
        <string>/Users/dorantes/Desktop/ai-assistant/builds/ai-telegram</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/Users/dorantes/.ai-assistant/logs/telegram.log</string>
    <key>StandardErrorPath</key>
    <string>/Users/dorantes/.ai-assistant/logs/telegram-error.log</string>
</dict>
</plist>
```

Load service:
```bash
launchctl load ~/Library/LaunchAgents/com.ai-telegram.plist
```

### Option 5: Docker (Advanced)
```dockerfile
FROM oven/bun:1
WORKDIR /app
COPY . .
RUN bun install
CMD ["bun", "run", "telegram"]
```

---

## 📈 Monitoring

### Check Bot Status
```bash
# View logs
tail -f ~/.ai-assistant/logs/combined.log

# Check memory usage
ps aux | grep telegram

# Check database size
du -sh ~/.ai-assistant/memory/
```

### Bot Statistics
Send `/status` to your bot to see:
- Current mood
- Total conversations
- Active functions
- Memory stats

---

## 🎁 Tips & Tricks

### 1. Use Commands for Quick Actions
```
/status - Quick overview
/reset - Fresh start
```

### 2. Natural Language Works Best
```
✅ "Create a task to buy milk"
✅ "What's on my screen?"
✅ "Open Spotify"
❌ "create_task('buy milk')"  // Too technical
```

### 3. Ask Follow-up Questions
```
You: What are my tasks?
Bot: [Lists tasks]
You: Complete the first one
Bot: ✅ Task completed!
```

### 4. Use Voice for Long Messages
- Record voice message instead of typing
- Bot transcribes automatically

### 5. Context is Remembered
```
Day 1: "I'm working on a Python project"
Day 2: "How's my project going?"
Bot: [Remembers the Python project from yesterday]
```

---

## 📚 Quick Reference

### Setup Checklist
- [ ] Created bot with @BotFather
- [ ] Got bot token
- [ ] Added token to `.env`
- [ ] LM Studio running
- [ ] Started bot (`bun run telegram`)
- [ ] Tested with `/start`

### Essential Commands
```bash
# Start bot
bun run telegram

# Start standalone
./builds/ai-telegram

# View logs
tail -f ~/.ai-assistant/logs/combined.log

# Stop bot
Ctrl+C
```

### Bot Commands
- `/start` - Begin
- `/status` - Stats
- `/reset` - Clear history
- `/help` - Help

---

## ✅ You're All Set!

Your Telegram bot is ready to use! 🎉

**Test it now**:
1. Open Telegram
2. Find your bot
3. Send: "Hello!"
4. Start chatting with your AI assistant!

**Need help?** Check:
- `README.md` - Main docs
- `USAGE.md` - Usage guide
- `SESSION_PROGRESS.md` - What the bot can do

---

**Enjoy your personal AI assistant on Telegram!** 💬🤖✨
