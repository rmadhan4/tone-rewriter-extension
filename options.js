document.addEventListener("DOMContentLoaded", () => {
  const apiKeyInput = document.getElementById("apiKey");
  const modelSelect = document.getElementById("groqModel");
  const saveBtn = document.getElementById("save");
  const status = document.getElementById("status");

  // Load stored options
  chrome.storage.sync.get(["groqApiKey", "groqModel"], (result) => {
    if (result.groqApiKey) apiKeyInput.value = result.groqApiKey;
    if (result.groqModel) modelSelect.value = result.groqModel;
  });

  // Save options
  saveBtn.addEventListener("click", () => {
    const key = apiKeyInput.value.trim();
    const model = modelSelect.value;

    if (!key) {
      status.textContent = "Please enter an API key.";
      status.style.color = "#dc2626";
      return;
    }

    chrome.storage.sync.set({ groqApiKey: key, groqModel: model }, () => {
      status.textContent = "Settings saved successfully!";
      status.style.color = "#16a34a";
      setTimeout(() => { status.textContent = ""; }, 3000);
    });
  });
});