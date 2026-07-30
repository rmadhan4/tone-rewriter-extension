let isExtensionEnabled = true;
let widget = null;
let savedRange = null;
let lastOriginalText = "";

// Sync Extension Settings
chrome.storage.sync.get(["extensionEnabled"], (result) => {
  isExtensionEnabled = result.extensionEnabled !== false;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.extensionEnabled !== undefined) {
    isExtensionEnabled = changes.extensionEnabled.newValue;
    if (!isExtensionEnabled) hideWidget();
  }
});

// Fetch stored API key and preferred Groq model
function getStoredConfig() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["groqApiKey", "groqModel"], (result) => {
      resolve({
        apiKey: result.groqApiKey || null,
        model: result.groqModel || "llama-3.1-8b-instant"
      });
    });
  });
}

// Groq API Cloud Request
function rewriteTextCloud(text, instruction) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { action: "REWRITE_TEXT", text: text, instruction: instruction },
      (response) => {
        if (chrome.runtime.lastError) {
          resolve({ error: chrome.runtime.lastError.message });
          return;
        }
        if (!response || !response.success) {
          resolve({ error: response?.error || "Unknown network error" });
          return;
        }
        resolve({ text: response.data });
      }
    );
  });
}

// Safe UI Creation using DOM nodes
function createWidget() {
  if (widget || !document.body) return;

  widget = document.createElement("div");
  widget.id = "tone-rewriter-widget";
  renderWidgetContent();
  document.body.appendChild(widget);

  // Prevent button click from stealing focus, but allow input typing
  widget.addEventListener("mousedown", (e) => {
    if (e.target && e.target.tagName !== "INPUT") {
      e.preventDefault();
    }
  });

  widget.addEventListener("click", async (e) => {
    const target = e.target;
    if (!target) return;

    // Handle Undo
    if (target.dataset && target.dataset.action === "undo") {
      if (lastOriginalText) {
        replaceTextInEditor(lastOriginalText);
        lastOriginalText = "";
        hideWidget();
      }
      return;
    }

    // Handle Custom Prompt Send Button
    if (target.id === "custom-prompt-send") {
      const input = widget.querySelector("#custom-prompt-input");
      const customPrompt = input ? input.value.trim() : "";
      if (customPrompt) executeRewrite(customPrompt, target);
      return;
    }

    // Handle Tone Preset Buttons
    if (target.dataset && target.dataset.tone) {
      executeRewrite(target.dataset.tone, target);
    }
  });

  // Handle Enter key inside custom prompt input
  widget.addEventListener("keydown", (e) => {
    if (e.target && e.target.id === "custom-prompt-input" && e.key === "Enter") {
      const customPrompt = e.target.value.trim();
      if (customPrompt) {
        const sendBtn = widget.querySelector("#custom-prompt-send");
        executeRewrite(customPrompt, sendBtn || e.target);
      }
    }
  });
}

// Executes text replacement logic
async function executeRewrite(instruction, buttonEl) {
  const selection = window.getSelection();
  let selectedText = selection.toString().trim();

  if (!selectedText && savedRange) {
    selection.removeAllRanges();
    selection.addRange(savedRange);
    selectedText = selection.toString().trim();
  }

  if (!selectedText) return;

  lastOriginalText = selectedText;

  const originalBtnText = buttonEl ? buttonEl.textContent : "\u23F3";
  if (buttonEl) buttonEl.textContent = "\u23F3";

  const newText = await rewriteTextCloud(selectedText, instruction);

  if (newText && newText !== selectedText) {
    replaceTextInEditor(newText);
  }

  if (buttonEl) buttonEl.textContent = originalBtnText;
  renderWidgetContent(true);
}

// Text Replacement Engine
function replaceTextInEditor(newText) {
  const selection = window.getSelection();
  if (savedRange) {
    const parentEl = savedRange.startContainer.parentElement;
    if (parentEl) {
      const editable = parentEl.closest('[contenteditable="true"], textarea, input');
      if (editable) {
        editable.focus();
        document.execCommand("insertText", false, newText);
        editable.dispatchEvent(new Event("input", { bubbles: true }));
        editable.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      }
    }
    selection.removeAllRanges();
    selection.addRange(savedRange);
  }
  document.execCommand("insertText", false, newText);
}

// Safe DOM Rendering without innerHTML or unescaped emojis
function renderWidgetContent(showUndo = false) {
  if (!widget) return;

  // Clear existing nodes safely
  while (widget.firstChild) {
    widget.removeChild(widget.firstChild);
  }

  // Button Row
  const buttonRow = document.createElement("div");
  buttonRow.className = "tone-button-row";

  const tonePresets = [
    { tone: "professional", label: "\uD83D\uDCBC Pro" },
    { tone: "friendly", label: "\uD83D\uDE0A Friendly" },
    { tone: "casual", label: "\uD83D\uDE0E Casual" },
    { tone: "fix", label: "\uD83D\uDD27 Fix" },
    { tone: "shorten", label: "\u2702\uFE0F Shorten" }
  ];

  tonePresets.forEach(({ tone, label }) => {
    const btn = document.createElement("button");
    btn.dataset.tone = tone;
    btn.textContent = label;
    buttonRow.appendChild(btn);
  });

  if (showUndo && lastOriginalText) {
    const undoBtn = document.createElement("button");
    undoBtn.dataset.action = "undo";
    undoBtn.className = "undo-btn";
    undoBtn.textContent = "\u21A9\uFE0F Undo";
    buttonRow.appendChild(undoBtn);
  }

  // Custom Prompt Input Row
  const promptRow = document.createElement("div");
  promptRow.className = "custom-prompt-row";

  const input = document.createElement("input");
  input.type = "text";
  input.id = "custom-prompt-input";
  input.placeholder = "Custom instruction (e.g., Translate to Spanish)...";

  const sendBtn = document.createElement("button");
  sendBtn.id = "custom-prompt-send";
  sendBtn.textContent = "\u2728"; // Unicode escape for ✨

  promptRow.appendChild(input);
  promptRow.appendChild(sendBtn);

  widget.appendChild(buttonRow);
  widget.appendChild(promptRow);
}

function positionWidget(rect) {
  if (!widget) createWidget();
  if (!widget) return;

  const widgetWidth = 320;  // Max width of widget
  const widgetHeight = 85;  // Approx height of widget

  // Calculate top & left with screen boundary constraints
  let top = window.scrollY + rect.bottom + 6;
  let left = window.scrollX + rect.left;

  // Prevent spilling past right edge
  if (left + widgetWidth > window.innerWidth + window.scrollX) {
    left = window.innerWidth + window.scrollX - widgetWidth - 12;
  }

  // Prevent spilling past bottom edge (flip to show above selection if near bottom)
  if (top + widgetHeight > window.innerHeight + window.scrollY) {
    top = window.scrollY + rect.top - widgetHeight - 6;
  }

  // Enforce minimum margin
  left = Math.max(12, left);
  top = Math.max(12, top);

  widget.style.top = `${top}px`;
  widget.style.left = `${left}px`;
  widget.style.display = "flex";
}

function hideWidget() {
  if (!widget) return;
  widget.style.display = "none";
  renderWidgetContent(false);
  savedRange = null;
}

// Text Selection Listener
document.addEventListener("selectionchange", () => {
  if (!isExtensionEnabled) return;

  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    if (document.activeElement && document.activeElement.id === "custom-prompt-input") return;

    if (widget) {
      setTimeout(() => {
        hideWidget();
      }, 250);
    }
    return;
  }

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  if (rect.width > 0 && rect.height > 0) {
    savedRange = range.cloneRange();
    positionWidget(rect);
  }
});

function renderWidgetStatus(message, isError = false) {
  if (!widget) return;
  
  let statusDiv = widget.querySelector(".widget-status-msg");
  if (!statusDiv) {
    statusDiv = document.createElement("div");
    statusDiv.className = "widget-status-msg";
    widget.appendChild(statusDiv);
  }
  
  statusDiv.style.color = isError ? "#dc2626" : "#16a34a";
  statusDiv.style.fontSize = "11px";
  statusDiv.style.marginTop = "4px";
  statusDiv.style.fontWeight = "500";
  statusDiv.textContent = message;
}