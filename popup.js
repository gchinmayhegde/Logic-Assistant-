// popup.js: Handles popup UI interactions and storage.

// Load saved values on popup open
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(['apiKey', 'enableFAB'], (result) => {
    if (result.apiKey) document.getElementById('apiKey').value = result.apiKey;
    document.getElementById('enableFAB').checked = result.enableFAB !== false;
  });
});

// Save button click
document.getElementById('saveBtn').addEventListener('click', () => {
  const apiKey = document.getElementById('apiKey').value;
  chrome.storage.local.set({ apiKey }, () => {
    document.getElementById('confirmation').classList.remove('hidden');
    setTimeout(() => document.getElementById('confirmation').classList.add('hidden'), 3000);
  });
});

// Toggle FAB checkbox
document.getElementById('enableFAB').addEventListener('change', (e) => {
  chrome.storage.local.set({ enableFAB: e.target.checked });
});