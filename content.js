// content.js: Injected into matching pages to handle FAB, problem extraction, and UI rendering.

// Map of supported sites to problem statement selectors (extend as needed)
const SITE_SELECTORS = {
  'leetcode.com': '[data-cy="question-content"]',  // Updated stable selector for LeetCode
  'geeksforgeeks.org': '.problem-statement',  // GFG problem statement
  'codeforces.com': '.problem-statement',  // Codeforces
  'hackerrank.com': '.problem-statement',  // Updated for HackerRank
  'codechef.com': '.problem-statement'  // CodeChef
};

// Function to get current site key
function getSiteKey() {
  const hostname = window.location.hostname;
  for (const key in SITE_SELECTORS) {
    if (hostname.includes(key)) return key;
  }
  return null;
}

// Function to extract problem statement text
function extractProblemText() {
  const siteKey = getSiteKey();
  if (!siteKey) return null;
  const selector = SITE_SELECTORS[siteKey];
  const element = document.querySelector(selector);
  return element ? element.innerText.trim() : null;
}

// Function to inject FAB if enabled
function injectFAB() {
  chrome.storage.local.get(['enableFAB'], (result) => {
    const enableFAB = result.enableFAB !== false;  // Default true
    if (!enableFAB) return;

    if (document.getElementById('lbc-fab')) return;  // Already injected

    const fab = document.createElement('button');
    fab.id = 'lbc-fab';
    fab.className = 'lbc-fab';
    fab.innerText = '🤖 Coach';
    fab.onclick = handleFABClick;
    document.body.appendChild(fab);
  });
}

// Handle FAB click: Extract problem, send to background, render response
async function handleFABClick() {
  const problemText = extractProblemText();
  if (!problemText) {
    alert('No problem statement detected on this page.');
    return;
  }

  try {
    const response = await chrome.runtime.sendMessage({ action: 'getAnalysis', problemText });
    if (response.error) {
      alert(response.error);
      return;
    }
    renderResponseUI(response.data);
  } catch (err) {
    alert('Error communicating with background script.');
  }
}

// Render the structured UI as an injected modal
function renderResponseUI(data) {
  removeExistingUI();  // Clean up if already open

  const modal = document.createElement('div');
  modal.id = 'lbc-modal';
  modal.className = 'lbc-modal';

  const closeBtn = document.createElement('button');
  closeBtn.className = 'lbc-close';
  closeBtn.innerText = '×';
  closeBtn.onclick = () => modal.remove();
  modal.appendChild(closeBtn);

  const content = document.createElement('div');
  content.className = 'lbc-content';

  // Sections
  content.appendChild(createSection('📥 Inputs & Outputs', data.inputsOutputs));
  content.appendChild(createSection('🚧 Constraints & Edge Cases', data.constraints));
  content.appendChild(createSection('🗺️ Step-by-Step Logical Plan', data.logicalPlan));
  content.appendChild(createSection('⚠️ Common Mistakes to Avoid', data.mistakes));

  // Starter code button
  const starterBtn = document.createElement('button');
  starterBtn.className = 'lbc-button';
  starterBtn.innerText = 'What should I do first?';
  starterBtn.onclick = async () => {
    try {
      const starterResponse = await chrome.runtime.sendMessage({ action: 'getStarterCode', problemText: data.problemText });
      if (starterResponse.error) {
        alert(starterResponse.error);
        return;
      }
      const starterSection = createSection('🚀 Partial Starter Code', starterResponse.data.starterCode);
      content.appendChild(starterSection);
    } catch (err) {
      alert('Error fetching starter code.');
    }
  };
  content.appendChild(starterBtn);

  modal.appendChild(content);
  document.body.appendChild(modal);
}

// Helper to create a section with header and bullet points
function createSection(title, content) {
  const section = document.createElement('div');
  section.className = 'lbc-section';

  const header = document.createElement('h3');
  header.innerText = title;
  section.appendChild(header);

  const ul = document.createElement('ul');
  content.split('\n').forEach(item => {
    if (item.trim()) {
      const li = document.createElement('li');
      li.innerText = item;
      ul.appendChild(li);
    }
  });
  section.appendChild(ul);
  return section;
}

// Remove existing modal if open
function removeExistingUI() {
  const existing = document.getElementById('lbc-modal');
  if (existing) existing.remove();
}

// Listen for storage changes to toggle FAB
chrome.storage.onChanged.addListener((changes) => {
  if (changes.enableFAB) {
    if (changes.enableFAB.newValue) {
      injectFAB();
    } else {
      const fab = document.getElementById('lbc-fab');
      if (fab) fab.remove();
    }
  }
});

// Inject FAB immediately on script load
injectFAB();