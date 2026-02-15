# 🍎 macOS MenuBar App Guide

Create a native macOS menu bar app for your AI assistant!

---

## What is a MenuBar App?

A MenuBar app sits in your macOS top bar (next to WiFi, battery, etc.) with:
- 🎯 Always accessible (one click away)
- 💬 Quick chat popup
- 🔔 Notifications
- ⚙️ Settings menu
- 🚀 Fast access to AI functions

**Think:** Spotlight but for your AI assistant!

---

## 🎯 Two Approaches

### Approach 1: Swift + Node.js Backend (Recommended)
- Swift for native macOS UI
- Node.js/Bun backend for AI logic
- IPC communication between them

### Approach 2: Full Swift Rewrite
- Pure Swift application
- Port all TypeScript to Swift
- Native performance

**We'll use Approach 1** - it's faster and reuses our TypeScript code!

---

## 🏗️ Architecture

```
┌─────────────────────────────┐
│  macOS MenuBar (Swift)      │
│  - Icon in top bar          │
│  - Popup chat window        │
│  - Settings panel           │
└──────────┬──────────────────┘
           │ IPC/HTTP
           v
┌─────────────────────────────┐
│  AI Backend (TypeScript)    │
│  - Runs in background       │
│  - HTTP API on localhost    │
│  - All AI logic             │
└─────────────────────────────┘
```

---

## 📦 Setup

### 1. Prerequisites

```bash
# Xcode (free from App Store)
# - Xcode 14+
# - macOS 13+ (Ventura or newer)

# Verify
xcodebuild -version
```

### 2. Create Xcode Project

```bash
# Open Xcode
# File → New → Project
# macOS → App
# Name: "AI Assistant"
# Interface: SwiftUI
# Language: Swift
```

---

## 🔨 Swift MenuBar App Code

I'll provide the complete code for a menubar app:

### 1. Main App File

```swift
// AI_AssistantApp.swift

import SwiftUI
import AppKit

@main
struct AI_AssistantApp: App {
    @NSApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    var body: some Scene {
        Settings {
            EmptyView()
        }
    }
}

class AppDelegate: NSObject, NSApplicationDelegate {
    var statusItem: NSStatusItem?
    var popover: NSPopover?
    var backendProcess: Process?

    func applicationDidFinishLaunching(_ notification: Notification) {
        // Start backend server
        startBackend()

        // Create menu bar item
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)

        if let button = statusItem?.button {
            button.image = NSImage(systemSymbolName: "brain", accessibilityDescription: "AI Assistant")
            button.action = #selector(togglePopover)
            button.target = self
        }

        // Create popover
        popover = NSPopover()
        popover?.contentSize = NSSize(width: 400, height: 500)
        popover?.behavior = .transient
        popover?.contentViewController = NSHostingController(rootView: ChatView())
    }

    @objc func togglePopover() {
        if let button = statusItem?.button {
            if popover?.isShown == true {
                popover?.performClose(nil)
            } else {
                popover?.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
            }
        }
    }

    func startBackend() {
        backendProcess = Process()
        backendProcess?.executableURL = URL(fileURLWithPath: "/usr/local/bin/ai-api")
        // Or use: Bundle.main.path(forResource: "ai-api", ofType: nil)

        do {
            try backendProcess?.run()
            print("✅ Backend started")
        } catch {
            print("❌ Failed to start backend: \\(error)")
        }
    }

    func applicationWillTerminate(_ notification: Notification) {
        backendProcess?.terminate()
    }
}
```

### 2. Chat View

```swift
// ChatView.swift

import SwiftUI

struct ChatView: View {
    @State private var message = ""
    @State private var messages: [ChatMessage] = []
    @State private var isLoading = false

    var body: some View {
        VStack(spacing: 0) {
            // Header
            HStack {
                Image(systemName: "brain")
                    .foregroundColor(.blue)
                Text("AI Assistant")
                    .font(.headline)
                Spacer()
                Button(action: openSettings) {
                    Image(systemName: "gear")
                }
            }
            .padding()
            .background(Color(.windowBackgroundColor))

            Divider()

            // Messages
            ScrollView {
                ScrollViewReader { proxy in
                    VStack(alignment: .leading, spacing: 12) {
                        ForEach(messages) { msg in
                            MessageBubble(message: msg)
                                .id(msg.id)
                        }

                        if isLoading {
                            HStack {
                                ProgressView()
                                    .scaleEffect(0.7)
                                Text("Thinking...")
                                    .font(.caption)
                                    .foregroundColor(.gray)
                            }
                        }
                    }
                    .padding()
                    .onChange(of: messages.count) { _ in
                        if let last = messages.last {
                            proxy.scrollTo(last.id, anchor: .bottom)
                        }
                    }
                }
            }

            Divider()

            // Input
            HStack {
                TextField("Ask anything...", text: $message)
                    .textFieldStyle(RoundedBorderTextFieldStyle())
                    .onSubmit {
                        sendMessage()
                    }

                Button(action: sendMessage) {
                    Image(systemName: "arrow.up.circle.fill")
                        .font(.title2)
                        .foregroundColor(message.isEmpty ? .gray : .blue)
                }
                .disabled(message.isEmpty || isLoading)
            }
            .padding()
        }
    }

    func sendMessage() {
        guard !message.isEmpty else { return }

        let userMessage = ChatMessage(text: message, isUser: true)
        messages.append(userMessage)

        let query = message
        message = ""
        isLoading = true

        // Call backend API
        APIClient.shared.sendMessage(query) { response in
            DispatchQueue.main.async {
                isLoading = false
                if let response = response {
                    messages.append(ChatMessage(text: response, isUser: false))
                } else {
                    messages.append(ChatMessage(text: "Error connecting to AI", isUser: false))
                }
            }
        }
    }

    func openSettings() {
        NSWorkspace.shared.open(URL(string: "x-ai-assistant://settings")!)
    }
}

struct MessageBubble: View {
    let message: ChatMessage

    var body: some View {
        HStack {
            if message.isUser { Spacer() }

            Text(message.text)
                .padding(10)
                .background(message.isUser ? Color.blue : Color(.controlBackgroundColor))
                .foregroundColor(message.isUser ? .white : .primary)
                .cornerRadius(12)
                .frame(maxWidth: 300, alignment: message.isUser ? .trailing : .leading)

            if !message.isUser { Spacer() }
        }
    }
}

struct ChatMessage: Identifiable {
    let id = UUID()
    let text: String
    let isUser: Bool
}
```

### 3. API Client

```swift
// APIClient.swift

import Foundation

class APIClient {
    static let shared = APIClient()
    private let baseURL = "http://localhost:3000"

    func sendMessage(_ message: String, completion: @escaping (String?) -> Void) {
        guard let url = URL(string: "\\(baseURL)/chat") else {
            completion(nil)
            return
        }

        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        let body: [String: Any] = [
            "userId": "menubar-user",
            "message": message
        ]

        request.httpBody = try? JSONSerialization.data(withJSONObject: body)

        URLSession.shared.dataTask(with: request) { data, response, error in
            guard let data = data,
                  let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                  let responseText = json["response"] as? String else {
                completion(nil)
                return
            }

            completion(responseText)
        }.resume()
    }
}
```

---

## 🎯 Bundle the Backend

### Option 1: Embed Bun Executable

```bash
# 1. Build backend with Bun
cd /Users/dorantes/Desktop/ai-assistant
bun build ./src/interfaces/api.ts --compile --outfile ai-api

# 2. Copy to Xcode project
cp ai-api ~/XcodeProjects/AI_Assistant/Resources/

# 3. In Xcode:
# - Add ai-api to project
# - Target Membership: ✓ AI Assistant
# - Copy Bundle Resources: Add ai-api

# 4. Update Swift code to use bundled executable:
```

```swift
func startBackend() {
    guard let execPath = Bundle.main.path(forResource: "ai-api", ofType: nil) else {
        print("❌ Backend executable not found")
        return
    }

    backendProcess = Process()
    backendProcess?.executableURL = URL(fileURLWithPath: execPath)

    try? backendProcess?.run()
}
```

### Option 2: Use System Installation

```swift
func startBackend() {
    // Use globally installed version
    let execPath = "/usr/local/bin/ai-api"

    backendProcess = Process()
    backendProcess?.executableURL = URL(fileURLWithPath: execPath)

    try? backendProcess?.run()
}
```

---

## 🎨 Advanced Features

### 1. Global Hotkey

```swift
import Carbon

class HotkeyManager {
    static func registerHotkey() {
        // Cmd+Shift+A to open AI
        let hotkey = HotKey(key: .a, modifiers: [.command, .shift])
        hotkey.keyDownHandler = {
            // Show AI popup
            NotificationCenter.default.post(name: .toggleAI, object: nil)
        }
    }
}
```

### 2. Rich Menu

```swift
func createMenu() -> NSMenu {
    let menu = NSMenu()

    menu.addItem(NSMenuItem(title: "Quick Chat", action: #selector(quickChat), keyEquivalent: ""))
    menu.addItem(NSMenuItem(title: "View Tasks", action: #selector(viewTasks), keyEquivalent: ""))
    menu.addItem(NSMenuItem.separator())
    menu.addItem(NSMenuItem(title: "Settings", action: #selector(openSettings), keyEquivalent: ","))
    menu.addItem(NSMenuItem(title: "Quit", action: #selector(NSApplication.terminate), keyEquivalent: "q"))

    return menu
}
```

### 3. Notifications

```swift
import UserNotifications

class NotificationManager {
    static func requestPermission() {
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { granted, _ in
            print(granted ? "✅ Notifications enabled" : "❌ Notifications denied")
        }
    }

    static func send(title: String, body: String) {
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default

        let request = UNNotificationRequest(identifier: UUID().uuidString, content: content, trigger: nil)
        UNUserNotificationCenter.current().add(request)
    }
}
```

---

## 📦 Distribution

### 1. Build for Release

```
# In Xcode:
Product → Archive
Distribute App → Copy App
```

### 2. Code Signing (Optional)

```bash
# Sign the app
codesign --force --sign "Developer ID Application: Your Name" AI\ Assistant.app

# Verify
codesign -dv AI\ Assistant.app
```

### 3. Create DMG

```bash
# Create DMG installer
hdiutil create -volname "AI Assistant" \
  -srcfolder "AI Assistant.app" \
  -ov -format UDZO \
  AI-Assistant-Installer.dmg
```

---

## 🎯 Features You Can Add

### Quick Access Menu
- Recent conversations
- Quick commands ("Open Chrome", "Set volume")
- Task list
- System stats

### Widgets
- Show current mood
- Today's tasks
- System health

### Integrations
- Keyboard shortcuts
- AppleScript support
- Shortcuts.app integration

---

## 💡 Pro Tips

### 1. Launch at Login

```swift
import ServiceManagement

func enableLaunchAtLogin() {
    SMLoginItemSetEnabled("com.yourname.ai-assistant" as CFString, true)
}
```

### 2. Minimize to MenuBar Only

```swift
func applicationDidFinishLaunching(_ notification: Notification) {
    // Hide dock icon
    NSApp.setActivationPolicy(.accessory)

    // Setup menubar
    setupMenuBar()
}
```

### 3. Use System Tray for Status

```swift
// Update icon based on AI status
if aiIsBusy {
    statusItem?.button?.image = NSImage(systemSymbolName: "brain.head.profile")
} else {
    statusItem?.button?.image = NSImage(systemSymbolName: "brain")
}
```

---

## 🚀 Quick Start Template

I can create a complete Xcode project for you! Here's what it includes:

**Features:**
- ✅ MenuBar icon with popup
- ✅ Chat interface
- ✅ Connects to your AI backend
- ✅ Settings panel
- ✅ Notifications
- ✅ Global hotkey
- ✅ Launch at login
- ✅ Dock-less operation

**Project Structure:**
```
AI-Assistant-MenuBar/
├── AI_AssistantApp.swift      # Main app
├── ChatView.swift              # Chat UI
├── APIClient.swift             # Backend communication
├── SettingsView.swift          # Settings
├── NotificationManager.swift   # Notifications
├── Resources/
│   └── ai-api                  # Bundled backend
└── Info.plist
```

---

## 📊 Comparison

| Feature | CLI | Bun Executable | MenuBar App |
|---------|-----|----------------|-------------|
| **Accessibility** | Terminal only | Global command | Always visible |
| **Startup Time** | ~500ms | ~150ms | Instant (always running) |
| **User Experience** | Developer | Power user | Everyone |
| **Integration** | CLI tools | Anywhere | macOS native |
| **Distribution** | npm | Single binary | App Store ready |

---

## 🎉 Summary

### MenuBar App Gives You:

✅ **Always accessible** - One click from menubar
✅ **Native macOS feel** - Beautiful SwiftUI interface
✅ **Quick access** - Faster than opening terminal
✅ **Rich UI** - Chat bubbles, notifications, settings
✅ **Background service** - AI always ready
✅ **Professional** - Distributable to non-technical users

### Choose Your Path:

1. **Bun Executable** → Best for CLI lovers and distribution
2. **MenuBar App** → Best for daily macOS use
3. **Both!** → MenuBar app that runs Bun backend

---

## 🎯 Next Steps

Want me to create the complete Xcode project?

I can generate:
1. Full Swift source code
2. Xcode project file
3. Build script
4. Installation guide

Just say: **"Create the MenuBar app"** and I'll build it! 🚀

---

**Your AI assistant can be a beautiful native macOS app!** 🍎✨
