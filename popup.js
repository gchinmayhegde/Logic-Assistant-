// popup.js: Handles popup UI interactions and storage

// Load saved values on popup open
document.addEventListener('DOMContentLoaded', () => {
  console.log('Popup loaded');
  
  // Load saved settings
  chrome.storage.local.get(['apiKey', 'enableFAB'], (result) => {
    console.log('Loaded settings:', result);
    
    if (result.apiKey) {
      document.getElementById('apiKey').value = result.apiKey;
    }
    
    // Default enableFAB to true if not set
    const enableFAB = result.enableFAB !== false;
    document.getElementById('enableFAB').checked = enableFAB;
  });
});

// Save API key
document.getElementById('saveBtn').addEventListener('click', () => {
  const apiKey = document.getElementById('apiKey').value.trim();
  
  if (!apiKey) {
    showError('Please enter a valid API key');
    return;
  }
  
  // Basic validation for API key format
  if (apiKey.length < 10) {
    showError('API key seems too short');
    return;
  }
  
  chrome.storage.local.set({ apiKey }, () => {
    if (chrome.runtime.lastError) {
      showError('Failed to save API key: ' + chrome.runtime.lastError.message);
      return;
    }
    
    showConfirmation();
    console.log('API key saved');
  });
});

// Handle Enter key in API key input
document.getElementById('apiKey').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    document.getElementById('saveBtn').click();
  }
});

// Toggle FAB checkbox
document.getElementById('enableFAB').addEventListener('change', (e) => {
  const enableFAB = e.target.checked;
  chrome.storage.local.set({ enableFAB }, () => {
    if (chrome.runtime.lastError) {
      showError('Failed to save setting: ' + chrome.runtime.lastError.message);
      e.target.checked = !enableFAB; // Revert checkbox
      return;
    }
    console.log('EnableFAB setting saved:', enableFAB);
  });
});

// Show confirmation message
function showConfirmation() {
  const confirmation = document.getElementById('confirmation');
  confirmation.classList.remove('hidden');
  
  // Auto-hide after 3 seconds
  setTimeout(() => {
    confirmation.classList.add('hidden');
  }, 3000);
}

// Show error message (reuse confirmation element)
function showError(message) {
  const confirmation = document.getElementById('confirmation');
  const originalText = confirmation.innerText;
  const originalColor = confirmation.style.color;
  
  confirmation.innerText = '❌ ' + message;
  confirmation.style.color = '#dc2626';
  confirmation.classList.remove('hidden');
  
  // Restore original state after 4 seconds
  setTimeout(() => {
    confirmation.innerText = originalText;
    confirmation.style.color = originalColor;
    confirmation.classList.add('hidden');
  }, 4000);
}