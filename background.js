// Helper function to update toolbar icon badge
function updateBadge(isEnabled) {
  if (isEnabled === false) {
    chrome.action.setBadgeText({ text: "OFF" });
    chrome.action.setBadgeBackgroundColor({ color: "#dc2626" });
    chrome.action.setBadgeTextColor({ color: "#ffffff" });
  } else {
    chrome.action.setBadgeText({ text: "" });
  }
}

// Set badge status on installation/startup
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(["extensionEnabled"], (data) => {
    updateBadge(data.extensionEnabled !== false);
  });
});

chrome.runtime.onStartup.addListener(() => {
  chrome.storage.sync.get(["extensionEnabled"], (data) => {
    updateBadge(data.extensionEnabled !== false);
  });
});

// Watch for toggle updates from popup UI
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.extensionEnabled !== undefined) {
    updateBadge(changes.extensionEnabled.newValue);
  }
});

// Handle rewrite requests securely from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "REWRITE_TEXT") {
    handleRewriteRequest(request.text, request.instruction)
      .then((result) => sendResponse({ success: true, data: result }))
      .catch((err) => sendResponse({ success: false, error: err.message }));
    
    return true; // Keeps the message channel open for async response
  }
});

async function handleRewriteRequest(text, instruction) {
  const config = await new Promise((resolve) => {
    chrome.storage.sync.get(["groqApiKey", "groqModel"], resolve);
  });

  const apiKey = config.groqApiKey;
  const model = config.groqModel || "llama-3.1-8b-instant";

  if (!apiKey) {
    throw new Error("No API key found. Right-click extension -> Options to save key.");
  }

  const tonePrompts = {
    professional: "Formal, clear, and professional business tone.",
    friendly: "Warm, enthusiastic, and approachable tone.",
    casual: "Relaxed, conversational, and concise messaging tone.",
    fix: "Correct any typos, spelling, and grammar mistakes while keeping the exact same phrasing.",
    shorten: "Shorten the text to be as brief, direct, and concise as possible."
  };

  const targetPrompt = tonePrompts[instruction] || instruction;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: "system",
          content: "You are a text rephrasing engine. Rewrite the input text following the target instruction. Return ONLY the edited text with no preamble, explanations, or quotes."
        },
        {
          role: "user",
          content: `Instruction: ${targetPrompt}\nText: ${text}`
        }
      ],
      temperature: 0.2
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API error (${response.status})`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content?.trim().replace(/^["']|["']$/g, '') || text;
}