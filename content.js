// content.js: Injected into matching pages to handle FAB, problem extraction, and UI rendering

// Enhanced site selectors with multiple fallbacks for better reliability
const SITE_SELECTORS = {
  'leetcode.com': [
    '[data-cy="question-content"]',
    '.elfjS',
    '.description__24sA',
    '.content__u3I1',
    '.notranslate',
    '.question-content',
    '.question-description'
  ],
  'geeksforgeeks.org': [
    '.problem-statement',
    '.problems_problem_content__Xm_eO',
    '.problems_problem_content',
    '.problem-description',
    '.content'
  ],
  'codeforces.com': [
    '.problem-statement',
    '.problem-text',
    '.statement'
  ],
  'hackerrank.com': [
    '.challenge-body-html',
    '.problem-statement',
    '.challenge-problem-statement',
    '.challenge_problem_statement',
    '.msB',
    '.problem-description'
  ],
  'codechef.com': [
    '.problem-statement',
    '.problem-description',
    '.content'
  ]
};

// Function to get current site key
function getSiteKey() {
  const hostname = window.location.hostname;
  for (const key in SITE_SELECTORS) {
    if (hostname.includes(key)) return key;
  }
  return null;
}

// Enhanced problem text extraction with multiple selector fallbacks
function extractProblemText() {
  const siteKey = getSiteKey();
  if (!siteKey) {
    console.log('LBC: Unsupported site');
    return null;
  }
  
  const selectors = SITE_SELECTORS[siteKey];
  let problemText = null;
  
  // Try each selector until we find content
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && element.innerText && element.innerText.trim().length > 50) {
      problemText = element.innerText.trim();
      console.log(`LBC: Found problem using selector: ${selector}`);
      break;
    }
  }
  
  // Additional fallback: look for any element with substantial text content
  if (!problemText) {
    const fallbackSelectors = [
      '.problem',
      '.description',
      '.statement',
      '.content',
      '[class*="problem"]',
      '[class*="description"]',
      '[class*="statement"]'
    ];
    
    for (const selector of fallbackSelectors) {
      const elements = document.querySelectorAll(selector);
      for (const element of elements) {
        if (element && element.innerText && element.innerText.trim().length > 100) {
          problemText = element.innerText.trim();
          console.log(`LBC: Found problem using fallback selector: ${selector}`);
          break;
        }
      }
      if (problemText) break;
    }
  }
  
  console.log('LBC: Problem text length:', problemText ? problemText.length : 0);
  return problemText;
}

// Function to inject FAB if enabled
function injectFAB() {
  // Check if already injected
  if (document.getElementById('lbc-fab')) {
    console.log('LBC: FAB already exists, skipping injection');
    return;
  }
  
  chrome.storage.local.get(['enableFAB'], (result) => {
    const enableFAB = result.enableFAB !== false; // Default true
    
    if (!enableFAB) {
      console.log('LBC: FAB disabled in settings');
      return;
    }

    console.log('LBC: Injecting FAB');
    const fab = document.createElement('button');
    fab.id = 'lbc-fab';
    fab.innerText = '🤖 Coach';
    fab.onclick = handleFABClick;
    fab.title = 'Get AI coaching for this problem';
    
    // Use inline styles for maximum compatibility
    fab.style.cssText = `
      position: fixed !important;
      bottom: 24px !important;
      right: 24px !important;
      padding: 12px 20px !important;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
      color: white !important;
      border: none !important;
      border-radius: 50px !important;
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3), 0 4px 10px rgba(0, 0, 0, 0.15) !important;
      cursor: pointer !important;
      font-weight: 600 !important;
      font-size: 14px !important;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
      z-index: 2147483646 !important;
      user-select: none !important;
      outline: none !important;
      display: block !important;
    `;
    
    // Hover effects
    fab.onmouseover = () => {
      fab.style.transform = 'translateY(-2px) scale(1.05) !important';
      fab.style.boxShadow = '0 12px 35px rgba(102, 126, 234, 0.4), 0 6px 15px rgba(0, 0, 0, 0.2) !important';
    };
    fab.onmouseout = () => {
      fab.style.transform = 'translateY(0) scale(1) !important';
      fab.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.3), 0 4px 10px rgba(0, 0, 0, 0.15) !important';
    };
    
    // Ensure DOM is ready before appending
    try {
      if (document.body) {
        document.body.appendChild(fab);
        console.log('LBC: FAB injected successfully');
      } else {
        // Fallback if body isn't ready yet
        setTimeout(() => {
          if (document.body && !document.getElementById('lbc-fab')) {
            document.body.appendChild(fab);
            console.log('LBC: FAB injected successfully (delayed)');
          }
        }, 1000);
      }
    } catch (err) {
      console.error('LBC: Failed to inject FAB:', err);
      // Try appending to document element as fallback
      try {
        document.documentElement.appendChild(fab);
        console.log('LBC: FAB injected to documentElement as fallback');
      } catch (err2) {
        console.error('LBC: Complete FAB injection failure:', err2);
      }
    }
  });
}

// Handle FAB click: Extract problem, send to background, render response
async function handleFABClick() {
  console.log('LBC: FAB clicked');
  
  // Add loading state
  const fab = document.getElementById('lbc-fab');
  const originalText = fab.innerText;
  fab.innerText = '⏳ Loading...';
  fab.disabled = true;
  
  const problemText = extractProblemText();
  
  if (!problemText || problemText.length < 50) {
    fab.innerText = originalText;
    fab.disabled = false;
    showError('No problem statement detected on this page. Try logging in or refreshing.');
    return;
  }

  try {
    console.log('LBC: Sending to background script');
    const response = await chrome.runtime.sendMessage({ 
      action: 'getAnalysis', 
      problemText: problemText.substring(0, 4000) // Limit text length
    });
    
    fab.innerText = originalText;
    fab.disabled = false;
    
    if (response.error) {
      showError(response.error);
      return;
    }
    
    if (response.data) {
      renderResponseUI(response.data);
    } else {
      showError('Invalid response from background script');
    }
  } catch (err) {
    fab.innerText = originalText;
    fab.disabled = false;
    console.error('LBC: Error communicating with background:', err);
    showError('Error communicating with background script: ' + err.message);
  }
}

// Show error message
function showError(message) {
  console.log('LBC: Showing error:', message);
  
  // Remove existing error if any
  const existingError = document.getElementById('lbc-error');
  if (existingError) existingError.remove();
  
  const errorDiv = document.createElement('div');
  errorDiv.id = 'lbc-error';
  errorDiv.style.cssText = `
    position: fixed !important;
    top: 20px !important;
    right: 20px !important;
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
    color: white !important;
    padding: 16px 24px !important;
    border-radius: 8px !important;
    box-shadow: 0 8px 25px rgba(239, 68, 68, 0.3) !important;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    font-size: 14px !important;
    max-width: 400px !important;
    z-index: 2147483647 !important;
    font-weight: 500 !important;
    line-height: 1.4 !important;
  `;
  errorDiv.innerText = message;
  
  try {
    document.body.appendChild(errorDiv);
    console.log('LBC: Error message displayed');
  } catch (err) {
    console.error('LBC: Failed to show error message:', err);
    alert(message); // Fallback to alert
  }
  
  // Auto-remove after 6 seconds
  setTimeout(() => {
    if (document.getElementById('lbc-error')) {
      document.getElementById('lbc-error').remove();
    }
  }, 6000);
}

// Render the structured UI as an injected modal
function renderResponseUI(data) {
  removeExistingUI(); // Clean up if already open
  console.log('LBC: Rendering response UI', data);

  // Create modal overlay with inline styles for maximum compatibility
  const modalOverlay = document.createElement('div');
  modalOverlay.id = 'lbc-modal-overlay';
  modalOverlay.style.cssText = `
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    background-color: rgba(0, 0, 0, 0.6) !important;
    backdrop-filter: blur(4px) !important;
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    z-index: 2147483647 !important;
    padding: 20px !important;
    box-sizing: border-box !important;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
  `;
  
  const modal = document.createElement('div');
  modal.id = 'lbc-modal';
  modal.style.cssText = `
    background: white !important;
    border-radius: 16px !important;
    max-width: 700px !important;
    width: 100% !important;
    max-height: 90vh !important;
    position: relative !important;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3) !important;
    font-family: inherit !important;
    overflow: hidden !important;
  `;

  const closeBtn = document.createElement('button');
  closeBtn.style.cssText = `
    position: absolute !important;
    top: 16px !important;
    right: 16px !important;
    background: none !important;
    border: none !important;
    font-size: 24px !important;
    cursor: pointer !important;
    color: #9ca3af !important;
    padding: 4px !important;
    border-radius: 50% !important;
    z-index: 1 !important;
    width: 32px !important;
    height: 32px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  `;
  closeBtn.innerText = '×';
  closeBtn.onclick = () => {
    console.log('LBC: Closing modal');
    modalOverlay.remove();
  };
  closeBtn.title = 'Close';
  
  // Hover effect for close button
  closeBtn.onmouseover = () => closeBtn.style.background = '#f3f4f6 !important';
  closeBtn.onmouseout = () => closeBtn.style.background = 'none !important';
  
  modal.appendChild(closeBtn);

  const content = document.createElement('div');
  content.style.cssText = `
    padding: 32px !important;
    overflow-y: auto !important;
    max-height: 85vh !important;
    box-sizing: border-box !important;
  `;

  // Title
  const title = document.createElement('h2');
  title.innerText = '🤖 Logic Builder Coach Analysis';
  title.style.cssText = `
    margin: 0 0 24px 0 !important;
    font-size: 24px !important;
    font-weight: 700 !important;
    color: #1f2937 !important;
    text-align: center !important;
  `;
  content.appendChild(title);

  // Sections
  content.appendChild(createSection('📥 Inputs & Outputs', data.inputsOutputs));
  content.appendChild(createSection('🚧 Constraints & Edge Cases', data.constraints));
  content.appendChild(createSection('🗺️ Step-by-Step Logical Plan', data.logicalPlan));
  content.appendChild(createSection('⚠️ Common Mistakes to Avoid', data.mistakes));

  // Starter code button
  const starterBtn = document.createElement('button');
  starterBtn.style.cssText = `
    padding: 12px 24px !important;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
    color: white !important;
    border: none !important;
    border-radius: 8px !important;
    cursor: pointer !important;
    margin-top: 20px !important;
    font-size: 14px !important;
    font-weight: 600 !important;
    font-family: inherit !important;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3) !important;
    transition: transform 0.2s !important;
  `;
  starterBtn.innerText = 'What should I do first?';
  
  // Hover effects
  starterBtn.onmouseover = () => starterBtn.style.transform = 'translateY(-1px) !important';
  starterBtn.onmouseout = () => starterBtn.style.transform = 'translateY(0) !important';
  
  starterBtn.onclick = async () => {
    const originalText = starterBtn.innerText;
    starterBtn.innerText = '⏳ Loading...';
    starterBtn.disabled = true;
    starterBtn.style.opacity = '0.7 !important';
    
    try {
      console.log('LBC: Requesting starter code');
      const starterResponse = await chrome.runtime.sendMessage({ 
        action: 'getStarterCode', 
        problemText: data.problemText.substring(0, 2000)
      });
      
      starterBtn.innerText = originalText;
      starterBtn.disabled = false;
      starterBtn.style.opacity = '1 !important';
      
      if (starterResponse.error) {
        showError(starterResponse.error);
        return;
      }
      
      // Remove existing starter section if present
      const existingStarter = document.getElementById('lbc-starter-section');
      if (existingStarter) existingStarter.remove();
      
      const starterSection = createSection('🚀 Partial Starter Code', starterResponse.data.starterCode);
      starterSection.id = 'lbc-starter-section';
      content.appendChild(starterSection);
      
      // Scroll to new section
      starterSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      starterBtn.innerText = originalText;
      starterBtn.disabled = false;
      starterBtn.style.opacity = '1 !important';
      showError('Error fetching starter code: ' + err.message);
    }
  };
  content.appendChild(starterBtn);

  modal.appendChild(content);
  modalOverlay.appendChild(modal);
  
  // Append to body with error handling
  try {
    document.body.appendChild(modalOverlay);
    console.log('LBC: Modal appended to body successfully');
  } catch (err) {
    console.error('LBC: Failed to append modal to body:', err);
    document.documentElement.appendChild(modalOverlay);
  }
  
  // Close on overlay click
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      console.log('LBC: Closing modal via overlay click');
      modalOverlay.remove();
    }
  });
  
  // Close on escape key
  const escapeHandler = (e) => {
    if (e.key === 'Escape') {
      console.log('LBC: Closing modal via escape key');
      modalOverlay.remove();
      document.removeEventListener('keydown', escapeHandler);
    }
  };
  document.addEventListener('keydown', escapeHandler);
}

// Improved helper function to clean and format text content
function cleanAndFormatText(text) {
  if (!text || typeof text !== 'string') return '';
  
  // Remove extra whitespace and normalize line breaks
  text = text.replace(/\s+/g, ' ').trim();
  
  // Remove duplicate numbers/bullets that might be artifacts
  text = text.replace(/(\d+\.?\s*){2,}/g, '');
  
  // Fix spacing around punctuation
  text = text.replace(/\s+([.,!?:;])/g, '$1');
  text = text.replace(/([.,!?:;])\s*([A-Z])/g, '$1 $2');
  
  // Remove repeated punctuation
  text = text.replace(/([.,!?:;]){2,}/g, '$1');
  
  return text;
}

// Improved helper to create a section with better text parsing
function createSection(title, content) {
  const section = document.createElement('div');
  section.style.cssText = `
    margin-bottom: 24px !important;
    padding: 20px !important;
    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%) !important;
    border-radius: 12px !important;
    border: 1px solid #e2e8f0 !important;
  `;

  const header = document.createElement('h3');
  header.innerText = title;
  header.style.cssText = `
    font-size: 18px !important;
    margin: 0 0 12px 0 !important;
    padding-bottom: 8px !important;
    border-bottom: 2px solid #e2e8f0 !important;
    font-weight: 600 !important;
    color: #374151 !important;
    font-family: inherit !important;
  `;
  section.appendChild(header);

  const contentDiv = document.createElement('div');
  contentDiv.style.cssText = `
    color: #4b5563 !important;
    line-height: 1.6 !important;
    font-family: inherit !important;
  `;
  
  // Clean the content first
  const cleanedContent = cleanAndFormatText(content);
  
  // Check if content looks like code
  if (title.includes('Code') && (cleanedContent.includes('def ') || cleanedContent.includes('function ') || cleanedContent.includes('class ') || cleanedContent.includes('{'))) {
    const pre = document.createElement('pre');
    pre.style.cssText = `
      background: #1e293b !important;
      color: #e2e8f0 !important;
      padding: 16px !important;
      border-radius: 8px !important;
      overflow-x: auto !important;
      font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace !important;
      font-size: 13px !important;
      line-height: 1.5 !important;
      margin: 0 !important;
      white-space: pre-wrap !important;
    `;
    const code = document.createElement('code');
    code.innerText = cleanedContent;
    code.style.cssText = `
      font-family: inherit !important;
      font-size: inherit !important;
      color: inherit !important;
    `;
    pre.appendChild(code);
    contentDiv.appendChild(pre);
  } else {
    // Smart parsing for structured content
    const processedContent = parseStructuredContent(cleanedContent);
    
    if (processedContent.type === 'list') {
      const ul = document.createElement('ul');
      ul.style.cssText = `
        list-style-type: none !important;
        padding: 0 !important;
        margin: 0 !important;
      `;
      
      processedContent.items.forEach((item, index) => {
        const li = document.createElement('li');
        li.style.cssText = `
          font-size: 14px !important;
          padding: 8px 0 8px 24px !important;
          position: relative !important;
          color: #4b5563 !important;
          line-height: 1.5 !important;
          margin-bottom: 4px !important;
        `;
        
        // Create bullet element
        const bullet = document.createElement('span');
        bullet.style.cssText = `
          position: absolute !important;
          left: 0 !important;
          top: 8px !important;
          color: #667eea !important;
          font-weight: bold !important;
          font-size: 16px !important;
        `;
        bullet.innerText = '•';
        
        li.appendChild(bullet);
        li.appendChild(document.createTextNode(item));
        ul.appendChild(li);
      });
      contentDiv.appendChild(ul);
    } else {
      // Single paragraph
      const p = document.createElement('p');
      p.innerText = cleanedContent;
      p.style.cssText = `
        margin: 0 !important;
        font-size: 14px !important;
        color: #4b5563 !important;
        line-height: 1.6 !important;
      `;
      contentDiv.appendChild(p);
    }
  }
  
  section.appendChild(contentDiv);
  return section;
}

// Smart content parser to detect if content should be a list or paragraph
function parseStructuredContent(text) {
  if (!text) return { type: 'paragraph', content: '' };
  
  // Patterns that suggest list structure
  const listPatterns = [
    /^\d+\.\s/,  // Numbered lists
    /^[•·-]\s/,  // Bullet lists
    /^Step \d+/i, // Step lists
    /^\w+:\s/,   // Colon-separated items
  ];
  
  // Split by potential list separators
  const potentialItems = text.split(/(?:\n|\.(?=\s*(?:\d+\.|[A-Z]))|\s{2,}(?=\d+\.|[A-Z]))/);
  
  // Filter and clean items
  const cleanItems = potentialItems
    .map(item => item.replace(/^\d+\.\s*|^[•·-]\s*|^Step\s*\d+:?\s*/i, '').trim())
    .filter(item => item.length > 5); // Only keep substantial items
  
  // If we have multiple meaningful items, treat as list
  if (cleanItems.length > 1 && cleanItems.some(item => item.length > 10)) {
    return {
      type: 'list',
      items: cleanItems
    };
  }
  
  // Otherwise, treat as paragraph
  return {
    type: 'paragraph',
    content: text
  };
}

// Remove existing modal if open
function removeExistingUI() {
  const existing = document.getElementById('lbc-modal-overlay');
  if (existing) {
    console.log('LBC: Removing existing modal');
    existing.remove();
  }
}

// Listen for storage changes to toggle FAB
chrome.storage.onChanged.addListener((changes) => {
  if (changes.enableFAB) {
    console.log('LBC: enableFAB changed to:', changes.enableFAB.newValue);
    if (changes.enableFAB.newValue) {
      // Re-inject FAB if enabled
      setTimeout(injectFAB, 100);
    } else {
      // Remove FAB if disabled
      const fab = document.getElementById('lbc-fab');
      if (fab) fab.remove();
    }
  }
});

// Initialize: Inject FAB with delay to ensure page is ready
setTimeout(() => {
  console.log('LBC: Initializing on', window.location.href);
  injectFAB();
}, 1000); // Increased delay for better reliability

// Also inject on dynamic page changes (for SPA sites)
let lastUrl = location.href;
new MutationObserver(() => {
  const currentUrl = location.href;
  if (currentUrl !== lastUrl) {
    lastUrl = currentUrl;
    console.log('LBC: URL changed, re-injecting FAB');
    setTimeout(injectFAB, 1500);
  }
}).observe(document, { subtree: true, childList: true });