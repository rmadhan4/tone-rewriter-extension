document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("extensionToggle");
  const openOptionsBtn = document.getElementById("openOptions");

  // Load toggle state
  chrome.storage.sync.get(["extensionEnabled"], (data) => {
    toggle.checked = data.extensionEnabled !== false;
  });

  // Save toggle state change
  toggle.addEventListener("change", () => {
    chrome.storage.sync.set({ extensionEnabled: toggle.checked });
  });

  // Open settings page link
  openOptionsBtn.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });
});