# ✨ Tone Rewriter – AI Text Assistant

> A lightweight, privacy-focused Chrome Extension powered by Groq Cloud LPUs. Highlight any text on the web to instantly rewrite, rephrase, refine grammar, or adjust messaging tone in real time.

---

## 🚀 Features

- **⚡ Instant Tone Presets**: Transform selected text in one click using pre-configured AI prompts:
  - 💼 **Pro**: Formal, clear, and business-ready.
  - 😊 **Friendly**: Warm, approachable, and engaging.
  - 😎 **Casual**: Relaxed and conversational.
  - 🔧 **Fix**: Fixes typos, spelling, and grammar without changing your phrasing.
  - ✂️ **Shorten**: Concisely condenses long text.
- **✨ Custom Instructions**: Type tailored requests like *"Translate to Spanish"* or *"Rewrite as a bulleted list"*.
- **↩️ One-Click Undo**: Easily revert back to your original text at any time.
- **🛡️ Secure Architecture**: Built on Chrome Extension Manifest V3. API calls execute via background service workers to prevent web pages from viewing your requests or API key.
- **📍 Smart Positioning**: Boundary-aware UI that automatically adjusts position near window edges to prevent clipping off-screen.

---

## 🔑 Groq API Setup Guide

This extension requires a free **Groq API Key** to run fast, low-latency AI models.

1. **Create an Account**: Go to the [Groq Console](https://console.groq.com/).
2. **Generate API Key**:
   - Navigate to **API Keys** in the sidebar.
   - Click **Create API Key**.
   - Copy your generated key string.
3. **Configure Extension**:
   - Right-click the extension icon in your Chrome toolbar and select **Options** (or click the extension popup and select options).
   - Paste your key into the **Groq API Key** field.
   - *(Optional)* Select your preferred model (Default: `llama-3.1-8b-instant`).
   - Click **Save Settings**.

---

## 📥 Installation

### Developer / Unpacked Installation

1. **Clone or Download the Repository**:
   ```bash
   git clone [https://github.com/your-username/tone-rewriter-extension.git](https://github.com/your-username/tone-rewriter-extension.git)

   (Or click Code -> Download ZIP on GitHub and unzip the folder).

Open Chrome Extensions:

Open Google Chrome and navigate to chrome://extensions.

Enable Developer Mode:

Toggle the Developer mode switch in the top-right corner.

Load the Extension:

Click Load unpacked in the top-left corner.

Select the tone-rewriter-extension folder containing manifest.json.

💡 How to Use
Highlight Text: Select any editable text box or text on any website (Gmail, WhatsApp Web, Docs, social media, etc.).

Select an Action:

Click a preset button (e.g., Pro, Fix, Shorten).

OR enter a prompt into the input field (e.g., "Make this sound more polite") and press Enter or click ✨.

Review & Undo: The selected text will automatically update with the rephrased output. Click ↩️ Undo on the widget if you wish to restore the original text.

📂 Project Structure
Plaintext
tone-rewriter-extension/
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── .gitignore
├── background.js       # Manifest V3 service worker & Groq API handler
├── content.js          # Selection listener & floating widget engine
├── manifest.json       # Extension configuration & permissions
├── options.html        # Options page UI
├── options.js          # Storage handlers for API key & model
├── popup.html          # Toolbar popup UI
├── popup.js            # Toolbar popup logic
└── styles.css          # Floating widget styling
🛠️ Tech Stack
Platform: JavaScript (ES6+), HTML5, CSS3

Extension Engine: Web Extensions API (Chrome Manifest V3)

AI Engine: Groq Cloud API (llama-3.1-8b-instant)

🛡️ Privacy & Security
Your Groq API key is stored locally in your browser via chrome.storage.sync.

Selected text is only sent directly to Groq's API for processing when you trigger a rewrite action.

No analytics or telemetry data is collected.

📄 License
Distributed under the MIT License.
