# 📸 Screen Capture Guide - Make Your AI See Your Screen!

Your AI assistant can now **see and analyze your screen** just like the old Pokemon version! 🖥️👁️

---

## 🚀 Quick Setup

### 1. Install the Screenshot Library

```bash
cd /Users/dorantes/Desktop/ai-assistant
npm install screenshot-desktop
```

### 2. Start the AI

```bash
npm run cli
```

### 3. Ask the AI to Look at Your Screen!

```
You: What do you see on my screen?
You: Look at my screen and tell me what's there
You: Analyze the code on my screen
You: What errors do you see?
```

The AI will automatically:
1. 📸 Capture your screen
2. 🔍 Send it to GLM-4.6V-Flash (vision model)
3. 💬 Tell you what it sees!

---

## 💬 How to Use

### Natural Language Commands

Just ask naturally! The AI understands these phrases:

**General Screen Analysis:**
```
You: What do you see on my screen?
You: Look at my screen
You: Show me what's on my screen
You: Analyze my screen
You: See my screen
```

**Code Analysis:**
```
You: What code is on my screen?
You: Review the code on my screen
You: Is there an error in this code?
You: Analyze this code screenshot
```

**Error Detection:**
```
You: What errors do you see?
You: Why is this failing?
You: What's wrong with this error message?
You: Debug what's on my screen
```

**UI/Design Analysis:**
```
You: What's this UI showing?
You: Describe this interface
You: What buttons do you see?
```

---

## 🎯 Example Conversations

### Example 1: Code Review
```
You: Look at my screen and review the code

AI: 📸 Screenshot captured! Analyzing...

    I can see TypeScript code for an AICoordinator class. Here's what I observe:

    ✅ Good:
    - Clean async/await usage
    - Proper error handling with try/catch
    - Good TypeScript typing

    ⚠️ Suggestions:
    - Line 45 is quite long (>120 chars)
    - Consider extracting the message processing logic
    - Add JSDoc comments for public methods

    Overall: Well-structured code! 👍
```

### Example 2: Error Debugging
```
You: I'm getting an error, can you see what's wrong?

AI: 📸 Screenshot captured! Analyzing...

    I can see a TypeScript error:
    "Cannot find module './screen.js'"

    The issue is that you're importing from './screen.js' but the file
    doesn't exist yet. You need to create the screen.ts file first.

    Quick fix:
    1. Create src/utils/screen.ts
    2. Or remove the import if you don't need it yet
```

### Example 3: Terminal Output Analysis
```
You: What does this terminal output mean?

AI: 📸 Screenshot captured! Analyzing...

    I can see your terminal is showing npm test results:

    ✅ 15 tests passed
    ❌ 2 tests failed:
       - "should handle invalid input"
       - "should validate user data"

    Both failures are related to validation. The error message shows:
    "Expected validation error, got undefined"

    This suggests the validation isn't being triggered. Check if:
    1. The validation function is being called
    2. The error is being properly thrown/returned
```

---

## ⚙️ Advanced Usage

### Multiple Displays

If you have multiple monitors:

```
You: Look at my second monitor
You: Capture display 1
```

### Specific Questions

Be specific about what you want to know:

```
You: What's the function name on line 23?
You: Count how many TODO comments you see
You: What color is the error message?
You: Is this code following TypeScript best practices?
```

---

## 🔧 Technical Details

### How It Works

1. **Screen Capture**
   - Uses `screenshot-desktop` library
   - Captures entire screen as PNG
   - Works on macOS, Windows, Linux

2. **Image Processing**
   - Resizes to max 1568px (optimal for GLM)
   - Converts to JPEG (quality 85%)
   - Converts to base64 for transmission

3. **Vision Analysis**
   - Sends to GLM-4.6V-Flash via LM Studio
   - Native multimodal model (vision + text)
   - Analyzes image and provides detailed response

### Supported Displays

- **Primary monitor** (default)
- **Secondary monitors** (specify display number)
- **All major platforms**: macOS, Windows, Linux

### Performance

- **Capture time**: ~100-300ms
- **Analysis time**: ~2-5 seconds (depends on LM Studio)
- **Image size**: ~200-500KB after optimization

---

## 🎨 What the AI Can See

### ✅ Great For:

- **Code on screen** - syntax, structure, errors
- **Terminal output** - commands, errors, logs
- **Error messages** - stack traces, exceptions
- **UI/UX design** - layouts, buttons, colors
- **Documentation** - README files, API docs
- **Data/tables** - spreadsheets, databases
- **Diagrams** - flowcharts, architecture diagrams
- **Websites** - design, layout, content

### ⚠️ Limitations:

- **Small text** - May struggle with tiny fonts
- **Low contrast** - Hard to read light gray on white
- **Obstructed views** - Overlapping windows
- **Non-English text** - Better with English/Spanish
- **Complex UIs** - May miss subtle details

---

## 🐛 Troubleshooting

### "Screenshot capture failed"

**Solution 1: Install the library**
```bash
npm install screenshot-desktop
```

**Solution 2: Permissions (macOS)**
- System Preferences → Security & Privacy → Screen Recording
- Allow Terminal (or your terminal app)

**Solution 3: Permissions (Windows)**
- May need administrator privileges
- Check antivirus isn't blocking

### "Vision analysis not working"

**Check LM Studio:**
1. Is LM Studio running? (http://localhost:1234)
2. Is GLM-4.6V-Flash model loaded?
3. Is the model a **vision model**? (multimodal)

### "Image too large"

The AI automatically resizes images, but if you get errors:
- Close unnecessary windows
- Use a lower resolution display setting
- The AI resizes to max 1568px automatically

---

## 🎯 Pro Tips

### 1. **Clear Your Screen**
Before asking the AI to look:
- Close unnecessary windows
- Maximize the window you want analyzed
- Increase font size for better readability

### 2. **Be Specific**
Instead of: "What do you see?"
Try: "What errors are in this Python code?"

### 3. **Use for Learning**
```
You: I'm learning React. What does this code do?
You: Explain this SQL query on my screen
You: What design pattern is this implementing?
```

### 4. **Quick Code Reviews**
```
You: Quick review of this function
You: Any obvious bugs here?
You: Is this code readable?
```

### 5. **Debugging Helper**
```
You: Why is this test failing?
You: What's causing this exception?
You: Where's the typo?
```

---

## 📋 Available Screen Functions

The AI can call these functions automatically:

### `see_screen`
Captures and analyzes the current screen
- **Auto-triggered by**: "look at screen", "what do you see", etc.
- **Parameters**: Optional display number, optional specific question
- **Returns**: Vision analysis from GLM-4.6V-Flash

### `list_displays`
Lists available monitors/displays
- **Auto-triggered by**: "how many monitors", "list displays"
- **Returns**: Number of available displays

---

## 🚀 Next Steps

### 1. Test It Now!
```bash
npm run cli
```
```
You: What do you see on my screen?
```

### 2. Try Different Scenarios
- Code review
- Error debugging
- UI analysis
- Documentation reading

### 3. Combine with Other Features
```
You: Look at my screen and create a task for each TODO you see
You: Analyze this error and help me fix it
You: Review this code and take notes about improvements needed
```

---

## 🎉 Just Like the Old Pokemon!

Your AI assistant can now see your screen just like before, but with improvements:

**Old Pokemon (Python):**
- ✅ Could see screen
- ✅ Vision analysis
- ❌ Desktop only
- ❌ Required PyQt6

**New AI (TypeScript):**
- ✅ Can see screen
- ✅ Vision analysis (same GLM-4.6V-Flash)
- ✅ Works in CLI, Telegram, API
- ✅ No desktop dependencies
- ✅ Faster, more efficient
- ✅ Cross-platform

---

## 🎨 Example Use Cases

### 1. **Live Coding Assistant**
Open your IDE, ask the AI to look at your code as you write

### 2. **Error Detective**
When you get an error, ask the AI what it sees

### 3. **Learning Helper**
Following a tutorial? Ask the AI to explain what's on screen

### 4. **Design Reviewer**
Working on UI? Get instant feedback on your design

### 5. **Documentation Reader**
Looking at complex docs? Ask the AI to explain them

---

**Start using screen capture now!** 📸👁️

```bash
npm install screenshot-desktop
npm run cli
```

Then just say: **"What do you see on my screen?"** 🚀
